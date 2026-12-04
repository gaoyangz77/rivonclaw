import { createServer } from "node:http";
import { createAffiliateSettingMock } from "./mock-affiliate-settings.mjs";
import { createCopilotPlanMock } from "./mock-copilot-plans.mjs";
import {
  csGroupDefaultsFields,
  csGroupShopFields,
  csGroupSourceViews,
  applyCsShopServices,
  handleCsGroupOperation,
  startCsGroupDrain,
} from "./mock-cs-setting-groups.mjs";

const port = 3210;
const theme = process.env.WORKBENCH_REVIEW_THEME === "light" ? "light" : "dark";
const now = "2026-08-30T18:25:00.000Z";

const shop = {
  id: "shop-northstar",
  userId: "review-user",
  platform: "tiktok",
  platformAppId: "app-review",
  platformShopId: "US-NORTHSTAR-01",
  collectionKey: "review",
  shopName: "Northstar Beauty",
  alias: "Northstar US",
  authStatus: "AUTHORIZED",
  region: "US",
  accessTokenExpiresAt: null,
  // Three days out, so the sidebar's shop alert shows in the review.
  refreshTokenExpiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  services: {
    customerService: null,
    wms: null,
    affiliateService: {
      enabled: true,
      deviceId: null,
      runProfileId: null,
      businessPrompt: null,
      campaignDailyCreatorOutreachLimit: 40,
      campaignDailyCreatorOutreachLimitRevision: 1,
      campaignDailyCreatorOutreachLimitUpdatedAt: null,
      decisionThresholds: null,
    },
  },
};


// ---------------------------------------------------------------------------
// Account setting defaults and shop setting sources (ADR-139), in memory.
//
// Mirrors the backend operations the Customer Service rules page uses: the
// `shopSettingDefaults` query and `setShopSettingDefault`, `clearShopSettingDefault`,
// `adoptShopSettingDefault`, `alignShopSettingSources`, `setShopSettingSource`. A shop's
// ordinary prompt field always holds its effective value; a following shop is pending
// while its applied revision differs from the default's. The first 25 shops take a new
// value before the mutation returns and a timer applies the rest, 3 every 2 seconds, so the
// page's "still being updated" state can be seen (adopt from a "Bulk shop": 30 of the 40 hold
// one prompt, so 31 shops follow with Ember). `shop-ember` stands for a shop whose
// plan lacks the feature: it fails with PLAN_FEATURE_REQUIRED whenever it follows.
// ---------------------------------------------------------------------------

const CS_BUSINESS_PROMPT = "CS_BUSINESS_PROMPT";
const SYNC_BATCH = 25;
const DRAIN_BATCH = 3;
const DRAIN_INTERVAL_MS = 2000;
const PROMPT_MAX_LENGTH = 10_000;

const PROMPT_REFUNDS =
  "Be warm and brief. Refunds up to $15 can be offered after checking the order; escalate anything larger.";
const PROMPT_FRAGILE =
  "This shop sells fragile glassware. Always ask for photos before promising a replacement.";

// Who runs a shop's AI (ADR-141): the cloud runner, a computer, or nothing yet. Lumen and Harbor
// are served by the cloud runner; every other shop starts with its AI possibly on and nothing to
// run it, so the page's "no runner yet" note and its button can be seen.
const RUNNER_DEVICE = "backend-runner";
const runners = new Map([
  ["shop-lumen:CUSTOMER_SERVICE", RUNNER_DEVICE],
  ["shop-harbor:CUSTOMER_SERVICE", RUNNER_DEVICE],
  ["shop-lumen:AFFILIATE", RUNNER_DEVICE],
  ["shop-harbor:AFFILIATE", RUNNER_DEVICE],
]);

function runnerOf(shop, service) {
  const deviceId = runners.get(`${shop.id}:${service}`) ?? null;
  return { deviceId, executor: deviceId === RUNNER_DEVICE ? "BACKEND" : deviceId ? "DESKTOP" : "NONE" };
}

function customerServiceDocument(businessPrompt, groupFields = {}) {
  return {
    __typename: "CustomerServiceSettings",
    enabled: true,
    pickupReminderEnabled: false,
    deliveryFailureReminderEnabled: false,
    messageAutoTranslation: "OFF",
    unpaidOrderReachoutEnabled: false,
    unpaidOrderReachoutStages: [],
    unpaidOrderReachoutExperiment: { enabled: false, holdoutPercent: 5, experimentId: null, startedAt: null },
    businessPrompt,
    runProfileId: null,
    csDeviceId: null,
    executor: "NONE",
    escalationChannelId: null,
    escalationRecipientId: null,
    platformSystemPrompt: "Platform prompt.",
    reviewOptimization: null,
    ...groupFields,
  };
}

function settingShop(id, name, businessPrompt) {
  return {
    id,
    userId: "review-user",
    platform: "tiktok",
    platformAppId: "app-review",
    platformShopId: `US-${id.toUpperCase()}`,
    collectionKey: "review",
    shopName: name,
    alias: null,
    authStatus: "AUTHORIZED",
    region: "US",
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    prompt: businessPrompt,
    // group -> { mode, addition, appliedRevision, failedAt, failureCode, failureMessage }
    sources: new Map(),
  };
}

const settingShops = [
  settingShop("shop-lumen", "Lumen Home", PROMPT_REFUNDS),
  settingShop("shop-harbor", "Harbor Kitchen", PROMPT_REFUNDS),
  settingShop("shop-meadow", "Meadow Textiles", PROMPT_REFUNDS),
  settingShop("shop-ember", "Ember Candles (plan without this feature)", PROMPT_FRAGILE),
  settingShop("shop-cedar", "Cedar Outdoor", "Short answers only. Hand over to a person for any complaint."),
  ...Array.from({ length: 40 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return settingShop(
      `shop-bulk-${number}`,
      `Bulk shop ${number}`,
      index < 30 ? PROMPT_FRAGILE : `${PROMPT_FRAGILE} Store ${number} ships on Fridays.`,
    );
  }),
];

// The four structured Customer Service groups live in their own module.
startCsGroupDrain(settingShops);

let settingDefault = null;
let settingRevision = 0;
const affiliateSettings = createAffiliateSettingMock({ shops: settingShops });

function sourceOf(shop) {
  return shop.sources.get(CS_BUSINESS_PROMPT) ?? { mode: "OWN", addition: null, appliedRevision: 0 };
}

function effectivePrompt(source) {
  return source.mode === "APPEND" ? `${settingDefault.value}\n\n${source.addition ?? ""}` : settingDefault.value;
}

/** Write the default into one following shop, as ShopService.update does for a manual edit. */
function applyDefaultToShop(shop) {
  const source = sourceOf(shop);
  if (!settingDefault || source.mode === "OWN" || source.appliedRevision === settingDefault.revision) return;
  if (shop.id === "shop-ember") {
    shop.sources.set(CS_BUSINESS_PROMPT, {
      ...source,
      failedAt: new Date().toISOString(),
      failureCode: "PLAN_FEATURE_REQUIRED",
      failureMessage: "Plan does not include the feature",
    });
    return;
  }
  shop.prompt = effectivePrompt(source);
  shop.sources.set(CS_BUSINESS_PROMPT, {
    ...source,
    appliedRevision: settingDefault.revision,
    failedAt: null,
    failureCode: null,
    failureMessage: null,
  });
}

setInterval(() => {
  const pending = settingShops.filter((shop) => {
    const source = sourceOf(shop);
    return (
      settingDefault && source.mode !== "OWN" && !source.failedAt &&
      source.appliedRevision !== settingDefault.revision
    );
  });
  for (const shop of pending.slice(0, DRAIN_BATCH)) applyDefaultToShop(shop);
}, DRAIN_INTERVAL_MS).unref();

function settingError(code, message) {
  return { errors: [{ message, extensions: { code } }], data: null };
}

function defaultsDocument() {
  return {
    __typename: "ShopSettingDefaults",
    csBusinessPrompt: settingDefault
      ? { __typename: "ShopSettingTextDefault", ...settingDefault }
      : null,
    ...csGroupDefaultsFields(),
    ...affiliateSettings.defaultsFields(),
  };
}

function settingShopDocument(shop) {
  const source = sourceOf(shop);
  return {
    __typename: "Shop",
    id: shop.id,
    userId: shop.userId,
    platform: shop.platform,
    platformAppId: shop.platformAppId,
    platformShopId: shop.platformShopId,
    collectionKey: shop.collectionKey,
    shopName: shop.shopName,
    alias: shop.alias,
    authStatus: shop.authStatus,
    region: shop.region,
    timezone: null,
    timezoneSource: null,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    settingSources: [
      ...(shop.sources.size
        ? [{
            __typename: "ShopSettingSourceView",
            group: CS_BUSINESS_PROMPT,
            mode: source.mode,
            addition: source.addition ?? null,
            appliedRevision: source.appliedRevision,
            failedAt: source.failedAt ?? null,
            failureCode: source.failureCode ?? null,
            failureMessage: source.failureMessage ?? null,
          }]
        : []),
      ...csGroupSourceViews(shop),
      ...affiliateSettings.sourceViews(shop),
    ],
    services: {
      __typename: "ShopServices",
      customerService: customerServiceDocument(shop.prompt, {
        ...csGroupShopFields(shop),
        csDeviceId: runnerOf(shop, "CUSTOMER_SERVICE").deviceId,
        executor: runnerOf(shop, "CUSTOMER_SERVICE").executor,
      }),
      wms: null,
      affiliateService: affiliateSettings.serviceDocument(shop, runnerOf(shop, "AFFILIATE")),
    },
  };
}

function settingGraphQl(operationName, variables) {
  const csGroupAnswer = handleCsGroupOperation(operationName, variables, settingShops, settingShopDocument);
  if (csGroupAnswer) return csGroupAnswer;
  // The Affiliate groups answer for themselves; a Customer Service group falls through to below.
  const affiliate = affiliateSettings.graphQl(operationName, variables, settingShopDocument);
  if (affiliate) return affiliate;
  switch (operationName) {
    case "ShopSettingDefaults":
      return { data: { shopSettingDefaults: defaultsDocument() } };
    case "ViewerServiceExecutors":
      return { data: { viewerServiceExecutors: { __typename: "ViewerServiceExecutors", customerService: true, affiliate: true } } };
    case "AssignShopServiceToBackend": {
      const shop = settingShops.find((candidate) => candidate.id === variables.shopId);
      if (!shop) return settingError("SHOP_SETTING_VALUE_INVALID", "Unknown shop");
      // Ember's escalation channel is not on the web yet: the cloud runner refuses it, as the backend does.
      if (shop.id === "shop-ember") return settingError("ESCALATION_CHANNEL_NOT_ON_BACKEND", "Channel not on the backend");
      runners.set(`${shop.id}:${variables.service}`, RUNNER_DEVICE);
      return { data: { assignShopServiceToBackend: settingShopDocument(shop) } };
    }
    case "UpdateShop": {
      const shop = settingShops.find((candidate) => candidate.id === variables.id);
      if (!shop) return settingError("SHOP_SETTING_VALUE_INVALID", "Unknown shop");
      const services = variables.input?.services ?? {};
      const cs = services.customerService;
      if (cs) {
        applyCsShopServices(shop, cs);
        if (typeof cs.businessPrompt === "string" && cs.businessPrompt !== shop.prompt) {
          shop.prompt = cs.businessPrompt;
          if (sourceOf(shop).mode !== "OWN") shop.sources.set(CS_BUSINESS_PROMPT, { mode: "OWN", addition: null, appliedRevision: 0 });
        }
        if (cs.csDeviceId) runners.set(`${shop.id}:CUSTOMER_SERVICE`, cs.csDeviceId);
      }
      if (services.affiliateService) {
        affiliateSettings.applyServices(shop, services.affiliateService);
        if (services.affiliateService.deviceId) runners.set(`${shop.id}:AFFILIATE`, services.affiliateService.deviceId);
      }
      return { data: { updateShop: settingShopDocument(shop) } };
    }
    case "SetShopSettingDefault": {
      const value = variables.input?.csBusinessPrompt;
      if (typeof value !== "string" || value.trim() === "" || value.length > PROMPT_MAX_LENGTH) {
        return settingError("SHOP_SETTING_VALUE_INVALID", "Invalid business prompt");
      }
      settingRevision += 1;
      settingDefault = { revision: settingRevision, updatedAt: new Date().toISOString(), value };
      settingShops.filter((shop) => sourceOf(shop).mode !== "OWN").slice(0, SYNC_BATCH).forEach(applyDefaultToShop);
      return { data: { setShopSettingDefault: defaultsDocument() } };
    }
    case "ClearShopSettingDefault": {
      settingDefault = null;
      for (const shop of settingShops) {
        shop.sources.set(CS_BUSINESS_PROMPT, { mode: "OWN", addition: null, appliedRevision: 0 });
      }
      return { data: { clearShopSettingDefault: defaultsDocument() } };
    }
    case "AdoptShopSettingDefault": {
      if (settingDefault) return settingError("SHOP_SETTING_DEFAULT_EXISTS", "A default already exists");
      const shop = settingShops.find((candidate) => candidate.id === variables.shopId);
      if (!shop || shop.prompt.trim() === "") return settingError("SHOP_SETTING_VALUE_INVALID", "No prompt to adopt");
      settingRevision += 1;
      settingDefault = { revision: settingRevision, updatedAt: new Date().toISOString(), value: shop.prompt };
      for (const candidate of settingShops) {
        if (candidate.prompt === settingDefault.value) {
          candidate.sources.set(CS_BUSINESS_PROMPT, {
            mode: "INHERIT", addition: null, appliedRevision: settingDefault.revision,
          });
        }
      }
      return { data: { adoptShopSettingDefault: defaultsDocument() } };
    }
    case "AlignShopSettingSources": {
      if (!settingDefault) return settingError("SHOP_SETTING_DEFAULT_REQUIRED", "No default to align to");
      for (const shop of settingShops) {
        if (sourceOf(shop).mode === "OWN" && shop.prompt === settingDefault.value) {
          shop.sources.set(CS_BUSINESS_PROMPT, {
            mode: "INHERIT", addition: null, appliedRevision: settingDefault.revision,
          });
        }
      }
      return { data: { alignShopSettingSources: defaultsDocument() } };
    }
    case "FollowShopSettingDefault": {
      if (!settingDefault) return settingError("SHOP_SETTING_DEFAULT_REQUIRED", "No default to follow");
      const named = variables.shopIds ?? settingShops.map((candidate) => candidate.id);
      const chosen = named.map((id) => settingShops.find((candidate) => candidate.id === id));
      if (chosen.some((candidate) => !candidate)) {
        return settingError("SHOP_SETTING_SHOP_NOT_FOUND", "Unknown shop");
      }
      // An APPEND shop loses its addition; the first shops are written now, the timer writes the rest.
      chosen.forEach((candidate, position) => {
        candidate.sources.set(CS_BUSINESS_PROMPT, {
          mode: "INHERIT", addition: null, appliedRevision: settingDefault.revision - 1,
        });
        if (position < SYNC_BATCH) applyDefaultToShop(candidate);
      });
      return { data: { followShopSettingDefault: defaultsDocument() } };
    }
    case "SetShopSettingSource": {
      const shop = settingShops.find((candidate) => candidate.id === variables.shopId);
      if (!shop) return settingError("SHOP_SETTING_VALUE_INVALID", "Unknown shop");
      if (variables.mode !== "OWN" && !settingDefault) {
        return settingError("SHOP_SETTING_DEFAULT_REQUIRED", "No default to follow");
      }
      shop.sources.set(CS_BUSINESS_PROMPT, {
        mode: variables.mode,
        addition: variables.mode === "APPEND" ? variables.addition ?? "" : null,
        appliedRevision: settingDefault?.revision ?? 0,
        failedAt: null,
        failureCode: null,
        failureMessage: null,
      });
      if (variables.mode !== "OWN") {
        const source = sourceOf(shop);
        shop.sources.set(CS_BUSINESS_PROMPT, { ...source, appliedRevision: settingDefault.revision - 1 });
        applyDefaultToShop(shop);
      }
      return { data: { setShopSettingSource: settingShopDocument(shop) } };
    }
    default:
      return null;
  }
}

/** The Affiliate review shop, completed with every field the Panel's shop document selects. */
function northstarDocument() {
  return {
    __typename: "Shop",
    ...shop,
    timezone: null,
    timezoneSource: null,
    settingSources: [],
    services: {
      __typename: "ShopServices",
      customerService: null,
      wms: null,
      affiliateService: {
        __typename: "AffiliateServiceSettings",
        ...shop.services.affiliateService,
        executor: null,
        samplePerformanceFollowUp: null,
      },
    },
  };
}

function allShopDocuments() {
  return [northstarDocument(), ...settingShops.map(settingShopDocument)];
}

/**
 * Desktop's entity snapshot is store state, not a GraphQL answer: no __typename, and a null the
 * store models as an optional object (reviewOptimization) is left out, as the ingestion does.
 */
function withoutTypename(value) {
  if (Array.isArray(value)) return value.map(withoutTypename);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key, item]) => key !== "__typename" && item !== null)
        .map(([key, item]) => [key, withoutTypename(item)]),
    );
  }
  return value;
}

const campaigns = [
  {
    id: "campaign-active",
    userId: "review-user",
    shopId: shop.id,
    name: "Creator Growth · Fall Launch",
    status: "ACTIVE",
    productSnapshotId: "snapshot-serum",
    productSnapshotHash: "snapshot-serum-v1",
    productSnapshot: {
      id: "snapshot-serum",
      productId: "product-serum",
      title: "Barrier Reset Serum",
      sellerSkus: ["SERUM-30ML"],
      description: "Daily barrier support",
      status: "ACTIVE",
      coverImage: null,
      originalCurrency: "USD",
      minimumPriceUsdAmount: "32",
      maximumPriceUsdAmount: "32",
      categoryPathIds: [],
      categoryPathNames: ["Beauty", "Skin care"],
      brandId: null,
      brandName: "Northstar",
      observedAt: now,
      snapshotHash: "snapshot-serum-v1",
    },
    searchPlanGuidance: null,
    searchPlanExplanationLocale: null,
    searchPlanning: {
      state: "READY",
      generationSequence: 2,
      activePlanId: "plan-active",
      lastPlanCompletedAt: now,
      generationRequest: null,
    },
    market: "US",
    resolvedTimeZone: "America/Los_Angeles",
    dailyOutreachTarget: 40,
    products: [
      {
        productId: "product-serum",
        commissionRatePercent: "15",
        shopAdsCommissionRatePercent: "5",
      },
    ],
    endDays: 30,
    isSampleApprovalExempt: false,
    sellerContactEmail: null,
    selectionPolicy: { strategy: "MARKETPLACE_RULES" },
    messageTemplateText: "Hi {{creator_name}}, we would love to collaborate.",
    collaborationInvitationText:
      "Brightloom makes everyday jewelry.\n\nThis pendant is a gold-tone faith piece for daily wear.",
    messageTemplateSource: "USER_AUTHORED",
    messageProductName: "Barrier Reset Serum",
    firstTouchMode: "DIRECT_MESSAGE",
    outreachPacingMode: "UNIFORM",
    templateVersion: 1,
    templateTextHash: "template-v1",
    configRevision: 3,
    needsReconfiguration: false,
    nextTickAt: "2026-08-30T20:00:00.000Z",
    activatedAt: "2026-08-21T16:00:00.000Z",
    pausedAt: null,
    completedAt: null,
    createdAt: "2026-08-20T16:00:00.000Z",
    updatedAt: now,
  },
  {
    id: "campaign-paused",
    userId: "review-user",
    shopId: shop.id,
    name: "Always-on creator discovery",
    status: "PAUSED",
    productSnapshotId: "snapshot-cleanser",
    productSnapshotHash: "snapshot-cleanser-v1",
    productSnapshot: {
      id: "snapshot-cleanser",
      productId: "product-cleanser",
      title: "Cloud Wash Cleanser",
      sellerSkus: ["WASH-120ML"],
      description: "Gentle daily cleanser",
      status: "ACTIVE",
      coverImage: null,
      originalCurrency: "USD",
      minimumPriceUsdAmount: "24",
      maximumPriceUsdAmount: "24",
      categoryPathIds: [],
      categoryPathNames: ["Beauty", "Skin care"],
      brandId: null,
      brandName: "Northstar",
      observedAt: now,
      snapshotHash: "snapshot-cleanser-v1",
    },
    searchPlanGuidance: null,
    searchPlanExplanationLocale: null,
    searchPlanning: {
      state: "READY",
      generationSequence: 1,
      activePlanId: "plan-paused",
      lastPlanCompletedAt: "2026-08-29T18:00:00.000Z",
      generationRequest: null,
    },
    market: "US",
    resolvedTimeZone: "America/Los_Angeles",
    dailyOutreachTarget: 24,
    products: [
      {
        productId: "product-cleanser",
        commissionRatePercent: "12",
        shopAdsCommissionRatePercent: "0",
      },
    ],
    endDays: 45,
    isSampleApprovalExempt: false,
    sellerContactEmail: null,
    selectionPolicy: { strategy: "AI_PRE_APPROVAL" },
    messageTemplateText: "A concise creator collaboration brief.",
    collaborationInvitationText: "",
    messageTemplateSource: "USER_AUTHORED",
    messageProductName: "Cloud Wash Cleanser",
    firstTouchMode: "COLLABORATION_ONLY",
    outreachPacingMode: "UNIFORM",
    templateVersion: 1,
    templateTextHash: "template-v2",
    configRevision: 2,
    needsReconfiguration: false,
    nextTickAt: null,
    activatedAt: "2026-08-12T16:00:00.000Z",
    pausedAt: "2026-08-29T18:00:00.000Z",
    completedAt: null,
    createdAt: "2026-08-10T16:00:00.000Z",
    updatedAt: "2026-08-29T18:00:00.000Z",
  },
];

const creators = [
  ["maya.builds", "Maya Chen", 248_000, 84_600, 0.074, 38],
  ["theglowedit", "Sofia Park", 91_200, 32_100, 0.061, 24],
  ["routine.lab", "Jordan Lee", 433_000, 127_000, 0.083, 61],
  ["skinnotes", "Avery Stone", 57_200, 18_400, 0.052, 17],
  ["dailyform", "Taylor Reed", 166_000, 49_600, 0.068, 29],
  ["softfocus.co", "Nina Ross", 305_000, 73_100, 0.071, 45],
];

const proposals = creators.map((creator, index) => {
  const type =
    index === 2 || index === 4
      ? "NO_ACTION_NEEDED"
      : index === 3 || index === 5
        ? "REVIEW_SAMPLE_APPLICATION"
        : "SEND_MESSAGE";
  const sampleDecision = index === 3 ? "APPROVE" : index === 5 ? "REJECT" : null;
  const proposalId = `proposal-${index + 1}`;
  const creatorId = `creator-${index + 1}`;
  const sampleApplicationRecordId = sampleDecision ? `sample-${index + 1}` : null;

  return {
    id: proposalId,
    userId: "review-user",
    focusShopId: shop.id,
    shopIds: [shop.id],
    campaignId: null,
    creatorId,
    creatorRelationshipId: `relationship-${index + 1}`,
    businessDeveloperIdSnapshot: index % 2 ? "bd-lena" : "bd-alex",
    creatorRelationship: {
      id: `relationship-${index + 1}`,
      creatorId,
      shopStates: [{ shopId: shop.id }],
    },
    creatorFollowerCount: creator[2],
    creatorAverageVideoViews: creator[3],
    creatorEngagementRate: creator[4],
    creatorShoppableVideoCount: creator[5],
    creatorProfile: {
      id: creatorId,
      platform: "TIKTOK",
      creatorOpenId: `open-${index + 1}`,
      creatorImId: `im-${index + 1}`,
      username: creator[0],
      nickname: creator[1],
      avatarUrl: null,
      bioDescription: null,
      profileTtUri: null,
      firstObservedAt: "2026-08-01T12:00:00.000Z",
      lastObservedAt: now,
      createdAt: "2026-08-01T12:00:00.000Z",
      updatedAt: now,
    },
    affiliateCollaborationId: null,
    sampleApplicationRecordId,
    productId: sampleDecision ? "product-serum" : null,
    sourceWorkBoundary: null,
    affiliateCollaboration: null,
    sampleApplicationRecord: null,
    productSummary: sampleDecision
      ? {
          productId: "product-serum",
          title: "Barrier Reset Serum",
          coverImage: null,
          status: "ACTIVE",
          priceMin: "32",
          priceMax: "32",
          skus: [],
        }
      : null,
    type,
    status: "PENDING",
    operatorSummary:
      type === "SEND_MESSAGE"
        ? "Review a concise follow-up drafted by the Affiliate Agent."
        : type === "NO_ACTION_NEEDED"
          ? "Signals are healthy; keep this relationship under observation."
          : "Review the sample application against the current campaign criteria.",
    requestedByActorType: "AGENT",
    requestedByActorId: "affiliate-agent",
    revisionOfProposalId: null,
    revisionRootProposalId: proposalId,
    revisionNumber: 1,
    supersededByProposalId: null,
    revisionHistory: [],
    predictionCacheIds: [],
    predictionSnapshots: [],
    steps: [],
    policySnapshot: { action: type, requiresApproval: true, matchedPolicyIds: [], reasons: [] },
    reviewSource: "AGENT",
    humanReviewRequest: null,
    decision: null,
    messageIntent:
      type === "SEND_MESSAGE"
        ? {
            creatorId,
            creatorOpenId: `open-${index + 1}`,
            preferredChannel: "TIKTOK_IM",
            emailSubject: null,
            subjectHash: null,
            subjectLength: null,
            parts: [],
          }
        : null,
    sampleReviewIntent: sampleDecision
      ? {
          sampleApplicationRecordId,
          platformApplicationId: `platform-sample-${index + 1}`,
          reviewDispositionRevision: 1,
          executionMode: "PLATFORM_ACTION",
          decision: sampleDecision,
          rejectReason: sampleDecision === "REJECT" ? "CREATOR_NOT_ELIGIBLE" : null,
          rejectReasonExplanation: null,
        }
      : null,
    sampleShipmentIntent: null,
    creatorTagIntent: null,
    referencedManualTags: [],
    blockCreatorIntent: null,
    campaignProductUpdateIntent: null,
    approvalPolicyUpdateIntent: null,
    candidateDecisionIntent: null,
    executionResult: null,
    deliveredMessage: null,
    createdAt: new Date(Date.UTC(2026, 7, 30, 18 - index * 2, 25 - index * 3)).toISOString(),
    updatedAt: new Date(Date.UTC(2026, 7, 30, 18 - index * 2, 40 - index * 3)).toISOString(),
    expiresAt: "2026-09-06T18:00:00.000Z",
  };
});

const entitySnapshot = {
  currentUser: {
    userId: "review-user",
    email: "review@example.com",
    name: "Review Operator",
    createdAt: "2026-01-01T00:00:00.000Z",
    enrolledModules: ["affiliate"],
    entitlementKeys: [],
    defaultRunProfileId: null,
    accountId: "review-user",
    isOwner: true,
    permissionScopes: [],
    roleName: null,
    support: null,
    agent: null,
  },
  authBootstrap: {
    status: "ready",
    phase: "settled",
    action: null,
    transitionId: 0,
    settledUserId: "review-user",
    error: null,
  },
  shops: withoutTypename(allShopDocuments()),
  providerKeys: [
    {
      id: "review-provider",
      provider: "openai",
      label: "Review provider",
      model: "gpt-5.6-terra",
      isDefault: true,
      proxyUrl: null,
      authType: "api_key",
      baseUrl: null,
      customProtocol: null,
      customModelsJson: null,
      inputModalities: null,
      source: "local",
      oauthExpiresAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: now,
      usage: null,
    },
  ],
};

const runtimeSnapshot = {
  appSettings: {
    locale: "en",
    panelTheme: theme,
    panelAccent: "blue",
    telemetryConsentShown: true,
    whatsNewLastSeenVersion: "999.0.0",
    tutorialEnabled: false,
    sidebarCollapsed: false,
  },
  csBridge: { state: "connected", reconnectAttempt: 0 },
  cloudTools: { state: "ready", lastError: "" },
  gatewayRpcConnected: true,
  openClawConnector: {},
  deviceId: "review-device",
};
const statusStreams = new Set();

function broadcastEntityPatch(operations) {
  const event = `event: entity-patch\ndata: ${JSON.stringify(operations)}\n\n`;
  for (const stream of statusStreams) stream.write(event);
}

const copilotPlans = createCopilotPlanMock({ broadcastEntityPatch });

function broadcastRuntimeSnapshot() {
  const event = `event: status-snapshot\ndata: ${JSON.stringify(runtimeSnapshot)}\n\n`;
  for (const stream of statusStreams) stream.write(event);
}

const businessDevelopers = [
  {
    __typename: "AffiliateBusinessDeveloper",
    id: "bd-alex",
    userId: "review-user",
    displayName: "Alex Morgan",
    creatorDisplayName: "Alex Morgan",
    normalizedDisplayName: "alex morgan",
    regions: ["US"],
    shopIds: [],
    acceptingCreators: true,
    agentAssistanceMode: "ASSISTED",
    businessPrompt: null,
    profileStatus: "ACTIVE",
    provisioningSource: "MANUAL",
    profileConfirmedAt: "2026-01-01T00:00:00.000Z",
    preferredWhatsAppAccountBindingId: null,
    preferredEmailAccountBindingId: null,
    deviceId: "review-device",
    escalationChannelId: null,
    escalationRecipientId: null,
    configRevision: 1,
    archivedAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
  },
  {
    __typename: "AffiliateBusinessDeveloper",
    id: "bd-lena",
    userId: "review-user",
    displayName: "Lena Ortiz",
    creatorDisplayName: "Lena Ortiz",
    normalizedDisplayName: "lena ortiz",
    regions: ["US"],
    shopIds: [],
    acceptingCreators: true,
    agentAssistanceMode: "ASSISTED",
    businessPrompt: null,
    profileStatus: "ACTIVE",
    provisioningSource: "MANUAL",
    profileConfirmedAt: "2026-01-01T00:00:00.000Z",
    preferredWhatsAppAccountBindingId: null,
    preferredEmailAccountBindingId: null,
    deviceId: "review-device",
    escalationChannelId: null,
    escalationRecipientId: null,
    configRevision: 1,
    archivedAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-08-01T00:00:00.000Z",
  },
];

function json(response, value) {
  response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(value));
}

function graphQlData(operationName) {
  switch (operationName) {
    case "Shops":
      return { shops: allShopDocuments() };
    case "AffiliateBusinessDevelopers":
      return { affiliateBusinessDevelopers: businessDevelopers };
    case "AffiliateBusinessDeveloperPage":
      return {
        affiliateBusinessDeveloperPage: {
          items: businessDevelopers.map((developer) => ({
            developer,
            creatorRelationshipCount: developer.id === "bd-alex" ? 5 : 3,
            whatsappAccountCount: 0,
            unhealthyWhatsappAccountCount: 0,
            emailAccountCount: 0,
            unhealthyEmailAccountCount: 0,
          })),
          totalCount: businessDevelopers.length,
          offset: 0,
          limit: 20,
        },
      };
    case "AffiliateOperationalSettings":
      return {
        affiliateOperationalSettings: {
          id: "affiliate-settings-review",
          userId: "review-user",
          onboardingCompletedAt: now,
        },
      };
    case "AffiliateCreatorProtections":
      return {
        affiliateCreatorProtections: {
          items: [],
          totalCount: 0,
          resolvedCount: 0,
          unresolvedCount: 0,
          businessDeveloperCounts: [],
          offset: 0,
          limit: 25,
        },
      };
    case "CreatorManualTags":
      return { creatorManualTags: [] };
    case "WhatsAppAccountBindings":
      return { whatsAppAccountBindings: [] };
    case "EmailAccountBindings":
      return { emailAccountBindings: [] };
    case "AffiliateApprovalPolicies":
      return { affiliateApprovalPolicies: [] };
    case "AffiliatePolicyContext":
      return {
        affiliateApprovalPolicyContext: {
          shops: [
            {
              shopId: shop.id,
              shopName: shop.shopName,
              campaigns: campaigns.map(({ id, shopId, name, status, updatedAt }) => ({
                id,
                shopId,
                name,
                status,
                updatedAt,
              })),
            },
          ],
        },
      };
    case "ActiveAnnouncements":
      return { activeAnnouncements: [] };
    case "AffiliateActionProposals":
      return {
        affiliateActionProposalPage: { items: proposals, nextCursor: null, hasMore: false },
      };
    case "AffiliateCreatorRelationshipDetail":
      return {
        affiliateCreatorRelationshipDetail: {
          includedShopIds: [shop.id],
          lastContactedAt: "2026-08-29T18:25:00.000Z",
          lastBusinessActivityAt: now,
          counts: {
            agendaItemCount: 1,
            activeSampleApplicationCount: 0,
            sampleApplicationCount: 0,
            activePlatformCollaborationCount: 0,
            platformCollaborationCount: 0,
            pendingProposalCount: 1,
            proposalCount: 1,
            lifecycleEventCount: 0,
          },
          shopActivitySummaries: [],
          creator: proposals[0].creatorProfile,
          performance: {
            id: "performance-review",
            market: "US",
            sourceShopId: shop.id,
            observedAt: now,
            sourceType: "PLATFORM",
            preciseDataAuthorized: true,
            followerCount: proposals[0].creatorFollowerCount,
            categoryIds: [],
            gmv: null,
            videoGmv: null,
            liveGmv: null,
            gpm: null,
            unitsSold: null,
            videoCount: proposals[0].creatorShoppableVideoCount,
            liveCount: null,
            averageVideoViews: proposals[0].creatorAverageVideoViews,
            engagementRate: proposals[0].creatorEngagementRate,
            pps: null,
            ratingScore: null,
            contentWindow: null,
          },
          businessDeveloper: businessDevelopers[0],
          protection: null,
          creatorRelationship: {
            id: proposals[0].creatorRelationshipId,
            creatorId: proposals[0].creatorId,
            activeSampleApplicationRecordIds: [],
            businessDeveloperId: businessDevelopers[0].id,
            operationalConfigRevision: 1,
            blocked: false,
            blockedShopIds: [],
            manualTagIds: [],
            systemTags: [],
            manualTags: [],
            highestSampleTier: null,
            lastInboundAt: null,
            lastInboundChannel: null,
            lastOutboundAt: "2026-08-29T18:25:00.000Z",
            stateUpdatedAt: now,
            committedCheckpointId: null,
            committedEventCursor: null,
            lifecycleEventSequence: 0,
            agendaItems: [],
            workSummary: {
              agentRequiredCount: 1,
              staffRequiredCount: 0,
              externalWaitingCount: 0,
              nextActionAt: null,
            },
            shopStates: [],
            updatedAt: now,
          },
        },
      };
    case "AffiliateRelationshipTimeline":
      return {
        affiliateRelationshipTimeline: {
          limit: 10,
          readAt: now,
          realItemCount: 0,
          hasOlder: false,
          olderCursor: null,
          items: [],
        },
      };
    case "AffiliateWorkbenchSamplePage":
      return {
        affiliateWorkbenchSamplePage: {
          items: [],
          hasMore: false,
          nextCursor: null,
          openCount: 0,
          expiringSoonCount: 0,
        },
      };
    case "AffiliateWorkbenchPendingConversationPage":
      return {
        affiliateWorkbenchPendingConversationPage: {
          items: [],
          hasMore: false,
          nextCursor: null,
          totalCount: 0,
          platformCount: 0,
          whatsappCount: 0,
          emailCount: 0,
          waitingOver24hCount: 0,
        },
      };
    case "AffiliateCampaigns":
      return {
        affiliateCampaigns: campaigns.map((campaign) => ({
          __typename: "AffiliateCampaign",
          ...campaign,
          productSnapshot: campaign.productSnapshot
            ? { __typename: "AffiliateCampaignProductSnapshot", ...campaign.productSnapshot }
            : null,
          searchPlanning: {
            __typename: "AffiliateCampaignSearchPlanningState",
            ...campaign.searchPlanning,
          },
          products: campaign.products.map((product) => ({
            __typename: "AffiliateCampaignProduct",
            ...product,
          })),
          selectionPolicy: {
            __typename: "AffiliateCampaignSelectionPolicy",
            ...campaign.selectionPolicy,
          },
        })),
      };
    case "AffiliateCampaignAiReadiness":
      return {
        affiliateCampaignAiReadiness: {
          ready: true,
          status: "READY",
          modelVersion: "review-v1",
          contractVersion: "v1",
          checkedAt: now,
        },
      };
    case "AffiliateCampaignSummary":
      return {
        affiliateCampaignSummary: {
          campaignId: campaigns[0].id,
          totalCreators: 1280,
          lifetimeReachedOut: 426,
          activeDayCount: 10,
          deliveryFailureReasons: [],
          counters: {
            scanned: 1280,
            matched: 562,
            protected: 17,
            outreachPolicyBlocked: 8,
            evaluated: 537,
            qualificationFailed: 111,
            qualified: 426,
            scheduled: 426,
            submitted: 426,
            sent: 418,
            replied: 74,
            failed: 8,
            uncertain: 0,
            cancelled: 0,
          },
          shopDailyCapacity: {
            marketLocalDate: "2026-08-30",
            effectiveDailyLimit: 80,
            countedOutreachCount: 40,
            remainingOutreachCapacity: 40,
            activeCampaignDailyTargetSum: 40,
            targetToLimitRatio: 0.5,
            nextSlotAt: "2026-08-31T15:00:00.000Z",
            circuitOpenUntil: null,
            circuitReason: null,
          },
          targetCollaborationCreateQuota: null,
          latestExecution: null,
        },
      };
    case "AffiliateCampaignSelectionReadiness":
      return {
        affiliateCampaignSelectionReadiness: {
          campaignId: campaigns[0].id,
          strategy: "MARKETPLACE_RULES",
          ready: true,
          reasonCode: null,
          message: "Selection signals are ready.",
        },
      };
    case "AffiliateCampaignSearchPlanSummaries":
      return { affiliateCampaignSearchPlanSummaries: { items: [], nextCursor: null } };
    case "AffiliateCampaignSearchPlanCreatorStates":
      return {
        affiliateCampaignSearchPlanCreatorStates: { items: [], nextCursor: null },
      };
    case "AffiliateProductSummaries":
      return {
        affiliateProductSummaries: campaigns[0].products.map((product) => ({
          shopId: campaigns[0].shopId,
          product: {
            productId: product.productId,
            title: campaigns[0].productSnapshot.title,
            coverImage: campaigns[0].productSnapshot.coverImage,
            status: campaigns[0].productSnapshot.status,
            priceMin: campaigns[0].productSnapshot.minimumPriceUsdAmount,
            priceMax: campaigns[0].productSnapshot.maximumPriceUsdAmount,
            skus: [],
          },
        })),
      };
    // The sidebar's to-do counts: one number each, so the badges show in the review.
    case "SidebarCustomerServiceEscalatedCount":
      return { ecommerceGetCustomerServiceInboxCounts: { escalated: 12 } };
    case "SidebarAfterSaleToReviewCount":
      return { page: { totalCount: 3 } };
    case "SidebarBadReviewPendingCount":
      return { page: { totalCount: 105 } };
    case "SidebarWorkbenchPendingConversationCount":
      return { page: { totalCount: 4 } };
    case "SidebarWorkbenchOpenSampleCount":
      return { page: { openCount: 2 } };
    case "SidebarAgentWorkbenchOpenEscalationCount":
      return { page: { totalCount: 1 } };
    case "AffiliateEscalationPage":
      return { affiliateEscalationPage: { totalCount: 0, offset: 0, limit: 25, items: [] } };
    default:
      return {};
  }
}

const server = createServer((request, response) => {
  if (request.url?.startsWith("/api/events")) {
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    const snapshot = { ...entitySnapshot, shops: withoutTypename(allShopDocuments()) };
    response.write(`event: entity-snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`);
    response.write(`event: status-snapshot\ndata: ${JSON.stringify(runtimeSnapshot)}\n\n`);
    statusStreams.add(response);
    const keepAlive = setInterval(() => response.write(": review\n\n"), 15_000);
    request.on("close", () => {
      statusStreams.delete(response);
      clearInterval(keepAlive);
    });
    return;
  }

  if (request.method === "PUT" && request.url?.startsWith("/api/settings")) {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => {
      try {
        const settings = JSON.parse(body);
        if (settings.panel_theme) runtimeSnapshot.appSettings.panelTheme = settings.panel_theme;
        if (settings.locale) runtimeSnapshot.appSettings.locale = settings.locale;
        if (settings.sidebar_collapsed) {
          runtimeSnapshot.appSettings.sidebarCollapsed = settings.sidebar_collapsed === "true";
        }
      } catch {
        // Invalid review-only settings payloads leave the fixture unchanged.
      }
      broadcastRuntimeSnapshot();
      json(response, {});
    });
    return;
  }

  if (request.url?.startsWith("/__mock/copilot")) {
    json(response, copilotPlans.control(new URL(request.url, "http://127.0.0.1").searchParams));
    return;
  }

  if (request.url?.startsWith("/api/auth/session")) {
    json(response, { authenticated: false, tokenPresent: false });
    return;
  }

  if (request.url?.startsWith("/api/cloud/graphql")) {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => {
      let operationName = "";
      let variables = {};
      try {
        const payload = JSON.parse(body);
        operationName =
          payload.operationName ??
          payload.query?.match(/\b(?:query|mutation)\s+([A-Za-z0-9_]+)/)?.[1] ??
          "";
        variables = payload.variables ?? {};
      } catch {
        // An empty operation produces an empty data object below.
      }
      json(
        response,
        settingGraphQl(operationName, variables) ??
          copilotPlans.graphQl(operationName, variables) ?? { data: graphQlData(operationName) },
      );
    });
    return;
  }

  json(response, {});
});

server.listen(port, "127.0.0.1", () => {
  process.stdout.write(
    `Workbench review backend (${theme}) listening on http://127.0.0.1:${port}\n`,
  );
});
