import { flow, getEnv, getRoot, types } from "mobx-state-tree";
import type { GQL } from "@rivonclaw/core";
import {
  ShopModel as ShopModelBase,
  shopSettingSourceOf,
  type ShopSettingSource,
} from "@rivonclaw/core/models";
import {
  UPDATE_SHOP_MUTATION,
  DELETE_SHOP_MUTATION,
  ECOMMERCE_UPDATE_SHOP_MUTATION,
  ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION,
} from "../../api/shops-queries.js";
import type { PanelStoreEnv } from "../types.js";

export interface ChannelAccountForRouting {
  channelId: string;
  accountId: string;
  config: Record<string, unknown>;
  status?: {
    hasContextToken?: boolean | null;
  };
}

/** The customer-service fields behind the plan-gated features (ADR-136 §4): unpaid-order reminders, logistics reminders, bad-review follow-up. */
const PLAN_GATED_CUSTOMER_SERVICE_FIELDS = [
  "unpaidOrderReachoutEnabled",
  "unpaidOrderReachoutStages",
  "pickupReminderEnabled",
  "deliveryFailureReminderEnabled",
  "reviewOptimization",
];

function touchesPlanGatedSetting(input: ShopUpdateInput): boolean {
  const customerService = input.services?.customerService;
  return (
    customerService !== undefined &&
    PLAN_GATED_CUSTOMER_SERVICE_FIELDS.some((field) => field in customerService)
  );
}

export type CustomerServiceRoutingIssue = "invalid_channel" | "missing_context_token";

interface ShopUpdateInput {
  shopName?: string;
  alias?: string;
  authStatus?: string;
  region?: string;
  services?: {
    customerService?: {
      enabled?: boolean;
      unpaidOrderReachoutEnabled?: boolean;
      unpaidOrderReachoutStages?: Array<{
        id?: string | null;
        enabled: boolean;
        delayMinutes: number;
        messageTemplate?: string | null;
      }>;
      unpaidOrderReachoutExperiment?: {
        enabled?: boolean;
        holdoutPercent?: number;
      };
      businessPrompt?: string | null;
      afterSaleRules?: string | null;
      csDeviceId?: string | null;
      escalationChannelId?: string | null;
      escalationRecipientId?: string | null;
      reviewOptimization?: {
        enabled?: boolean;
        badReviewReachout?: {
          enabled?: boolean;
          mode?: GQL.BadReviewFollowUpMode;
          stars?: number;
          recentDays?: number;
          maxAttempts?: number;
        };
      } | null;
    };
    wms?: {
      enabled?: boolean | null;
    };
    affiliateService?: {
      enabled?: boolean;
      deviceId?: string | null;
      businessPrompt?: string | null;
      sampleReviewInstructions?: string | null;
      campaignDailyCreatorOutreachLimit?: number;
      decisionThresholds?: {
        minExpectedSalesUnits?: number | null;
      } | null;
      samplePerformanceFollowUp?: {
        enabled?: boolean;
        lowOrderThreshold?: number | null;
        stages?: Array<{ id: string; delayDays: number }>;
      } | null;
    };
  };
}

/**
 * Seeded onto a shop the first time Affiliate service is switched on, so the
 * Affiliate Agent always has a shop reference to compare expected sales
 * against. Shops that already carry a threshold keep the operator's value.
 */
const DEFAULT_MIN_EXPECTED_SALES_UNITS = 1;

function requiredDeviceId(deviceId: string | null | undefined): string {
  const normalized = deviceId?.trim();
  if (!normalized) {
    throw new Error("Current device ID is unavailable. Please try again after the app is ready.");
  }
  return normalized;
}

/**
 * What switching Affiliate service on writes onto a shop beyond `enabled`:
 * the expected-sales threshold the Affiliate Agent compares against, only
 * when the shop has none yet. Shared by the
 * Desktop path (which also binds a device) and the backend path.
 */
export function affiliateEnableDefaults(
  affiliateService: { decisionThresholds?: { minExpectedSalesUnits?: number | null } | null } | null | undefined,
  options: { keepThresholds?: boolean } = {},
) {
  const existingMinExpectedSalesUnits = affiliateService?.decisionThresholds?.minExpectedSalesUnits;
  // `keepThresholds`: the shop follows an account setting for the threshold, and a write of its own
  // value would take it out of that setting.
  return typeof existingMinExpectedSalesUnits !== "number" && !options.keepThresholds
    ? { decisionThresholds: { minExpectedSalesUnits: DEFAULT_MIN_EXPECTED_SALES_UNITS } }
    : {};
}

/**
 * The Panel's shop: the shared shop plus where each setting group gets its value from (ADR-139).
 * A Panel-only property, not a core one: Desktop's store does not hold it, and Desktop's shop
 * documents (core `cloud-documents`) do not select it. Only the Panel's shop documents do; the
 * ingestion keeps the stored value when another document answers without it.
 *
 * A frozen list, replaced whole: an event-stream patch that arrives after the Panel has applied
 * the same response is a plain replace of this one field, never a patch into a child that is gone.
 * Empty means nothing is recorded, which is OWN for every group.
 */
export const ShopModel = ShopModelBase.props({
  settingSources: types.optional(types.frozen<ShopSettingSource[]>(), []),
})
  .views((self) => ({
    /** This shop's source of a setting group; OWN when none is recorded. */
    settingSource(group: GQL.ShopSettingGroup): ShopSettingSource {
      return shopSettingSourceOf(self.settingSources, group);
    },
  }))
  .views((self) => ({
  getCustomerServiceRoutingIssue(params: {
    currentDeviceId: string | null;
    channelAccounts: readonly ChannelAccountForRouting[];
  }): CustomerServiceRoutingIssue | null {
    const cs = self.services?.customerService;
    if (!cs?.enabled || !self.handlesCustomerServiceOnDevice(params.currentDeviceId)) return null;

    const escalationChannelId = cs.escalationChannelId?.trim();
    if (!escalationChannelId) return null;

    const colonIdx = escalationChannelId.indexOf(":");
    if (colonIdx <= 0 || colonIdx === escalationChannelId.length - 1) return "invalid_channel";

    const channelId = escalationChannelId.slice(0, colonIdx);
    const accountId = escalationChannelId.slice(colonIdx + 1);
    const account = params.channelAccounts.find(
      (candidate) => candidate.channelId === channelId && candidate.accountId === accountId,
    );
    if (!account) return "invalid_channel";

    return null;
  },
})).actions((self) => {
  const client = () => getEnv<PanelStoreEnv>(self).apolloClient;
  const updateShop = async (input: ShopUpdateInput) => {
    const result = await client().mutate<{ updateShop: unknown }>({
      mutation: UPDATE_SHOP_MUTATION,
      variables: { id: self.id, input },
    });
    return result.data!.updateShop;
  };

  /** Assigns the runner unless the backend already serves this service. */
  const assignToBackend = async (service: "CUSTOMER_SERVICE" | "AFFILIATE") => {
    const executor =
      service === "CUSTOMER_SERVICE"
        ? self.services?.customerService?.executor
        : self.services?.affiliateService?.executor;
    if (executor === "BACKEND") return;
    await client().mutate({
      mutation: ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION,
      variables: { shopId: self.id, service },
    });
  };

  return {
    update: flow(function* (input: ShopUpdateInput) {
      // The root outlives this shop node, which a refresh can replace while the request is in flight.
      const root = getRoot(self) as unknown as { copilotPlan: { refreshStatus(): Promise<void> } };
      const updated = yield updateShop(input);
      if (touchesPlanGatedSetting(input)) {
        // The write has succeeded; a failed status read must not fail it. It keeps the "paused"
        // banner from naming a feature the seller just turned off.
        try {
          yield root.copilotPlan.refreshStatus();
        } catch (error) {
          console.error("[copilot-plan] could not refresh the plan status after a shop update", error);
        }
      }
      return updated;
    }),

    setCustomerServiceEnabled: flow(function* (enabled: boolean, currentDeviceId?: string | null) {
      const existingDeviceId = self.services?.customerService?.csDeviceId?.trim();
      return yield updateShop({
        services: {
          customerService: {
            enabled,
            ...(enabled && !existingDeviceId
              ? { csDeviceId: requiredDeviceId(currentDeviceId) }
              : {}),
          },
        },
      });
    }),

    bindCustomerServiceToDevice: flow(function* (deviceId: string) {
      return yield updateShop({
        services: { customerService: { csDeviceId: requiredDeviceId(deviceId) } },
      });
    }),

    unbindCustomerServiceFromDevice: flow(function* () {
      return yield updateShop({
        services: { customerService: { csDeviceId: "" } },
      });
    }),

    setAffiliateServiceEnabled: flow(function* (enabled: boolean, currentDeviceId?: string | null) {
      const affiliateService = self.services?.affiliateService;
      const existingDeviceId = affiliateService?.deviceId?.trim();
      return yield updateShop({
        services: {
          affiliateService: {
            enabled,
            ...(enabled ? affiliateEnableDefaults(affiliateService) : {}),
            ...(enabled && !existingDeviceId
              ? { deviceId: requiredDeviceId(currentDeviceId) }
              : {}),
          },
        },
      });
    }),

    /**
     * Web host: have the backend runner serve this shop's customer service
     * (skipped when it already does), then switch it on. The assign call only
     * picks the runner; no device is involved. Both results reach the entity store through the host's
     * GraphQL result ingestion, the same path `update` relies on.
     */
    enableCustomerServiceOnBackend: flow(function* () {
      yield assignToBackend("CUSTOMER_SERVICE");
      return yield updateShop({ services: { customerService: { enabled: true } } });
    }),

    /** Web host: the Affiliate counterpart of `enableCustomerServiceOnBackend`. */
    enableAffiliateServiceOnBackend: flow(function* () {
      // Read before the await: the assign call does not touch these fields.
      const defaults = affiliateEnableDefaults(self.services?.affiliateService);
      yield assignToBackend("AFFILIATE");
      return yield updateShop({
        services: {
          affiliateService: {
            enabled: true,
            ...defaults,
          },
        },
      });
    }),

    bindAffiliateServiceToDevice: flow(function* (deviceId: string) {
      return yield updateShop({
        services: { affiliateService: { deviceId: requiredDeviceId(deviceId) } },
      });
    }),

    unbindAffiliateServiceFromDevice: flow(function* () {
      return yield updateShop({
        services: { affiliateService: { deviceId: "" } },
      });
    }),

    updateAlias: flow(function* (alias: string) {
      const result = yield client().mutate({
        mutation: ECOMMERCE_UPDATE_SHOP_MUTATION,
        variables: { shopId: self.id, alias },
      });
      return result.data!.ecommerceUpdateShop;
    }),

    delete: flow(function* () {
      const result = yield client().mutate({
        mutation: DELETE_SHOP_MUTATION,
        variables: { id: self.id },
      });
      if (result.data?.deleteShop !== true) {
        throw new Error("Shop disconnect was not accepted by the server.");
      }
      // Desktop proxy removes the entity; callers refresh the authoritative shop list.
    }),
  };
});
