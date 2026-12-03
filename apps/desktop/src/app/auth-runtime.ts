import type { GQL } from "@rivonclaw/core";
import type { SecretStore } from "@rivonclaw/secrets";
import { createLogger } from "@rivonclaw/logger";
import { AuthSessionManager } from "../auth/session.js";
import { setAuthSession } from "../auth/session-ref.js";
import { CloudClient } from "../cloud/cloud-client.js";
import { BackendSubscriptionClient } from "../cloud/backend-subscription-client.js";
import { rootStore } from "./store/desktop-store.js";
import type { BroadcastEvent } from "./panel-server.js";
import { registerCustomerServiceCloudEvents } from "../cs-bridge/customer-service-cloud-events.js";
import { handleAffiliateWorkItemChanged } from "../affiliate/affiliate-work-item-actuator.js";
import { uploadCurrentLog } from "../logs/upload-current-log.js";
import { when } from "mobx";
import { resolveOpenClawStateDir } from "@rivonclaw/core/node";
import { getStorageRef } from "./storage-ref.js";
import { runtimeStatusStore } from "./store/runtime-status-store.js";
import { getRpcClient } from "../gateway/rpc-client-ref.js";
import { CloseoutService } from "../closeout/closeout-service.js";
import { setCloseoutService } from "../closeout/closeout-ref.js";
import { fetchAdsEntityDelta } from "../cloud/ads-entity-delta.js";
import { createAdsEntityRefresher } from "../cloud/ads-entity-refresher.js";
import {
  catchUpAffiliateEscalationNotifications,
  handleAffiliateEscalationNotification,
} from "../affiliate/affiliate-escalation-notification-actuator.js";
import {
  startAffiliateUnknownSenderIdentificationSweep,
  wakeAffiliateUnknownSenderIdentification,
} from "../affiliate/affiliate-unknown-sender-actuator.js";

const log = createLogger("auth-runtime");

export interface SetupAuthDeps {
  secretStore: SecretStore;
  locale: string;
  getUiLocale: () => string;
  deviceId: string;
  appVersion: string;
  proxyFetch: (url: string | URL, init?: RequestInit) => Promise<Response>;
  /** Broadcast an event to every Panel SSE client (routed through the unified `/api/events` bus). */
  broadcastEvent: BroadcastEvent;
  /**
   * False on the ADR-134 closeout build: the customer-service and Affiliate subscriptions,
   * their dispatch and their sweeps are not registered, so nothing here can act for a seller.
   */
  runsBusinessServices: boolean;
  /** ADR-134 closeout build switch: only then does the migration gate start. */
  closeoutBuild: boolean;
  /**
   * A shop authorization completed for the signed-in user. The backend grants
   * a new seller's onboarding trials — including the account's cloud LLM
   * membership — before it publishes `oauthComplete`, so this is when the
   * local cloud provider must be re-synced. Without it the gifted model only
   * appeared after a restart, because nothing else re-checks the entitlement
   * unless a Panel page happens to refetch billing.
   */
  onShopAuthorized: (user: GQL.MeResponse) => Promise<void>;
}

export interface AuthRuntime {
  authSession: AuthSessionManager;
  backendSubscription: BackendSubscriptionClient;
  closeout: CloseoutService;
}

const REPORT_DEVICE_PRESENCE_PROBE_MUTATION = `
  mutation ReportDevicePresenceProbe($input: AdminDevicePresenceProbeResponseInput!) {
    reportDevicePresenceProbe(input: $input)
  }
`;

function adminDesktopPlatform(): "DARWIN" | "LINUX" | "WINDOWS" | "UNKNOWN" {
  if (process.platform === "darwin") return "DARWIN";
  if (process.platform === "linux") return "LINUX";
  if (process.platform === "win32") return "WINDOWS";
  return "UNKNOWN";
}

/**
 * Create the auth session manager, load from keychain, wire up the
 * backend subscription client and its event subscriptions.
 */
export async function setupAuth(deps: SetupAuthDeps): Promise<AuthRuntime> {
  const {
    secretStore,
    locale,
    getUiLocale,
    deviceId,
    appVersion,
    proxyFetch,
    broadcastEvent,
    runsBusinessServices,
    closeoutBuild,
    onShopAuthorized,
  } = deps;

  // Initialize auth session manager
  const authSession = new AuthSessionManager(secretStore, locale, proxyFetch, appVersion, closeoutBuild);
  setAuthSession(authSession);
  await authSession.loadFromKeychain();
  // NOTE: validate() is deferred until after proxy router starts (caller's responsibility).
  const cloudClient = new CloudClient(authSession, locale, proxyFetch);

  // Initialize unified backend subscription client (single shared graphql-ws
  // connection). The device id travels as a connection param so the backend's
  // affiliate presence registry knows which device holds the work-item
  // subscription.
  const backendSubscription = new BackendSubscriptionClient(locale, deviceId, appVersion, closeoutBuild);
  const inFlightLogUploadRequests = new Set<string>();

  // Subscribe to OAuth completion events
  backendSubscription.subscribeToOAuthComplete((payload) => {
    if (payload.shops?.length) {
      rootStore.upsertShopsFromGraphQL(payload.shops, "oauth-complete");
      const user = authSession.getCachedUser();
      if (user) {
        onShopAuthorized(user).catch((err: unknown) => {
          log.warn("Failed to apply shop authorization side effects:", err);
        });
      }
    }
    broadcastEvent("oauth-complete", payload);
  });

  // Subscribe to shop-updated events (server push → MST upsert → SSE → Panel auto-updates)
  backendSubscription.subscribeToShopUpdated((shopData) => {
    const shopId = (shopData as any).id as string;
    rootStore.ingestGraphQLResponse({ shopUpdated: shopData });
    const shop = rootStore.findShopByObjectOrPlatformId(shopId, null);
    broadcastEvent("shop-updated", { shopId, shopName: shop?.shopName ?? shopId });
  });

  const adsRefresher = createAdsEntityRefresher({
    refresh: async (ids, signal) => {
      // A full bootstrap replaces the Ads collections. Apply background deltas only
      // after it settles so an older startup response cannot overwrite fresh data.
      if (rootStore.authBootstrap.status === "loading") {
        await when(() => rootStore.authBootstrap.status !== "loading", { signal });
      }
      return fetchAdsEntityDelta(cloudClient, ids, signal);
    },
    onRefreshed: (payload, data) => {
      rootStore.applyAdsEntityDelta(payload.advertiserIds, data);
      log.info("Applied Ads entity delta", {
        requestedAdvertisers: payload.advertiserIds.length,
        advertisers: data.adsAdvertisers.length,
        storeAccesses: data.adsStoreAccesses.length,
      });
      broadcastEvent("ads-oauth-complete", payload);
    },
    onError: (error) => log.warn("Failed to refresh Ads entities after OAuth completion:", error),
  });
  backendSubscription.subscribeToAdsOAuthComplete(adsRefresher.enqueue);
  authSession.onCredentialsChanged((event) => {
    if (event.reason !== "refresh") adsRefresher.reset();
  });

  backendSubscription.subscribeToAffiliateOutreachAccountConnected((payload) => {
    broadcastEvent("affiliate-outreach-account-connected", payload);
  });

  backendSubscription.subscribeToClientLogUploadRequests(deviceId, (request) => {
    if (inFlightLogUploadRequests.has(request.requestId)) return;
    inFlightLogUploadRequests.add(request.requestId);

    void uploadCurrentLog(cloudClient, { deviceId, requestId: request.requestId })
      .then((response) => {
        log.info("Uploaded client log after server-side request", {
          requestId: request.requestId,
          requestedAt: request.requestedAt,
          response,
        });
      })
      .catch((err) => {
        log.error("Failed to upload client log after server-side request", {
          requestId: request.requestId,
          requestedAt: request.requestedAt,
          reason: request.reason,
          error: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        });
      })
      .finally(() => {
        inFlightLogUploadRequests.delete(request.requestId);
      });
  });

  backendSubscription.subscribeToDevicePresenceProbeRequests((request) => {
    void cloudClient
      .graphql(REPORT_DEVICE_PRESENCE_PROBE_MUTATION, {
        input: {
          requestId: request.requestId,
          deviceId,
          platform: adminDesktopPlatform(),
          appVersion,
        },
      })
      .catch((err) => {
        log.warn("Failed to report admin device presence probe", {
          requestId: request.requestId,
          error: err instanceof Error ? err.message : String(err),
        });
      });
  });

  // Desktop closeout (ADR-134): the gate starts from the local flag, the backend
  // confirms it once a session exists, and the backend can command a release.
  const storage = getStorageRef();
  if (!storage) throw new Error("setupAuth requires storage to be initialized first");
  const closeout = new CloseoutService({
    authSession,
    locale,
    deviceId,
    appVersion,
    settings: storage.settings,
    status: runtimeStatusStore,
    getStateDir: () => resolveOpenClawStateDir(),
    getRpc: getRpcClient,
    channels: {
      storage,
      recipientsFor: (channelId, accountId) =>
        rootStore.channelManager.buildAccountRecipientsSnapshot(channelId, accountId),
      removeAccountAndWait: (channelId, accountId) =>
        rootStore.channelManager.removeAccountAndWait(channelId, accountId),
    },
  });
  setCloseoutService(closeout);
  if (closeoutBuild) {
    closeout.start();
    if (authSession.getAccessToken()) closeout.confirmWithBackendInBackground();
    backendSubscription.subscribeToDesktopCloseoutCommands(deviceId, (command) => {
      closeout.handleReleaseCommand(command).catch((err: unknown) => {
        log.error("Closeout release command failed", {
          requestId: command.requestId,
          error: err instanceof Error ? err.message : String(err),
        });
      });
    });
  }

  // Customer service and Affiliate: the services that answer sellers' buyers and creators.
  // The closeout build registers none of them (ADR-134).
  if (runsBusinessServices) {
    const getActiveCustomerServiceShopIds = (): string[] =>
      rootStore.getCustomerServiceShopIdsForDevice(deviceId);

    registerCustomerServiceCloudEvents({
      backendSubscription,
      authSession,
      deviceId,
      getShopIds: getActiveCustomerServiceShopIds,
      onEscalationEvent: (delivery) => {
        broadcastEvent("cs-escalation-event", { delivery });
      },
      onConversationChanged: (conversation) => {
        broadcastEvent("cs-conversation-changed", { conversation });
      },
    });

    backendSubscription.subscribeToAffiliateWorkItemChanges((workItem) => {
      broadcastEvent("affiliate-work-item-changed", { workItem });
      void handleAffiliateWorkItemChanged(deviceId, workItem).catch((error) => {
        log.error(`Failed to handle Affiliate dispatch for ${workItem.creatorRelationshipId}`, error);
      });
    });

    backendSubscription.subscribeToAffiliateActionProposalChanges((proposal) => {
      broadcastEvent("affiliate-action-proposal-changed", { proposal });
    });

    // Daily-work visibility is independent of Agent presence/dispatch eligibility.
    backendSubscription.subscribeToAffiliateWorkbenchChanges((change) => {
      broadcastEvent("affiliate-workbench-changed", change);
    });

    backendSubscription.subscribeToAffiliateEscalationChanges((change) => {
      broadcastEvent("affiliate-escalation-changed", { change });
      if (change.status === "OPEN") {
        void handleAffiliateEscalationNotification(authSession, deviceId, change.escalationId);
      }
    });
    void catchUpAffiliateEscalationNotifications(authSession, deviceId).catch((error) => {
      log.warn("Failed to catch up Affiliate escalation notifications", error);
    });

    // Unknown senders (未知发信人) arrive the same way Creator work does: the
    // Provider drop site records the message and the backend publishes, so a
    // stranger is looked at when they write rather than when a timer fires. The
    // sweep below is the floor under that, not the mechanism — a dropped
    // subscription must not leave somebody waiting for an answer nobody knows
    // they are owed, which is the failure this whole feature exists to remove.
    // No panel broadcast: nothing renders unknown senders yet, and an SSE event
    // with no consumer is a contract entry that only looks maintained.
    backendSubscription.subscribeToAffiliateUnknownSenderIdentificationChanges(() => {
      wakeAffiliateUnknownSenderIdentification(authSession, deviceId, getUiLocale);
    });
    startAffiliateUnknownSenderIdentificationSweep(authSession, deviceId, getUiLocale);
  }

  return { authSession, backendSubscription, closeout };
}
