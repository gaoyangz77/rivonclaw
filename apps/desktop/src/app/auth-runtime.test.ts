import { beforeEach, describe, expect, it, vi } from "vitest";
import { observable, runInAction } from "mobx";

const mocks = vi.hoisted(() => ({
  setAuthSession: vi.fn(),
  authSessionLoadFromKeychain: vi.fn(),
  authSessionGetCachedUser: vi.fn(),
  backendSubscriptionInstances: [] as unknown[],
  callbacks: {} as Record<string, (...args: any[]) => unknown>,
  cloudGraphql: vi.fn(),
  registerCustomerServiceCloudEvents: vi.fn(),
  handleAffiliateWorkItemChanged: vi.fn(),
  logError: vi.fn(),
  uploadCurrentLog: vi.fn(),
  rootStore: {
    upsertShopsFromGraphQL: vi.fn(),
    ingestGraphQLResponse: vi.fn(),
    applyAdsEntityDelta: vi.fn(),
    authBootstrap: { status: "ready" },
    findShopByObjectOrPlatformId: vi.fn(),
    getCustomerServiceShopIdsForDevice: vi.fn(() => []),
  },
}));

vi.mock("@rivonclaw/logger", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@rivonclaw/logger")>()),
  createLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: mocks.logError,
  }),
  createQuietLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  }),
}));

vi.mock("./storage-ref.js", () => ({
  getStorageRef: () => ({ settings: { get: vi.fn(), set: vi.fn(), delete: vi.fn() } }),
}));

vi.mock("./store/runtime-status-store.js", () => ({
  runtimeStatusStore: {
    setCloseoutEnabled: vi.fn(),
    setCloseoutSubmittedAt: vi.fn(),
    setCloseoutLastReleasedAt: vi.fn(),
  },
}));

vi.mock("../gateway/rpc-client-ref.js", () => ({ getRpcClient: () => null }));

vi.mock("../affiliate/affiliate-escalation-notification-actuator.js", () => ({
  catchUpAffiliateEscalationNotifications: vi.fn().mockResolvedValue(undefined),
  handleAffiliateEscalationNotification: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../affiliate/affiliate-unknown-sender-actuator.js", () => ({
  startAffiliateUnknownSenderIdentificationSweep: vi.fn(),
  wakeAffiliateUnknownSenderIdentification: vi.fn(),
}));

vi.mock("../auth/session.js", () => ({
  AuthSessionManager: vi.fn().mockImplementation(function AuthSessionManager() {
    return {
      loadFromKeychain: mocks.authSessionLoadFromKeychain,
      graphqlFetch: vi.fn(),
      getAccessToken: vi.fn(() => null),
      getCachedUser: mocks.authSessionGetCachedUser,
      onCredentialsChanged: vi.fn((callback) => {
        mocks.callbacks.adsCredentialsChanged = callback;
        return () => {};
      }),
    };
  }),
}));

vi.mock("../auth/session-ref.js", () => ({
  setAuthSession: mocks.setAuthSession,
}));

vi.mock("../cloud/cloud-client.js", () => ({
  CloudClient: vi.fn().mockImplementation(function CloudClient() {
    return {
      graphql: mocks.cloudGraphql,
    };
  }),
}));

vi.mock("../cloud/backend-subscription-client.js", () => ({
  BackendSubscriptionClient: vi.fn().mockImplementation(function BackendSubscriptionClient() {
    const instance = {
      subscribeToOAuthComplete: vi.fn((callback) => {
        mocks.callbacks.oauthComplete = callback;
      }),
      subscribeToShopUpdated: vi.fn((callback) => {
        mocks.callbacks.shopUpdated = callback;
      }),
      subscribeToAdsOAuthComplete: vi.fn((callback) => {
        mocks.callbacks.adsOAuthComplete = callback;
      }),
      subscribeToAffiliateOutreachAccountConnected: vi.fn((callback) => {
        mocks.callbacks.affiliateOutreachAccountConnected = callback;
      }),
      subscribeToClientLogUploadRequests: vi.fn((_: string, callback) => {
        mocks.callbacks.clientLogUploadRequest = callback;
      }),
      subscribeToDesktopCloseoutCommands: vi.fn((_: string, callback) => {
        mocks.callbacks.desktopCloseoutCommand = callback;
      }),
      subscribeToDevicePresenceProbeRequests: vi.fn((callback) => {
        mocks.callbacks.devicePresenceProbeRequest = callback;
      }),
      subscribeToAffiliateWorkItemChanges: vi.fn((callback) => {
        mocks.callbacks.affiliateWorkItemChanged = callback;
      }),
      subscribeToAffiliateUnknownSenderIdentificationChanges: vi.fn(),
      subscribeToAffiliateWorkbenchChanges: vi.fn((callback) => {
        mocks.callbacks.affiliateWorkbenchChanged = callback;
      }),
      subscribeToAffiliateActionProposalChanges: vi.fn((callback) => {
        mocks.callbacks.affiliateActionProposalChanged = callback;
      }),
      subscribeToAffiliateEscalationChanges: vi.fn((callback) => {
        mocks.callbacks.affiliateEscalationChanged = callback;
      }),
    };
    mocks.backendSubscriptionInstances.push(instance);
    return instance;
  }),
}));

vi.mock("./store/desktop-store.js", () => ({
  rootStore: mocks.rootStore,
}));

vi.mock("../cs-bridge/customer-service-cloud-events.js", () => ({
  registerCustomerServiceCloudEvents: mocks.registerCustomerServiceCloudEvents,
}));

vi.mock("../affiliate/affiliate-work-item-actuator.js", () => ({
  handleAffiliateWorkItemChanged: mocks.handleAffiliateWorkItemChanged,
}));

vi.mock("../logs/upload-current-log.js", () => ({
  uploadCurrentLog: mocks.uploadCurrentLog,
}));

describe("setupAuth backend subscription forwarding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.rootStore.authBootstrap = observable({ status: "ready" });
    mocks.authSessionLoadFromKeychain.mockResolvedValue(undefined);
    mocks.cloudGraphql.mockResolvedValue({ adsAdvertisers: [], adsStoreAccesses: [] });
    mocks.uploadCurrentLog.mockResolvedValue({});
    mocks.handleAffiliateWorkItemChanged.mockResolvedValue(undefined);
    mocks.backendSubscriptionInstances.length = 0;
    for (const key of Object.keys(mocks.callbacks)) {
      delete mocks.callbacks[key];
    }
  });

  it("forwards affiliate outreach account connection events to the Panel SSE bus", async () => {
    const { setupAuth } = await import("./auth-runtime.js");
    const broadcastEvent = vi.fn();
    const payload = {
      channel: "EMAIL",
      accountId: "email-1",
      displayName: "Seller Outlook",
      address: "seller@example.com",
    };

    await setupAuth({
      secretStore: {
        get: vi.fn().mockResolvedValue(null),
        set: vi.fn().mockResolvedValue(undefined),
        delete: vi.fn().mockResolvedValue(undefined),
        listKeys: vi.fn().mockResolvedValue([]),
      },
      locale: "en-US",
      getUiLocale: () => "zh-CN",
      deviceId: "device-1",
      appVersion: "1.0.0-test",
      proxyFetch: vi.fn(),
      broadcastEvent,
      runsBusinessServices: true,
      closeoutBuild: false,
      onShopAuthorized: vi.fn().mockResolvedValue(undefined),
    });

    expect(mocks.authSessionLoadFromKeychain).toHaveBeenCalledTimes(1);
    expect(mocks.callbacks.affiliateOutreachAccountConnected).toBeTypeOf("function");

    mocks.callbacks.affiliateOutreachAccountConnected(payload);

    expect(broadcastEvent).toHaveBeenCalledWith("affiliate-outreach-account-connected", payload);
    const change = { creatorRelationshipId: "public-creator", shopIds: ["shop-1"] };
    mocks.callbacks.affiliateWorkbenchChanged(change);
    expect(broadcastEvent).toHaveBeenCalledWith("affiliate-workbench-changed", change);
    expect(mocks.handleAffiliateWorkItemChanged).not.toHaveBeenCalled();
  });

  it("subscribes to this device's closeout commands and hands them to the closeout service", async () => {
    const { setupAuth } = await import("./auth-runtime.js");
    const { closeout, backendSubscription } = (await setupAuth({
      secretStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn(), listKeys: vi.fn() },
      locale: "en-US",
      getUiLocale: () => "en-US",
      deviceId: "device-9",
      appVersion: "test",
      proxyFetch: vi.fn(),
      broadcastEvent: vi.fn(),
      runsBusinessServices: true,
      closeoutBuild: true,
      onShopAuthorized: vi.fn().mockResolvedValue(undefined),
    })) as any;
    expect(backendSubscription.subscribeToDesktopCloseoutCommands).toHaveBeenCalledWith(
      "device-9",
      expect.any(Function),
    );
    const handle = vi.spyOn(closeout, "handleReleaseCommand").mockResolvedValue(undefined);
    const command = { requestId: "r1", kind: "RELEASE_CHANNELS", channelAccountIds: [], issuedAt: "x" };
    mocks.callbacks.desktopCloseoutCommand(command);
    expect(handle).toHaveBeenCalledWith(command);
  });

  it("coalesces Ads sync notifications and applies only the requested account delta", async () => {
    const { setupAuth } = await import("./auth-runtime.js");
    let finish!: (value: Record<string, unknown>) => void;
    mocks.cloudGraphql.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const broadcastEvent = vi.fn();
    await setupAuth({
      secretStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn(), listKeys: vi.fn() },
      locale: "en-US",
      getUiLocale: () => "en-US",
      deviceId: "device",
      appVersion: "test",
      proxyFetch: vi.fn(),
      broadcastEvent,
      runsBusinessServices: true,
      closeoutBuild: false,
      onShopAuthorized: vi.fn().mockResolvedValue(undefined),
    });
    const payload = { platform: "TIKTOK_ADS", advertiserIds: ["ads-1"], advertiserCount: 1 };
    for (let i = 0; i < 100; i++) mocks.callbacks.adsOAuthComplete(payload);
    expect(mocks.cloudGraphql).toHaveBeenCalledTimes(1);
    finish({ adsAdvertisers: [{ id: "ads-1" }], adsStoreAccesses: [] });
    await vi.waitFor(() => expect(mocks.cloudGraphql).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(broadcastEvent).toHaveBeenCalledTimes(2));
    expect(mocks.cloudGraphql).toHaveBeenCalledWith(
      expect.stringContaining("query AdsEntityDelta"),
      { ids: ["ads-1"] },
    );
    expect(mocks.rootStore.applyAdsEntityDelta).toHaveBeenCalledWith(["ads-1"], {
      adsAdvertisers: [{ id: "ads-1" }],
      adsStoreAccesses: [],
    });
    expect(mocks.rootStore.ingestGraphQLResponse).not.toHaveBeenCalled();
  });

  it("waits for full bootstrap, and cancels the old account's wait on session changes", async () => {
    const { setupAuth } = await import("./auth-runtime.js");
    mocks.rootStore.authBootstrap = observable({ status: "loading" });
    const broadcastEvent = vi.fn();
    await setupAuth({
      secretStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn(), listKeys: vi.fn() },
      locale: "en-US",
      getUiLocale: () => "en-US",
      deviceId: "device",
      appVersion: "test",
      proxyFetch: vi.fn(),
      broadcastEvent,
      runsBusinessServices: true,
      closeoutBuild: false,
      onShopAuthorized: vi.fn().mockResolvedValue(undefined),
    });
    const payload = { platform: "TIKTOK_ADS", advertiserIds: ["old"], advertiserCount: 1 };
    mocks.callbacks.adsOAuthComplete(payload);
    expect(mocks.cloudGraphql).not.toHaveBeenCalled();
    mocks.callbacks.adsCredentialsChanged({ reason: "sign_in" });
    mocks.callbacks.adsOAuthComplete({ ...payload, advertiserIds: ["new"] });
    runInAction(() => {
      mocks.rootStore.authBootstrap.status = "ready";
    });
    await vi.waitFor(() => expect(broadcastEvent).toHaveBeenCalledTimes(1));
    expect(mocks.cloudGraphql).toHaveBeenCalledTimes(1);
    expect(mocks.cloudGraphql).toHaveBeenCalledWith(expect.any(String), { ids: ["new"] });
    expect(mocks.rootStore.applyAdsEntityDelta).toHaveBeenCalledWith(["new"], expect.any(Object));
  });

  it("re-syncs the cloud LLM provider when a shop authorization completes", async () => {
    const { setupAuth } = await import("./auth-runtime.js");
    const broadcastEvent = vi.fn();
    const onShopAuthorized = vi.fn().mockResolvedValue(undefined);
    const user = { userId: "user-1" };
    mocks.authSessionGetCachedUser.mockReturnValue(user);
    await setupAuth({
      secretStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn(), listKeys: vi.fn() },
      locale: "en-US",
      getUiLocale: () => "en-US",
      deviceId: "device",
      appVersion: "test",
      proxyFetch: vi.fn(),
      broadcastEvent,
      runsBusinessServices: true,
      closeoutBuild: false,
      onShopAuthorized,
    });
    const payload = { shopId: "shop-1", shopName: "Shop", platform: "tiktok_shop", shops: [{ id: "shop-1" }] };

    mocks.callbacks.oauthComplete(payload);

    expect(mocks.rootStore.upsertShopsFromGraphQL).toHaveBeenCalledWith(payload.shops, "oauth-complete");
    expect(onShopAuthorized).toHaveBeenCalledWith(user);
    expect(broadcastEvent).toHaveBeenCalledWith("oauth-complete", payload);
  });

  it("does not re-sync the cloud LLM provider for a failed authorization or a signed-out session", async () => {
    const { setupAuth } = await import("./auth-runtime.js");
    const onShopAuthorized = vi.fn().mockResolvedValue(undefined);
    mocks.authSessionGetCachedUser.mockReturnValue(null);
    await setupAuth({
      secretStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn(), listKeys: vi.fn() },
      locale: "en-US",
      getUiLocale: () => "en-US",
      deviceId: "device",
      appVersion: "test",
      proxyFetch: vi.fn(),
      broadcastEvent: vi.fn(),
      runsBusinessServices: true,
      closeoutBuild: false,
      onShopAuthorized,
    });

    mocks.callbacks.oauthComplete({ shopId: "", shopName: "", platform: "tiktok_shop", shops: [] });
    mocks.callbacks.oauthComplete({
      shopId: "shop-1",
      shopName: "Shop",
      platform: "tiktok_shop",
      shops: [{ id: "shop-1" }],
    });

    expect(onShopAuthorized).not.toHaveBeenCalled();
  });

  it("logs a malformed Affiliate dispatch without losing subsequent subscription notifications", async () => {
    const { setupAuth } = await import("./auth-runtime.js");
    await setupAuth({
      secretStore: {
        get: vi.fn().mockResolvedValue(null),
        set: vi.fn(),
        delete: vi.fn(),
        listKeys: vi.fn().mockResolvedValue([]),
      },
      locale: "en-US",
      getUiLocale: () => "en-US",
      deviceId: "device-1",
      appVersion: "1.0.0-test",
      proxyFetch: vi.fn(),
      broadcastEvent: vi.fn(),
      runsBusinessServices: true,
      closeoutBuild: false,
      onShopAuthorized: vi.fn().mockResolvedValue(undefined),
    });
    const error = new Error("Affiliate dispatch missing agendaItemsSnapshotId");
    mocks.handleAffiliateWorkItemChanged.mockRejectedValueOnce(error);
    mocks.callbacks.affiliateWorkItemChanged({ creatorRelationshipId: "relationship-1" });
    await vi.waitFor(() =>
      expect(mocks.logError).toHaveBeenCalledWith(
        "Failed to handle Affiliate dispatch for relationship-1",
        error,
      ),
    );
    mocks.callbacks.affiliateWorkItemChanged({ creatorRelationshipId: "relationship-2" });
    expect(mocks.handleAffiliateWorkItemChanged).toHaveBeenCalledTimes(2);
  });

  describe("business services (ADR-134 hard cutover)", () => {
    const setupDeps = (runsBusinessServices: boolean, closeoutBuild = !runsBusinessServices) => ({
      secretStore: { get: vi.fn(), set: vi.fn(), delete: vi.fn(), listKeys: vi.fn() },
      locale: "en-US",
      getUiLocale: () => "en-US",
      deviceId: "device-1",
      appVersion: "1.9.70",
      proxyFetch: vi.fn(),
      broadcastEvent: vi.fn(),
      runsBusinessServices,
      closeoutBuild,
      onShopAuthorized: vi.fn().mockResolvedValue(undefined),
    });

    it("registers no customer-service or Affiliate subscription, dispatch or sweep on the closeout build", async () => {
      const { setupAuth } = await import("./auth-runtime.js");
      const { startAffiliateUnknownSenderIdentificationSweep } = await import(
        "../affiliate/affiliate-unknown-sender-actuator.js"
      );
      const { catchUpAffiliateEscalationNotifications } = await import(
        "../affiliate/affiliate-escalation-notification-actuator.js"
      );
      const { backendSubscription } = (await setupAuth(setupDeps(false))) as any;

      expect(mocks.registerCustomerServiceCloudEvents).not.toHaveBeenCalled();
      expect(backendSubscription.subscribeToAffiliateWorkItemChanges).not.toHaveBeenCalled();
      expect(backendSubscription.subscribeToAffiliateActionProposalChanges).not.toHaveBeenCalled();
      expect(backendSubscription.subscribeToAffiliateWorkbenchChanges).not.toHaveBeenCalled();
      expect(backendSubscription.subscribeToAffiliateEscalationChanges).not.toHaveBeenCalled();
      expect(
        backendSubscription.subscribeToAffiliateUnknownSenderIdentificationChanges,
      ).not.toHaveBeenCalled();
      expect(startAffiliateUnknownSenderIdentificationSweep).not.toHaveBeenCalled();
      expect(catchUpAffiliateEscalationNotifications).not.toHaveBeenCalled();
    });

    it("still carries what the migration needs: sign-in, shop sync and the operator release command", async () => {
      const { setupAuth } = await import("./auth-runtime.js");
      const { backendSubscription, closeout } = (await setupAuth(setupDeps(false))) as any;

      expect(mocks.setAuthSession).toHaveBeenCalledTimes(1);
      expect(closeout).toBeDefined();
      expect(backendSubscription.subscribeToDesktopCloseoutCommands).toHaveBeenCalledTimes(1);
      expect(backendSubscription.subscribeToOAuthComplete).toHaveBeenCalledTimes(1);
      expect(backendSubscription.subscribeToShopUpdated).toHaveBeenCalledTimes(1);
    });

    it("registers them on a build that runs business services", async () => {
      const { setupAuth } = await import("./auth-runtime.js");
      const { startAffiliateUnknownSenderIdentificationSweep } = await import(
        "../affiliate/affiliate-unknown-sender-actuator.js"
      );
      const { backendSubscription } = (await setupAuth(setupDeps(true))) as any;

      expect(mocks.registerCustomerServiceCloudEvents).toHaveBeenCalledTimes(1);
      expect(backendSubscription.subscribeToAffiliateWorkItemChanges).toHaveBeenCalledTimes(1);
      expect(startAffiliateUnknownSenderIdentificationSweep).toHaveBeenCalledTimes(1);
    });

    it("gives the Desktop version to every backend client it creates", async () => {
      const { setupAuth } = await import("./auth-runtime.js");
      const { AuthSessionManager } = await import("../auth/session.js");
      const { BackendSubscriptionClient } = await import("../cloud/backend-subscription-client.js");
      const deps = setupDeps(false);
      await setupAuth(deps);

      expect(AuthSessionManager).toHaveBeenCalledWith(deps.secretStore, "en-US", deps.proxyFetch, "1.9.70", true);
      expect(BackendSubscriptionClient).toHaveBeenCalledWith("en-US", "device-1", "1.9.70", true);
    });

    it("starts the closeout gate on the closeout build only", async () => {
      const { setupAuth } = await import("./auth-runtime.js");
      const { runtimeStatusStore } = await import("./store/runtime-status-store.js");
      const { backendSubscription } = (await setupAuth(setupDeps(false, true))) as any;
      expect(runtimeStatusStore.setCloseoutEnabled).toHaveBeenCalledWith(true);
      expect(backendSubscription.subscribeToDesktopCloseoutCommands).toHaveBeenCalledTimes(1);
    });

    it("leaves the closeout gate off on a normal build: no gate, no command subscription, services run", async () => {
      const { setupAuth } = await import("./auth-runtime.js");
      const { runtimeStatusStore } = await import("./store/runtime-status-store.js");
      const { backendSubscription, closeout } = (await setupAuth(setupDeps(true, false))) as any;
      expect(closeout).toBeDefined();
      expect(runtimeStatusStore.setCloseoutEnabled).not.toHaveBeenCalled();
      expect(backendSubscription.subscribeToDesktopCloseoutCommands).not.toHaveBeenCalled();
      expect(mocks.registerCustomerServiceCloudEvents).toHaveBeenCalledTimes(1);
    });

    it("passes the closeout switch to the clients so a normal build sends no version header", async () => {
      const { setupAuth } = await import("./auth-runtime.js");
      const { AuthSessionManager } = await import("../auth/session.js");
      const { BackendSubscriptionClient } = await import("../cloud/backend-subscription-client.js");
      await setupAuth(setupDeps(true, false));
      expect(AuthSessionManager).toHaveBeenLastCalledWith(expect.anything(), "en-US", expect.anything(), "1.9.70", false);
      expect(BackendSubscriptionClient).toHaveBeenLastCalledWith("en-US", "device-1", "1.9.70", false);
    });
  });
});
