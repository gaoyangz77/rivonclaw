import * as GQL from "../generated/graphql.js";
import { types, type Instance } from "mobx-state-tree";
import { assembleCsPrompt } from "../prompts/cs-prompt.js";

export type CustomerServiceDeviceAssignment = "unassigned" | "current_device" | "other_device";

const CsAfterSaleDecisionModeProp = types.optional(
  types.enumeration<GQL.CsAfterSaleDecisionMode>(
    "CsAfterSaleDecisionMode",
    Object.values(GQL.CsAfterSaleDecisionMode),
  ),
  GQL.CsAfterSaleDecisionMode.HumanApproval,
);

export const CustomerServiceConfigModel = types
  .model("CustomerServiceConfig", {
    enabled: types.optional(types.boolean, false),
    unpaidOrderReachoutEnabled: types.optional(types.boolean, false),
    /**
     * Whether the AI may decide after-sale requests (approve or reject refunds, returns and
     * cancellations). On unless a shop says otherwise; the backend reports it on every shop.
     */
    aiAfterSaleDecisionsEnabled: types.optional(types.boolean, true),
    /**
     * Who decides each kind of after-sale request (ADR-167). The backend reports it on every shop;
     * the default only fills a partial response and is the new-account default (a person approves).
     */
    afterSaleDecisionModes: types.optional(
      types.model("CsAfterSaleDecisionModes", {
        cancellation: CsAfterSaleDecisionModeProp,
        returnOrReplacement: CsAfterSaleDecisionModeProp,
        refundOnly: CsAfterSaleDecisionModeProp,
      }),
      {},
    ),
    pickupReminderEnabled: types.optional(types.boolean, false),
    deliveryFailureReminderEnabled: types.optional(types.boolean, false),
    /** ADR-179: absent reads as on; off skips only the review request at close-out. */
    closeOutReviewRequestEnabled: types.optional(types.boolean, true),
    messageAutoTranslation: types.optional(
      types.enumeration<GQL.CustomerServiceMessageAutoTranslation>(
        "CustomerServiceMessageAutoTranslation",
        Object.values(GQL.CustomerServiceMessageAutoTranslation),
      ),
      GQL.CustomerServiceMessageAutoTranslation.Off,
    ),
    unpaidOrderReachoutStages: types.optional(
      types.array(
        types.model("UnpaidOrderReachoutStage", {
          id: types.identifier,
          enabled: types.optional(types.boolean, true),
          delayMinutes: types.number,
          messageTemplate: types.string,
        }),
      ),
      [],
    ),
    unpaidOrderReachoutExperiment: types.optional(
      types.model("UnpaidOrderReachoutExperiment", {
        enabled: types.optional(types.boolean, false),
        holdoutPercent: types.optional(types.number, 5),
        experimentId: types.maybeNull(types.string),
        startedAt: types.maybeNull(types.string),
      }),
      {},
    ),
    businessPrompt: types.optional(types.maybeNull(types.string), null),
    /** The seller's refund, return and cancellation rules (ADR-146 amendment 2); null until the backend reports them. */
    afterSaleRules: types.optional(types.maybeNull(types.string), null),
    csDeviceId: types.maybeNull(types.string),
    /** Which runner serves this service (GQL.ServiceExecutor); null until the backend reports it. */
    executor: types.optional(types.maybeNull(types.string), null),
    escalationChannelId: types.maybeNull(types.string),
    escalationRecipientId: types.maybeNull(types.string),
    runProfileId: types.maybeNull(types.string),
    /**
     * Platform-managed CS system prompt, embedded on every shop response by
     * the backend (see `CustomerServiceSettings.platformSystemPrompt` virtual
     * getter). Same value for every shop on a given backend version; carried
     * per-shop so Panel MST / Desktop cs-bridge can assemble the final prompt
     * from `self`-props only — no root-store lookup, no separate singleton.
     *
     * Null until the first `shops` query / subscription payload arrives, or
     * when the backend has no platform prompt configured.
     */
    platformSystemPrompt: types.maybeNull(types.string),
    reviewOptimization: types.optional(
      types.model("ReviewOptimizationConfig", {
        enabled: types.optional(types.boolean, false),
        badReviewReachout: types.optional(
          types.model("BadReviewReachoutConfig", {
            enabled: types.optional(types.boolean, false),
            mode: types.optional(
              types.enumeration<GQL.BadReviewFollowUpMode>(
                "BadReviewFollowUpMode",
                Object.values(GQL.BadReviewFollowUpMode),
              ),
              GQL.BadReviewFollowUpMode.Ai,
            ),
            stars: types.optional(types.number, 3),
            recentDays: types.optional(types.number, 7),
            maxAttempts: types.optional(types.number, 3),
          }),
          {},
        ),
      }),
      {},
    ),
  })
  .views((self) => ({
    /**
     * Fully assembled CS system prompt: platform prompt + business prompt.
     *
     * Resolved purely from this model's own props — no `getRoot`, no cross
     * entity lookup. Returns `null` when CS is disabled for the shop or when
     * the platform prompt is missing (either CS is turned off or the shop
     * payload has not arrived yet); consumers must treat `null` as
     * "not ready".
     */
    get assembledPrompt(): string | null {
      if (!self.enabled) return null;
      return assembleCsPrompt({
        platformSystemPrompt: self.platformSystemPrompt,
        businessPrompt: self.businessPrompt,
      });
    },
  }));

export const WmsSettingsModel = types.model("WmsSettings", {
  enabled: types.optional(types.boolean, false),
});

export const AffiliateDecisionThresholdsConfigModel = types.model(
  "AffiliateDecisionThresholdsConfig",
  {
    minExpectedSalesUnits: types.maybeNull(types.number),
  },
);

export const AffiliateSamplePerformanceFollowUpStageConfigModel = types.model(
  "AffiliateSamplePerformanceFollowUpStageConfig",
  {
    id: types.identifier,
    delayDays: types.number,
  },
);

export const AffiliateSamplePerformanceFollowUpConfigModel = types.model(
  "AffiliateSamplePerformanceFollowUpConfig",
  {
    enabled: types.boolean,
    lowOrderThreshold: types.maybeNull(types.number),
    stages: types.array(AffiliateSamplePerformanceFollowUpStageConfigModel),
    revision: types.number,
    updatedAt: types.string,
  },
);

export const AffiliateServiceConfigModel = types.model("AffiliateServiceConfig", {
  enabled: types.optional(types.boolean, false),
  /** The kinds of creator work the switch does not cover (ADR-175); empty means all three are on. */
  disabledScopes: types.optional(
    types.array(
      types.enumeration<GQL.AffiliateAiScope>("AffiliateAiScope", Object.values(GQL.AffiliateAiScope)),
    ),
    [],
  ),
  /** Follow-up messages for a content video go out without review (ADR-181); it counts only while the follow-up scope is on. */
  contentFollowUpDirectSend: types.optional(types.boolean, false),
  deviceId: types.maybeNull(types.string),
  /** Which runner serves this service (GQL.ServiceExecutor); null until the backend reports it. */
  executor: types.optional(types.maybeNull(types.string), null),
  runProfileId: types.maybeNull(types.string),
  businessPrompt: types.maybeNull(types.string),
  /** Instructions for reviewing sample applications (ADR-143); the sample review rules are compiled from it. */
  sampleReviewInstructions: types.maybeNull(types.string),
  campaignDailyCreatorOutreachLimit: types.maybeNull(types.number),
  campaignDailyCreatorOutreachLimitRevision: types.optional(types.number, 0),
  campaignDailyCreatorOutreachLimitUpdatedAt: types.maybeNull(types.string),
  decisionThresholds: types.maybeNull(AffiliateDecisionThresholdsConfigModel),
  samplePerformanceFollowUp: types.maybeNull(AffiliateSamplePerformanceFollowUpConfigModel),
});

export const ShopServiceConfigModel = types.model("ShopServiceConfig", {
  customerService: types.maybeNull(CustomerServiceConfigModel),
  wms: types.optional(types.maybeNull(WmsSettingsModel), null),
  affiliateService: types.optional(types.maybeNull(AffiliateServiceConfigModel), null),
});

/** One extra TikTok app a shop holds (or could hold) next to its main authorization (ADR-176). */
export const ShopSupplementaryAuthorizationModel = types.model("ShopSupplementaryAuthorization", {
  features: types.array(
    types.enumeration<GQL.PlatformAppFeature>(
      "PlatformAppFeature",
      Object.values(GQL.PlatformAppFeature),
    ),
  ),
  status: types.enumeration<GQL.ShopSupplementaryAuthorizationStatus>(
    "ShopSupplementaryAuthorizationStatus",
    Object.values(GQL.ShopSupplementaryAuthorizationStatus),
  ),
  authorizedAt: types.maybeNull(types.string),
  expiresAt: types.maybeNull(types.string),
});

export const ShopModel = types
  .model("Shop", {
    id: types.identifier,
    userId: types.optional(types.string, ""),
    platform: types.string,
    platformAppId: types.optional(types.string, ""),
    platformShopId: types.string,
    collectionKey: types.optional(types.string, ""),
    shopName: types.string,
    shopCode: types.optional(types.maybeNull(types.string), null),
    alias: types.optional(types.maybeNull(types.string), null),
    authStatus: types.optional(types.string, ""),
    promotionPriceAccess: types.optional(types.string, ""),
    region: types.optional(types.maybeNull(types.string), null),
    timezone: types.optional(types.maybeNull(types.string), null),
    accessTokenExpiresAt: types.maybeNull(types.string),
    refreshTokenExpiresAt: types.maybeNull(types.string),
    services: types.maybeNull(ShopServiceConfigModel),
    supplementaryAuthorizations: types.optional(
      types.array(ShopSupplementaryAuthorizationModel),
      [],
    ),
  })
  .views((self) => ({
    customerServiceDeviceAssignment(
      deviceId: string | null | undefined,
    ): CustomerServiceDeviceAssignment {
      const assignedDeviceId = self.services?.customerService?.csDeviceId?.trim();
      if (!assignedDeviceId) return "unassigned";

      const currentDeviceId = deviceId?.trim();
      return currentDeviceId && assignedDeviceId === currentDeviceId
        ? "current_device"
        : "other_device";
    },
    handlesCustomerServiceOnDevice(deviceId: string | null | undefined): boolean {
      if (!deviceId) return false;
      const cs = self.services?.customerService;
      return !!(cs?.enabled && cs.csDeviceId === deviceId);
    },
  }));

export interface Shop extends Instance<typeof ShopModel> {}
export interface CustomerServiceConfig extends Instance<typeof CustomerServiceConfigModel> {}
export interface WmsSettings extends Instance<typeof WmsSettingsModel> {}
export interface AffiliateDecisionThresholdsConfig extends Instance<
  typeof AffiliateDecisionThresholdsConfigModel
> {}
export interface AffiliateSamplePerformanceFollowUpStageConfig extends Instance<
  typeof AffiliateSamplePerformanceFollowUpStageConfigModel
> {}
export interface AffiliateSamplePerformanceFollowUpConfig extends Instance<
  typeof AffiliateSamplePerformanceFollowUpConfigModel
> {}
export interface AffiliateServiceConfig extends Instance<typeof AffiliateServiceConfigModel> {}
export interface ShopSupplementaryAuthorization extends Instance<
  typeof ShopSupplementaryAuthorizationModel
> {}
export interface ShopServiceConfig extends Instance<typeof ShopServiceConfigModel> {}
