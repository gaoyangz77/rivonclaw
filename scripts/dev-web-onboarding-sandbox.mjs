#!/usr/bin/env node
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RIVONCLAW_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SERVER_WEB_ROOT =
  process.env.EASYCLAW_WEB_ROOT || resolve(RIVONCLAW_ROOT, "../easyclaw-server/web");
if (!existsSync(SERVER_WEB_ROOT)) {
  console.error(
    `Cannot find server/web directory at ${SERVER_WEB_ROOT}. Set EASYCLAW_WEB_ROOT=/path/to/easyclaw-server/web and retry.`,
  );
  process.exit(1);
}
const BACKEND_URL = process.env.STAGING_API || "https://api-stg.rivonclaw.com";
const WWW_ORIGIN = "https://www.tkcopilot.com";

const ORIGIN_PORT = Number(process.env.DEV_WEB_PORT || 5190);
const WEB_PORT = Number(process.env.WEB_DEV_PORT || 5191);
const PANEL_PORT = Number(process.env.PANEL_WEB_DEV_PORT || 5192);

const { PANEL_BASE, route, routeUpgrade } = await import("./dev-web-routes.mjs");

async function loadWsModule() {
  try {
    return await import("ws");
  } catch {
    const pnpmStore = resolve(RIVONCLAW_ROOT, "node_modules/.pnpm");
    const wsPkgDir = readdirSync(pnpmStore).find((entry) => entry.startsWith("ws@"));
    if (!wsPkgDir) {
      throw new Error(`Could not locate ws package inside ${pnpmStore}`);
    }
    return import(pathToFileURL(resolve(pnpmStore, wsPkgDir, "node_modules/ws/wrapper.mjs")).href);
  }
}

const { default: WebSocket, WebSocketServer } = await loadWsModule();

// ---------------------------------------------------------------------------
// Local Test Shop Seed Data & Per-Account Isolated Store
// ---------------------------------------------------------------------------

const TEST_SHOP_ID = "dev_shop_glowlab_us";
const APP_ID_US_LOCAL = "dev_app_tiktok_us_local";
const APP_ID_US_CB = "dev_app_tiktok_us_cb";
const APP_ID_GB_CB = "dev_app_tiktok_gb_cb";
const TEST_APP_ID = APP_ID_US_LOCAL;
const DEV_SESSION_COOKIE = "tk_dev_session";

const SANDBOX_MARKET_CATALOG = [
  { market: "US", zh: "美区", timezone: "America/Los_Angeles" },
  { market: "GB", zh: "英区", timezone: "Europe/London" },
  { market: "SG", zh: "新加坡", timezone: "Asia/Singapore" },
  { market: "MY", zh: "马来西亚", timezone: "Asia/Kuala_Lumpur" },
  { market: "TH", zh: "泰国", timezone: "Asia/Bangkok" },
  { market: "ID", zh: "印尼", timezone: "Asia/Jakarta" },
  { market: "PH", zh: "菲律宾", timezone: "Asia/Manila" },
  { market: "VN", zh: "越南", timezone: "Asia/Ho_Chi_Minh" },
  { market: "JP", zh: "日本", timezone: "Asia/Tokyo" },
  { market: "DE", zh: "德国", timezone: "Europe/Berlin" },
  { market: "ES", zh: "西班牙", timezone: "Europe/Madrid" },
  { market: "FR", zh: "法国", timezone: "Europe/Paris" },
  { market: "IT", zh: "意大利", timezone: "Europe/Rome" },
  { market: "IE", zh: "爱尔兰", timezone: "Europe/Dublin" },
  { market: "NL", zh: "荷兰", timezone: "Europe/Amsterdam" },
  { market: "PL", zh: "波兰", timezone: "Europe/Warsaw" },
  { market: "BE", zh: "比利时", timezone: "Europe/Brussels" },
  { market: "AT", zh: "奥地利", timezone: "Europe/Vienna" },
  { market: "PT", zh: "葡萄牙", timezone: "Europe/Lisbon" },
  { market: "CZ", zh: "捷克", timezone: "Europe/Prague" },
  { market: "HU", zh: "匈牙利", timezone: "Europe/Budapest" },
  { market: "GR", zh: "希腊", timezone: "Europe/Athens" },
  { market: "MX", zh: "墨西哥", timezone: "America/Mexico_City" },
  { market: "BR", zh: "巴西", timezone: "America/Sao_Paulo" },
];

function shopMetaForPlatformApp(platformAppId) {
  switch (platformAppId) {
    case APP_ID_US_CB:
      return {
        platformAppId: APP_ID_US_CB,
        region: "US",
        timezone: "America/Los_Angeles",
        shopName: "GlowLab Beauty US (跨境测试店)",
        alias: "GlowLab Beauty US (跨境)",
      };
    case APP_ID_GB_CB:
      return {
        platformAppId: APP_ID_GB_CB,
        region: "GB",
        timezone: "Europe/London",
        shopName: "GlowLab Skincare UK (本地测试店)",
        alias: "GlowLab Skincare UK",
      };
    case APP_ID_US_LOCAL:
      return {
        platformAppId: APP_ID_US_LOCAL,
        region: "US",
        timezone: "America/Los_Angeles",
        shopName: "GlowLab Beauty US (本土测试店)",
        alias: "GlowLab Beauty US",
      };
    default: {
      const matched = /^dev_app_tiktok_([a-z]{2})_(local|cb)$/.exec(platformAppId || "");
      if (matched) {
        const marketCode = matched[1].toUpperCase();
        const sellerKind = matched[2] === "cb" ? "跨境" : "本土";
        const entry = SANDBOX_MARKET_CATALOG.find((item) => item.market === marketCode);
        return {
          platformAppId,
          region: marketCode,
          timezone: entry?.timezone ?? "UTC",
          shopName: `GlowLab ${marketCode} (${sellerKind}测试店)`,
          alias: `GlowLab ${marketCode} (${sellerKind})`,
        };
      }
      return {
        platformAppId: APP_ID_US_LOCAL,
        region: "US",
        timezone: "America/Los_Angeles",
        shopName: "GlowLab Beauty US (本土测试店)",
        alias: "GlowLab Beauty US",
      };
    }
  }
}

const SEED_PRODUCTS = [
  {
    productId: "1729401001",
    title: "Vitamin C Brightening Serum 30ml (3-Pack)",
    coverImage: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=240&q=80",
    status: "ACTIVATE",
    priceMin: "24.90",
    priceMax: "29.90",
    sellerSkus: ["GL-VITC-30ML"],
    description:
      "15% L-Ascorbic Acid + Ferulic Acid + Vitamin E serum formulated for visible glow in 14 days without stickiness.",
    categoryPathIds: ["601450"],
    categoryPathNames: ["Beauty & Personal Care", "Skincare", "Serums"],
  },
  {
    productId: "1729401002",
    title: "Barrier Repair Ceramide Gel Cream 50ml",
    coverImage: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=240&q=80",
    status: "ACTIVATE",
    priceMin: "29.00",
    priceMax: "29.00",
    sellerSkus: ["GL-CERAMIDE-50"],
    description:
      "Lightweight 5x Ceramide + Panthenol daily moisturizer that calms redness and locks hydration for 48 hours.",
    categoryPathIds: ["601450"],
    categoryPathNames: ["Beauty & Personal Care", "Skincare", "Moisturizers"],
  },
  {
    productId: "1729401003",
    title: "Peptide Lip Plumping Balm 12ml",
    coverImage: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=240&q=80",
    status: "ACTIVATE",
    priceMin: "16.50",
    priceMax: "18.50",
    sellerSkus: ["GL-PEPLIP-12"],
    description:
      "Tripeptide + Shea Butter glossy cushioning lip treatment with zero harsh sting.",
    categoryPathIds: ["601450"],
    categoryPathNames: ["Beauty & Personal Care", "Lip Care"],
  },
];

const SEED_THREADS = [
  {
    conversationId: "dev_conv_001",
    buyerUserId: "buyer_hannah_01",
    buyerNickname: "Hannah M.",
    orderId: "5769024882910001",
    isOpen: true,
    platformConversationStatus: "OPEN",
    aiEnabled: true,
    latestMessageTime: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    latestMessagePreview:
      "Hi! My tracking #5769024882910001 has been stuck on 'Label Created' for 3 days. Will it arrive before Friday?",
    messages: [
      {
        messageId: "msg_001_1",
        index: 1,
        type: "TEXT",
        text: "Hi! My tracking #5769024882910001 has been stuck on 'Label Created' for 3 days. Will it arrive before Friday?",
        createTime: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
        sender: { role: "BUYER", nickname: "Hannah M." },
      },
    ],
  },
  {
    conversationId: "dev_conv_002",
    buyerUserId: "buyer_lauren_02",
    buyerNickname: "Lauren K.",
    orderId: "5769024882910002",
    isOpen: true,
    platformConversationStatus: "OPEN",
    aiEnabled: true,
    latestMessageTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    latestMessagePreview:
      "My Barrier Repair Gel Cream arrived today but the lid is cracked and some cream leaked out. Can I get a refund?",
    messages: [
      {
        messageId: "msg_002_1",
        index: 1,
        type: "TEXT",
        text: "My Barrier Repair Gel Cream arrived today but the lid is cracked and some cream leaked out. Can I get a refund?",
        createTime: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        sender: { role: "BUYER", nickname: "Lauren K." },
      },
    ],
  },
  {
    conversationId: "dev_conv_003",
    buyerUserId: "buyer_sarah_03",
    buyerNickname: "Sarah T.",
    orderId: "5769024882910003",
    isOpen: true,
    platformConversationStatus: "OPEN",
    aiEnabled: true,
    latestMessageTime: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    latestMessagePreview:
      "Does the Vitamin C serum work for sensitive skin? Can I layer it under sunscreen?",
    messages: [
      {
        messageId: "msg_003_1",
        index: 1,
        type: "TEXT",
        text: "Does the Vitamin C serum work for sensitive skin? Can I layer it under sunscreen?",
        createTime: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
        sender: { role: "BUYER", nickname: "Sarah T." },
      },
    ],
  },
];

function createInitialShop(userId = "dev_u_newuser", overrides = {}) {
  const inNinetyDays = new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString();
  const id = overrides.id ?? TEST_SHOP_ID;
  const platformShopId = overrides.platformShopId ?? "749500018821";
  const region = overrides.region ?? "US";
  const timezone = overrides.timezone ?? (region === "GB" ? "Europe/London" : "America/Los_Angeles");
  const shop = {
    __typename: "Shop",
    id,
    userId,
    platform: "TIKTOK_SHOP",
    platformAppId: overrides.platformAppId ?? TEST_APP_ID,
    platformShopId,
    collectionKey: `TIKTOK_SHOP:${platformShopId}`,
    shopName: overrides.shopName ?? "GlowLab Beauty US (本地测试店)",
    alias: overrides.alias ?? "GlowLab Beauty US",
    authStatus: "AUTHORIZED",
    region,
    timezone,
    timezoneSource: "PLATFORM",
    accessTokenExpiresAt: inNinetyDays,
    refreshTokenExpiresAt: inNinetyDays,
    settingSources: overrides.settingSources ?? [],
    services: {
      __typename: "ShopServices",
      customerService: {
        __typename: "CustomerServiceConfig",
        enabled: false,
        aiAfterSaleDecisionsEnabled: false,
        pickupReminderEnabled: false,
        deliveryFailureReminderEnabled: false,
        messageAutoTranslation: "ESCALATED",
        unpaidOrderReachoutEnabled: false,
        unpaidOrderReachoutStages: [],
        unpaidOrderReachoutExperiment: {
          __typename: "UnpaidOrderReachoutExperiment",
          enabled: false,
          holdoutPercent: 5,
          experimentId: null,
          startedAt: null,
        },
        businessPrompt: null,
        afterSaleRules: null,
        runProfileId: null,
        csDeviceId: null,
        executor: null,
        escalationChannelId: null,
        escalationRecipientId: null,
        platformSystemPrompt:
          "（平台默认兜底规则：礼貌专业、核实订单与物流状态、不承诺平台外赔付或违规返现。）",
        reviewOptimization: {
          __typename: "ReviewOptimizationConfig",
          enabled: false,
          badReviewReachout: {
            __typename: "BadReviewReachoutConfig",
            enabled: false,
            mode: "AI",
            stars: 3,
            recentDays: 14,
            maxAttempts: 3,
          },
        },
      },
      wms: {
        __typename: "WmsConfig",
        enabled: false,
      },
      affiliateService: {
        __typename: "AffiliateServiceConfig",
        enabled: false,
        runProfileId: null,
        deviceId: null,
        executor: null,
        businessPrompt: null,
        sampleReviewInstructions: null,
        campaignDailyCreatorOutreachLimit: null,
        campaignDailyCreatorOutreachLimitRevision: 1,
        campaignDailyCreatorOutreachLimitUpdatedAt: null,
        decisionThresholds: {
          __typename: "AffiliateDecisionThresholds",
          minExpectedSalesUnits: 1,
        },
        samplePerformanceFollowUp: null,
      },
    },
  };
  if (overrides.customerService) {
    deepMerge(shop.services.customerService, overrides.customerService);
  }
  if (overrides.affiliateService) {
    deepMerge(shop.services.affiliateService, overrides.affiliateService);
  }
  return shop;
}

function createInitialSamples(userId = "dev_u_newuser") {
  const nowIso = new Date().toISOString();
  const row1ObservedAt = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
  const row1ExpireAt = new Date(Date.now() + 20 * 3600 * 1000).toISOString();
  const row2ObservedAt = new Date(Date.now() - 5 * 3600 * 1000).toISOString();
  const row2ExpireAt = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
  return [
    {
      __typename: "AffiliateWorkbenchSampleRow",
      id: "dev_sample_row_1",
      creatorRelationshipId: "dev_rel_1",
      creatorName: "Maya Lin",
      creatorUsername: "@maya.glows",
      creatorAvatarUrl: null,
      shopName: "GlowLab Beauty US",
      productTitle: "Vitamin C Brightening Serum 30ml (3-Pack)",
      businessDeveloperName: "Owner",
      protected: false,
      humanOnly: false,
      sampleTier: "TIER_1",
      systemTags: ["HIGH_FULFILLMENT"],
      manualTags: [],
      hasPendingAgentProposal: false,
      viewerCanPerformDailyOperations: true,
      creatorPostRate: 0.94,
      creatorAverageVideoViews: 18500,
      creatorUnitsSold: 412,
      creatorPerformanceMarket: "US",
      creatorPerformanceObservedAt: nowIso,
      creatorGmv: {
        __typename: "Money",
        amount: 6840,
        minimumAmount: 5000,
        maximumAmount: 10000,
        currency: "USD",
        window: "30D",
        precision: "EXACT",
      },
      proposal: null,
      sampleApplication: {
        __typename: "AffiliateSampleApplication",
        id: "dev_app_sample_1",
        userId,
        shopId: TEST_SHOP_ID,
        platformApplicationId: "749510001",
        creatorRelationshipId: "dev_rel_1",
        creatorId: "creator_maya",
        creatorOpenId: "open_maya",
        creatorName: "Maya Lin",
        creatorUsername: "@maya.glows",
        productId: "1729401001",
        skuId: "sku_vitc_1",
        skuName: "30ml Serum",
        productTitle: "Vitamin C Brightening Serum 30ml (3-Pack)",
        skuImageUrl: SEED_PRODUCTS[0].coverImage,
        status: "PENDING_REVIEW",
        sampleWorkStatus: "PENDING_REVIEW",
        partnerName: null,
        sampleType: "FREE",
        sourceCollaboration: null,
        reviewDisposition: null,
        reviewDispositionRevision: 0,
        merchantReviewDecision: null,
        merchantReviewExecutionMode: null,
        merchantReviewRejectReason: null,
        merchantReviewRejectReasonExplanation: null,
        merchantReviewNote: null,
        merchantReviewDecidedAt: null,
        merchantReviewActorType: null,
        merchantReviewActor: null,
        merchantReviewByShopRules: false,
        platformStatus: "PENDING_APPROVAL",
        approveExpirationAt: row1ExpireAt,
        firstObservedAt: row1ObservedAt,
        lastObservedAt: nowIso,
        projectionRevision: 1,
        shippedAt: null,
        deliveredAt: null,
        order: null,
        applicationTime: row1ObservedAt,
        expireTime: row1ExpireAt,
        trackingNumber: null,
        reviewDecision: null,
        reviewDecisionAt: null,
      },
    },
    {
      __typename: "AffiliateWorkbenchSampleRow",
      id: "dev_sample_row_2",
      creatorRelationshipId: "dev_rel_2",
      creatorName: "Chloe Bennett",
      creatorUsername: "@chloeskincare",
      creatorAvatarUrl: null,
      shopName: "GlowLab Beauty US",
      productTitle: "Barrier Repair Ceramide Gel Cream 50ml",
      businessDeveloperName: "Owner",
      protected: false,
      humanOnly: false,
      sampleTier: "TIER_2",
      systemTags: ["VERIFIED_BUYER_AUDIENCE"],
      manualTags: [],
      hasPendingAgentProposal: false,
      viewerCanPerformDailyOperations: true,
      creatorPostRate: 0.89,
      creatorAverageVideoViews: 14200,
      creatorUnitsSold: 295,
      creatorPerformanceMarket: "US",
      creatorPerformanceObservedAt: nowIso,
      creatorGmv: {
        __typename: "Money",
        amount: 4120,
        minimumAmount: 3000,
        maximumAmount: 6000,
        currency: "USD",
        window: "30D",
        precision: "EXACT",
      },
      proposal: null,
      sampleApplication: {
        __typename: "AffiliateSampleApplication",
        id: "dev_app_sample_2",
        userId,
        shopId: TEST_SHOP_ID,
        platformApplicationId: "749510002",
        creatorRelationshipId: "dev_rel_2",
        creatorId: "creator_chloe",
        creatorOpenId: "open_chloe",
        creatorName: "Chloe Bennett",
        creatorUsername: "@chloeskincare",
        productId: "1729401002",
        skuId: "sku_ceramide_1",
        skuName: "50ml Jar",
        productTitle: "Barrier Repair Ceramide Gel Cream 50ml",
        skuImageUrl: SEED_PRODUCTS[1].coverImage,
        status: "PENDING_REVIEW",
        sampleWorkStatus: "PENDING_REVIEW",
        partnerName: null,
        sampleType: "FREE",
        sourceCollaboration: null,
        reviewDisposition: null,
        reviewDispositionRevision: 0,
        merchantReviewDecision: null,
        merchantReviewExecutionMode: null,
        merchantReviewRejectReason: null,
        merchantReviewRejectReasonExplanation: null,
        merchantReviewNote: null,
        merchantReviewDecidedAt: null,
        merchantReviewActorType: null,
        merchantReviewActor: null,
        merchantReviewByShopRules: false,
        platformStatus: "PENDING_APPROVAL",
        approveExpirationAt: row2ExpireAt,
        firstObservedAt: row2ObservedAt,
        lastObservedAt: nowIso,
        projectionRevision: 1,
        shippedAt: null,
        deliveredAt: null,
        order: null,
        applicationTime: row2ObservedAt,
        expireTime: row2ExpireAt,
        trackingNumber: null,
        reviewDecision: null,
        reviewDecisionAt: null,
      },
    },
  ];
}

function buildCampaignObject(userId, input, idOverride) {
  const nowIso = new Date().toISOString();
  const leadProductId = input?.products?.[0]?.productId || input?.productId || "1729401001";
  const preview = buildProductPreview(leadProductId);
  const campaignId = idOverride || `dev_camp_${Date.now()}`;
  return {
    __typename: "AffiliateCampaign",
    id: campaignId,
    userId,
    shopId: input?.shopId || TEST_SHOP_ID,
    name: input?.name || `${preview.title.slice(0, 24)} Starter`,
    status: input?.status || "ACTIVE",
    productSnapshotId: `ps_${leadProductId}`,
    productSnapshotHash: `hash_${leadProductId}`,
    productSnapshot: {
      __typename: "AffiliateCampaignProductSnapshot",
      id: `ps_${leadProductId}`,
      productId: preview.productId,
      title: preview.title,
      sellerSkus: ["GL-VITC-30ML"],
      description: preview.description,
      status: "ACTIVATE",
      coverImage: preview.coverImage,
      originalCurrency: "USD",
      minimumPriceUsdAmount: preview.minimumPriceUsdAmount,
      maximumPriceUsdAmount: preview.maximumPriceUsdAmount,
      categoryPathIds: preview.categoryPathIds,
      categoryPathNames: preview.categoryPathNames,
      brandId: "brand_glowlab",
      brandName: "GlowLab",
      observedAt: nowIso,
      snapshotHash: `hash_${leadProductId}`,
    },
    searchPlanGuidance: input?.searchPlanGuidance ?? null,
    searchPlanExplanationLocale: input?.searchPlanExplanationLocale ?? "zh",
    searchPlanning: {
      __typename: "AffiliateCampaignSearchPlanning",
      state: "READY",
      generationSequence: 1,
      activePlanId: `plan_${campaignId}`,
      lastPlanCompletedAt: nowIso,
      generationRequest: null,
    },
    market: "US",
    resolvedTimeZone: "America/Los_Angeles",
    dailyOutreachTarget: input?.dailyOutreachTarget || 30,
    products: (input?.products && input.products.length > 0
      ? input.products
      : [{ productId: leadProductId, commissionRatePercent: 15, shopAdsCommissionRatePercent: 5 }]
    ).map((p) => ({
      __typename: "AffiliateCampaignProduct",
      productId: p.productId,
      commissionRatePercent: p.commissionRatePercent ?? 15,
      shopAdsCommissionRatePercent: p.shopAdsCommissionRatePercent ?? null,
    })),
    endDays: input?.endDays ?? 30,
    isSampleApprovalExempt: Boolean(input?.isSampleApprovalExempt),
    sellerContactEmail: input?.sellerContactEmail || "seller@glowlab-test.com",
    selectionPolicy: {
      __typename: "AffiliateCampaignSelectionPolicy",
      strategy: input?.selectionPolicy?.strategy || "AI_PRE_APPROVAL",
    },
    firstTouchMode: input?.firstTouchMode || "TARGET_COLLABORATION_AND_MESSAGE",
    reachProtectedCreators: Boolean(input?.reachProtectedCreators),
    outreachPacingMode: input?.outreachPacingMode || "UNIFORM",
    messageTemplateText:
      input?.messageTemplateText ||
      "Hey {{creator_name}}! Would love to send you a free sample of Vitamin C Serum (15% commission)!",
    collaborationInvitationText:
      input?.collaborationInvitationText ||
      "Collaborate on Vitamin C Brightening Serum 30ml (15% commission + free sample)",
    messageTemplateSource: "AI",
    messageProductName: input?.messageProductName || preview.title,
    templateVersion: 1,
    templateTextHash: `tpl_${Date.now()}`,
    configRevision: 1,
    needsReconfiguration: false,
    nextTickAt: new Date(Date.now() + 60 * 1000).toISOString(),
    activatedAt: nowIso,
    pausedAt: null,
    completedAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    createdByBusinessDeveloperId: null,
    createdBy: {
      __typename: "AffiliateCampaignActor",
      kind: "OWNER",
      displayName: "Owner",
      businessDeveloperId: null,
    },
  };
}

const ALL_SHOP_SETTING_GROUPS = [
  "AFFILIATE_AI_ENABLED",
  "AFFILIATE_BUSINESS_PROMPT",
  "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS",
  "AFFILIATE_DECISION_THRESHOLDS",
  "AFFILIATE_DAILY_OUTREACH_LIMIT",
  "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP",
  "CS_AI_ENABLED",
  "CS_AI_AFTER_SALE_DECISIONS",
  "CS_AFTER_SALE_RULES",
  "CS_BUSINESS_PROMPT",
  "CS_LOGISTICS_REMINDERS",
  "CS_MESSAGE_AUTO_TRANSLATION",
  "CS_ESCALATION_ROUTE",
  "CS_BAD_REVIEW_FOLLOW_UP",
];

function createInitialShopSettingDefaults() {
  const nowIso = new Date().toISOString();
  return {
    __typename: "ShopSettingDefaults",
    affiliateAiEnabled: {
      __typename: "ShopSettingAffiliateAiEnabledDefault",
      revision: 1,
      updatedAt: nowIso,
      value: false,
    },
    csAiEnabled: {
      __typename: "ShopSettingCsAiEnabledDefault",
      revision: 1,
      updatedAt: nowIso,
      value: {
        __typename: "ShopSettingCsAiEnabled",
        enabled: false,
        releaseChatAssignment: false,
      },
    },
    affiliateBusinessPrompt: {
      __typename: "ShopSettingTextDefault",
      revision: 1,
      updatedAt: nowIso,
      value: "",
    },
    affiliateSampleReviewInstructions: {
      __typename: "ShopSettingTextDefault",
      revision: 1,
      updatedAt: nowIso,
      value: "",
    },
    affiliateDecisionThresholds: {
      __typename: "ShopSettingDecisionThresholdsDefault",
      revision: 1,
      updatedAt: nowIso,
      value: {
        __typename: "ShopSettingDecisionThresholds",
        minExpectedSalesUnits: 1,
      },
    },
    affiliateDailyOutreachLimit: {
      __typename: "ShopSettingDailyOutreachLimitDefault",
      revision: 1,
      updatedAt: nowIso,
      value: 30,
    },
    affiliateSamplePerformanceFollowUp: {
      __typename: "ShopSettingSamplePerformanceFollowUpDefault",
      revision: 1,
      updatedAt: nowIso,
      value: {
        __typename: "ShopSettingSamplePerformanceFollowUp",
        enabled: false,
        lowOrderThreshold: 3,
        stages: [],
      },
    },
    csAiAfterSaleDecisions: {
      __typename: "ShopSettingAiAfterSaleDecisionsDefault",
      revision: 1,
      updatedAt: nowIso,
      value: false,
    },
    csAfterSaleRules: {
      __typename: "ShopSettingTextDefault",
      revision: 1,
      updatedAt: nowIso,
      value: "",
    },
    csBusinessPrompt: {
      __typename: "ShopSettingTextDefault",
      revision: 1,
      updatedAt: nowIso,
      value: "",
    },
    csLogisticsReminders: {
      __typename: "ShopSettingLogisticsRemindersDefault",
      revision: 1,
      updatedAt: nowIso,
      value: {
        __typename: "ShopSettingLogisticsReminders",
        pickupReminderEnabled: false,
        deliveryFailureReminderEnabled: false,
      },
    },
    csMessageAutoTranslation: {
      __typename: "ShopSettingMessageAutoTranslationDefault",
      revision: 1,
      updatedAt: nowIso,
      value: "ESCALATED",
    },
    csEscalationRoute: {
      __typename: "ShopSettingEscalationRouteDefault",
      revision: 1,
      updatedAt: nowIso,
      value: {
        __typename: "ShopSettingEscalationRoute",
        escalationChannelId: "",
        escalationRecipientId: "",
      },
    },
    csBadReviewFollowUp: {
      __typename: "ShopSettingBadReviewFollowUpDefault",
      revision: 1,
      updatedAt: nowIso,
      value: {
        __typename: "ShopSettingBadReviewFollowUp",
        enabled: false,
        badReviewReachout: {
          __typename: "BadReviewReachoutConfig",
          enabled: false,
          mode: "AI",
          stars: 3,
          recentDays: 14,
          maxAttempts: 3,
        },
      },
    },
  };
}

function defaultFieldKeyForGroup(group) {
  switch (group) {
    case "AFFILIATE_AI_ENABLED":
      return "affiliateAiEnabled";
    case "AFFILIATE_BUSINESS_PROMPT":
      return "affiliateBusinessPrompt";
    case "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS":
      return "affiliateSampleReviewInstructions";
    case "AFFILIATE_DECISION_THRESHOLDS":
      return "affiliateDecisionThresholds";
    case "AFFILIATE_DAILY_OUTREACH_LIMIT":
      return "affiliateDailyOutreachLimit";
    case "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP":
      return "affiliateSamplePerformanceFollowUp";
    case "CS_AI_ENABLED":
      return "csAiEnabled";
    case "CS_AI_AFTER_SALE_DECISIONS":
      return "csAiAfterSaleDecisions";
    case "CS_AFTER_SALE_RULES":
      return "csAfterSaleRules";
    case "CS_BUSINESS_PROMPT":
      return "csBusinessPrompt";
    case "CS_LOGISTICS_REMINDERS":
      return "csLogisticsReminders";
    case "CS_MESSAGE_AUTO_TRANSLATION":
      return "csMessageAutoTranslation";
    case "CS_ESCALATION_ROUTE":
      return "csEscalationRoute";
    case "CS_BAD_REVIEW_FOLLOW_UP":
      return "csBadReviewFollowUp";
    default:
      return null;
  }
}

function readShopSettingValue(shop, group) {
  const cs = shop?.services?.customerService;
  const aff = shop?.services?.affiliateService;
  switch (group) {
    case "AFFILIATE_AI_ENABLED":
      return Boolean(aff?.enabled);
    case "AFFILIATE_BUSINESS_PROMPT":
      return aff?.businessPrompt ?? "";
    case "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS":
      return aff?.sampleReviewInstructions ?? "";
    case "AFFILIATE_DECISION_THRESHOLDS":
      return { minExpectedSalesUnits: aff?.decisionThresholds?.minExpectedSalesUnits ?? null };
    case "AFFILIATE_DAILY_OUTREACH_LIMIT":
      return aff?.campaignDailyCreatorOutreachLimit ?? 30;
    case "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP":
      return {
        enabled: Boolean(aff?.samplePerformanceFollowUp?.enabled),
        lowOrderThreshold: aff?.samplePerformanceFollowUp?.lowOrderThreshold ?? null,
        stages: (aff?.samplePerformanceFollowUp?.stages || []).map((s) => ({
          id: s.id,
          delayDays: s.delayDays,
        })),
      };
    case "CS_AI_ENABLED":
      return { enabled: Boolean(cs?.enabled), releaseChatAssignment: false };
    case "CS_AI_AFTER_SALE_DECISIONS":
      return Boolean(cs?.aiAfterSaleDecisionsEnabled);
    case "CS_AFTER_SALE_RULES":
      return cs?.afterSaleRules ?? "";
    case "CS_BUSINESS_PROMPT":
      return cs?.businessPrompt ?? "";
    case "CS_LOGISTICS_REMINDERS":
      return {
        pickupReminderEnabled: Boolean(cs?.pickupReminderEnabled),
        deliveryFailureReminderEnabled: Boolean(cs?.deliveryFailureReminderEnabled),
      };
    case "CS_MESSAGE_AUTO_TRANSLATION":
      return cs?.messageAutoTranslation ?? "OFF";
    case "CS_ESCALATION_ROUTE":
      return {
        escalationChannelId: cs?.escalationChannelId ?? "",
        escalationRecipientId: cs?.escalationRecipientId ?? "",
      };
    case "CS_BAD_REVIEW_FOLLOW_UP":
      return {
        enabled: Boolean(cs?.reviewOptimization?.enabled),
        badReviewReachout: {
          enabled: Boolean(cs?.reviewOptimization?.badReviewReachout?.enabled),
          mode: cs?.reviewOptimization?.badReviewReachout?.mode ?? "AI",
          stars: cs?.reviewOptimization?.badReviewReachout?.stars ?? 3,
          recentDays: cs?.reviewOptimization?.badReviewReachout?.recentDays ?? 14,
          maxAttempts: cs?.reviewOptimization?.badReviewReachout?.maxAttempts ?? 3,
        },
      };
    default:
      return null;
  }
}

function settingValuesEqual(group, a, b) {
  if (group === "CS_AI_ENABLED") {
    return Boolean(a?.enabled) === Boolean(b?.enabled);
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

function applyDefaultToShop(shop, group, defaultValue, mode = "INHERIT", addition = null) {
  const nowIso = new Date().toISOString();
  const cs = shop.services.customerService;
  const aff = shop.services.affiliateService;
  const combinedText =
    mode === "APPEND" && addition
      ? defaultValue
        ? `${defaultValue}\n\n${addition}`
        : addition
      : (defaultValue ?? "");

  switch (group) {
    case "AFFILIATE_AI_ENABLED":
      aff.enabled = Boolean(defaultValue);
      if (aff.enabled && !aff.executor) aff.executor = "BACKEND";
      break;
    case "AFFILIATE_BUSINESS_PROMPT":
      aff.businessPrompt = combinedText || null;
      break;
    case "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS":
      aff.sampleReviewInstructions = combinedText || null;
      break;
    case "AFFILIATE_DECISION_THRESHOLDS":
      aff.decisionThresholds = {
        __typename: "AffiliateDecisionThresholds",
        minExpectedSalesUnits: defaultValue?.minExpectedSalesUnits ?? null,
      };
      break;
    case "AFFILIATE_DAILY_OUTREACH_LIMIT":
      aff.campaignDailyCreatorOutreachLimit = defaultValue;
      aff.campaignDailyCreatorOutreachLimitRevision = (aff.campaignDailyCreatorOutreachLimitRevision ?? 0) + 1;
      aff.campaignDailyCreatorOutreachLimitUpdatedAt = nowIso;
      break;
    case "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP":
      aff.samplePerformanceFollowUp = {
        __typename: "AffiliateSamplePerformanceFollowUpConfig",
        enabled: Boolean(defaultValue?.enabled),
        lowOrderThreshold: defaultValue?.lowOrderThreshold ?? null,
        stages: (defaultValue?.stages || []).map((s, idx) => ({
          __typename: "AffiliateSamplePerformanceFollowUpStageConfig",
          id: s.id || `stage_${idx + 1}`,
          delayDays: s.delayDays,
        })),
        revision: (aff.samplePerformanceFollowUp?.revision ?? 0) + 1,
        updatedAt: nowIso,
      };
      break;
    case "CS_AI_ENABLED":
      cs.enabled = Boolean(defaultValue?.enabled);
      if (cs.enabled && !cs.executor) cs.executor = "BACKEND";
      break;
    case "CS_AI_AFTER_SALE_DECISIONS":
      cs.aiAfterSaleDecisionsEnabled = Boolean(defaultValue);
      break;
    case "CS_AFTER_SALE_RULES":
      cs.afterSaleRules = combinedText || null;
      break;
    case "CS_BUSINESS_PROMPT":
      cs.businessPrompt = combinedText || null;
      break;
    case "CS_LOGISTICS_REMINDERS":
      cs.pickupReminderEnabled = Boolean(defaultValue?.pickupReminderEnabled);
      cs.deliveryFailureReminderEnabled = Boolean(defaultValue?.deliveryFailureReminderEnabled);
      break;
    case "CS_MESSAGE_AUTO_TRANSLATION":
      cs.messageAutoTranslation = defaultValue ?? "OFF";
      break;
    case "CS_ESCALATION_ROUTE":
      cs.escalationChannelId = defaultValue?.escalationChannelId || null;
      cs.escalationRecipientId = defaultValue?.escalationRecipientId || null;
      break;
    case "CS_BAD_REVIEW_FOLLOW_UP":
      cs.reviewOptimization = {
        __typename: "ReviewOptimizationConfig",
        enabled: Boolean(defaultValue?.enabled),
        badReviewReachout: {
          __typename: "BadReviewReachoutConfig",
          enabled: Boolean(defaultValue?.badReviewReachout?.enabled),
          mode: defaultValue?.badReviewReachout?.mode || "AI",
          stars: defaultValue?.badReviewReachout?.stars ?? 3,
          recentDays: defaultValue?.badReviewReachout?.recentDays ?? 14,
          maxAttempts: defaultValue?.badReviewReachout?.maxAttempts ?? 3,
        },
      };
      break;
    default:
      break;
  }
}

function setShopSourceEntry(shop, group, mode, addition, appliedRevision) {
  if (!Array.isArray(shop.settingSources)) shop.settingSources = [];
  const entry = {
    __typename: "ShopSettingSourceView",
    group,
    mode,
    addition: mode === "APPEND" ? (addition ?? "") : null,
    appliedRevision,
    failedAt: null,
    failureCode: null,
    failureMessage: null,
  };
  const idx = shop.settingSources.findIndex((s) => s.group === group);
  if (idx >= 0) shop.settingSources[idx] = entry;
  else shop.settingSources.push(entry);
}

function getShopSourceEntry(shop, group) {
  return (
    shop?.settingSources?.find((s) => s.group === group) ?? {
      group,
      mode: "OWN",
      addition: null,
      appliedRevision: 0,
    }
  );
}

function createInitialAffiliateOperationalSettings(userId) {
  return {
    __typename: "AffiliateOperationalSettings",
    id: `dev_aff_ops_${userId}`,
    userId,
    unrepliedMessageLookbackDays: 90,
    autoClaimOnSampleApproval: false,
    autoReleaseOnSampleRejection: false,
    releaseBeforeSampleExpiryHours: 72,
    enabledCreatorAssignmentTriggers: [
      "CREATOR_INBOUND",
      "SAMPLE_APPLICATION",
      "TARGET_COLLABORATION",
      "CAMPAIGN_FIRST_TOUCH",
      "PLATFORM_ACTION",
    ],
    creatorAssignmentTriggersCustomized: false,
    bdCampaignSampleAssignmentDays: 14,
    effectiveBdCampaignSampleAssignmentDays: 14,
    campaignNameTemplate: "",
    bdDailyOutreachLimit: null,
    bdShopDailyOutreachLimit: null,
    creatorListDailyOutreachLimit: null,
    bdCreatorListMaxCreators: null,
    onboardingCompletedAt: null,
  };
}

function createMockChannelAccount({ id, platform, platformAccountId, displayName, managerUserId, managerName, loginPeerId = null }) {
  const nowIso = new Date().toISOString();
  return {
    __typename: "AgentChannelAccount",
    id,
    platform,
    platformAccountId,
    displayName,
    status: "CONNECTED",
    statusMessage: null,
    lastConnectedAt: nowIso,
    lastInboundAt: null,
    pausedUntil: null,
    contactPolicy: platform === "FEISHU" ? "OPEN" : "APPROVAL",
    loginPeerId,
    managerUserId,
    managerName,
    createdAt: nowIso,
  };
}

function createMockChannelPeer({ id, channelAccountId, platform, channelAccountName, peerId, displayName, source = "OWNER_SCAN", status = "APPROVED" }) {
  const nowIso = new Date().toISOString();
  return {
    __typename: "AgentChannelPeer",
    id,
    channelAccountId,
    platform,
    channelAccountName,
    peerId,
    displayName,
    assignedUserId: null,
    assigneeName: null,
    assignedExplicitly: false,
    assignedAt: null,
    status,
    source,
    requestPreview: null,
    requestedAt: nowIso,
    decidedAt: status === "APPROVED" ? nowIso : null,
    lastInboundAt: nowIso,
    chatSessionId: null,
  };
}

function seedConnectedChannel(backendChannels, { platform, platformAccountId, displayName, managerUserId, managerName }) {
  const seq = ++backendChannels.seq;
  const accountId = `dev_ch_${platform.toLowerCase()}_${seq}`;
  const account = createMockChannelAccount({
    id: accountId,
    platform,
    platformAccountId: platformAccountId || (platform === "FEISHU" ? `cli_dev_${seq}` : `wx_bot_${seq}`),
    displayName: displayName || (platform === "FEISHU" ? "TK匠飞书通知助手" : "TK匠微信通知助手"),
    managerUserId,
    managerName,
    loginPeerId: platform === "WECHAT" ? `wx_owner_${seq}` : null,
  });
  backendChannels.accounts.push(account);
  const peers =
    platform === "WECHAT"
      ? [
          createMockChannelPeer({
            id: `dev_peer_${seq}_1`,
            channelAccountId: accountId,
            platform,
            channelAccountName: account.displayName,
            peerId: `wx_owner_${seq}`,
            displayName: "店主微信 (本人)",
            source: "OWNER_SCAN",
          }),
          createMockChannelPeer({
            id: `dev_peer_${seq}_2`,
            channelAccountId: accountId,
            platform,
            channelAccountName: account.displayName,
            peerId: `wx_ops_${seq}`,
            displayName: "售后值班微信",
            source: "FIRST_MESSAGE",
          }),
        ]
      : [
          createMockChannelPeer({
            id: `dev_peer_${seq}_1`,
            channelAccountId: accountId,
            platform,
            channelAccountName: account.displayName,
            peerId: `ou_feishu_owner_${seq}`,
            displayName: "店主飞书 (本人)",
            source: "OWNER_SCAN",
          }),
          createMockChannelPeer({
            id: `dev_peer_${seq}_2`,
            channelAccountId: accountId,
            platform,
            channelAccountName: account.displayName,
            peerId: `oc_feishu_ops_${seq}`,
            displayName: "客服转人工值班群",
            source: "FIRST_MESSAGE",
          }),
        ];
  backendChannels.peersByAccountId.set(accountId, peers);
  return account;
}

function findShop(storeState, shopId) {
  if (!storeState?.shops?.length) return null;
  if (shopId) {
    const matched = storeState.shops.find((s) => s.id === shopId);
    if (matched) return matched;
  }
  return storeState.shops[0];
}

function createAccountState(preset) {
  const shops =
    preset.mode === "group"
      ? [
          createInitialShop(preset.userId, {
            id: "dev_shop_glowlab_us",
            platformAppId: APP_ID_US_LOCAL,
            platformShopId: "749500018821",
            shopName: "GlowLab Beauty US (本土测试店)",
            alias: "GlowLab Beauty US",
            region: "US",
            timezone: "America/Los_Angeles",
            settingSources: ALL_SHOP_SETTING_GROUPS.map((group) => ({
              __typename: "ShopSettingSourceView",
              group,
              mode: "INHERIT",
              addition: null,
              appliedRevision: 1,
              failedAt: null,
              failureCode: null,
              failureMessage: null,
            })),
          }),
          createInitialShop(preset.userId, {
            id: "dev_shop_glowlab_uk",
            platformAppId: APP_ID_GB_CB,
            platformShopId: "749500018822",
            shopName: "GlowLab Skincare UK (本地测试店)",
            alias: "GlowLab Skincare UK",
            region: "GB",
            timezone: "Europe/London",
            settingSources: ALL_SHOP_SETTING_GROUPS.map((group) => ({
              __typename: "ShopSettingSourceView",
              group,
              mode:
                group === "CS_BUSINESS_PROMPT" || group === "AFFILIATE_DAILY_OUTREACH_LIMIT"
                  ? "OWN"
                  : "INHERIT",
              addition: null,
              appliedRevision:
                group === "CS_BUSINESS_PROMPT" || group === "AFFILIATE_DAILY_OUTREACH_LIMIT"
                  ? 0
                  : 1,
              failedAt: null,
              failureCode: null,
              failureMessage: null,
            })),
            customerService: {
              businessPrompt:
                "【UK 店专属客服规则】\n1. 英区买家发货时效 5-7 个工作日。\n2. 退货支持英区本地仓地址退回。",
            },
            affiliateService: {
              campaignDailyCreatorOutreachLimit: 50,
            },
          }),
          createInitialShop(preset.userId, {
            id: "dev_shop_glowlab_home_us",
            platformAppId: APP_ID_US_CB,
            platformShopId: "749500018823",
            shopName: "GlowLab Home US (跨境测试店)",
            alias: "GlowLab Home US (跨境)",
            region: "US",
            timezone: "America/Los_Angeles",
            settingSources: ALL_SHOP_SETTING_GROUPS.map((group) => ({
              __typename: "ShopSettingSourceView",
              group,
              mode: "INHERIT",
              addition: null,
              appliedRevision: 1,
              failedAt: null,
              failureCode: null,
              failureMessage: null,
            })),
          }),
        ]
      : preset.mode === "us_cb"
        ? [createInitialShop(preset.userId, shopMetaForPlatformApp(APP_ID_US_CB))]
        : [createInitialShop(preset.userId, shopMetaForPlatformApp(APP_ID_US_LOCAL))];

  const shopSettingDefaults = createInitialShopSettingDefaults();
  const affiliateOperationalSettings = createInitialAffiliateOperationalSettings(preset.userId);
  const backendChannels = {
    seq: 0,
    accounts: [],
    peersByAccountId: new Map(),
    wechatLogins: new Map(),
  };

  const agentChat = {
    seq: 0,
    sessions: [],
    messagesBySession: new Map(),
    eventsByRun: new Map(),
  };

  const state = {
    userId: preset.userId,
    slug: preset.slug,
    email: preset.email,
    name: preset.name,
    description: preset.description,
    connected: preset.mode !== "newuser",
    pendingOauthPlatformAppId: null,
    shops,
    get shop() {
      return this.shops[0];
    },
    shopSettingDefaults,
    affiliateOperationalSettings,
    affiliateApprovalPolicies: [],
    backendChannels,
    campaigns: [],
    samples: createInitialSamples(preset.userId),
    productKnowledges: [],
    agentChat,
    reset() {
      const fresh = createAccountState(preset);
      this.connected = fresh.connected;
      this.pendingOauthPlatformAppId = fresh.pendingOauthPlatformAppId;
      this.shops = fresh.shops;
      this.shopSettingDefaults = fresh.shopSettingDefaults;
      this.affiliateOperationalSettings = fresh.affiliateOperationalSettings;
      this.affiliateApprovalPolicies = fresh.affiliateApprovalPolicies;
      this.backendChannels = fresh.backendChannels;
      this.campaigns = fresh.campaigns;
      this.samples = fresh.samples;
      this.productKnowledges = fresh.productKnowledges;
      this.agentChat = fresh.agentChat;
    },
  };

  if (preset.mode === "group") {
    shopSettingDefaults.csBusinessPrompt.value =
      "【店群通用客服规则】\n1. 礼貌核实订单号与物流轨迹。\n2. 破损漏液先索要照片凭证，小额补偿 ≤ $10。";
    shopSettingDefaults.csAfterSaleRules.value =
      "1. 商品破损/漏液且提供清晰照片凭证时支持 ≤ $15 仅退款。\n2. 无理由退货需买家承担运费寄回对应站点退货仓。";
    shopSettingDefaults.affiliateBusinessPrompt.value =
      "语气亲切自然，突出产品核心卖点与 15% 公开佣金，欢迎免费寄样试拍。";
    shopSettingDefaults.affiliateDailyOutreachLimit.value = 30;
    for (const s of shops) {
      for (const group of ALL_SHOP_SETTING_GROUPS) {
        if (getShopSourceEntry(s, group).mode === "INHERIT") {
          const key = defaultFieldKeyForGroup(group);
          if (key && shopSettingDefaults[key]) {
            applyDefaultToShop(s, group, shopSettingDefaults[key].value, "INHERIT", null);
          }
        }
      }
    }
  }

  if (preset.mode === "live") {
    const primaryShop = shops[0];
    const csPrompt =
      "【店铺主营类目】美妆个护\n1. 小额退款/补偿权限：单笔 ≤ $15 可自主处理，超出转人工。\n2. 破损先礼貌索要照片凭证。\n3. 遇到差评威胁立即冻结赔付并转人工。";
    const afterSaleText =
      "1. 单笔 ≤ $15 破损漏液提供照片可自动同意仅退款。\n2. 超出金额或疑似恶意退货转人工复核。";
    primaryShop.services.customerService.enabled = true;
    primaryShop.services.customerService.executor = "BACKEND";
    primaryShop.services.customerService.runProfileId = "CUSTOMER_SERVICE_OPERATOR";
    primaryShop.services.customerService.businessPrompt = csPrompt;
    primaryShop.services.customerService.afterSaleRules = afterSaleText;
    primaryShop.services.affiliateService.enabled = true;
    primaryShop.services.affiliateService.executor = "BACKEND";
    primaryShop.services.affiliateService.runProfileId = "AFFILIATE_OPERATOR";
    primaryShop.services.affiliateService.campaignDailyCreatorOutreachLimit = 30;
    shopSettingDefaults.csAiEnabled.value.enabled = true;
    shopSettingDefaults.csBusinessPrompt.value = csPrompt;
    shopSettingDefaults.csAfterSaleRules.value = afterSaleText;
    shopSettingDefaults.affiliateAiEnabled.value = true;
    affiliateOperationalSettings.onboardingCompletedAt = new Date(Date.now() - 86400000).toISOString();
    seedConnectedChannel(backendChannels, {
      platform: "WECHAT",
      platformAccountId: "wx_bot_live_1",
      displayName: "TK匠微信通知助手",
      managerUserId: preset.userId,
      managerName: preset.name,
    });
    primaryShop.services.customerService.escalationChannelId = `wechat:${backendChannels.accounts[0].id}`;
    primaryShop.services.customerService.escalationRecipientId = "wx_owner_1";
    state.campaigns.push(
      buildCampaignObject(
        preset.userId,
        { name: "Vitamin C Serum Starter", dailyOutreachTarget: 30, endDays: 30 },
        "dev_camp_live_seed_1",
      ),
    );
    state.productKnowledges.push({
      __typename: "ProductKnowledge",
      id: "dev_pk_seed_1",
      name: "Vitamin C Brightening Serum 30ml 卖点知识卡",
      merchantPid: "1729401001",
      status: "ACTIVE",
      revision: 1,
      bindingCount: 1,
      usageInstructionsMarkdown: "### 核心卖点\n- 15% 左旋维C + 阿魏酸提亮抗氧\n- 清爽不粘腻，早C晚A友好",
      qaMarkdown: "### 常见买家问答\n- 敏感肌建议先耳后测试，白天搭配防晒使用。",
      creativeCasesMarkdown: "### 达人拍法建议\n- 7天对比镜头 + 质地滴管特写。",
      archivedAt: null,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString(),
    });
  }

  return state;
}

const PRESET_ACCOUNTS = [
  {
    slug: "newuser",
    userId: "dev_u_newuser",
    email: "newuser@tktest.local",
    name: "New Seller (0店)",
    description: "0 店铺全新账号：体验强制首登弹窗 → 模拟授权（支持全地区市场 · 本土/跨境）→ 5 秒快照 → 从头配置",
    mode: "newuser",
  },
  {
    slug: "seller-us",
    userId: "dev_u_seller_us",
    email: "seller-us@tktest.local",
    name: "US Seller (美区本土·待配置)",
    description: "已连 1 家美区本土测试店（dev_app_tiktok_us_local，未开客服/达人开关）：直接体验达人 & AI 客服手把手配置",
    mode: "connected",
  },
  {
    slug: "seller-us-cb",
    userId: "dev_u_seller_us_cb",
    email: "seller-us-cb@tktest.local",
    name: "US Cross-Border Seller (美区跨境)",
    description: "已连 1 家美区跨境测试店（dev_app_tiktok_us_cb）：测试 AI 客服正常 + 达人页「美区跨境暂未开放」礼貌提示",
    mode: "us_cb",
  },
  {
    slug: "seller-group",
    userId: "dev_u_seller_group",
    email: "seller-group@tktest.local",
    name: "Multi-Shop Group (3店混连)",
    description: "已连 3 家店铺（GlowLab Beauty US 本土 / Skincare UK / Home US 跨境）：测店群全店继承批量配置 + 单店例外 + 混连提示",
    mode: "group",
  },
  {
    slug: "seller-live",
    userId: "dev_u_seller_live",
    email: "seller-live@tktest.local",
    name: "Live Seller (已上线)",
    description: "已连美区本土店且已开启客服与微信通知、已有 1 条 ACTIVE 达人计划和 1 份商品知识库，查看日常运营态",
    mode: "live",
  },
];

const accountsByUserId = new Map();
const accountsByEmail = new Map();
const accountsBySlug = new Map();

for (const preset of PRESET_ACCOUNTS) {
  const acc = createAccountState(preset);
  accountsByUserId.set(acc.userId, acc);
  accountsByEmail.set(acc.email, acc);
  accountsBySlug.set(acc.slug, acc);
}

// Fallback store when someone signs in with a real staging email instead of @tktest.local
const stagingOverlayStore = createAccountState({
  slug: "staging-overlay",
  userId: "staging_overlay",
  email: "staging@local",
  name: "Staging Overlay",
  description: "",
  mode: "newuser",
});

function getOrCreateLocalAccountByEmail(rawEmail) {
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!email.endsWith("@tktest.local")) return null;
  let acc = accountsByEmail.get(email);
  if (!acc) {
    const slug = email.split("@")[0].replace(/[^a-z0-9_-]/gi, "-");
    acc = createAccountState({
      slug,
      userId: `dev_u_${slug}_${Date.now()}`,
      email,
      name: `${slug} (本地测试号)`,
      description: "现场新注册的本地测试账号（0 店铺）",
      mode: "newuser",
    });
    accountsByUserId.set(acc.userId, acc);
    accountsByEmail.set(email, acc);
    accountsBySlug.set(slug, acc);
  }
  return acc;
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function getActiveLocalAccount(req) {
  const cookies = parseCookies(req?.headers?.cookie);
  const uid = cookies[DEV_SESSION_COOKIE];
  if (!uid) return null;
  return accountsByUserId.get(uid) ?? null;
}

function makeFakeJwt(account) {
  const encode = (obj) =>
    Buffer.from(JSON.stringify(obj), "utf8")
      .toString("base64")
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");
  const header = encode({ alg: "HS256", typ: "JWT" });
  const payload = encode({
    sub: account.userId,
    email: account.email,
    exp: Math.floor(Date.now() / 1000) + 7200,
    iat: Math.floor(Date.now() / 1000),
  });
  return `${header}.${payload}.dev_local_sig`;
}

function sessionCookieHeader(userId) {
  return `${DEV_SESSION_COOKIE}=${encodeURIComponent(userId)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;
}

function clearSessionCookieHeader() {
  return `${DEV_SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

function deepMerge(target, source) {
  if (!source || typeof source !== "object" || Array.isArray(source)) return target;
  for (const [key, val] of Object.entries(source)) {
    if (val && typeof val === "object" && !Array.isArray(val) && target[key] && typeof target[key] === "object") {
      deepMerge(target[key], val);
    } else if (val !== undefined) {
      target[key] = val;
    }
  }
  return target;
}

// Active WebSocket subscribers tracked for live push of oauthComplete / shopUpdated
const activeWsClients = new Set();

function pushSubscriptionEvent(userId, field, payloadData) {
  for (const client of activeWsClients) {
    if (userId && client.userId && client.userId !== userId) continue;
    const subId = client.subscriptions.get(field);
    if (!subId || client.clientWs.readyState !== WebSocket.OPEN) continue;
    try {
      client.clientWs.send(
        JSON.stringify({
          id: subId,
          type: "next",
          payload: { data: { [field]: payloadData } },
        }),
      );
    } catch {
      // Ignore closed sockets
    }
  }
}

function completeLocalOAuth(storeState) {
  const appId = storeState.pendingOauthPlatformAppId || APP_ID_US_LOCAL;
  const meta = shopMetaForPlatformApp(appId);
  if (!storeState.connected && storeState.shops.length <= 1) {
    storeState.shops = [createInitialShop(storeState.userId, meta)];
  } else if (storeState.pendingOauthPlatformAppId) {
    const existing = storeState.shops.find((s) => s.platformAppId === appId);
    if (!existing) {
      storeState.shops.push(
        createInitialShop(storeState.userId, {
          ...meta,
          id: `dev_shop_${appId}_${storeState.shops.length + 1}`,
          platformShopId: String(749500018821 + storeState.shops.length),
        }),
      );
    }
  }
  storeState.connected = true;
  storeState.pendingOauthPlatformAppId = null;
  pushSubscriptionEvent(storeState.userId, "oauthComplete", {
    __typename: "OAuthCompletePayload",
    shopId: storeState.shop.id,
    shopName: storeState.shop.shopName,
    platform: "TIKTOK_SHOP",
    shops: storeState.shops,
  });
}

// ---------------------------------------------------------------------------
// Dev Helper HTML Routes (/__dev/*)
// ---------------------------------------------------------------------------

function handleDevRoute(req, res, url) {
  const path = url.pathname;
  const activeAccount = getActiveLocalAccount(req);
  const storeState = activeAccount ?? stagingOverlayStore;

  if (path === "/__dev" || path === "/__dev/") {
    const accountRows = PRESET_ACCOUNTS.map((preset) => {
      const acc = accountsByUserId.get(preset.userId);
      const isCurrent = activeAccount?.userId === acc.userId;
      const shopSummary = acc.connected
        ? `✅ 已连 ${acc.shops.length} 店（${acc.shops.map((s) => s.alias || s.shopName).join(" / ")}）`
        : "⚪ 0 店铺";
      const csEnabledCount = acc.shops.filter((s) => s.services.customerService.enabled).length;
      const chCount = acc.backendChannels?.accounts?.length ?? 0;
      return `<div class="card" style="border-color:${isCurrent ? "#1668dc" : "#ddd"};background:${isCurrent ? "#f0f7ff" : "#fafafa"}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div>
            <strong>${acc.email}</strong>（密码：<code>test1234</code>） ${isCurrent ? "<span style='color:#1668dc;font-weight:700'>· 当前已登录</span>" : ""}
            <div style="font-size:13px;color:#555;margin-top:2px">${acc.description}</div>
            <div style="font-size:12px;color:#666;margin-top:4px">
              店铺：${shopSummary} · 推广计划：${acc.campaigns.length} · 客服已开：${csEnabledCount}/${acc.shops.length} · 微信/飞书渠道：${chCount}
            </div>
          </div>
          <div>
            <a class="btn primary" href="/__dev/login-as?user=${acc.slug}&reset=1">重置并用此号登录 →</a>
            <a class="btn" style="border:1px solid #ccc;color:#333" href="/__dev/login-as?user=${acc.slug}">直接切换</a>
          </div>
        </div>
      </div>`;
    }).join("");

    const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>TK匠 本地测试账号与店铺控制台</title>
<style>body{font-family:-apple-system,BlinkMacSystemFont,sans-serif;max-width:780px;margin:32px auto;padding:0 20px;line-height:1.6;color:#111}
.card{border:1px solid #ddd;border-radius:8px;padding:14px 18px;margin:12px 0;background:#fafafa}
.btn{display:inline-block;padding:7px 14px;border-radius:6px;text-decoration:none;font-weight:600;margin-right:6px;font-size:13px}
.primary{background:#1668dc;color:#fff}.danger{background:#fff;color:#cf1322;border:1px solid #ffa39e}
code{background:#eee;padding:2px 6px;border-radius:4px}</style></head>
<body>
<h1>TK匠 本地测试账号控制台（完全脱离真实账号与 staging）</h1>
<p>当前浏览器会话：<b>${activeAccount ? `${activeAccount.email} (${activeAccount.name})` : "未切换本地测试号（正在直连 staging 或未登录）"}</b></p>
${accountRows}
<div class="card">
  <div><b>你也可以自己点注册：</b>去 <a href="/account/register">/account/register</a> 用任意 <code>xxx@tktest.local</code> 邮箱注册（随便填图形验证码、邮箱验证码填 <code>123456</code> 即可瞬间完成，不发真实邮件、不写 staging）。</div>
</div>
<div style="margin:20px 0">
  <a class="btn primary" href="/__dev/connect">给当前账号连上测试店</a>
  <a class="btn" style="border:1px solid #1668dc;color:#1668dc" href="/__dev/connect-wechat">一键连入模拟微信通知</a>
  <a class="btn" style="border:1px solid #1668dc;color:#1668dc" href="/__dev/connect-feishu">一键连入模拟飞书通知</a>
  <a class="btn danger" href="/__dev/reset">重置当前账号 + 清空新手引导</a>
  <a class="btn" href="/" style="border:1px solid #ccc;color:#333">返回工作台 /</a>
</div>
<div class="card">
  <h3>本地通知渠道说明（<code>/connections/channels</code>）</h3>
  <ul>
    <li><b>微信：</b>在 <a href="/connections/channels">/connections/channels</a> 点「连接微信」打开二维码弹窗后约 1 秒会自动模拟扫码确认并连入（无需真机扫码）。</li>
    <li><b>飞书：</b>点「连接飞书」填写任意 <code>cli_</code> 开头的 App ID（如 <code>cli_dev_test_01</code>）和任意 App Secret（如 <code>secret123</code>）即可连接。</li>
  </ul>
</div>
<div class="card">
  <h3>可用测试商品 ID（达人建联 Step 1 可直接输入）</h3>
  <ul>
    ${SEED_PRODUCTS.map((p) => `<li><code>${p.productId}</code> — ${p.title}（$${p.priceMin}）</li>`).join("")}
  </ul>
</div>
</body></html>`;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(html);
    return true;
  }

  if (path === "/__dev/login-as") {
    const slug = url.searchParams.get("user") || "newuser";
    const shouldReset = url.searchParams.get("reset") === "1";
    const acc = accountsBySlug.get(slug) ?? accountsByUserId.get(PRESET_ACCOUNTS[0].userId);
    if (shouldReset) acc.reset();
    const html = `<!doctype html><html><head><meta charset="utf-8"></head><body>
<script>
try {
  ${shouldReset ? `
  localStorage.removeItem("onboarding_nux_state_v1");
  localStorage.removeItem("tkc.panel.settings");
  Object.keys(localStorage).forEach(function(k){
    if (k.indexOf("onboarding") >= 0 || k.indexOf("nux") >= 0 || k.indexOf("tkc.panel.workspace.") === 0) {
      localStorage.removeItem(k);
    }
  });
  sessionStorage.clear();
  ` : ""}
} catch(e) {}
location.replace("/");
</script></body></html>`;
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Set-Cookie": sessionCookieHeader(acc.userId),
    });
    res.end(html);
    return true;
  }

  if (path === "/__dev/reset") {
    storeState.reset();
    const html = `<!doctype html><html><head><meta charset="utf-8"></head><body>
<script>
try {
  localStorage.removeItem("onboarding_nux_state_v1");
  localStorage.removeItem("tkc.panel.settings");
  Object.keys(localStorage).forEach(function(k){
    if (k.indexOf("onboarding") >= 0 || k.indexOf("nux") >= 0 || k.indexOf("tkc.panel.workspace.") === 0) {
      localStorage.removeItem(k);
    }
  });
  sessionStorage.clear();
} catch(e) {}
location.replace("/");
</script></body></html>`;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(html);
    return true;
  }

  if (path === "/__dev/connect") {
    completeLocalOAuth(storeState);
    res.writeHead(302, { Location: "/" });
    res.end();
    return true;
  }

  if (path === "/__dev/connect-wechat") {
    seedConnectedChannel(storeState.backendChannels, {
      platform: "WECHAT",
      platformAccountId: `wx_bot_${storeState.backendChannels.seq + 1}`,
      displayName: "TK匠微信通知助手",
      managerUserId: storeState.userId,
      managerName: storeState.name,
    });
    res.writeHead(302, { Location: "/connections/channels" });
    res.end();
    return true;
  }

  if (path === "/__dev/connect-feishu") {
    seedConnectedChannel(storeState.backendChannels, {
      platform: "FEISHU",
      platformAccountId: `cli_dev_${storeState.backendChannels.seq + 1}`,
      displayName: "TK匠飞书通知助手",
      managerUserId: storeState.userId,
      managerName: storeState.name,
    });
    res.writeHead(302, { Location: "/connections/channels" });
    res.end();
    return true;
  }

  if (path === "/__dev/authorize-tiktok") {
    const pendingAppId = storeState.pendingOauthPlatformAppId || APP_ID_US_LOCAL;
    const pendingMeta = shopMetaForPlatformApp(pendingAppId);
    const pendingApp = defaultPlatformApps().find((a) => a.id === pendingAppId);
    const sellerTypeLabel = pendingApp?.sellerType === "CROSS_BORDER" ? "Cross-Border (跨境)" : "Local (本土)";
    const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>TikTok Shop 本地测试授权</title>
<style>body{font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#f5f7fa;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
.box{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:28px 32px;max-width:440px;width:90%;box-shadow:0 8px 24px rgba(0,0,0,.06)}
h2{margin:0 0 8px;font-size:20px}p{color:#555;font-size:14px;line-height:1.6}
.shop{background:#f0f7ff;border:1px solid #bae0ff;border-radius:8px;padding:12px 14px;margin:16px 0;font-size:14px}
.btn{display:block;width:100%;text-align:center;background:#1668dc;color:#fff;padding:12px;border-radius:8px;text-decoration:none;font-weight:600;border:none;font-size:15px;cursor:pointer}
.btn:hover{background:#1554ad}</style></head>
<body><div class="box">
  <h2>TikTok Shop Seller Authorization (本地测试模拟)</h2>
  <p>点击下方按钮，模拟你在卖家中心扫码/登录授权并立即回传给 TK匠 工作台。</p>
  <div class="shop">
    <div><b>当前测试账号：</b>${activeAccount ? activeAccount.email : "默认调试会话"}</div>
    <div><b>待授权店铺：</b>${pendingMeta.shopName}</div>
    <div><b>站点与类型：</b>${pendingMeta.region} · ${sellerTypeLabel}（<code>${pendingAppId}</code>）</div>
    <div><b>预置测试数据：</b>3 个可推商品、3 条买家咨询、2 条待审达人寄样</div>
  </div>
  <form method="POST" action="/__dev/complete-oauth">
    <button class="btn" type="submit">同意授权并返回 TK匠</button>
  </form>
</div></body></html>`;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(html);
    return true;
  }

  if (path === "/__dev/complete-oauth") {
    completeLocalOAuth(storeState);
    const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>授权成功</title>
<style>body{font-family:-apple-system,BlinkMacSystemFont,sans-serif;background:#f5f7fa;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
.box{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:28px 32px;max-width:440px;width:90%;text-align:center}
.btn{display:inline-block;margin-top:12px;background:#1668dc;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600}</style></head>
<body><div class="box">
  <h2>✅ 本地测试店授权成功！</h2>
  <p>已通过实时推送通知刚才打开的 TK匠 引导窗口（若原来那页没切走，切回去即可看到 <b>5 秒店铺快照</b>）。</p>
  <a class="btn" href="/">直接在当前窗口进入工作台</a>
</div>
<script>setTimeout(function(){ try { if (window.history.length <= 1) window.close(); } catch(e) {} }, 1200);</script>
</body></html>`;
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(html);
    return true;
  }

  return false;
}

// ---------------------------------------------------------------------------
// GraphQL Mock Handlers (Auth + Per-Account State)
// ---------------------------------------------------------------------------

function buildProductPreview(productId) {
  const id = String(productId || "1729401001").trim() || "1729401001";
  const matched = SEED_PRODUCTS.find((p) => p.productId === id);
  const price = matched ? Number(matched.priceMin) : 24.9;
  const title = matched ? matched.title : `Test Skincare Product #${id}`;
  const coverImage = matched
    ? matched.coverImage
    : "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=240&q=80";
  return {
    __typename: "AffiliateCampaignProductPreview",
    productId: id,
    title,
    description:
      matched?.description ??
      "Clinical daily skincare formula ready for TikTok creator short-video demonstrations.",
    status: "ACTIVATE",
    coverImage,
    originalCurrency: "USD",
    minimumPriceUsdAmount: price,
    maximumPriceUsdAmount: matched ? Number(matched.priceMax) : price,
    categoryLeafId: "601450",
    categoryLeafName: "Serums",
    categoryPathIds: ["601450"],
    categoryPathNames: matched?.categoryPathNames ?? ["Beauty & Personal Care", "Skincare"],
    brandId: "brand_glowlab",
    brandName: "GlowLab",
    observedAt: new Date().toISOString(),
    snapshotHash: `snap_${id}`,
  };
}

function sendJson(res, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(200, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readRequestBody(req) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolveBody(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function buildBillingOverview(account) {
  const entitlement = (scopeType, scopeId, product) => ({
    __typename: "BillingEntitlementStatus",
    scopeType,
    scopeId,
    coverageScopeType: null,
    coverageScopeId: null,
    product,
    allowed: true,
    code: "ALLOWED",
    source: "TRIAL",
    subscription: null,
    validUntil: new Date(Date.now() + 14 * 86400000).toISOString(),
    usage: [
      {
        __typename: "BillingUsageStatus",
        metric: "LLM_TOKEN",
        window: "WEEK",
        usedPercent: 8,
        remainingPercent: 92,
        refreshAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      },
    ],
  });

  return {
    __typename: "BillingOverview",
    accountServices: [],
    accountLlm: {
      __typename: "AccountLlmBilling",
      planId: "RIVONCLAW_AI_TRIAL",
      entitlement: entitlement("ACCOUNT", account.userId, "LLM_USAGE"),
    },
    shops: account.connected
      ? account.shops.map((shop) => ({
          __typename: "ShopBillingStatus",
          shopId: shop.id,
          shopName: shop.shopName,
          customerService: entitlement("SHOP", shop.id, "ECOM_CUSTOMER_SERVICE"),
          inventory: entitlement("SHOP", shop.id, "ECOM_INVENTORY"),
          affiliate: entitlement("SHOP", shop.id, "ECOM_AFFILIATE"),
          analytics: entitlement("SHOP", shop.id, "ECOM_ANALYTICS"),
        }))
      : [],
  };
}

function maybeHandleAuthGraphQL(req, parsed) {
  const op = String(parsed?.operationName || "");
  const q = String(parsed?.query || "");
  const vars = parsed?.variables || {};
  const activeAccount = getActiveLocalAccount(req);

  // Local test-account login (@tktest.local)
  if ((op === "WebLogin" || /\bwebLogin\b/.test(q)) && vars.input?.email?.trim().toLowerCase().endsWith("@tktest.local")) {
    const acc = getOrCreateLocalAccountByEmail(vars.input.email);
    return {
      headers: { "Set-Cookie": sessionCookieHeader(acc.userId) },
      body: {
        data: {
          webLogin: {
            __typename: "AuthPayload",
            accessToken: makeFakeJwt(acc),
            user: {
              __typename: "AuthUser",
              userId: acc.userId,
              email: acc.email,
              phone: null,
              name: acc.name,
            },
          },
        },
      },
    };
  }

  // Local test-account registration OTP (@tktest.local)
  if (
    (op === "RequestRegistrationEmailCode" || /\brequestRegistrationEmailCode\b/.test(q)) &&
    vars.input?.email?.trim().toLowerCase().endsWith("@tktest.local")
  ) {
    const email = vars.input.email.trim().toLowerCase();
    return {
      headers: {},
      body: {
        data: {
          requestRegistrationEmailCode: {
            __typename: "RegistrationEmailCodeChallenge",
            token: `dev_email_tok:${email}`,
            expiresAt: new Date(Date.now() + 600_000).toISOString(),
            remainingDailyRequests: 9,
          },
        },
      },
    };
  }

  // Local test-account registration (@tktest.local)
  if (
    (op === "WebRegister" || /\bwebRegisterVerified\b/.test(q) || /\bwebRegister\b/.test(q)) &&
    vars.input?.email?.trim().toLowerCase().endsWith("@tktest.local")
  ) {
    const acc = getOrCreateLocalAccountByEmail(vars.input.email);
    acc.reset();
    return {
      headers: { "Set-Cookie": sessionCookieHeader(acc.userId) },
      body: {
        data: {
          webRegister: {
            __typename: "AuthPayload",
            accessToken: makeFakeJwt(acc),
            user: {
              __typename: "AuthUser",
              userId: acc.userId,
              email: acc.email,
              phone: null,
              name: acc.name,
            },
          },
        },
      },
    };
  }

  // Session refresh for active local test account
  if ((op === "WebRefresh" || /\bwebRefresh\b/.test(q)) && activeAccount) {
    return {
      headers: { "Set-Cookie": sessionCookieHeader(activeAccount.userId) },
      body: {
        data: {
          webRefresh: {
            __typename: "AuthPayload",
            accessToken: makeFakeJwt(activeAccount),
            user: {
              __typename: "AuthUser",
              userId: activeAccount.userId,
              email: activeAccount.email,
              phone: null,
              name: activeAccount.name,
            },
          },
        },
      },
    };
  }

  // Logout for active local test account
  if ((op === "WebLogout" || /\bwebLogout\b/.test(q)) && activeAccount) {
    return {
      headers: { "Set-Cookie": clearSessionCookieHeader() },
      body: { data: { webLogout: true } },
    };
  }

  return null;
}

function defaultPlatformApps() {
  const apps = [];
  for (const entry of SANDBOX_MARKET_CATALOG) {
    const codeLower = entry.market.toLowerCase();
    apps.push(
      {
        __typename: "PlatformApp",
        id: `dev_app_tiktok_${codeLower}_local`,
        platform: "TIKTOK_SHOP",
        market: entry.market,
        sellerType: "LOCAL",
        status: "ACTIVE",
        label: `TikTok Shop ${entry.market} (${entry.zh}本土 · 本地测试授权)`,
        apiBaseUrl: "https://open-api.tiktokglobalshop.com",
        authLinkUrl: `http://app.localhost:${ORIGIN_PORT}/__dev/authorize-tiktok`,
      },
      {
        __typename: "PlatformApp",
        id: `dev_app_tiktok_${codeLower}_cb`,
        platform: "TIKTOK_SHOP",
        market: entry.market,
        sellerType: "CROSS_BORDER",
        status: "ACTIVE",
        label: `TikTok Shop ${entry.market} (${entry.zh}跨境 · 本地测试授权)`,
        apiBaseUrl: "https://open-api.tiktokglobalshop.com",
        authLinkUrl: `http://app.localhost:${ORIGIN_PORT}/__dev/authorize-tiktok`,
      },
    );
  }
  return apps;
}

function handleBackendChannelsGraphQL(op, q, vars, storeState) {
  const bc = storeState.backendChannels;

  if (op === "AgentChannelGroups" || /\bagentChannelGroups\b/.test(q)) {
    return {
      data: {
        agentChannelGroups: [
          {
            __typename: "AgentChannelGroup",
            platform: "FEISHU",
            accounts: bc.accounts.filter((a) => a.platform === "FEISHU"),
          },
          {
            __typename: "AgentChannelGroup",
            platform: "WECHAT",
            accounts: bc.accounts.filter((a) => a.platform === "WECHAT"),
          },
        ],
      },
    };
  }

  if (op === "AgentChannelPeers" || /\bagentChannelPeers\b/.test(q)) {
    const accountId = vars.channelAccountId;
    return {
      data: {
        agentChannelPeers: bc.peersByAccountId.get(accountId) ?? [],
      },
    };
  }

  if (op === "AgentAssignedChannelPeers" || /\bagentAssignedChannelPeers\b/.test(q)) {
    const allPeers = Array.from(bc.peersByAccountId.values()).flat();
    return {
      data: {
        agentAssignedChannelPeers: allPeers.filter((p) => p.assignedUserId === storeState.userId),
      },
    };
  }

  if (op === "ConnectFeishuChannel" || /\bconnectFeishuChannel\b/.test(q)) {
    const account = seedConnectedChannel(bc, {
      platform: "FEISHU",
      platformAccountId: vars.appId || `cli_dev_${Date.now()}`,
      displayName: vars.displayName || "TK匠飞书通知助手",
      managerUserId: storeState.userId,
      managerName: storeState.name,
    });
    return { data: { connectFeishuChannel: account } };
  }

  if (op === "StartWechatChannelLogin" || /\bstartWechatChannelLogin\b/.test(q)) {
    const seq = ++bc.seq;
    const loginId = `dev_wx_login_${seq}`;
    const qrcodeUrl = `https://weixin.qq.com/x/dev-mock-${seq}`;
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    bc.wechatLogins.set(loginId, { loginId, qrcodeUrl, expiresAt, pollCount: 0 });
    return {
      data: {
        startWechatChannelLogin: {
          __typename: "AgentChannelLoginStart",
          loginId,
          qrcodeUrl,
          expiresAt,
        },
      },
    };
  }

  if (op === "PollWechatChannelLogin" || /\bpollWechatChannelLogin\b/.test(q)) {
    const login = bc.wechatLogins.get(vars.loginId);
    if (!login) {
      return {
        data: {
          pollWechatChannelLogin: {
            __typename: "AgentChannelLoginProgress",
            state: "EXPIRED",
            qrcodeUrl: null,
            message: "Mock WeChat login expired",
            account: null,
          },
        },
      };
    }
    login.pollCount += 1;
    if (login.pollCount === 1 && !vars.verifyCode) {
      return {
        delayMs: 350,
        payload: {
          data: {
            pollWechatChannelLogin: {
              __typename: "AgentChannelLoginProgress",
              state: "SCANNED",
              qrcodeUrl: login.qrcodeUrl,
              message: null,
              account: null,
            },
          },
        },
      };
    }
    bc.wechatLogins.delete(vars.loginId);
    const account = seedConnectedChannel(bc, {
      platform: "WECHAT",
      platformAccountId: `wx_bot_${++bc.seq}`,
      displayName: "TK匠微信通知助手",
      managerUserId: storeState.userId,
      managerName: storeState.name,
    });
    return {
      delayMs: 350,
      payload: {
        data: {
          pollWechatChannelLogin: {
            __typename: "AgentChannelLoginProgress",
            state: "CONFIRMED",
            qrcodeUrl: null,
            message: null,
            account,
          },
        },
      },
    };
  }

  if (op === "DisconnectChannelAccount" || /\bdisconnectChannelAccount\b/.test(q)) {
    const id = vars.channelAccountId;
    bc.accounts = bc.accounts.filter((a) => a.id !== id);
    bc.peersByAccountId.delete(id);
    return { data: { disconnectChannelAccount: true } };
  }

  const findPeerById = (peerRecordId) => {
    for (const list of bc.peersByAccountId.values()) {
      const found = list.find((p) => p.id === peerRecordId);
      if (found) return found;
    }
    return null;
  };

  if (op === "ApproveChannelPeer" || /\bapproveChannelPeer\b/.test(q)) {
    const peer = findPeerById(vars.peerRecordId);
    if (peer) {
      peer.status = "APPROVED";
      peer.decidedAt = new Date().toISOString();
    }
    return { data: { approveChannelPeer: peer } };
  }

  if (op === "RejectChannelPeer" || /\brejectChannelPeer\b/.test(q)) {
    const peer = findPeerById(vars.peerRecordId);
    if (peer) {
      peer.status = "REJECTED";
      peer.decidedAt = new Date().toISOString();
    }
    return { data: { rejectChannelPeer: peer } };
  }

  if (op === "AssignChannelPeer" || /\bassignChannelPeer\b/.test(q)) {
    const peer = findPeerById(vars.peerRecordId);
    if (peer) {
      peer.assignedUserId = vars.userId ?? null;
      peer.assigneeName = vars.userId ? storeState.name : null;
      peer.assignedExplicitly = Boolean(vars.userId);
      peer.assignedAt = new Date().toISOString();
    }
    return { data: { assignChannelPeer: peer } };
  }

  if (op === "RenameChannelPeer" || /\brenameChannelPeer\b/.test(q)) {
    const peer = findPeerById(vars.peerRecordId);
    if (peer) {
      peer.displayName = vars.displayName ?? null;
    }
    return { data: { renameChannelPeer: peer } };
  }

  if (op === "RenameChannelAccount" || /\brenameChannelAccount\b/.test(q)) {
    const account = bc.accounts.find((a) => a.id === vars.channelAccountId) ?? null;
    if (account) {
      account.displayName = vars.displayName ?? null;
    }
    return { data: { renameChannelAccount: account } };
  }

  if (/\bchannelAccounts\b/.test(q)) {
    const mapped = bc.accounts.map((acc) => {
      const peers = (bc.peersByAccountId.get(acc.id) ?? []).filter((p) => p.status === "APPROVED");
      const labels = {};
      const owners = {};
      for (const p of peers) {
        labels[p.peerId] = p.displayName || p.peerId;
        owners[p.peerId] = p.source === "OWNER_SCAN";
      }
      return {
        channelId: acc.platform.toLowerCase(),
        accountId: acc.id,
        name: acc.displayName || acc.platformAccountId,
        config: { enabled: true },
        status: { hasContextToken: true, warning: null, warningActionUrl: null },
        recipients: {
          allowlist: peers.map((p) => p.peerId),
          labels,
          owners,
          pairingRequests: [],
        },
      };
    });
    return { data: { channelAccounts: mapped } };
  }

  return null;
}

function handleShopSettingsGraphQL(op, q, vars, storeState) {
  const defaults = storeState.shopSettingDefaults;

  if (op === "ShopSettingDefaults" || /\bshopSettingDefaults\b/.test(q)) {
    return { data: { shopSettingDefaults: defaults } };
  }

  if (op === "SetShopSettingDefault" || /\bsetShopSettingDefault\b/.test(q)) {
    const input = vars.input || {};
    const group = input.group;
    const fieldKey = defaultFieldKeyForGroup(group);
    if (fieldKey && defaults[fieldKey]) {
      const nowIso = new Date().toISOString();
      const nextRevision = (defaults[fieldKey].revision ?? 0) + 1;
      let nextValue = defaults[fieldKey].value;
      switch (group) {
        case "AFFILIATE_AI_ENABLED":
          nextValue = Boolean(input.affiliateAiEnabled);
          break;
        case "AFFILIATE_BUSINESS_PROMPT":
          nextValue = input.affiliateBusinessPrompt ?? "";
          break;
        case "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS":
          nextValue = input.affiliateSampleReviewInstructions ?? "";
          break;
        case "AFFILIATE_DECISION_THRESHOLDS":
          nextValue = {
            __typename: "ShopSettingDecisionThresholds",
            minExpectedSalesUnits: input.decisionThresholds?.minExpectedSalesUnits ?? null,
          };
          break;
        case "AFFILIATE_DAILY_OUTREACH_LIMIT":
          nextValue = input.dailyOutreachLimit ?? 30;
          break;
        case "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP":
          nextValue = {
            __typename: "ShopSettingSamplePerformanceFollowUp",
            enabled: Boolean(input.samplePerformanceFollowUp?.enabled),
            lowOrderThreshold: input.samplePerformanceFollowUp?.lowOrderThreshold ?? null,
            stages: (input.samplePerformanceFollowUp?.stages || []).map((s, idx) => ({
              __typename: "AffiliateSamplePerformanceFollowUpStageConfig",
              id: s.id || `stage_${idx + 1}`,
              delayDays: s.delayDays,
            })),
          };
          break;
        case "CS_AI_ENABLED":
          nextValue = {
            __typename: "ShopSettingCsAiEnabled",
            enabled: Boolean(input.csAiEnabled?.enabled),
            releaseChatAssignment: Boolean(input.csAiEnabled?.releaseChatAssignment),
          };
          break;
        case "CS_AI_AFTER_SALE_DECISIONS":
          nextValue = Boolean(input.aiAfterSaleDecisionsEnabled);
          break;
        case "CS_AFTER_SALE_RULES":
          nextValue = input.csAfterSaleRules ?? "";
          break;
        case "CS_BUSINESS_PROMPT":
          nextValue = input.csBusinessPrompt ?? "";
          break;
        case "CS_LOGISTICS_REMINDERS":
          nextValue = {
            __typename: "ShopSettingLogisticsReminders",
            pickupReminderEnabled: Boolean(input.logisticsReminders?.pickupReminderEnabled),
            deliveryFailureReminderEnabled: Boolean(
              input.logisticsReminders?.deliveryFailureReminderEnabled,
            ),
          };
          break;
        case "CS_MESSAGE_AUTO_TRANSLATION":
          nextValue = input.messageAutoTranslation ?? "OFF";
          break;
        case "CS_ESCALATION_ROUTE":
          nextValue = {
            __typename: "ShopSettingEscalationRoute",
            escalationChannelId: input.escalationRoute?.escalationChannelId ?? "",
            escalationRecipientId: input.escalationRoute?.escalationRecipientId ?? "",
          };
          break;
        case "CS_BAD_REVIEW_FOLLOW_UP":
          nextValue = {
            __typename: "ShopSettingBadReviewFollowUp",
            enabled: Boolean(input.badReviewFollowUp?.enabled),
            badReviewReachout: {
              __typename: "BadReviewReachoutConfig",
              enabled: Boolean(input.badReviewFollowUp?.badReviewReachout?.enabled),
              mode: input.badReviewFollowUp?.badReviewReachout?.mode || "AI",
              stars: input.badReviewFollowUp?.badReviewReachout?.stars ?? 3,
              recentDays: input.badReviewFollowUp?.badReviewReachout?.recentDays ?? 14,
              maxAttempts: input.badReviewFollowUp?.badReviewReachout?.maxAttempts ?? 3,
            },
          };
          break;
        default:
          break;
      }

      defaults[fieldKey] = {
        ...defaults[fieldKey],
        revision: nextRevision,
        updatedAt: nowIso,
        value: nextValue,
      };

      for (const shop of storeState.shops) {
        const src = getShopSourceEntry(shop, group);
        if (src.mode === "INHERIT" || src.mode === "APPEND") {
          applyDefaultToShop(shop, group, nextValue, src.mode, src.addition);
          setShopSourceEntry(shop, group, src.mode, src.addition, nextRevision);
        }
      }
    }
    return { data: { setShopSettingDefault: defaults } };
  }

  if (op === "AlignShopSettingSources" || /\balignShopSettingSources\b/.test(q)) {
    const group = vars.group;
    const fieldKey = defaultFieldKeyForGroup(group);
    const defaultEntry = fieldKey ? defaults[fieldKey] : null;
    if (defaultEntry) {
      for (const shop of storeState.shops) {
        const src = getShopSourceEntry(shop, group);
        if (src.mode === "OWN") {
          const shopVal = readShopSettingValue(shop, group);
          if (settingValuesEqual(group, shopVal, defaultEntry.value)) {
            setShopSourceEntry(shop, group, "INHERIT", null, defaultEntry.revision);
          }
        }
      }
    }
    return { data: { alignShopSettingSources: defaults } };
  }

  if (op === "FollowShopSettingDefault" || /\bfollowShopSettingDefault\b/.test(q)) {
    const group = vars.group;
    const fieldKey = defaultFieldKeyForGroup(group);
    const defaultEntry = fieldKey ? defaults[fieldKey] : null;
    const targetIds = Array.isArray(vars.shopIds) && vars.shopIds.length > 0 ? new Set(vars.shopIds) : null;
    if (defaultEntry) {
      for (const shop of storeState.shops) {
        if (targetIds && !targetIds.has(shop.id)) continue;
        applyDefaultToShop(shop, group, defaultEntry.value, "INHERIT", null);
        setShopSourceEntry(shop, group, "INHERIT", null, defaultEntry.revision);
      }
    }
    return { data: { followShopSettingDefault: defaults } };
  }

  if (op === "SetShopSettingSource" || /\bsetShopSettingSource\b/.test(q)) {
    const shop = findShop(storeState, vars.shopId);
    const group = vars.group;
    const mode = vars.mode || "OWN";
    const addition = vars.addition ?? null;
    const fieldKey = defaultFieldKeyForGroup(group);
    const defaultEntry = fieldKey ? defaults[fieldKey] : null;
    if (shop) {
      if (mode === "INHERIT" || mode === "APPEND") {
        const rev = defaultEntry?.revision ?? 1;
        if (defaultEntry) {
          applyDefaultToShop(shop, group, defaultEntry.value, mode, addition);
        }
        setShopSourceEntry(shop, group, mode, addition, rev);
      } else {
        setShopSourceEntry(shop, group, "OWN", null, 0);
      }
      pushSubscriptionEvent(storeState.userId, "shopUpdated", shop);
    }
    return { data: { setShopSettingSource: shop } };
  }

  return null;
}

async function maybeHandleMockGraphQL(req, parsed) {
  const op = String(parsed?.operationName || "");
  const q = String(parsed?.query || "");
  const vars = parsed?.variables || {};
  const activeAccount = getActiveLocalAccount(req);
  const storeState = activeAccount ?? stagingOverlayStore;

  // Bootstrap & Core User queries when signed into a local @tktest.local account
  if (activeAccount) {
    if (op === "Me" || /\bme\s*\{/.test(q)) {
      return {
        data: {
          me: {
            __typename: "MeResponse",
            userId: activeAccount.userId,
            email: activeAccount.email,
            phone: null,
            name: activeAccount.name,
            createdAt: "2026-12-01T00:00:00.000Z",
            enrolledModules: ["GLOBAL_ECOMMERCE_SELLER"],
            entitlementKeys: [],
            accountId: activeAccount.userId,
            isOwner: true,
            permissionScopes: [],
            roleName: null,
            locale: "ZH",
            timeZone: "America/Los_Angeles",
            defaultRunProfileId: "CUSTOMER_SERVICE_OPERATOR",
            support: { __typename: "UserSupport", telegramDebugProxyToken: null },
            agent: {
              __typename: "UserAgentConfig",
              active: false,
              inviteCode: null,
              enabledAt: null,
              enabledByUserId: null,
              disabledAt: null,
              disabledByUserId: null,
            },
          },
        },
      };
    }

    if (op === "ToolSpecsSync" || /\btoolSpecs\b/.test(q)) {
      return { data: { toolSpecs: [] } };
    }
    if (op === "Surfaces" || /\bsurfaces\b/.test(q)) {
      return { data: { surfaces: [] } };
    }
    if (op === "RunProfiles" || /\brunProfiles\b/.test(q)) {
      return {
        data: {
          runProfiles: [
            {
              __typename: "RunProfile",
              id: "CUSTOMER_SERVICE_OPERATOR",
              name: "CUSTOMER_SERVICE_OPERATOR",
              userId: "",
              surfaceId: "",
              selectedToolIds: [
                "ecommerce_search_products",
                "ecommerce_get_order_detail",
                "ecommerce_send_cs_message",
              ],
            },
            {
              __typename: "RunProfile",
              id: "AFFILIATE_OPERATOR",
              name: "AFFILIATE_OPERATOR",
              userId: "",
              surfaceId: "",
              selectedToolIds: [
                "ecommerce_search_products",
                "affiliate_review_sample",
              ],
            },
          ],
        },
      };
    }
    if (op === "PlatformApps" || /\bplatformApps\b/.test(q)) {
      return { data: { platformApps: defaultPlatformApps() } };
    }
    if (op === "BillingOverview" || /\bbillingOverview\b/.test(q)) {
      return { data: { billingOverview: buildBillingOverview(activeAccount) } };
    }
    if (op === "CopilotPlanStatus" || /\bcopilotPlanStatus\b/.test(q)) {
      const nowIso = new Date().toISOString();
      const inThirtyDays = new Date(Date.now() + 30 * 86400000).toISOString();
      return {
        data: {
          copilotPlanStatus: {
            __typename: "CopilotPlanStatus",
            enabled: true,
            plan: {
              __typename: "CopilotPlanSummary",
              planId: "COPILOT_FREE",
              featureGroup: "STARTER",
              features: [
                "ABANDONED_CART_FOLLOW_UP",
                "AI_AFFILIATE",
                "AI_CUSTOMER_SERVICE",
                "BAD_REVIEW_FOLLOW_UP",
                "DELIVERY_REMINDER",
                "FEISHU_CONNECTION",
                "GMV_MAX_ADS",
                "KNOWLEDGE_BASE",
                "REPORTS_ANALYSIS",
                "TEAM_PERMISSIONS",
                "WECHAT_CONNECTION",
                "WMS_INVENTORY",
              ],
              monthlyCredits: 1000,
              subAccountLimit: 0,
              billingInterval: null,
              validUntil: null,
              provider: null,
            },
            credits: {
              __typename: "CopilotCreditStatus",
              periodStart: nowIso,
              periodEnd: inThirtyDays,
              allowanceCredits: 1000,
              usedCredits: 0,
              remainingCredits: 1000,
              usageByCategory: [],
            },
            subAccounts: {
              __typename: "CopilotSubAccountStatus",
              active: 0,
              limit: 0,
            },
            coupon: null,
          },
        },
      };
    }
    if (op === "CopilotPlanCatalog" || /\bcopilotPlanCatalog\b/.test(q)) {
      return { data: { copilotPlanCatalog: [] } };
    }
    if (/\badsAdvertisers\b/.test(q) || /\badsStoreAccesses\b/.test(q)) {
      const out = {};
      if (/\badsAdvertisers\b/.test(q)) out.adsAdvertisers = [];
      if (/\badsStoreAccesses\b/.test(q)) out.adsStoreAccesses = [];
      return { data: out };
    }
    if (/\breadWmsAccounts\b/.test(q)) return { data: { readWmsAccounts: [] } };
    if (/\breadWarehouses\b/.test(q)) return { data: { readWarehouses: [] } };
    if (/\breadInventoryGoods\b/.test(q)) return { data: { readInventoryGoods: [] } };
    if (op === "ViewerAgentFeatures" || /\bviewerAgentFeatures\b/.test(q)) {
      return {
        data: {
          viewerAgentFeatures: {
            __typename: "ViewerAgentFeatures",
            chat: true,
            channels: true,
            scheduledTasks: false,
          },
        },
      };
    }
    if (op === "ViewerServiceExecutors" || /\bviewerServiceExecutors\b/.test(q)) {
      return {
        data: {
          viewerServiceExecutors: {
            __typename: "ViewerServiceExecutors",
            customerService: true,
            affiliate: true,
          },
        },
      };
    }
    if (op === "ActiveAnnouncements" || /\bactiveAnnouncements\b/.test(q)) {
      return { data: { activeAnnouncements: [] } };
    }
    if (op === "Shops" || /\bshops\s*\{/.test(q)) {
      return { data: { shops: activeAccount.connected ? activeAccount.shops : [] } };
    }
    if (/\baffiliateViewerAccess\b/.test(q)) {
      return {
        data: {
          affiliateViewerAccess: {
            __typename: "AffiliateViewerAccess",
            kind: "SUPERVISOR",
            isTeamLead: false,
            isRegionAdmin: false,
            canView: true,
            canOperate: true,
            canAllocate: false,
            canManageCollaborations: true,
            canReadCreatorContacts: true,
            creatorDetailTabs: null,
            campaignStrategies: ["AI_PRE_APPROVAL", "MARKETPLACE_RULES", "CREATOR_LIST"],
          },
        },
      };
    }
    if (op === "AffiliateBusinessDevelopers" || /\baffiliateBusinessDevelopers\b/.test(q)) {
      return { data: { affiliateBusinessDevelopers: [] } };
    }
    if (op === "EnsureAffiliateBusinessDevelopers" || /\bensureAffiliateBusinessDevelopers\b/.test(q)) {
      return {
        data: {
          ensureAffiliateBusinessDevelopers: {
            __typename: "EnsureAffiliateBusinessDevelopersPayload",
            idempotencyKey: "dev_bd_idem",
            completed: true,
            results: [],
          },
        },
      };
    }
    if (/\breadPayments\b/.test(q) || /\bbillingPlanDefinitions\b/.test(q) || /\breadShopWarehouses\b/.test(q)) {
      const out = {};
      if (/\breadPayments\b/.test(q)) out.readPayments = [];
      if (/\bbillingPlanDefinitions\b/.test(q)) out.billingPlanDefinitions = [];
      if (/\breadShopWarehouses\b/.test(q)) out.readShopWarehouses = [];
      return { data: out };
    }
    if (op === "AffiliateOperationalSettings" || /\baffiliateOperationalSettings\b/.test(q)) {
      return {
        data: {
          affiliateOperationalSettings: activeAccount.affiliateOperationalSettings,
        },
      };
    }
    if (
      op === "CompleteAffiliateOperationalOnboarding" ||
      /\bcompleteAffiliateOperationalOnboarding\b/.test(q)
    ) {
      activeAccount.affiliateOperationalSettings.onboardingCompletedAt = new Date().toISOString();
      return {
        data: {
          completeAffiliateOperationalOnboarding: activeAccount.affiliateOperationalSettings,
        },
      };
    }
    if (
      op === "SetAffiliateUnrepliedMessageLookback" ||
      /\bsetAffiliateUnrepliedMessageLookback\b/.test(q)
    ) {
      if (typeof vars.days === "number") {
        activeAccount.affiliateOperationalSettings.unrepliedMessageLookbackDays = vars.days;
      }
      return {
        data: {
          setAffiliateUnrepliedMessageLookback: activeAccount.affiliateOperationalSettings,
        },
      };
    }
    if (
      op === "SetAffiliateCreatorBusinessSettings" ||
      /\bsetAffiliateCreatorBusinessSettings\b/.test(q)
    ) {
      if (vars.input) {
        deepMerge(activeAccount.affiliateOperationalSettings, vars.input);
      }
      return {
        data: {
          setAffiliateCreatorBusinessSettings: activeAccount.affiliateOperationalSettings,
        },
      };
    }
    if (
      op === "AffiliateOperationalOnboardingStatus" ||
      /\baffiliateOperationalOnboardingStatus\b/.test(q)
    ) {
      return {
        data: {
          affiliateOperationalOnboardingStatus: {
            __typename: "AffiliateOperationalOnboardingStatus",
            completed: Boolean(activeAccount.affiliateOperationalSettings.onboardingCompletedAt),
            completedAt: activeAccount.affiliateOperationalSettings.onboardingCompletedAt,
          },
        },
      };
    }
    if (op === "AffiliateApprovalPolicies" || /\baffiliateApprovalPolicies\b/.test(q)) {
      return { data: { affiliateApprovalPolicies: activeAccount.affiliateApprovalPolicies } };
    }
    if (op === "AffiliatePolicyContext" || /\baffiliateApprovalPolicyContext\b/.test(q)) {
      return {
        data: {
          affiliateApprovalPolicyContext: {
            __typename: "AffiliateApprovalPolicyContextPayload",
            shops: activeAccount.connected
              ? activeAccount.shops.map((s) => ({
                  __typename: "AffiliateApprovalPolicyShopContext",
                  shopId: s.id,
                  shopName: s.shopName,
                  campaigns: activeAccount.campaigns
                    .filter((c) => c.shopId === s.id)
                    .map((c) => ({
                      __typename: "AffiliateApprovalPolicyCampaignOption",
                      id: c.id,
                      shopId: c.shopId,
                      name: c.name,
                      status: c.status,
                      updatedAt: c.updatedAt,
                    })),
                }))
              : [],
          },
        },
      };
    }
    if (op === "WriteAffiliateApprovalPolicy" || /\bwriteAffiliateApprovalPolicy\b/.test(q)) {
      const input = vars.input || {};
      const nowIso = new Date().toISOString();
      const idx = input.id
        ? activeAccount.affiliateApprovalPolicies.findIndex((p) => p.id === input.id)
        : -1;
      const policy = {
        __typename: "AffiliateApprovalPolicy",
        id: idx >= 0 ? input.id : `dev_policy_${Date.now()}`,
        userId: activeAccount.userId,
        action: input.action || "SEND_MESSAGE",
        sampleReviewDecisions: input.sampleReviewDecisions || [],
        manualTagIds: input.manualTagIds || [],
        excludedManualTagIds: input.excludedManualTagIds || [],
        sampleTiers: input.sampleTiers || [],
        excludedSampleTiers: input.excludedSampleTiers || [],
        campaignIds: input.campaignIds || [],
        productIds: input.productIds || [],
        reason: input.reason ?? null,
        enabled: input.enabled ?? true,
        createdAt: idx >= 0 ? activeAccount.affiliateApprovalPolicies[idx].createdAt : nowIso,
        updatedAt: nowIso,
      };
      if (idx >= 0) activeAccount.affiliateApprovalPolicies[idx] = policy;
      else activeAccount.affiliateApprovalPolicies.unshift(policy);
      return { data: { writeAffiliateApprovalPolicy: policy } };
    }
    if (op === "DeleteAffiliateApprovalPolicy" || /\bdeleteAffiliateApprovalPolicy\b/.test(q)) {
      activeAccount.affiliateApprovalPolicies = activeAccount.affiliateApprovalPolicies.filter(
        (p) => p.id !== vars.id,
      );
      return { data: { deleteAffiliateApprovalPolicy: true } };
    }
    if (op === "CreatorManualTags" || /\bcreatorManualTags\b/.test(q)) {
      return { data: { creatorManualTags: [] } };
    }
    if (op === "AffiliateSampleReviewRuleSet" || /\baffiliateSampleReviewRuleSet\b/.test(q)) {
      const shop = findShop(activeAccount, vars.shopId);
      const hasRulesText = Boolean(
        shop?.services?.affiliateService?.sampleReviewInstructions?.trim() ||
          shop?.services?.affiliateService?.businessPrompt?.trim(),
      );
      return {
        data: {
          affiliateSampleReviewRuleSet: {
            __typename: "AffiliateSampleReviewRuleSetView",
            shopId: vars.shopId || shop?.id || TEST_SHOP_ID,
            status: hasRulesText ? "EMPTY" : null,
            version: hasRulesText ? 1 : 0,
            upToDate: true,
            compiledAt: hasRulesText ? new Date().toISOString() : null,
            failedAt: null,
            failureCode: null,
            rules: [],
            unsupportedConstraints: [],
            softDirections: [],
            automaticExecution: false,
          },
        },
      };
    }
    if (
      op === "SidebarAffiliateCampaignAttentionCount" ||
      /\baffiliateCampaignAttentionCount\b/.test(q)
    ) {
      return { data: { affiliateCampaignAttentionCount: 0 } };
    }

    const shopSettingsHandled = handleShopSettingsGraphQL(op, q, vars, activeAccount);
    if (shopSettingsHandled) return shopSettingsHandled;

    const channelsHandled = handleBackendChannelsGraphQL(op, q, vars, activeAccount);
    if (channelsHandled) {
      if (channelsHandled.delayMs) {
        await new Promise((resolveDelay) => setTimeout(resolveDelay, channelsHandled.delayMs));
        return channelsHandled.payload;
      }
      return channelsHandled;
    }

    if (/\baffiliateOutreachAccounts\b/.test(q)) {
      return { data: { affiliateOutreachAccounts: [] } };
    }
    if (/\bagentChannels\b/.test(q)) {
      return { data: { agentChannels: activeAccount.backendChannels.accounts } };
    }
    if (/\bproviderKeys\b/.test(q)) {
      return { data: { providerKeys: [] } };
    }
    if (/\bdevices\b/.test(q)) {
      return { data: { devices: [] } };
    }
    if (op === "AccountMembers" || op === "ChannelAssigneeMembers" || /\baccountMembers\b/.test(q)) {
      return { data: { accountMembers: [] } };
    }
    if (op === "AccountRoles" || /\baccountRoles\b/.test(q)) {
      return { data: { accountRoles: [] } };
    }
    if (op === "ProductCategoriesSync" || /\bproductCategories\b/.test(q)) {
      return { data: { productCategories: [] } };
    }
    if (op === "AffiliateCampaignAiReadiness" || /\baffiliateCampaignAiReadiness\b/.test(q)) {
      return {
        data: {
          affiliateCampaignAiReadiness: {
            __typename: "AffiliateCampaignAiReadiness",
            ready: true,
            status: "READY",
            modelVersion: "gpt-4o",
            contractVersion: "v1",
            checkedAt: new Date().toISOString(),
          },
        },
      };
    }
  }

  // Always intercept TikTok Shop OAuth start so local dev gets instant 1-click local OAuth
  if (
    op === "InitiateTikTokOAuth" ||
    op === "InitiateTikTokShopOAuth" ||
    /\binitiateTikTok(?:Shop)?OAuth\b/.test(q)
  ) {
    storeState.pendingOauthPlatformAppId = vars.platformAppId || APP_ID_US_LOCAL;
    return {
      data: {
        initiateTikTokOAuth: {
          __typename: "InitiateOAuthResponse",
          authUrl: `http://app.localhost:${ORIGIN_PORT}/__dev/authorize-tiktok`,
          state: "dev-local-state",
        },
      },
    };
  }

  // Allow disconnecting test shop via DeleteShop
  if ((op === "DeleteShop" || /\bdeleteShop\b/.test(q)) && storeState.connected) {
    const idx = storeState.shops.findIndex((s) => s.id === vars.id);
    if (idx >= 0) {
      if (storeState.shops.length <= 1) {
        storeState.reset();
      } else {
        storeState.shops.splice(idx, 1);
      }
      return { data: { deleteShop: true } };
    }
  }

  if (!storeState.connected) {
    if (!activeAccount) return null;
    if (op === "AffiliateCampaigns" || /\baffiliateCampaigns\s*\(/.test(q)) {
      return { data: { affiliateCampaigns: [] } };
    }
    if (op === "ProductKnowledges" || /\bproductKnowledges\s*\(/.test(q)) {
      return {
        data: {
          productKnowledges: {
            __typename: "ProductKnowledgePage",
            items: [],
            totalCount: 0,
            offset: 0,
            limit: 50,
          },
        },
      };
    }
    if (op === "AffiliateWorkbenchSamplePage" || /\baffiliateWorkbenchSamplePage\b/.test(q)) {
      return {
        data: {
          affiliateWorkbenchSamplePage: {
            __typename: "AffiliateWorkbenchSamplePage",
            items: [],
            hasMore: false,
            nextCursor: null,
            openCount: 0,
            expiringSoonCount: 0,
          },
        },
      };
    }
    return fallbackMockForActiveAccount(op, q);
  }

  // Shop reads
  if (op === "Shops" || /\bshops\s*\{/.test(q)) {
    return { data: { shops: storeState.shops } };
  }
  if (op === "Shop" || /\bshop\s*\(\s*id\s*:/.test(q)) {
    return { data: { shop: findShop(storeState, vars.id) } };
  }
  if (op === "ShopAuthStatus" || /\bshopAuthStatus\b/.test(q)) {
    const shop = findShop(storeState, vars.id);
    return {
      data: {
        shopAuthStatus: {
          __typename: "ShopAuthStatus",
          hasToken: true,
          accessTokenExpiresAt: shop.accessTokenExpiresAt,
          refreshTokenExpiresAt: shop.refreshTokenExpiresAt,
        },
      },
    };
  }

  // Shop mutations
  if (op === "UpdateShop" || /\bupdateShop\b/.test(q)) {
    const shop = findShop(storeState, vars.id);
    if (shop && vars.input) {
      const normalizedInput = structuredClone(vars.input);
      const stages = normalizedInput?.services?.customerService?.unpaidOrderReachoutStages;
      if (Array.isArray(stages)) {
        normalizedInput.services.customerService.unpaidOrderReachoutStages = stages.map(
          (stage, idx) => ({
            __typename: "UnpaidOrderReachoutStage",
            id: stage.id || `dev_stage_${idx + 1}`,
            enabled: stage.enabled ?? true,
            delayMinutes: stage.delayMinutes ?? 30,
            messageTemplate: stage.messageTemplate ?? "",
          }),
        );
      }
      deepMerge(shop, normalizedInput);
      pushSubscriptionEvent(storeState.userId, "shopUpdated", shop);
    }
    return { data: { updateShop: shop } };
  }
  if (op === "AssignShopServiceToBackend" || /\bassignShopServiceToBackend\b/.test(q)) {
    const shop = findShop(storeState, vars.shopId);
    const service = vars.service;
    if (shop) {
      if (service === "CUSTOMER_SERVICE" && shop.services?.customerService) {
        shop.services.customerService.executor = "BACKEND";
      }
      if (service === "AFFILIATE" && shop.services?.affiliateService) {
        shop.services.affiliateService.executor = "BACKEND";
      }
      pushSubscriptionEvent(storeState.userId, "shopUpdated", shop);
    }
    return { data: { assignShopServiceToBackend: shop } };
  }
  if (op === "EcommerceUpdateShop" || /\becommercePatchShopSettings\b/.test(q)) {
    const shop = findShop(storeState, vars.shopId);
    if (shop && typeof vars.alias === "string") shop.alias = vars.alias;
    return {
      data: {
        ecommerceUpdateShop: {
          __typename: "EcommercePatchShopSettingsResult",
          shopId: shop?.id ?? TEST_SHOP_ID,
          message: "ok",
        },
      },
    };
  }

  // Products
  if (op === "EcommerceSearchProducts" || /\becommerceSearchProducts\b/.test(q)) {
    const limit = typeof vars.limit === "number" ? vars.limit : 100;
    return {
      data: {
        ecommerceSearchProducts: SEED_PRODUCTS.slice(0, limit).map((p) => ({
          __typename: "EcomProductSummary",
          productId: p.productId,
          title: p.title,
          coverImage: p.coverImage,
          status: p.status,
          priceMin: p.priceMin,
          priceMax: p.priceMax,
        })),
      },
    };
  }
  if (op === "EcommerceGetProduct" || /\becommerceGetProduct\b/.test(q)) {
    const preview = buildProductPreview(vars.productId);
    return {
      data: {
        ecommerceGetProduct: {
          __typename: "EcomProductDetail",
          productId: preview.productId,
          title: preview.title,
          description: preview.description,
          status: "ACTIVATE",
          coverImage: preview.coverImage,
        },
      },
    };
  }
  if (op === "EcommerceProductFilterOptions" || /\bsearchProductsForUser\b/.test(q)) {
    const kw = String(vars.keywordOrId || "").toLowerCase();
    const matched = SEED_PRODUCTS.filter(
      (p) => !kw || p.productId.includes(kw) || p.title.toLowerCase().includes(kw),
    );
    return {
      data: {
        searchProductsForUser: {
          __typename: "SearchProductsForUserResult",
          products: storeState.shops.flatMap((s) =>
            matched.map((p) => ({
              __typename: "SearchProductsForUserItem",
              shopId: s.id,
              productId: p.productId,
              title: p.title,
            })),
          ),
          totalShops: storeState.shops.length,
          failedShopIds: [],
        },
      },
    };
  }

  // CS Inbox & Messages & Translation
  if (op === "CustomerServiceInboxCounts" || /\becommerceGetCustomerServiceInboxCounts\b/.test(q)) {
    return {
      data: {
        ecommerceGetCustomerServiceInboxCounts: {
          __typename: "CustomerServiceConversationInboxCounts",
          all: SEED_THREADS.length,
          escalated: 1,
          pending: SEED_THREADS.length,
          resolved: 0,
        },
      },
    };
  }
  if (op === "CustomerServiceInbox" || /\becommerceGetCustomerServiceInbox\b/.test(q)) {
    const targetShop = findShop(storeState, vars.shopId);
    return {
      data: {
        ecommerceGetCustomerServiceInbox: {
          __typename: "CustomerServiceConversationInbox",
          totalCount: SEED_THREADS.length,
          ordersWithoutConversation: [],
          items: SEED_THREADS.map((th, idx) => ({
            __typename: "CustomerServiceConversationInboxItem",
            shopId: targetShop.id,
            platformShopId: targetShop.platformShopId,
            conversationId: th.conversationId,
            status: idx === 1 ? "ESCALATED" : "PENDING",
            isOpen: th.isOpen,
            platformConversationStatus: th.platformConversationStatus,
            aiEnabled: targetShop.services.customerService.enabled,
            buyerUserId: th.buyerUserId,
            buyerImUserId: `im_${th.buyerUserId}`,
            buyerNickname: th.buyerNickname,
            orderId: th.orderId,
            latestMessageTime: th.latestMessageTime,
            latestMessageId: th.messages[0].messageId,
            latestMessageIndex: 1,
            latestMessageType: "TEXT",
            latestSenderRole: "BUYER",
            latestMessagePreview: th.latestMessagePreview,
            lastPendingAt: th.latestMessageTime,
            resolvedAt: null,
            updatedAt: th.latestMessageTime,
            openEscalationCount: idx === 1 ? 1 : 0,
            latestOpenEscalationId: idx === 1 ? "dev_esc_1" : null,
            latestOpenEscalationStatus: idx === 1 ? "OPEN" : null,
            latestOpenEscalationUpdatedAt: idx === 1 ? th.latestMessageTime : null,
            recentBadReviews: [],
          })),
        },
      },
    };
  }
  if (op === "CustomerServiceConversationMessages" || /\becommerceGetConversationMessages\b/.test(q)) {
    const conv = SEED_THREADS.find((c) => c.conversationId === vars.conversationId) ?? SEED_THREADS[0];
    return {
      data: {
        ecommerceGetConversationMessages: {
          __typename: "CustomerServiceConversationMessagesPage",
          nextPageToken: null,
          items: conv.messages.map((m) => ({
            __typename: "CustomerServiceConversationMessage",
            ...m,
            sender: { __typename: "CustomerServiceMessageSender", ...m.sender },
          })),
        },
      },
    };
  }
  if (op === "CsEscalationById" || /\bcsOpenEscalationsPage\b/.test(q)) {
    return { data: { csOpenEscalationsPage: { __typename: "CsOpenEscalationPage", items: [] } } };
  }
  if (op === "TranslateCustomerServiceMessages" || /\btranslateCustomerServiceMessages\b/.test(q)) {
    return {
      data: {
        translateCustomerServiceMessages: {
          __typename: "TranslateCustomerServiceMessagesResult",
          translations: [],
        },
      },
    };
  }

  // Samples, After-Sale & Bad Reviews
  if (op === "AffiliateWorkbenchSamplePage" || /\baffiliateWorkbenchSamplePage\b/.test(q)) {
    const pending = storeState.samples.filter(
      (s) =>
        s.sampleApplication.sampleWorkStatus === "PENDING_REVIEW" ||
        s.sampleApplication.status === "PENDING_REVIEW",
    );
    return {
      data: {
        affiliateWorkbenchSamplePage: {
          __typename: "AffiliateWorkbenchSamplePage",
          items: pending,
          hasMore: false,
          nextCursor: null,
          openCount: pending.length,
          expiringSoonCount: pending.length > 0 ? 1 : 0,
        },
      },
    };
  }
  if (op === "ReviewAffiliateSampleApplication" || /\breviewAffiliateSampleApplication\b/.test(q)) {
    const id = vars.input?.sampleApplicationId || vars.input?.id;
    const row =
      storeState.samples.find((s) => s.sampleApplication.id === id || s.id === id) ??
      storeState.samples[0];
    if (row) {
      const nowIso = new Date().toISOString();
      const decision = vars.input?.decision || "APPROVE";
      const nextStatus = decision === "REJECT" ? "REJECTED" : "APPROVED";
      row.sampleApplication.status = nextStatus;
      row.sampleApplication.sampleWorkStatus = nextStatus;
      row.sampleApplication.platformStatus = nextStatus;
      row.sampleApplication.reviewDecision = decision;
      row.sampleApplication.merchantReviewDecision = decision;
      row.sampleApplication.merchantReviewExecutionMode = "MANUAL";
      row.sampleApplication.reviewDecisionAt = nowIso;
      row.sampleApplication.merchantReviewDecidedAt = nowIso;
    }
    return { data: { reviewAffiliateSampleApplication: row } };
  }
  if (op === "ReadAfterSaleRequests" || /\becommerceAfterSaleRequests\b/.test(q)) {
    const targetShop = findShop(storeState, vars.input?.shopId || vars.input?.shopIds?.[0]);
    return {
      data: {
        page: {
          __typename: "EcomAfterSaleRequestPage",
          items: [
            {
              __typename: "EcomAfterSaleRequest",
              kind: "RETURN",
              requestId: "dev_ret_001",
              shopId: targetShop.id,
              shopName: targetShop.shopName,
              orderId: "5769024882910002",
              status: "RETURN_OR_REFUND_REQUEST_PENDING",
              requestType: "RETURN_AND_REFUND",
              role: "BUYER",
              reason: "DAMAGED",
              reasonText: "Cracked lid on arrival",
              currency: "USD",
              refundTotal: "29.00",
              isQuickRefund: false,
              sellerNextAction: "SELLER_REVIEW",
              sellerActionDeadline: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
              createTime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
              updateTime: new Date().toISOString(),
              needsReview: true,
              sellerDecision: null,
              sellerDecidedAt: null,
              decisionAwaitingPlatform: false,
              lines: [],
            },
          ],
          nextCursor: null,
          totalCount: 1,
        },
      },
    };
  }
  if (op === "ReadBadReviews" || /\becommerceBadReviews\b/.test(q)) {
    const targetShop = findShop(storeState, vars.input?.shopId || vars.input?.shopIds?.[0]);
    return {
      data: {
        page: {
          __typename: "EcomBadReviewPage",
          items: [
            {
              __typename: "EcomBadReview",
              id: "dev_rev_001",
              shopId: targetShop.id,
              shopName: targetShop.shopName,
              platformReviewId: "rev_9001",
              orderId: "5769024882910004",
              hasBuyer: true,
              rating: 2,
              title: "Box slightly dented in transit",
              content: "Serum works fine but outer carton arrived crushed.",
              reviewTime: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
              source: "PLATFORM",
              importBatchId: null,
              shopFollowUpMode: "DRAFT",
              handlingStatus: "PENDING",
              handlingChangedAt: null,
              replyState: "UNREPLIED",
              replyCheckedAt: null,
              handlingEvents: [],
              aiFollowUpStatus: null,
              conversationId: null,
              conversationAiEnabled: null,
              reachoutState: "NONE",
              reachoutSentCount: 0,
              reachoutMaxAttempts: 1,
              reachoutNextAt: null,
            },
          ],
          totalCount: 1,
        },
      },
    };
  }

  // Affiliate Campaigns & Guided Flow
  if (op === "AffiliateCampaignGuidanceInterpretation" || /\bguidanceInterpretation\b/.test(q)) {
    const idFilter = vars.input?.id;
    const rows = idFilter
      ? storeState.campaigns.filter((c) => c.id === idFilter)
      : storeState.campaigns;
    return {
      data: {
        affiliateCampaigns: rows.map((c) => ({
          __typename: "AffiliateCampaign",
          id: c.id,
          guidanceInterpretation: null,
        })),
      },
    };
  }
  if (op === "AffiliateCampaignCreatorListSummary" || /\bcreatorList\s*\{/.test(q)) {
    const idFilter = vars.input?.id;
    const rows = idFilter
      ? storeState.campaigns.filter((c) => c.id === idFilter)
      : storeState.campaigns;
    return {
      data: {
        affiliateCampaigns: rows.map((c) => ({
          __typename: "AffiliateCampaign",
          id: c.id,
          creatorList: null,
        })),
      },
    };
  }
  if (op === "AffiliateCampaigns" || /\baffiliateCampaigns\s*\(/.test(q)) {
    const idFilter = vars.input?.id;
    const rows = idFilter
      ? storeState.campaigns.filter((c) => c.id === idFilter)
      : storeState.campaigns;
    return { data: { affiliateCampaigns: rows } };
  }
  if (op === "AffiliateCampaignAiReadiness" || /\baffiliateCampaignAiReadiness\b/.test(q)) {
    return {
      data: {
        affiliateCampaignAiReadiness: {
          __typename: "AffiliateCampaignAiReadiness",
          ready: true,
          status: "READY",
          modelVersion: "gpt-4o",
          contractVersion: "v1",
          checkedAt: new Date().toISOString(),
        },
      },
    };
  }
  if (
    op === "AffiliateMarketplaceCreatorRuleCapabilities" ||
    /\baffiliateMarketplaceCreatorRuleCapabilities\b/.test(q)
  ) {
    return {
      data: {
        affiliateMarketplaceCreatorRuleCapabilities: {
          __typename: "AffiliateMarketplaceCreatorRuleCapabilities",
          shopId: vars.shopId || TEST_SHOP_ID,
          market: "US",
          apiVersion: "2025-01",
          ageRanges: ["18-24", "25-34", "35-44"],
          genders: ["ALL", "FEMALE", "MALE"],
          gmvRanges: ["1000-5000", "5000-10000"],
          unitsSoldRanges: ["100-500", "500+"],
          languages: ["en", "es"],
          creatorLevels: ["LEVEL_1", "LEVEL_2"],
          categoryPros: ["Beauty & Personal Care", "Skincare"],
          fetchedAt: new Date().toISOString(),
          capabilityHash: "dev_us_caps_v1",
        },
      },
    };
  }
  if (op === "AffiliateCampaignProductPreview" || /\baffiliateCampaignProductPreview\b/.test(q)) {
    return {
      data: {
        affiliateCampaignProductPreview: buildProductPreview(vars.input?.productId),
      },
    };
  }
  if (op === "AffiliateCampaignProductSummaries" || /\baffiliateCampaignProductSummaries\b/.test(q)) {
    const refs = Array.isArray(vars.input?.refs) ? vars.input.refs : [];
    return {
      data: {
        affiliateCampaignProductSummaries: refs.map((ref) => {
          const preview = buildProductPreview(ref.productId);
          return {
            __typename: "AffiliateRelationshipProductSummary",
            shopId: ref.shopId || TEST_SHOP_ID,
            product: {
              __typename: "EcomProduct",
              productId: preview.productId,
              title: preview.title,
              coverImage: preview.coverImage,
              status: "ACTIVATE",
              priceMin: String(preview.minimumPriceUsdAmount),
              priceMax: String(preview.maximumPriceUsdAmount),
              skus: [],
            },
          };
        }),
      },
    };
  }
  if (
    op === "SuggestAffiliateCampaignMessageTemplate" ||
    /\bsuggestAffiliateCampaignMessageTemplate\b/.test(q)
  ) {
    const preview = buildProductPreview(vars.input?.productId);
    const shortName = preview.title.split("(")[0].trim();
    const rate =
      vars.input?.products?.[0]?.commissionRatePercent ?? vars.input?.commissionRatePercent ?? 15;
    return {
      data: {
        suggestAffiliateCampaignMessageTemplate: {
          __typename: "AffiliateCampaignMessageTemplateSuggestion",
          text: `Hey {{creator_name}}! Your content style fits our ${shortName} at GlowLab Beauty US. We'd love to send you a free sample plus ${rate}% open commission for a short try-on video!`,
          source: "AI",
          productShortName: shortName,
          collaborationInvitationText: `Let's collaborate on ${shortName} (${rate}% commission + free sample)!`,
        },
      },
    };
  }
  if (
    op === "GenerateAffiliateCampaignMessageTemplate" ||
    /\bgenerateAffiliateCampaignMessageTemplate\b/.test(q)
  ) {
    const preview = buildProductPreview(vars.input?.productId);
    const shortName = preview.title.split("(")[0].trim();
    return {
      data: {
        generateAffiliateCampaignMessageTemplate: {
          __typename: "AffiliateCampaignMessageTemplate",
          text: `Hey {{creator_name}}! Would love to send you a free sample of ${shortName} from GlowLab Beauty US with 15% commission!`,
          source: "AI",
          productShortName: shortName,
        },
      },
    };
  }
  if (
    op === "PreviewAffiliateCampaignGuidanceInterpretation" ||
    /\bpreviewAffiliateCampaignGuidanceInterpretation\b/.test(q)
  ) {
    return {
      data: {
        previewAffiliateCampaignGuidanceInterpretation: {
          __typename: "AffiliateCampaignGuidanceInterpretation",
          id: `gi_${Date.now()}`,
          checklist: [
            {
              __typename: "AffiliateCampaignGuidanceChecklistItem",
              requirement: "US skincare / beauty creators",
              treatment: "APPLIED",
              note: null,
            },
            {
              __typename: "AffiliateCampaignGuidanceChecklistItem",
              requirement: "Exclude low sample fulfillment",
              treatment: "APPLIED",
              note: null,
            },
          ],
          restatement:
            "Prioritize US skincare creators with steady short-video views and reliable sample posting.",
          softDirections: ["Natural unboxing or 14-day before/after hook"],
          interpretedAt: new Date().toISOString(),
        },
      },
    };
  }
  if (op === "WriteAffiliateCampaign" || /\bwriteAffiliateCampaign\b/.test(q)) {
    const input = vars.input || {};
    const existingIdx = input.id
      ? storeState.campaigns.findIndex((c) => c.id === input.id)
      : -1;
    const campaign = buildCampaignObject(
      storeState.userId,
      input,
      existingIdx >= 0 ? input.id : undefined,
    );
    if (existingIdx >= 0) {
      campaign.createdAt = storeState.campaigns[existingIdx].createdAt;
      storeState.campaigns[existingIdx] = campaign;
    } else {
      storeState.campaigns.unshift(campaign);
    }
    return { data: { writeAffiliateCampaign: campaign } };
  }
  if (op === "AffiliateCampaignSummary" || /\baffiliateCampaignSummary\b/.test(q)) {
    return {
      data: {
        affiliateCampaignSummary: {
          __typename: "AffiliateCampaignSummary",
          campaignId: vars.campaignId,
          totalCreators: 0,
          lifetimeReachedOut: 0,
          activeDayCount: 1,
          deliveryFailureReasons: [],
          deliveryRetryReasons: [],
          counters: {
            __typename: "AffiliateCampaignExecutionCounters",
            scanned: 0,
            matched: 0,
            protected: 0,
            outreachPolicyBlocked: 0,
            evaluated: 0,
            qualificationFailed: 0,
            qualified: 0,
            scheduled: 0,
            submitted: 0,
            sent: 0,
            replied: 0,
            failed: 0,
            uncertain: 0,
            cancelled: 0,
          },
          shopDailyCapacity: null,
          targetCollaborationCreateQuota: null,
          latestExecution: null,
        },
      },
    };
  }
  if (
    op === "AffiliateCampaignScreeningBreakdown" ||
    /\baffiliateCampaignScreeningBreakdown\b/.test(q)
  ) {
    return {
      data: {
        affiliateCampaignScreeningBreakdown: {
          __typename: "AffiliateCampaignScreeningBreakdown",
          marketLocalDate: new Date().toISOString().slice(0, 10),
          aiRejectedCount: 0,
          otherRejectedCount: 0,
          unattributedRejectedCount: 0,
        },
      },
    };
  }
  if (op === "AffiliateCampaignCreatorStates" || /\baffiliateCampaignCreatorStates\b/.test(q)) {
    return {
      data: {
        affiliateCampaignCreatorStates: {
          __typename: "AffiliateCampaignCreatorStatePage",
          nextCursor: null,
          items: [],
        },
      },
    };
  }
  if (op === "AffiliateCampaignSearchPlanSummaries" || /\baffiliateCampaignSearchPlanSummaries\b/.test(q)) {
    return {
      data: {
        affiliateCampaignSearchPlanSummaries: {
          __typename: "AffiliateCampaignSearchPlanSummaryPage",
          nextCursor: null,
          items: [],
        },
      },
    };
  }
  if (op === "AffiliateMlInsightsBulk" || /\baffiliateMlInsightsBulk\b/.test(q)) {
    return {
      data: {
        affiliateMlInsightsBulk: {
          __typename: "AffiliateMlInsightsBulkPayload",
          items: [],
        },
      },
    };
  }
  if (op === "AffiliateOutreachOperationalStatus" || /\baffiliateOutreachOperationalStatus\b/.test(q)) {
    return {
      data: {
        affiliateOutreachOperationalStatus: {
          __typename: "AffiliateOutreachOperationalStatus",
          since: new Date(Date.now() - 7 * 86400000).toISOString(),
          failedDeliveryCount: 0,
          webhookReceivedCount: 0,
          ignoredWebhookCount: 0,
          rejectedWebhookCount: 0,
          mailboxSyncCount: 0,
          failedMailboxSyncCount: 0,
          subscriptionRenewalCount: 0,
          failedSubscriptionRenewalCount: 0,
          activeWhatsAppProxyCount: 0,
          disabledWhatsAppProxyCount: 0,
          errorWhatsAppProxyCount: 0,
          whatsappAccountsUsingUnavailableProxyCount: 0,
          whatsappAccountsNeedingReconnectCount: 0,
          emailAccountsMissingRefreshTokenCount: 0,
          sharedEmailAccountsMissingAddressCount: 0,
          latestDeliveryAt: null,
          latestInboundAt: null,
          latestOperationalEventAt: null,
          deliveryCounts: [],
          inboundCounts: [],
          operationalEventCounts: [],
          operationalEventTypeCounts: [],
        },
      },
    };
  }
  if (op === "GetUnpaidEvaluation" || /\becommerceGetCSUnpaidOrderEvaluation\b/.test(q)) {
    return { data: { ecommerceGetCSUnpaidOrderEvaluation: null } };
  }
  if (
    op === "AffiliateCampaignSelectionReadiness" ||
    /\baffiliateCampaignSelectionReadiness\b/.test(q)
  ) {
    return {
      data: {
        affiliateCampaignSelectionReadiness: {
          __typename: "AffiliateCampaignSelectionReadiness",
          campaignId: vars.campaignId,
          strategy: "AI_PRE_APPROVAL",
          ready: true,
          reasonCode: null,
          message: null,
        },
      },
    };
  }
  if (op === "AffiliateCampaignDailyExecutions" || /\baffiliateCampaignDailyExecutions\b/.test(q)) {
    return { data: { affiliateCampaignDailyExecutions: [] } };
  }
  if (op === "AffiliateCampaignNamingContext" || /\baffiliateCampaignNamingContext\b/.test(q)) {
    return {
      data: {
        affiliateCampaignNamingContext: {
          __typename: "AffiliateCampaignNamingContext",
          template: "",
          businessDeveloperName: "Owner",
          businessDeveloperEnglishName: "Owner",
          productCode: "GL-VITC",
          sequence: storeState.campaigns.length + 1,
        },
      },
    };
  }
  if (op === "SyncShopWarehouses" || /\bsyncShopWarehouses\b/.test(q)) {
    return {
      data: {
        syncShopWarehouses: {
          __typename: "ShopWarehouseSyncPayload",
          platformWarehouses: [],
          officialFulfillmentWarehouses: [],
        },
      },
    };
  }

  // Product Knowledge
  if (op === "ProductKnowledges" || /\bproductKnowledges\s*\(/.test(q)) {
    return {
      data: {
        productKnowledges: {
          __typename: "ProductKnowledgePage",
          items: storeState.productKnowledges,
          totalCount: storeState.productKnowledges.length,
          offset: 0,
          limit: 50,
        },
      },
    };
  }
  if (op === "ProductKnowledge" || /\bproductKnowledge\s*\(\s*id\s*:/.test(q)) {
    const found =
      storeState.productKnowledges.find((k) => k.id === vars.id) ??
      storeState.productKnowledges[0] ??
      null;
    return { data: { productKnowledge: found ? { ...found, bindings: [] } : null } };
  }
  if (op === "CreateProductKnowledge" || /\bcreateProductKnowledge\b/.test(q)) {
    const input = vars.input || {};
    const nowIso = new Date().toISOString();
    const doc = {
      __typename: "ProductKnowledge",
      id: `dev_pk_${Date.now()}`,
      name: input.name || "Vitamin C Serum Guide",
      merchantPid: input.merchantPid || null,
      status: "ACTIVE",
      revision: 1,
      bindingCount: 1,
      usageInstructionsMarkdown: input.usageInstructionsMarkdown || "",
      qaMarkdown: input.qaMarkdown || "",
      creativeCasesMarkdown: input.creativeCasesMarkdown || "",
      archivedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    storeState.productKnowledges.unshift(doc);
    return { data: { createProductKnowledge: doc } };
  }
  if (op === "LinkProductsToKnowledge" || /\blinkProductsToKnowledge\b/.test(q)) {
    const doc =
      storeState.productKnowledges.find((k) => k.id === vars.productKnowledgeId) ??
      storeState.productKnowledges[0];
    return {
      data: {
        linkProductsToKnowledge: doc ? { ...doc, bindings: [] } : null,
      },
    };
  }

  // Backend AI Chat (AgentChat*)
  if (op === "AgentChatSessions" || /\bagentChatSessions\b/.test(q)) {
    const archived = Boolean(vars.archived);
    const sessions = storeState.agentChat.sessions
      .filter((s) => (archived ? s.archivedAt != null : s.archivedAt == null))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.lastMessageAt.localeCompare(a.lastMessageAt));
    return {
      data: {
        agentChatSessions: {
          __typename: "AgentChatSessionPage",
          sessions,
          nextCursor: null,
        },
      },
    };
  }
  if (op === "CreateAgentChatSession" || /\bcreateAgentChatSession\b/.test(q)) {
    const nowIso = new Date().toISOString();
    const id = `dev_chat_${++storeState.agentChat.seq}`;
    const session = {
      __typename: "AgentChatSessionInfo",
      id,
      title: "新对话",
      pinned: false,
      archivedAt: null,
      channel: null,
      lastMessageAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    storeState.agentChat.sessions.unshift(session);
    storeState.agentChat.messagesBySession.set(id, []);
    return { data: { createAgentChatSession: session } };
  }
  if (op === "AgentChatHistory" || /\bagentChatHistory\b/.test(q)) {
    const sessionId = String(vars.sessionId || "");
    const allMessages = storeState.agentChat.messagesBySession.get(sessionId) ?? [];
    const limit = typeof vars.limit === "number" && vars.limit > 0 ? vars.limit : 20;
    const sliced = allMessages.slice(-limit);
    return {
      data: {
        agentChatHistory: {
          __typename: "AgentChatHistory",
          messages: sliced,
          hasMore: allMessages.length > sliced.length,
          nextBefore: null,
          activeRun: null,
        },
      },
    };
  }
  if (op === "SendAgentChatMessage" || /\bsendAgentChatMessage\b/.test(q)) {
    const sessionId = String(vars.sessionId || "");
    let session = storeState.agentChat.sessions.find((s) => s.id === sessionId);
    const nowIso = new Date().toISOString();
    if (!session) {
      session = {
        __typename: "AgentChatSessionInfo",
        id: sessionId || `dev_chat_${++storeState.agentChat.seq}`,
        title: "新对话",
        pinned: false,
        archivedAt: null,
        channel: null,
        lastMessageAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      storeState.agentChat.sessions.unshift(session);
      storeState.agentChat.messagesBySession.set(session.id, []);
    }
    const text = String(vars.text || "").trim();
    if (session.title === "新对话" || session.title === "New chat") {
      session.title = text.slice(0, 28) || "新对话";
    }
    session.lastMessageAt = nowIso;
    session.updatedAt = nowIso;

    const seqNum = ++storeState.agentChat.seq;
    const runId = `dev_run_${seqNum}`;
    const shopNames = storeState.shops.map((s) => s.alias || s.shopName).filter(Boolean);
    const primaryShop = shopNames[0] || "测试店铺";
    const pendingSamples = storeState.samples.filter((s) => s.status === "PENDING_REVIEW").length;
    const campaignCount = storeState.campaigns.length;
    const replyText = /规则|例外|怎么用|配置|how to|rules/i.test(text)
      ? [
          `TK匠 采用 **「全账号默认 + 单店例外」** 的规则结构，方便你先统一管好所有店铺，再微调个别店铺：`,
          ``,
          `- **客服规则（左侧「客服 → 客服规则」）**：顶部设置全账号通用口径、商品类目、自动回复/售后红线和转人工通知；只有某家店做法不同时，再点「添加例外」。`,
          `- **达人规则（左侧「达人 → 达人规则」）**：统一控制 AI 达人开关、寄样预测销量门槛、回复话术和每日建联上限，同样支持单店例外。`,
          `- **商品知识库（左侧「客服 → 商品知识库」）**：补充 SKU 使用说明、QA 和爆款案例，客服回复和达人建联都会直接引用。`,
          ``,
          `如果有哪一项不知道怎么填，随时把你的业务情况告诉我，我可以给你配置建议。`,
        ].join("\n")
      : /广告|GMV\s*Max|投流|ROI|ads/i.test(text)
        ? [
            `已为你拉取 **${primaryShop}** 近 7 天 GMV Max 广告分析（沙盒演示数据）：`,
            ``,
            `| 广告计划 | 近 7 天花费 | 带来 GMV | ROI | 建议动作 |`,
            `| --- | --- | --- | --- | --- |`,
            `| Vitamin C Serum · GMV Max | $420 | $1,890 | 4.50 | 表现稳定，可小步扩预算 15%-20% |`,
            `| Hydrating Mist · GMV Max | $260 | $884 | 3.40 | 维持观察，补充达人短视频素材 |`,
            `| Travel Kit · GMV Max | $145 | $232 | 1.60 | ROI 偏低，建议先检查主图与差评原因 |`,
            ``,
            `**投放复盘结论：**`,
            `1. 整体广告 ROI 为 **3.64**，72% 转化来自前两款主打品。`,
            `2. 建议优先给 Vitamin C Serum 搭配更多达人定邀视频素材，进一步拉高自然流量协同。`,
          ].join("\n")
        : /待办|未读|审样|售后|queue|pending|cs/i.test(text)
          ? [
              `已为你盘点 **${primaryShop}** 当前经营实况（沙盒演示数据）：`,
              ``,
              `- **待审核达人申样**：${pendingSamples} 条待处理（建议优先审核近 30 天 GMV 较高、履约率稳定的达人）。`,
              `- **达人建联计划**：当前共有 ${campaignCount} 个计划，可在「达人定邀计划」查看触达与回复进度。`,
              `- **客服与售后**：建议顺手检查「客服会话」中需要人工确认的咨询，以及「售后审核」中临近时限的退货单。`,
            ].join("\n")
          : [
              `已为你拉取 **${primaryShop}** 近 7 天核心经营概览（沙盒演示数据）：`,
              ``,
              `| 指标 | 近 7 天表现 | 说明 |`,
              `| --- | --- | --- |`,
              `| 店铺订单量 | 142 单 | 较前 7 天 +12.7% |`,
              `| 达人带货成交占比 | 38% | 当前在跑定邀计划 ${campaignCount} 个 |`,
              `| 待审达人申样 | ${pendingSamples} 条 | 建议进入达人工作台集中处理 |`,
              `| 售后退款率 | 2.1% | 处于健康区间 |`,
              ``,
              `**今日建议优先处理 Top 3：**`,
              `1. 审核 ${pendingSamples} 条待处理达人申样，优先给履约率 ≥ 85% 的达人寄样。`,
              `2. 在「客服规则 / 达人规则」核对全账号默认口径与单店例外设置。`,
              `3. 如果还想看 GMV Max 广告分析、具体 SKU 转化或问软件怎么配置，直接告诉我即可。`,
            ].join("\n");

    const list = storeState.agentChat.messagesBySession.get(session.id) ?? [];
    list.push(
      {
        __typename: "AgentChatMessage",
        id: `dev_msg_u_${seqNum}`,
        runId,
        role: "USER",
        text,
        toolName: null,
        files: [],
        status: "COMPLETED",
        errorClass: null,
        createdAt: nowIso,
      },
      {
        __typename: "AgentChatMessage",
        id: `dev_msg_a_${seqNum}`,
        runId,
        role: "ASSISTANT",
        text: replyText,
        toolName: null,
        files: [],
        status: "COMPLETED",
        errorClass: null,
        createdAt: nowIso,
      },
    );
    storeState.agentChat.messagesBySession.set(session.id, list);
    storeState.agentChat.eventsByRun.set(runId, [
      {
        __typename: "AgentChatEvent",
        sessionId: session.id,
        runId,
        sequence: 1,
        type: "TEXT_DELTA",
        text: replyText,
        toolName: null,
        toolCallId: null,
        success: null,
        files: [],
        outcome: null,
        errorClass: null,
      },
      {
        __typename: "AgentChatEvent",
        sessionId: session.id,
        runId,
        sequence: 2,
        type: "FINAL",
        text: replyText,
        toolName: null,
        toolCallId: null,
        success: null,
        files: [],
        outcome: "COMPLETED",
        errorClass: null,
      },
    ]);

    return {
      data: {
        sendAgentChatMessage: {
          __typename: "AgentChatSendResult",
          runId,
          replayed: false,
          session,
        },
      },
    };
  }
  if (op === "AgentChatRunEvents" || /\bagentChatRunEvents\b/.test(q)) {
    const runId = String(vars.runId || "");
    const afterSequence = typeof vars.afterSequence === "number" ? vars.afterSequence : 0;
    const events = (storeState.agentChat.eventsByRun.get(runId) ?? []).filter(
      (ev) => ev.sequence > afterSequence,
    );
    return { data: { agentChatRunEvents: events } };
  }
  if (op === "AbortAgentChatRun" || /\babortAgentChatRun\b/.test(q)) {
    return { data: { abortAgentChatRun: "ALREADY_FINISHED" } };
  }
  if (op === "RenameAgentChatSession" || /\brenameAgentChatSession\b/.test(q)) {
    const s = storeState.agentChat.sessions.find((item) => item.id === vars.sessionId);
    if (s) {
      s.title = String(vars.title || s.title);
      s.updatedAt = new Date().toISOString();
    }
    return { data: { renameAgentChatSession: s ?? null } };
  }
  if (op === "SetAgentChatSessionPinned" || /\bsetAgentChatSessionPinned\b/.test(q)) {
    const s = storeState.agentChat.sessions.find((item) => item.id === vars.sessionId);
    if (s) {
      s.pinned = Boolean(vars.pinned);
      s.updatedAt = new Date().toISOString();
    }
    return { data: { setAgentChatSessionPinned: s ?? null } };
  }
  if (op === "ArchiveAgentChatSession" || /\barchiveAgentChatSession\b/.test(q)) {
    const s = storeState.agentChat.sessions.find((item) => item.id === vars.sessionId);
    if (s) {
      s.archivedAt = vars.archived ? new Date().toISOString() : null;
      s.updatedAt = new Date().toISOString();
    }
    return { data: { archiveAgentChatSession: s ?? null } };
  }
  if (op === "DeleteAgentChatSession" || /\bdeleteAgentChatSession\b/.test(q)) {
    storeState.agentChat.sessions = storeState.agentChat.sessions.filter((item) => item.id !== vars.sessionId);
    storeState.agentChat.messagesBySession.delete(String(vars.sessionId || ""));
    return { data: { deleteAgentChatSession: true } };
  }

  return activeAccount ? fallbackMockForActiveAccount(op, q) : null;
}

function fallbackMockForActiveAccount(op, q) {
  const cleaned = String(q || "").replace(/#[^\n]*/g, " ");
  // Prefer the operation's `{` (`query ... {`, `mutation ... {`) over any leading `fragment ... {`
  let startIdx = -1;
  const opMatch = /\b(?:query|mutation|subscription)\b[^{]*\{/.exec(cleaned);
  if (opMatch) {
    startIdx = opMatch.index + opMatch[0].length - 1;
  } else {
    // Skip any leading fragment definitions if anonymous query
    let pos = 0;
    while (pos < cleaned.length) {
      const rest = cleaned.slice(pos).trimStart();
      pos = cleaned.length - rest.length;
      if (rest.startsWith("fragment")) {
        const brace = cleaned.indexOf("{", pos);
        if (brace < 0) break;
        let d = 1;
        let j = brace + 1;
        while (j < cleaned.length && d > 0) {
          if (cleaned[j] === "{") d++;
          else if (cleaned[j] === "}") d--;
          j++;
        }
        pos = j;
        continue;
      }
      startIdx = cleaned.indexOf("{", pos);
      break;
    }
  }
  const data = {};
  if (startIdx >= 0) {
    // Strip variable/directive parens before the root `{` already handled by indexOf("{")
    let depth = 1;
    let paren = 0;
    let inStr = false;
    let token = "";
    let prevAlias = null;
    const roots = [];
    for (let i = startIdx + 1; i < cleaned.length && depth > 0; i++) {
      const ch = cleaned[i];
      if (inStr) {
        if (ch === "\\" ) { i++; continue; }
        if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') { inStr = true; continue; }
      if (ch === "(") { paren++; continue; }
      if (ch === ")") { paren = Math.max(0, paren - 1); continue; }
      if (paren > 0) continue;
      if (ch === "{") {
        if (depth === 1) {
          const name = token.trim();
          if (name && !name.startsWith("...")) {
            roots.push({ key: prevAlias || name, real: name, bodyStart: i });
          }
          token = "";
          prevAlias = null;
        }
        depth++;
        continue;
      }
      if (ch === "}") {
        if (depth === 1) {
          const name = token.trim();
          if (name && !name.startsWith("...")) {
            roots.push({ key: prevAlias || name, real: name, bodyStart: -1 });
          }
          token = "";
          prevAlias = null;
        } else if (depth === 2 && roots.length > 0 && roots[roots.length - 1].bodyEnd === undefined) {
          roots[roots.length - 1].bodyEnd = i;
        }
        depth--;
        continue;
      }
      if (depth === 1) {
        if (ch === ":") {
          prevAlias = token.trim() || prevAlias;
          token = "";
        } else if (/[A-Za-z0-9_]/.test(ch)) {
          token += ch;
        } else if (token) {
          // Field without selection or with args following
          if (cleaned.slice(i).trimStart().startsWith(":") === false && !cleaned.slice(i).trimStart().startsWith("{")) {
            // Check if next non-space token is `(` — wait until `{` or next field
            const rest = cleaned.slice(i).trimStart();
            if (!rest.startsWith("(") && !rest.startsWith(":")) {
              const name = token.trim();
              if (name && !name.startsWith("...")) {
                roots.push({ key: prevAlias || name, real: name, bodyStart: -1 });
              }
              token = "";
              prevAlias = null;
            }
          }
        }
      }
    }
    for (const r of roots) {
      const sub = r.bodyStart >= 0 && r.bodyEnd > r.bodyStart ? cleaned.slice(r.bodyStart, r.bodyEnd) : "";
      if (/\bitems\b/.test(sub)) {
        const page = { items: [], totalCount: 0 };
        if (/\bhasMore\b/.test(sub)) page.hasMore = false;
        if (/\bnextCursor\b/.test(sub)) page.nextCursor = null;
        if (/\bopenCount\b/.test(sub)) page.openCount = 0;
        if (/\bexpiringSoonCount\b/.test(sub)) page.expiringSoonCount = 0;
        if (/\boffset\b/.test(sub)) page.offset = 0;
        if (/\blimit\b/.test(sub)) page.limit = 50;
        data[r.key] = page;
      } else if (
        /(?:^read|^list|s$|Campaigns|Shops|Accounts|Devices|Keys|Plans|Rules|Threads|Messages|Items|Rows)/.test(
          r.real,
        )
      ) {
        data[r.key] = [];
      } else {
        data[r.key] = null;
      }
    }
  }
  console.log("[dev-gql-fallback]", op || "(anon)", Object.keys(data));
  return { data };
}

function patchUpstreamResponse(parsedReq, upstreamJson) {
  if (!upstreamJson || typeof upstreamJson !== "object" || !upstreamJson.data) return upstreamJson;
  const data = upstreamJson.data;

  // Ensure signed-in staging test user always has GLOBAL_ECOMMERCE_SELLER locally
  if (data.me && typeof data.me === "object") {
    const modules = Array.isArray(data.me.enrolledModules) ? [...data.me.enrolledModules] : [];
    if (!modules.includes("GLOBAL_ECOMMERCE_SELLER")) modules.push("GLOBAL_ECOMMERCE_SELLER");
    data.me = { ...data.me, enrolledModules: modules };
  }

  if (Array.isArray(data.platformApps)) {
    const hasUsTiktok = data.platformApps.some(
      (app) => app.platform === "TIKTOK_SHOP" && app.market === "US",
    );
    if (!hasUsTiktok) {
      data.platformApps = [...defaultPlatformApps(), ...data.platformApps];
    }
  }

  return upstreamJson;
}

// ---------------------------------------------------------------------------
// Child Processes & HTTP / WebSocket Proxy
// ---------------------------------------------------------------------------

const children = [];
let shuttingDown = false;
const originServers = [];

function start(name, command, args, { cwd, env = {} }) {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    detached: true,
  });
  for (const stream of [child.stdout, child.stderr]) {
    let pending = "";
    stream.on("data", (chunk) => {
      const lines = (pending + chunk).split("\n");
      pending = lines.pop() ?? "";
      for (const line of lines) process.stdout.write(`[${name}] ${line}\n`);
    });
  }
  child.on("exit", (code, signal) => {
    if (!shuttingDown) {
      console.error(`\n[${name}] exited unexpectedly (${signal ?? `code ${code}`})`);
      void shutdown(1);
    }
  });
  children.push(child);
  return child;
}

async function httpStatus(url) {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(5_000) })).status;
  } catch {
    return null;
  }
}

async function waitFor(name, url, child) {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`${name} exited with code ${child.exitCode}`);
    const status = await httpStatus(url);
    if (status !== null && status < 500) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${name} did not respond at ${url}`);
}

function targetOf(destination) {
  if (destination === "panel") return new URL(`http://localhost:${PANEL_PORT}`);
  if (destination === "server-web") return new URL(`http://localhost:${WEB_PORT}`);
  return new URL(BACKEND_URL);
}

const isBackend = (d) => d.startsWith("backend");
const transportOf = (t) => (t.protocol === "https:" ? https : http);

function localizeSetCookie(value) {
  return value
    .split(/;\s*/)
    .filter((part) => !/^(?:secure|domain=.*|partitioned)$/i.test(part))
    .join("; ");
}

async function handleGraphQLRequest(req, res, search) {
  const rawBody = await readRequestBody(req);
  let parsed = null;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    parsed = null;
  }

  if (parsed && !Array.isArray(parsed)) {
    const authHandled = maybeHandleAuthGraphQL(req, parsed);
    if (authHandled) {
      return sendJson(res, authHandled.body, authHandled.headers);
    }
    const mocked = await maybeHandleMockGraphQL(req, parsed);
    if (mocked) {
      return sendJson(res, mocked);
    }
  } else if (Array.isArray(parsed) && parsed.length > 0) {
    const allMocked = await Promise.all(parsed.map((item) => maybeHandleMockGraphQL(req, item)));
    if (allMocked.every(Boolean)) {
      return sendJson(res, allMocked);
    }
  }

  // Forward to staging and patch response if needed (`me`, `platformApps`)
  const target = new URL(BACKEND_URL);
  const headers = { ...req.headers, host: target.host };
  delete headers["accept-encoding"];
  headers["content-length"] = String(Buffer.byteLength(rawBody));

  const upstream = transportOf(target).request(
    {
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port,
      method: req.method,
      path: "/graphql" + search,
      headers,
    },
    (upstreamRes) => {
      const chunks = [];
      upstreamRes.on("data", (c) => chunks.push(c));
      upstreamRes.on("end", () => {
        const resHeaders = { ...upstreamRes.headers };
        if (resHeaders["set-cookie"]) {
          resHeaders["set-cookie"] = resHeaders["set-cookie"].map(localizeSetCookie);
        }
        const rawText = Buffer.concat(chunks).toString("utf8");
        let finalText = rawText;
        try {
          const json = JSON.parse(rawText);
          const patched = patchUpstreamResponse(parsed, json);
          finalText = JSON.stringify(patched);
          resHeaders["content-length"] = String(Buffer.byteLength(finalText));
          delete resHeaders["content-encoding"];
        } catch {
          // leave rawText untouched
        }
        res.writeHead(upstreamRes.statusCode ?? 502, resHeaders);
        res.end(finalText);
      });
    },
  );
  upstream.on("error", (err) => {
    if (!res.headersSent) res.writeHead(502, { "Content-Type": "text/plain" });
    res.end(`proxy error -> backend-graphql: ${err.message}\n`);
  });
  upstream.write(rawBody);
  upstream.end();
}

function proxyHttp(req, res, destination, path) {
  const target = targetOf(destination);
  const headers = { ...req.headers };
  if (isBackend(destination)) headers.host = target.host;
  const upstream = transportOf(target).request(
    {
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port,
      method: req.method,
      path,
      headers,
    },
    (upstreamRes) => {
      const resHeaders = { ...upstreamRes.headers };
      if (isBackend(destination) && resHeaders["set-cookie"]) {
        resHeaders["set-cookie"] = resHeaders["set-cookie"].map(localizeSetCookie);
      }
      res.writeHead(upstreamRes.statusCode ?? 502, resHeaders);
      upstreamRes.pipe(res);
    },
  );
  upstream.on("error", (err) => {
    if (!res.headersSent) res.writeHead(502, { "Content-Type": "text/plain" });
    res.end(`proxy error -> ${destination}: ${err.message}\n`);
  });
  req.pipe(upstream);
}

const graphqlWss = new WebSocketServer({ noServer: true });

graphqlWss.on("connection", (clientWs, req) => {
  const activeAccount = getActiveLocalAccount(req);
  const clientEntry = {
    clientWs,
    userId: activeAccount?.userId ?? null,
    subscriptions: new Map(),
  };
  activeWsClients.add(clientEntry);

  // If signed in with a local test account, handle graphql-ws purely in memory
  if (activeAccount) {
    clientWs.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === "connection_init") {
          clientWs.send(JSON.stringify({ type: "connection_ack" }));
        } else if (msg.type === "ping") {
          clientWs.send(JSON.stringify({ type: "pong" }));
        } else if (msg.type === "subscribe" && typeof msg.id === "string") {
          const q = String(msg.payload?.query || "");
          if (/\boauthComplete\b/.test(q)) clientEntry.subscriptions.set("oauthComplete", msg.id);
          if (/\bshopUpdated\b/.test(q)) clientEntry.subscriptions.set("shopUpdated", msg.id);
          if (/\bagentChatEvents\b/.test(q)) clientEntry.subscriptions.set("agentChatEvents", msg.id);
        } else if (msg.type === "complete" && typeof msg.id === "string") {
          for (const [k, v] of clientEntry.subscriptions.entries()) {
            if (v === msg.id) clientEntry.subscriptions.delete(k);
          }
        }
      } catch {
        // ignore non-JSON
      }
    });
    clientWs.on("close", () => {
      activeWsClients.delete(clientEntry);
    });
    return;
  }

  // Otherwise MITM-relay to staging WSS
  const target = new URL(BACKEND_URL);
  const wsProto = target.protocol === "https:" ? "wss:" : "ws:";
  const url = new URL(req.url ?? "/api/graphql", "http://localhost");
  const upstreamUrl = `${wsProto}//${target.host}/graphql${url.search}`;
  const protocols = req.headers["sec-websocket-protocol"]
    ? req.headers["sec-websocket-protocol"].split(",").map((s) => s.trim()).filter(Boolean)
    : ["graphql-transport-ws"];

  const upstreamHeaders = {};
  if (req.headers.cookie) upstreamHeaders.cookie = req.headers.cookie;
  if (req.headers.authorization) upstreamHeaders.authorization = req.headers.authorization;

  const pendingToUpstream = [];
  let upstreamOpen = false;
  const upstreamWs = new WebSocket(upstreamUrl, protocols, { headers: upstreamHeaders });

  upstreamWs.on("open", () => {
    upstreamOpen = true;
    while (pendingToUpstream.length > 0) {
      upstreamWs.send(pendingToUpstream.shift());
    }
  });
  upstreamWs.on("message", (data, isBinary) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(isBinary ? data : data.toString());
    }
  });
  upstreamWs.on("close", () => {
    if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
  });
  upstreamWs.on("error", () => {});

  clientWs.on("message", (raw) => {
    const text = raw.toString();
    try {
      const msg = JSON.parse(text);
      if (msg.type === "subscribe" && typeof msg.id === "string") {
        const q = String(msg.payload?.query || "");
        if (/\boauthComplete\b/.test(q)) clientEntry.subscriptions.set("oauthComplete", msg.id);
        if (/\bshopUpdated\b/.test(q)) clientEntry.subscriptions.set("shopUpdated", msg.id);
      } else if (msg.type === "complete" && typeof msg.id === "string") {
        for (const [k, v] of clientEntry.subscriptions.entries()) {
          if (v === msg.id) clientEntry.subscriptions.delete(k);
        }
      }
    } catch {
      // ignore non-JSON
    }
    if (upstreamOpen && upstreamWs.readyState === WebSocket.OPEN) upstreamWs.send(text);
    else pendingToUpstream.push(text);
  });

  clientWs.on("close", () => {
    activeWsClients.delete(clientEntry);
    try {
      upstreamWs.close();
    } catch {}
  });
});

function proxyUpgrade(req, socket, head, destination, path) {
  if (destination === "backend-graphql") {
    graphqlWss.handleUpgrade(req, socket, head, (ws) => {
      graphqlWss.emit("connection", ws, req);
    });
    return;
  }

  const target = targetOf(destination);
  const headers = { ...req.headers };
  if (isBackend(destination)) headers.host = target.host;
  const upstream = transportOf(target).request({
    protocol: target.protocol,
    hostname: target.hostname,
    port: target.port,
    method: req.method,
    path,
    headers,
  });
  upstream.on("upgrade", (upstreamRes, upstreamSocket, upstreamHead) => {
    const lines = [`HTTP/1.1 ${upstreamRes.statusCode} ${upstreamRes.statusMessage}`];
    for (let i = 0; i < upstreamRes.rawHeaders.length; i += 2) {
      lines.push(`${upstreamRes.rawHeaders[i]}: ${upstreamRes.rawHeaders[i + 1]}`);
    }
    socket.write(lines.join("\r\n") + "\r\n\r\n");
    if (upstreamHead.length) socket.write(upstreamHead);
    upstreamSocket.pipe(socket).pipe(upstreamSocket);
    upstreamSocket.on("error", () => socket.destroy());
    socket.on("error", () => upstreamSocket.destroy());
  });
  upstream.on("response", (upstreamRes) => {
    socket.end(`HTTP/1.1 ${upstreamRes.statusCode} ${upstreamRes.statusMessage}\r\nConnection: close\r\n\r\n`);
  });
  upstream.on("error", () => socket.destroy());
  upstream.end(head);
}

async function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const s of originServers) {
    s.closeAllConnections();
    s.close();
  }
  for (const child of children) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {}
  }
  process.exit(code);
}

for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sig, () => void shutdown(0));

const panel = start(
  "panel",
  resolve(RIVONCLAW_ROOT, "apps/panel/node_modules/.bin/vite"),
  ["--mode", "web"],
  {
    cwd: resolve(RIVONCLAW_ROOT, "apps/panel"),
    env: {
      PANEL_WEB_DEV_PORT: String(PANEL_PORT),
      VITE_AGENT_CHAT: "1",
      VITE_AGENT_CHANNELS: "1",
    },
  },
);
const web = start("web", "npm", ["run", "dev"], {
  cwd: SERVER_WEB_ROOT,
  env: { WEB_DEV_PORT: String(WEB_PORT), WEB_DEV_API_TARGET: BACKEND_URL },
});

await Promise.all([
  waitFor("Panel", `http://localhost:${PANEL_PORT}${PANEL_BASE}`, panel),
  waitFor("server/web", `http://localhost:${WEB_PORT}/account/login`, web),
]);

const handleRequest = (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (handleDevRoute(req, res, url)) return;

  const activeLocal = getActiveLocalAccount(req);
  if (activeLocal && url.pathname === "/api/channels/status") {
    const channelAccounts = {};
    for (const acc of activeLocal.backendChannels.accounts) {
      const key = acc.platform.toLowerCase();
      if (!channelAccounts[key]) channelAccounts[key] = [];
      const peers = (activeLocal.backendChannels.peersByAccountId.get(acc.id) ?? []).filter(
        (p) => p.status === "APPROVED",
      );
      const labels = {};
      const owners = {};
      for (const p of peers) {
        labels[p.peerId] = p.displayName || p.peerId;
        owners[p.peerId] = p.source === "OWNER_SCAN";
      }
      channelAccounts[key].push({
        accountId: acc.id,
        name: acc.displayName || acc.platformAccountId,
        configured: true,
        enabled: true,
        running: true,
        linked: true,
        connected: true,
        recipients: { allowlist: peers.map((p) => p.peerId), labels, owners, pairingRequests: [] },
      });
    }
    sendJson(res, {
      snapshot: {
        ts: Date.now(),
        channelOrder: ["wechat", "feishu"],
        channelLabels: { wechat: "WeChat", feishu: "Feishu" },
        channelAccounts,
      },
    });
    return;
  }
  if (activeLocal && url.pathname.startsWith("/api/pairing/allowlist/")) {
    const channelId = decodeURIComponent(url.pathname.slice("/api/pairing/allowlist/".length).split("/")[0] || "");
    const accountId = url.searchParams.get("accountId") || "";
    const acc =
      activeLocal.backendChannels.accounts.find(
        (a) =>
          (accountId && a.id === accountId) ||
          (!accountId && a.platform.toLowerCase() === channelId.toLowerCase()),
      ) ?? null;
    const peers = acc
      ? (activeLocal.backendChannels.peersByAccountId.get(acc.id) ?? []).filter(
          (p) => p.status === "APPROVED",
        )
      : [];
    const labels = {};
    const owners = {};
    for (const p of peers) {
      labels[p.peerId] = p.displayName || p.peerId;
      owners[p.peerId] = p.source === "OWNER_SCAN";
    }
    sendJson(res, { allowlist: peers.map((p) => p.peerId), labels, owners });
    return;
  }

  const wantsHtml = (req.headers.accept ?? "").includes("text/html");
  const decision = route(url.pathname, { wantsHtml });
  switch (decision.to) {
    case "redirect-www":
      res.writeHead(302, { Location: WWW_ORIGIN + url.pathname + url.search });
      res.end();
      return;
    case "api-not-found":
      res.writeHead(404, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end('{"error":"Not found"}');
      return;
    case "backend-graphql":
      if (req.method === "POST") {
        void handleGraphQLRequest(req, res, url.search);
      } else {
        proxyHttp(req, res, "backend-graphql", "/graphql" + url.search);
      }
      return;
    case "backend":
      if (getActiveLocalAccount(req)) {
        console.log("[dev-rest-mock]", req.method, url.pathname);
        const body = url.pathname.startsWith("/api/ecommerce/")
          ? { categories: [], items: [] }
          : {};
        sendJson(res, body);
        return;
      }
      proxyHttp(req, res, decision.to, decision.path + url.search);
      return;
    case "panel":
      proxyHttp(req, res, decision.to, decision.path + url.search);
      return;
    default:
      proxyHttp(req, res, "server-web", url.pathname + url.search);
  }
};

const handleUpgrade = (req, socket, head) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const decision = routeUpgrade(url.pathname);
  const path = decision.to === "backend-graphql" ? "/graphql" + url.search : url.pathname + url.search;
  proxyUpgrade(req, socket, head, decision.to, path);
};

await Promise.all(
  ["127.0.0.1", "::1"].map(
    (host) =>
      new Promise((done, fail) => {
        const server = http.createServer(handleRequest);
        server.on("upgrade", handleUpgrade);
        originServers.push(server);
        server.once("error", fail);
        server.listen(ORIGIN_PORT, host, done);
      }),
  ),
);

console.log(`READY: http://app.localhost:${ORIGIN_PORT}/ (backend: ${BACKEND_URL}, test-accounts: http://app.localhost:${ORIGIN_PORT}/__dev)`);
