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
const TEST_APP_ID = "dev_app_tiktok_us_cb";
const DEV_SESSION_COOKIE = "tk_dev_session";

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

function createInitialShop(userId = "dev_u_newuser") {
  const inNinetyDays = new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString();
  return {
    __typename: "Shop",
    id: TEST_SHOP_ID,
    userId,
    platform: "TIKTOK_SHOP",
    platformAppId: TEST_APP_ID,
    platformShopId: "749500018821",
    collectionKey: "TIKTOK_SHOP:749500018821",
    shopName: "GlowLab Beauty US (本地测试店)",
    alias: "GlowLab Beauty US",
    authStatus: "AUTHORIZED",
    region: "US",
    timezone: "America/Los_Angeles",
    timezoneSource: "PLATFORM",
    accessTokenExpiresAt: inNinetyDays,
    refreshTokenExpiresAt: inNinetyDays,
    services: {
      __typename: "ShopServices",
      customerService: {
        __typename: "CustomerServiceConfig",
        enabled: false,
        pickupReminderEnabled: false,
        deliveryFailureReminderEnabled: false,
        messageAutoTranslation: "ALL",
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
        runProfileId: null,
        csDeviceId: null,
        escalationChannelId: null,
        escalationRecipientId: null,
        platformSystemPrompt: null,
        reviewOptimization: {
          __typename: "ReviewOptimizationConfig",
          enabled: false,
          badReviewReachout: {
            __typename: "BadReviewReachoutConfig",
            enabled: false,
            mode: "AI",
            stars: 3,
            recentDays: 7,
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
        businessPrompt: null,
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

function createAccountState(preset) {
  const shop = createInitialShop(preset.userId);
  const state = {
    userId: preset.userId,
    slug: preset.slug,
    email: preset.email,
    name: preset.name,
    description: preset.description,
    connected: preset.mode !== "newuser",
    shop,
    campaigns: [],
    samples: createInitialSamples(preset.userId),
    productKnowledges: [],
    reset() {
      const fresh = createAccountState(preset);
      this.connected = fresh.connected;
      this.shop = fresh.shop;
      this.campaigns = fresh.campaigns;
      this.samples = fresh.samples;
      this.productKnowledges = fresh.productKnowledges;
    },
  };

  if (preset.mode === "live") {
    shop.services.customerService.enabled = true;
    shop.services.customerService.runProfileId = "CUSTOMER_SERVICE_OPERATOR";
    shop.services.customerService.businessPrompt =
      "【店铺主营类目】美妆个护\n1. 小额退款/补偿权限：单笔 ≤ $15 可自主处理，超出转人工。\n2. 破损先礼貌索要照片凭证。\n3. 遇到差评威胁立即冻结赔付并转人工。";
    shop.services.affiliateService.enabled = true;
    shop.services.affiliateService.runProfileId = "AFFILIATE_OPERATOR";
    shop.services.affiliateService.campaignDailyCreatorOutreachLimit = 30;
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
    description: "0 店铺全新账号：体验强制首登弹窗 → 模拟授权 → 5 秒快照 → 从头配置",
    mode: "newuser",
  },
  {
    slug: "seller-us",
    userId: "dev_u_seller_us",
    email: "seller-us@tktest.local",
    name: "US Seller (待配置)",
    description: "已连 1 家美区测试店（未开客服/达人开关）：直接体验达人 & AI 客服手把手配置",
    mode: "connected",
  },
  {
    slug: "seller-live",
    userId: "dev_u_seller_live",
    email: "seller-live@tktest.local",
    name: "Live Seller (已上线)",
    description: "已连店且已开启客服、已有 1 条 ACTIVE 达人计划和 1 份商品知识库，查看日常运营态",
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
  storeState.connected = true;
  pushSubscriptionEvent(storeState.userId, "oauthComplete", {
    __typename: "OAuthCompletePayload",
    shopId: storeState.shop.id,
    shopName: storeState.shop.shopName,
    platform: "TIKTOK_SHOP",
    shops: [storeState.shop],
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
      return `<div class="card" style="border-color:${isCurrent ? "#1668dc" : "#ddd"};background:${isCurrent ? "#f0f7ff" : "#fafafa"}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div>
            <strong>${acc.email}</strong>（密码：<code>test1234</code>） ${isCurrent ? "<span style='color:#1668dc;font-weight:700'>· 当前已登录</span>" : ""}
            <div style="font-size:13px;color:#555;margin-top:2px">${acc.description}</div>
            <div style="font-size:12px;color:#666;margin-top:4px">
              店铺：${acc.connected ? "✅ 已连 GlowLab Beauty US" : "⚪ 0 店铺"} · 推广计划：${acc.campaigns.length} · 客服：${acc.shop.services.customerService.enabled ? "✅" : "⚪"}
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
  <a class="btn danger" href="/__dev/reset">重置当前账号 + 清空新手引导</a>
  <a class="btn" href="/" style="border:1px solid #ccc;color:#333">返回工作台 /</a>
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

  if (path === "/__dev/authorize-tiktok") {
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
    <div><b>待授权店铺：</b>GlowLab Beauty US (本地测试店)</div>
    <div><b>站点与类型：</b>US 美区 · Cross-Border</div>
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

  const shopStatus = (product) =>
    entitlement("SHOP", account.shop.id, product);

  return {
    __typename: "BillingOverview",
    accountServices: [],
    accountLlm: {
      __typename: "AccountLlmBilling",
      planId: "RIVONCLAW_AI_TRIAL",
      entitlement: entitlement("ACCOUNT", account.userId, "LLM_USAGE"),
    },
    shops: account.connected
      ? [
          {
            __typename: "ShopBillingStatus",
            shopId: account.shop.id,
            shopName: account.shop.shopName,
            customerService: shopStatus("ECOM_CUSTOMER_SERVICE"),
            inventory: shopStatus("ECOM_INVENTORY"),
            affiliate: shopStatus("ECOM_AFFILIATE"),
            analytics: shopStatus("ECOM_ANALYTICS"),
          },
        ]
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
  return [
    {
      __typename: "PlatformApp",
      id: TEST_APP_ID,
      platform: "TIKTOK_SHOP",
      market: "US",
      sellerType: "CROSS_BORDER",
      status: "ACTIVE",
      label: "TikTok Shop US (跨境 · 本地测试授权)",
      apiBaseUrl: "https://open-api.tiktokglobalshop.com",
      authLinkUrl: `http://app.localhost:${ORIGIN_PORT}/__dev/authorize-tiktok`,
    },
    {
      __typename: "PlatformApp",
      id: "dev_app_tiktok_us_local",
      platform: "TIKTOK_SHOP",
      market: "US",
      sellerType: "LOCAL",
      status: "ACTIVE",
      label: "TikTok Shop US (本土 · 本地测试授权)",
      apiBaseUrl: "https://open-api.tiktokglobalshop.com",
      authLinkUrl: `http://app.localhost:${ORIGIN_PORT}/__dev/authorize-tiktok`,
    },
    {
      __typename: "PlatformApp",
      id: "dev_app_tiktok_gb_cb",
      platform: "TIKTOK_SHOP",
      market: "GB",
      sellerType: "CROSS_BORDER",
      status: "ACTIVE",
      label: "TikTok Shop UK (跨境 · 本地测试授权)",
      apiBaseUrl: "https://open-api.tiktokglobalshop.com",
      authLinkUrl: `http://app.localhost:${ORIGIN_PORT}/__dev/authorize-tiktok`,
    },
  ];
}

function maybeHandleMockGraphQL(req, parsed) {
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
            chat: false,
            channels: false,
            scheduledTasks: false,
          },
        },
      };
    }
    if (op === "ActiveAnnouncements" || /\bactiveAnnouncements\b/.test(q)) {
      return { data: { activeAnnouncements: [] } };
    }
    if (op === "Shops" || /\bshops\s*\{/.test(q)) {
      return { data: { shops: activeAccount.connected ? [activeAccount.shop] : [] } };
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
    if (
      op === "AffiliateOperationalOnboardingStatus" ||
      /\baffiliateOperationalOnboardingStatus\b/.test(q)
    ) {
      return {
        data: {
          affiliateOperationalOnboardingStatus: {
            __typename: "AffiliateOperationalOnboardingStatus",
            completed: true,
            completedAt: new Date().toISOString(),
          },
        },
      };
    }
    if (
      op === "CompleteAffiliateOperationalOnboarding" ||
      /\bcompleteAffiliateOperationalOnboarding\b/.test(q)
    ) {
      return { data: { completeAffiliateOperationalOnboarding: true } };
    }
    if (/\baffiliateOutreachAccounts\b/.test(q)) {
      return { data: { affiliateOutreachAccounts: [] } };
    }
    if (/\bchannelAccounts\b/.test(q)) {
      return { data: { channelAccounts: [] } };
    }
    if (/\bagentChannels\b/.test(q)) {
      return { data: { agentChannels: [] } };
    }
    if (/\bproviderKeys\b/.test(q)) {
      return { data: { providerKeys: [] } };
    }
    if (/\bdevices\b/.test(q)) {
      return { data: { devices: [] } };
    }
    if (op === "AccountMembers" || /\baccountMembers\b/.test(q)) {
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
  if (op === "InitiateTikTokOAuth" || /\binitiateTikTokOAuth\b/.test(q)) {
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
  if ((op === "DeleteShop" || /\bdeleteShop\b/.test(q)) && storeState.connected && vars.id === TEST_SHOP_ID) {
    storeState.reset();
    return { data: { deleteShop: true } };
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
    return { data: { shops: [storeState.shop] } };
  }
  if (op === "Shop" || /\bshop\s*\(\s*id\s*:/.test(q)) {
    return { data: { shop: storeState.shop } };
  }
  if (op === "ShopAuthStatus" || /\bshopAuthStatus\b/.test(q)) {
    return {
      data: {
        shopAuthStatus: {
          __typename: "ShopAuthStatus",
          hasToken: true,
          accessTokenExpiresAt: storeState.shop.accessTokenExpiresAt,
          refreshTokenExpiresAt: storeState.shop.refreshTokenExpiresAt,
        },
      },
    };
  }

  // Shop mutations
  if (op === "UpdateShop" || /\bupdateShop\b/.test(q)) {
    if (vars.input) deepMerge(storeState.shop, vars.input);
    pushSubscriptionEvent(storeState.userId, "shopUpdated", storeState.shop);
    return { data: { updateShop: storeState.shop } };
  }
  if (op === "AssignShopServiceToBackend" || /\bassignShopServiceToBackend\b/.test(q)) {
    const service = vars.service;
    if (service === "CUSTOMER_SERVICE" && storeState.shop?.services?.customerService) {
      storeState.shop.services.customerService.executor = "BACKEND";
    }
    if (service === "AFFILIATE" && storeState.shop?.services?.affiliateService) {
      storeState.shop.services.affiliateService.executor = "BACKEND";
    }
    pushSubscriptionEvent(storeState.userId, "shopUpdated", storeState.shop);
    return { data: { assignShopServiceToBackend: storeState.shop } };
  }
  if (op === "EcommerceUpdateShop" || /\becommercePatchShopSettings\b/.test(q)) {
    if (typeof vars.alias === "string") storeState.shop.alias = vars.alias;
    return {
      data: {
        ecommerceUpdateShop: {
          __typename: "EcommercePatchShopSettingsResult",
          shopId: storeState.shop.id,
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
          products: matched.map((p) => ({
            __typename: "SearchProductsForUserItem",
            shopId: TEST_SHOP_ID,
            productId: p.productId,
            title: p.title,
          })),
          totalShops: 1,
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
    return {
      data: {
        ecommerceGetCustomerServiceInbox: {
          __typename: "CustomerServiceConversationInbox",
          totalCount: SEED_THREADS.length,
          ordersWithoutConversation: [],
          items: SEED_THREADS.map((th, idx) => ({
            __typename: "CustomerServiceConversationInboxItem",
            shopId: TEST_SHOP_ID,
            platformShopId: storeState.shop.platformShopId,
            conversationId: th.conversationId,
            status: idx === 1 ? "ESCALATED" : "PENDING",
            isOpen: th.isOpen,
            platformConversationStatus: th.platformConversationStatus,
            aiEnabled: storeState.shop.services.customerService.enabled,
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
    return {
      data: {
        page: {
          __typename: "EcomAfterSaleRequestPage",
          items: [
            {
              __typename: "EcomAfterSaleRequest",
              kind: "RETURN",
              requestId: "dev_ret_001",
              shopId: TEST_SHOP_ID,
              shopName: storeState.shop.shopName,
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
    return {
      data: {
        page: {
          __typename: "EcomBadReviewPage",
          items: [
            {
              __typename: "EcomBadReview",
              id: "dev_rev_001",
              shopId: TEST_SHOP_ID,
              shopName: storeState.shop.shopName,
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
    const mocked = maybeHandleMockGraphQL(req, parsed);
    if (mocked) {
      return sendJson(res, mocked);
    }
  } else if (Array.isArray(parsed) && parsed.length > 0) {
    const allMocked = parsed.map((item) => maybeHandleMockGraphQL(req, item));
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
    env: { PANEL_WEB_DEV_PORT: String(PANEL_PORT), VITE_AGENT_CHAT: "1" },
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
