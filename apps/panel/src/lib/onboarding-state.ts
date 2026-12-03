import { useSyncExternalStore } from "react";
import { getHost } from "../host/index.js";

export const ONBOARDING_STATE_STORAGE_KEY = "onboarding_nux_state_v1";

export type OnboardingMilestoneKey =
  | "shopConnectedAndDiagnosed"
  | "affiliateQuickstartDone"
  | "csQuickstartDone"
  | "chatDiagnosisDone";

export type OnboardingWizardTarget = "affiliate" | "cs" | "chat-diagnosis";

export type OnboardingAssistantCompletion = "affiliate" | "cs" | null;

export interface OnboardingAssistantUiState {
  open: boolean;
  justCompleted: OnboardingAssistantCompletion;
}

export type OnboardingMilestones = Record<OnboardingMilestoneKey, boolean>;

export type CsLaunchMode = "conservative" | "full_auto";

export interface CsConfiguredSummary {
  enabled: boolean;
  category: string;
  refundCap: string;
  /** @deprecated Legacy field kept optional for backward-compatible hydration. */
  launchMode?: CsLaunchMode;
  updatedAt: number;
}

export interface DemoCampaignSummary {
  id: string;
  name: string;
  productName: string;
  region: string;
  commissionRate: number;
  strategyLabel: string;
  sendWindow: string;
  createdAt: number;
}

export interface OnboardingState {
  demoModeActive: boolean;
  onboardingAutoOpened: boolean;
  firstRunModalDismissed: boolean;
  assistantDismissed: boolean;
  checklistCollapsed: boolean;
  checklistDismissed: boolean;
  milestones: OnboardingMilestones;
  pendingWizard: OnboardingWizardTarget | null;
  dismissedModuleGuides: Record<string, boolean>;
  lastCreatedCampaignId: string | null;
  csConfiguredSummary: CsConfiguredSummary | null;
  demoCampaigns: DemoCampaignSummary[];
}

const DEFAULT_MILESTONES: OnboardingMilestones = {
  shopConnectedAndDiagnosed: false,
  affiliateQuickstartDone: false,
  csQuickstartDone: false,
  chatDiagnosisDone: false,
};

function createDefaultState(): OnboardingState {
  return {
    demoModeActive: false,
    onboardingAutoOpened: false,
    firstRunModalDismissed: false,
    assistantDismissed: false,
    checklistCollapsed: false,
    checklistDismissed: false,
    milestones: { ...DEFAULT_MILESTONES },
    pendingWizard: null,
    dismissedModuleGuides: {},
    lastCreatedCampaignId: null,
    csConfiguredSummary: null,
    demoCampaigns: [],
  };
}

let currentState: OnboardingState = createDefaultState();
const listeners = new Set<() => void>();
let hydrateInFlight: Promise<OnboardingState> | null = null;
let stateRevision = 0;

let assistantUiState: OnboardingAssistantUiState = {
  open: false,
  justCompleted: null,
};
const assistantUiListeners = new Set<() => void>();

function notifyAssistantUiListeners(): void {
  for (const listener of assistantUiListeners) {
    listener();
  }
}

function subscribeAssistantUi(listener: () => void): () => void {
  assistantUiListeners.add(listener);
  return () => {
    assistantUiListeners.delete(listener);
  };
}

export function getOnboardingAssistantUiSnapshot(): OnboardingAssistantUiState {
  return assistantUiState;
}

export function useOnboardingAssistantUi(): OnboardingAssistantUiState {
  return useSyncExternalStore(
    subscribeAssistantUi,
    getOnboardingAssistantUiSnapshot,
    getOnboardingAssistantUiSnapshot,
  );
}

export function openOnboardingAssistant(
  justCompleted: OnboardingAssistantCompletion = null,
): OnboardingAssistantUiState {
  assistantUiState = { open: true, justCompleted };
  notifyAssistantUiListeners();
  return assistantUiState;
}

export function closeOnboardingAssistant(): OnboardingAssistantUiState {
  if (!assistantUiState.open && assistantUiState.justCompleted === null) {
    return assistantUiState;
  }
  assistantUiState = { open: false, justCompleted: null };
  notifyAssistantUiListeners();
  return assistantUiState;
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isWizardTarget(value: unknown): value is OnboardingWizardTarget {
  return value === "affiliate" || value === "cs" || value === "chat-diagnosis";
}

function isCsLaunchMode(value: unknown): value is CsLaunchMode {
  return value === "conservative" || value === "full_auto";
}

function normalizeCsConfiguredSummary(raw: unknown): CsConfiguredSummary | null {
  if (!isPlainRecord(raw)) return null;
  if (
    typeof raw.enabled !== "boolean" ||
    typeof raw.category !== "string" ||
    typeof raw.refundCap !== "string" ||
    typeof raw.updatedAt !== "number" ||
    !Number.isFinite(raw.updatedAt)
  ) {
    return null;
  }
  const summary: CsConfiguredSummary = {
    enabled: raw.enabled,
    category: raw.category,
    refundCap: raw.refundCap,
    updatedAt: raw.updatedAt,
  };
  if (isCsLaunchMode(raw.launchMode)) {
    summary.launchMode = raw.launchMode;
  }
  return summary;
}

function normalizeDemoCampaigns(raw: unknown): DemoCampaignSummary[] {
  if (!Array.isArray(raw)) return [];
  const entries: DemoCampaignSummary[] = [];
  for (const item of raw) {
    if (!isPlainRecord(item)) continue;
    if (
      typeof item.id !== "string" ||
      typeof item.name !== "string" ||
      typeof item.productName !== "string" ||
      typeof item.region !== "string" ||
      typeof item.commissionRate !== "number" ||
      !Number.isFinite(item.commissionRate) ||
      typeof item.strategyLabel !== "string" ||
      typeof item.sendWindow !== "string" ||
      typeof item.createdAt !== "number" ||
      !Number.isFinite(item.createdAt)
    ) {
      continue;
    }
    entries.push({
      id: item.id,
      name: item.name,
      productName: item.productName,
      region: item.region,
      commissionRate: item.commissionRate,
      strategyLabel: item.strategyLabel,
      sendWindow: item.sendWindow,
      createdAt: item.createdAt,
    });
  }
  return entries;
}

function normalizeState(raw: unknown): OnboardingState {
  const base = createDefaultState();
  if (!isPlainRecord(raw)) return base;

  const rawMilestones = isPlainRecord(raw.milestones) ? raw.milestones : {};
  const rawDismissedGuides = isPlainRecord(raw.dismissedModuleGuides)
    ? raw.dismissedModuleGuides
    : {};

  const dismissedModuleGuides: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(rawDismissedGuides)) {
    if (typeof value === "boolean") {
      dismissedModuleGuides[key] = value;
    }
  }

  return {
    demoModeActive: typeof raw.demoModeActive === "boolean" ? raw.demoModeActive : false,
    onboardingAutoOpened:
      typeof raw.onboardingAutoOpened === "boolean" ? raw.onboardingAutoOpened : false,
    firstRunModalDismissed:
      typeof raw.firstRunModalDismissed === "boolean" ? raw.firstRunModalDismissed : false,
    assistantDismissed:
      typeof raw.assistantDismissed === "boolean" ? raw.assistantDismissed : false,
    checklistCollapsed:
      typeof raw.checklistCollapsed === "boolean" ? raw.checklistCollapsed : false,
    checklistDismissed:
      typeof raw.checklistDismissed === "boolean" ? raw.checklistDismissed : false,
    milestones: {
      shopConnectedAndDiagnosed:
        typeof rawMilestones.shopConnectedAndDiagnosed === "boolean"
          ? rawMilestones.shopConnectedAndDiagnosed
          : false,
      affiliateQuickstartDone:
        typeof rawMilestones.affiliateQuickstartDone === "boolean"
          ? rawMilestones.affiliateQuickstartDone
          : false,
      csQuickstartDone:
        typeof rawMilestones.csQuickstartDone === "boolean"
          ? rawMilestones.csQuickstartDone
          : false,
      chatDiagnosisDone:
        typeof rawMilestones.chatDiagnosisDone === "boolean"
          ? rawMilestones.chatDiagnosisDone
          : false,
    },
    pendingWizard: isWizardTarget(raw.pendingWizard) ? raw.pendingWizard : null,
    dismissedModuleGuides,
    lastCreatedCampaignId:
      typeof raw.lastCreatedCampaignId === "string" && raw.lastCreatedCampaignId.length > 0
        ? raw.lastCreatedCampaignId
        : null,
    csConfiguredSummary: normalizeCsConfiguredSummary(raw.csConfiguredSummary),
    demoCampaigns: normalizeDemoCampaigns(raw.demoCampaigns),
  };
}

function persistState(state: OnboardingState): void {
  try {
    const host = getHost();
    void host.settings
      .update({ [ONBOARDING_STATE_STORAGE_KEY]: JSON.stringify(state) })
      .catch(() => {});
  } catch {
    // Safe no-op when host adapter is not yet installed (e.g. unit tests).
  }
}

function commitState(updater: (prev: OnboardingState) => OnboardingState | null): OnboardingState {
  const next = updater(currentState);
  if (!next) return currentState;
  stateRevision += 1;
  currentState = next;
  notifyListeners();
  persistState(next);
  return next;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getOnboardingStateSnapshot(): OnboardingState {
  return currentState;
}

export function useOnboardingState(): OnboardingState {
  return useSyncExternalStore(subscribe, getOnboardingStateSnapshot, getOnboardingStateSnapshot);
}

export async function hydrateOnboardingState(): Promise<OnboardingState> {
  if (hydrateInFlight) return hydrateInFlight;

  const startRevision = stateRevision;
  hydrateInFlight = (async () => {
    try {
      const host = getHost();
      const all = await host.settings.getAll();
      // Do not overwrite user/test mutations that happened while reading settings.
      if (stateRevision !== startRevision) return currentState;

      const rawJson = all[ONBOARDING_STATE_STORAGE_KEY];
      if (!rawJson) return currentState;

      const parsed = JSON.parse(rawJson) as unknown;
      currentState = normalizeState(parsed);
      notifyListeners();
    } catch {
      // Safe no-op if host is unavailable or persisted JSON is invalid.
    } finally {
      hydrateInFlight = null;
    }
    return currentState;
  })();

  return hydrateInFlight;
}

export function setDemoModeActive(active: boolean): OnboardingState {
  return commitState((prev) => {
    if (prev.demoModeActive === active) return null;
    return { ...prev, demoModeActive: active };
  });
}

export function setOnboardingAutoOpened(opened: boolean): OnboardingState {
  return commitState((prev) => {
    if (prev.onboardingAutoOpened === opened) return null;
    return { ...prev, onboardingAutoOpened: opened };
  });
}

export function setFirstRunModalDismissed(dismissed: boolean): OnboardingState {
  return commitState((prev) => {
    if (prev.firstRunModalDismissed === dismissed) return null;
    return { ...prev, firstRunModalDismissed: dismissed };
  });
}

export function setAssistantDismissed(dismissed: boolean): OnboardingState {
  return commitState((prev) => {
    if (prev.assistantDismissed === dismissed) return null;
    return { ...prev, assistantDismissed: dismissed };
  });
}

export function setLastCreatedCampaignId(id: string | null): OnboardingState {
  const normalized = id && id.trim().length > 0 ? id : null;
  return commitState((prev) => {
    if (prev.lastCreatedCampaignId === normalized) return null;
    return { ...prev, lastCreatedCampaignId: normalized };
  });
}

export function setCsConfiguredSummary(summary: CsConfiguredSummary | null): OnboardingState {
  return commitState((prev) => {
    const next = summary ? { ...summary } : null;
    if (
      prev.csConfiguredSummary === next ||
      (prev.csConfiguredSummary &&
        next &&
        prev.csConfiguredSummary.enabled === next.enabled &&
        prev.csConfiguredSummary.category === next.category &&
        prev.csConfiguredSummary.refundCap === next.refundCap &&
        prev.csConfiguredSummary.launchMode === next.launchMode &&
        prev.csConfiguredSummary.updatedAt === next.updatedAt)
    ) {
      return null;
    }
    return { ...prev, csConfiguredSummary: next };
  });
}

export function addDemoCampaign(entry: DemoCampaignSummary): OnboardingState {
  return commitState((prev) => {
    const existingIdx = prev.demoCampaigns.findIndex((item) => item.id === entry.id);
    const nextDemoCampaigns =
      existingIdx >= 0
        ? prev.demoCampaigns.map((item, idx) => (idx === existingIdx ? { ...entry } : item))
        : [...prev.demoCampaigns, { ...entry }];
    return { ...prev, demoCampaigns: nextDemoCampaigns };
  });
}

export function syncRealShopPresence(hasRealShops: boolean): OnboardingState {
  if (!hasRealShops) return currentState;
  return commitState((prev) => {
    if (!prev.demoModeActive && prev.milestones.shopConnectedAndDiagnosed) return null;
    return {
      ...prev,
      demoModeActive: false,
      milestones: {
        ...prev.milestones,
        shopConnectedAndDiagnosed: true,
      },
    };
  });
}

export function disableDemoModeForRealShop(): OnboardingState {
  return syncRealShopPresence(true);
}

export function setChecklistCollapsed(collapsed: boolean): OnboardingState {
  return commitState((prev) => {
    if (prev.checklistCollapsed === collapsed) return null;
    return { ...prev, checklistCollapsed: collapsed };
  });
}

export function setChecklistDismissed(dismissed: boolean): OnboardingState {
  return commitState((prev) => {
    if (prev.checklistDismissed === dismissed) return null;
    return { ...prev, checklistDismissed: dismissed };
  });
}

export function completeOnboardingMilestone(milestone: OnboardingMilestoneKey): OnboardingState {
  return commitState((prev) => {
    if (prev.milestones[milestone]) return null;
    return {
      ...prev,
      milestones: {
        ...prev.milestones,
        [milestone]: true,
      },
    };
  });
}

export function requestOnboardingWizard(target: OnboardingWizardTarget | null): OnboardingState {
  return commitState((prev) => {
    if (prev.pendingWizard === target) return null;
    return { ...prev, pendingWizard: target };
  });
}

export function consumeOnboardingWizard(
  expected?: OnboardingWizardTarget,
): OnboardingWizardTarget | null {
  const current = currentState.pendingWizard;
  if (!current) return null;
  if (expected && current !== expected) return null;
  commitState((prev) => {
    if (!prev.pendingWizard) return null;
    return { ...prev, pendingWizard: null };
  });
  return current;
}

export function dismissModuleGuide(moduleKey: string, dismissed = true): OnboardingState {
  return commitState((prev) => {
    if (Boolean(prev.dismissedModuleGuides[moduleKey]) === dismissed) return null;
    return {
      ...prev,
      dismissedModuleGuides: {
        ...prev.dismissedModuleGuides,
        [moduleKey]: dismissed,
      },
    };
  });
}

export function resetOnboardingStateForTests(): void {
  stateRevision += 1;
  hydrateInFlight = null;
  currentState = createDefaultState();
  assistantUiState = { open: false, justCompleted: null };
  notifyListeners();
  notifyAssistantUiListeners();
}

export function isOnboardingChecklistComplete(state: OnboardingState): boolean {
  return Object.values(state.milestones).every(Boolean);
}

export function countCompletedMilestones(state: OnboardingState): number {
  return Object.values(state.milestones).filter(Boolean).length;
}

export interface DemoProductItem {
  productId: string;
  title: string;
  priceUsd: string;
  category: string;
  stock: number;
  coverImage: string | null;
  sellingPoints: {
    coreBenefits: string;
    targetAudience: string;
    creatorFaq: string;
    forbiddenClaims: string;
  };
}

export interface DemoCsConversationThread {
  id: string;
  orderId: string;
  buyerName: string;
  topic: string;
  productTitle: string;
  buyerMessageEn: string;
  buyerMessageZh: string;
  humanResponseLatencyLabel: string;
  humanReplySnippet: string;
  aiReplyEn: string;
  aiReplyZh: string;
  aiLatencySeconds: number;
  contextBadges: string[];
}

export interface DemoSampleApplication {
  id: string;
  creatorName: string;
  creatorUsername: string;
  followerCount: number;
  gmv30dUsd: number;
  fulfillmentRatePercent: number;
  productTitle: string;
  skuName: string;
  avgVideoViews: number;
  aiRecommendation: "approve" | "reject";
  aiReason: string;
  featured: boolean;
}

export interface DemoAfterSaleRequest {
  requestId: string;
  orderId: string;
  kind: "RETURN" | "REFUND";
  productTitle: string;
  refundAmountUsd: number;
  reason: string;
  deadlineHoursLeft: number;
  aiSuggestion: string;
}

export interface DemoBadReviewItem {
  id: string;
  orderId: string;
  rating: number;
  productTitle: string;
  reviewTextEn: string;
  reviewTextZh: string;
  aiCompliantDraftEn: string;
  aiCompliantDraftZh: string;
  complianceNote: string;
}

export interface DemoCreatorCandidate {
  id: string;
  nickname: string;
  username: string;
  followerCount: number;
  avgVideoViews: number;
  gmv30dUsd: number;
  fulfillmentRatePercent: number;
  decision: "qualified" | "filtered";
  reason: string;
  outreachMessageEn?: string;
  outreachMessageZh?: string;
}

export interface DemoStoreFixture {
  shopId: string;
  shopName: string;
  region: "US";
  syncedProductCount: number;
  unreadInquiryCount: number;
  pendingSampleCount: number;
  pendingAfterSaleCount: number;
  recentBadReviewCount: number;
  products: readonly DemoProductItem[];
  csConversations: readonly DemoCsConversationThread[];
  sampleApplications: readonly DemoSampleApplication[];
  detailedSampleCards: readonly DemoSampleApplication[];
  afterSaleRequests: readonly DemoAfterSaleRequest[];
  badReviews: readonly DemoBadReviewItem[];
  creatorCandidates: readonly DemoCreatorCandidate[];
}

const HERO_DEMO_PRODUCTS: readonly DemoProductItem[] = [
  {
    productId: "demo-prod-01",
    title: "Vitamin C Brightening Serum 30ml",
    priceUsd: "24.90",
    category: "Facial Serums",
    stock: 640,
    coverImage: null,
    sellingPoints: {
      coreBenefits:
        "15% 3-O-Ethyl Ascorbic Acid + Ferulic Acid for visible glow in 14 days without oxidation sting.",
      targetAudience: "22-40 US beauty shoppers with dull skin tone or post-acne dark spots.",
      creatorFaq:
        "Can be layered under daily SPF; fragrance-free and safe for morning & evening routines.",
      forbiddenClaims:
        "Do not claim medical skin-bleaching, permanent spot cure, or FDA drug approval.",
    },
  },
  {
    productId: "demo-prod-02",
    title: "Barrier Repair Gel Cream 50ml",
    priceUsd: "29.00",
    category: "Moisturizers",
    stock: 520,
    coverImage: null,
    sellingPoints: {
      coreBenefits:
        "5-Ceramide + Panthenol B5 lightweight gel-cream that calms redness in 30 minutes.",
      targetAudience: "Sensitive, over-exfoliated, or acne-prone US skincare buyers.",
      creatorFaq:
        "Non-comedogenic, oil-free gel texture that sits smoothly under makeup without pilling.",
      forbiddenClaims:
        "Avoid medical eczema/dermatitis cure wording; describe as soothing hydration support.",
    },
  },
  {
    productId: "demo-prod-03",
    title: "Peptide Lip Plumping Balm 12ml",
    priceUsd: "16.50",
    category: "Lip Care",
    stock: 890,
    coverImage: null,
    sellingPoints: {
      coreBenefits: "Tripeptide + Shea butter glossy cushion without harsh cinnamon/menthol burn.",
      targetAudience: "Gen-Z & millennial TikTok clean-girl makeup and lip-combo buyers.",
      creatorFaq: "Works both as an overnight lip mask and daytime glossy topper.",
      forbiddenClaims: "Do not compare to cosmetic lip filler injections.",
    },
  },
  {
    productId: "demo-prod-04",
    title: "Niacinamide Pore Refining Toner 150ml",
    priceUsd: "19.90",
    category: "Toners",
    stock: 410,
    coverImage: null,
    sellingPoints: {
      coreBenefits: "5% Niacinamide + Zinc PCA to balance midday T-zone shine and smooth texture.",
      targetAudience: "Combination & oily skin shoppers building a simple 3-step routine.",
      creatorFaq: "Alcohol-free formula; apply with hands or cotton pad right after cleansing.",
      forbiddenClaims: "Do not promise permanent pore erasure.",
    },
  },
];

const EXTRA_DEMO_PRODUCT_TITLES: readonly [string, string, string][] = [
  ["Centella Soothing Cleansing Oil 200ml", "22.00", "Cleansers"],
  ["Hyaluronic Dew Mist 100ml", "18.00", "Mists"],
  ["Retinol Gentle Night Ampoule 30ml", "32.00", "Facial Serums"],
  ["Squalane Silky Sun Fluid SPF50 50ml", "26.00", "Sunscreen"],
  ["Azelaic Calm Spot Cream 30ml", "23.50", "Spot Care"],
  ["Salicylic BHA Clarifying Pads (60ct)", "21.00", "Exfoliants"],
  ["Collagen Overnight Jelly Mask 75ml", "27.50", "Masks"],
  ["Rice Water Amino Acid Cleanser 120ml", "15.90", "Cleansers"],
  ["Matcha Detox Clay Stick 40g", "17.50", "Masks"],
  ["Bakuchiol Firming Eye Serum 15ml", "25.00", "Eye Care"],
  ["Rosehip Glow Facial Oil 30ml", "28.00", "Facial Oils"],
  ["Cica Recovery Sheet Mask (5-Pack)", "16.00", "Masks"],
  ["PHA Soft Peeling Gel 100ml", "19.00", "Exfoliants"],
  ["Ectoin Daily Moisture Lotion 120ml", "24.00", "Moisturizers"],
  ["Probiotics Balancing Essence 100ml", "26.50", "Essences"],
  ["Green Tea Oil-Control Primer 30ml", "20.00", "Primers"],
  ["Cloud Whipped Mineral Blush - Peach", "18.50", "Color Makeup"],
  ["Cloud Whipped Mineral Blush - Berry", "18.50", "Color Makeup"],
  ["Silk Blur Setting Powder 10g", "22.50", "Color Makeup"],
  ["Lash Peptide Conditioning Serum 5ml", "29.50", "Eye Care"],
  ["Scalp Rosemary Detox Scrub 180g", "24.00", "Hair Care"],
  ["Keratin Gloss Hair Mist 100ml", "21.50", "Hair Care"],
  ["Whipped Body Butter Vanilla 200ml", "23.00", "Body Care"],
  ["Urea 10% Smooth Body Lotion 250ml", "20.50", "Body Care"],
  ["Travel Mini Glass Skin Kit (4pc)", "34.00", "Gift Sets"],
  ["Brightening Duo (Serum + Gel Cream)", "48.00", "Bundles"],
  ["Acne Calm Starter Trio", "42.00", "Bundles"],
  ["Dewy Lip & Cheek Tint - Fig", "17.00", "Color Makeup"],
  ["Dewy Lip & Cheek Tint - Coral", "17.00", "Color Makeup"],
  ["Hydrocolloid Invisible Pimple Patches (72ct)", "12.90", "Spot Care"],
  ["Silk Cooling Eye Patches (60ct)", "22.00", "Eye Care"],
  ["Waterproof Micellar Cleansing Water 300ml", "14.50", "Cleansers"],
  ["Ceramide Hand & Cuticle Balm 50ml", "13.90", "Body Care"],
  ["GlowLab Gua Sha Rose Quartz Tool", "15.00", "Tools"],
];

const ALL_DEMO_PRODUCTS: readonly DemoProductItem[] = [
  ...HERO_DEMO_PRODUCTS,
  ...EXTRA_DEMO_PRODUCT_TITLES.map(([title, priceUsd, category], index) => ({
    productId: `demo-prod-${String(index + 5).padStart(2, "0")}`,
    title,
    priceUsd,
    category,
    stock: 200 + ((index * 37) % 450),
    coverImage: null,
    sellingPoints: {
      coreBenefits: `${title} formulated for daily US TikTok Shop beauty routines with fast visible comfort.`,
      targetAudience: "US skincare & beauty shoppers seeking gentle, high-repurchase formulas.",
      creatorFaq: "Dermatologist-tested, cruelty-free, ships from US local warehouse in 2-4 days.",
      forbiddenClaims: "Avoid unverified medical treatment claims or guaranteed overnight results.",
    },
  })),
];

const DEMO_SAMPLE_APPLICATIONS: readonly DemoSampleApplication[] = [
  {
    id: "demo-sample-01",
    creatorName: "Maya Lin",
    creatorUsername: "@mayaglowdaily",
    followerCount: 48_200,
    gmv30dUsd: 6_840,
    fulfillmentRatePercent: 94,
    productTitle: "Vitamin C Brightening Serum 30ml",
    skuName: "30ml Single Bottle",
    avgVideoViews: 19_400,
    aiRecommendation: "approve",
    aiReason: "近 30 天护肤挂车带货 GMV $6,840，历史申样履约出片率 94%，与精华客群高度匹配。",
    featured: true,
  },
  {
    id: "demo-sample-02",
    creatorName: "Chloe Bennett",
    creatorUsername: "@chloeskinnotes",
    followerCount: 31_500,
    gmv30dUsd: 4_120,
    fulfillmentRatePercent: 89,
    productTitle: "Barrier Repair Gel Cream 50ml",
    skuName: "50ml Jar",
    avgVideoViews: 14_200,
    aiRecommendation: "approve",
    aiReason: "专注敏肌修护测评，近 10 条视频 4 条挂车转化稳定，履约出片率 89%。",
    featured: true,
  },
  {
    id: "demo-sample-03",
    creatorName: "Zoe Rivera",
    creatorUsername: "@zoebeautyfinds",
    followerCount: 16_800,
    gmv30dUsd: 1_950,
    fulfillmentRatePercent: 86,
    productTitle: "Peptide Lip Plumping Balm 12ml",
    skuName: "12ml Original",
    avgVideoViews: 8_900,
    aiRecommendation: "approve",
    aiReason: "垂直唇部彩妆小博主，客单价匹配且历史出片稳定。",
    featured: false,
  },
  {
    id: "demo-sample-04",
    creatorName: "Tyler Brooks",
    creatorUsername: "@freehaulclub",
    followerCount: 12_400,
    gmv30dUsd: 45,
    fulfillmentRatePercent: 18,
    productTitle: "Vitamin C Brightening Serum 30ml",
    skuName: "30ml Single Bottle",
    avgVideoViews: 620,
    aiRecommendation: "reject",
    aiReason: "历史领样 11 次仅履约 2 次（18%），近 30 天无有效美妆带货产出，建议拒绝。",
    featured: false,
  },
  {
    id: "demo-sample-05",
    creatorName: "Nadia Patel",
    creatorUsername: "@nadia_grwm",
    followerCount: 62_900,
    gmv30dUsd: 8_310,
    fulfillmentRatePercent: 91,
    productTitle: "Barrier Repair Gel Cream 50ml",
    skuName: "50ml Jar",
    avgVideoViews: 24_600,
    aiRecommendation: "approve",
    aiReason: "GRWM 晨间护肤垂类腰部达人，近 30 天 GMV $8,310，建议优先寄样。",
    featured: false,
  },
];

export const DEMO_STORE_FIXTURE: DemoStoreFixture = {
  shopId: "demo-shop-glowlab-us",
  shopName: "GlowLab Beauty US (演示店)",
  region: "US",
  syncedProductCount: ALL_DEMO_PRODUCTS.length,
  unreadInquiryCount: 12,
  pendingSampleCount: DEMO_SAMPLE_APPLICATIONS.length,
  pendingAfterSaleCount: 2,
  recentBadReviewCount: 1,
  products: ALL_DEMO_PRODUCTS,
  csConversations: [
    {
      id: "demo-cs-01",
      orderId: "57690248192031",
      buyerName: "Hannah M.",
      topic: "物流催单",
      productTitle: "Vitamin C Brightening Serum 30ml",
      buyerMessageEn:
        "Hi! My order #57690248192031 has been stuck on 'Label Created' for 3 days. Will it arrive before Friday?",
      buyerMessageZh:
        "你好！我的订单 #57690248192031 显示“已创建面单”卡了 3 天，周五前能到吗？",
      humanResponseLatencyLabel: "人工隔了 3 小时 18 分才回",
      humanReplySnippet: "Hi, let me check with our warehouse and get back to you later.",
      aiReplyEn:
        "Hi Hannah! I checked order #57690248192031 — USPS picked up your Vitamin C Brightening Serum 30ml at our Los Angeles hub 6 hours ago (tracking #9400111899562041). Current ETA is Thursday afternoon before Friday. Let me know if you'd like the live tracking link!",
      aiReplyZh:
        "你好 Hannah！已帮你核对订单 #57690248192031，你的 30ml 维C精华已在 6 小时前由洛杉矶仓交寄 USPS（单号 #9400111899562041），预计本周四下午送达，能赶在周五前收到。需要我把实时追踪链接发你吗？",
      aiLatencySeconds: 8,
      contextBadges: ["已查订单 #57690248192031", "已查 USPS 轨迹", "未超红线"],
    },
    {
      id: "demo-cs-02",
      orderId: "57690248192088",
      buyerName: "Emily R.",
      topic: "敏感肌成分咨询",
      productTitle: "Vitamin C Brightening Serum 30ml",
      buyerMessageEn:
        "I have rosacea-prone sensitive skin. Is the Vitamin C Brightening Serum gentle enough to use every morning?",
      buyerMessageZh:
        "我是容易泛红的敏感肌，这款 30ml 维C提亮精华每天早上用会刺激吗？",
      humanResponseLatencyLabel: "人工隔了 4 小时 42 分才回",
      humanReplySnippet: "Yes it is safe for most skin types.",
      aiReplyEn:
        "Hi Emily! Our Vitamin C Brightening Serum 30ml uses 15% 3-O-Ethyl Ascorbic Acid (a gentler, pH-balanced Vitamin C derivative) and is fragrance-free. For rosacea-prone skin, we recommend patch-testing first and starting 3 mornings a week before daily use, followed by SPF.",
      aiReplyZh:
        "你好 Emily！这款 30ml 维C精华采用更温和的 15% 乙基维C衍生物且不含香精。考虑到你容易泛红，建议先在耳后局部测试，初期每周早上用 3 次建立耐受，再逐步过渡到每天使用，并搭配防晒。",
      aiLatencySeconds: 6,
      contextBadges: ["已读商品成分卡", "合规无医疗宣称"],
    },
    {
      id: "demo-cs-03",
      orderId: "57690248192104",
      buyerName: "Lauren K.",
      topic: "泵头漏液申请售后",
      productTitle: "Barrier Repair Gel Cream 50ml",
      buyerMessageEn:
        "My Barrier Repair Gel Cream arrived today but the lid cracked in transit and some cream leaked out. Can I get a refund?",
      buyerMessageZh:
        "我的 50ml 屏障修护凝霜今天到了，但盖子在运输中裂了还漏了点膏体，可以退款吗？",
      humanResponseLatencyLabel: "人工隔了 6 小时 05 分才回",
      humanReplySnippet: "Sorry about that, please apply for a return in TikTok.",
      aiReplyEn:
        "I'm so sorry your Barrier Repair Gel Cream arrived with a cracked lid, Lauren! Could you please send 1–2 quick photos of the outer box and damaged lid? Once confirmed, I can immediately process a replacement or refund within your order coverage so you don't have to wait.",
      aiReplyZh:
        "非常抱歉让你收到盖子破损的修护凝霜，Lauren！方便拍 1–2 张外箱和破损盖子的照片发我吗？核实凭证后我马上按店规为你处理补发或退款，尽量不耽误你使用。",
      aiLatencySeconds: 9,
      contextBadges: ["触发破损索赔红线：先礼貌安抚+收图", "暂未直接承诺金额"],
    },
  ],
  sampleApplications: DEMO_SAMPLE_APPLICATIONS,
  detailedSampleCards: DEMO_SAMPLE_APPLICATIONS.filter((item) => item.featured),
  afterSaleRequests: [
    {
      requestId: "AS-US-90412",
      orderId: "57690248192104",
      kind: "REFUND",
      productTitle: "Barrier Repair Gel Cream 50ml",
      refundAmountUsd: 29.0,
      reason: "Item damaged in transit (cracked jar cap)",
      deadlineHoursLeft: 9,
      aiSuggestion: "建议核对买家已上传的破损照片后批准仅退款，避免超时自动扣分。",
    },
    {
      requestId: "AS-US-90419",
      orderId: "57690248192055",
      kind: "RETURN",
      productTitle: "Vitamin C Brightening Serum 30ml",
      refundAmountUsd: 24.9,
      reason: "Bought wrong item / no longer needed",
      deadlineHoursLeft: 18,
      aiSuggestion: "买家未拆封无理由退货，建议同意退货退款并提供标准退货面单。",
    },
  ],
  badReviews: [
    {
      id: "demo-review-01",
      orderId: "57690248191877",
      rating: 2,
      productTitle: "Vitamin C Brightening Serum 30ml",
      reviewTextEn:
        "Dropper leaked slightly inside the box and instructions were a bit confusing for layering.",
      reviewTextZh: "滴管在盒子里有一点漏液，而且叠加护肤步骤的说明看不太懂。",
      aiCompliantDraftEn:
        "Hi there, thank you for sharing this feedback on your Vitamin C Brightening Serum order! We're sorry the dropper seal loosened during shipping—please message us with your order #57690248191877 so we can send a fresh replacement bottle right away, along with a quick AM/PM layering card.",
      aiCompliantDraftZh:
        "你好，感谢反馈你收到的维C精华情况！很抱歉运输途中滴管密封松动导致轻微漏液，请私信联系我们并附上订单号 #57690248191877，我们马上为你安排免费补发一瓶全新产品，并附上早晚护肤叠加图解。",
      complianceNote: "合规提示：仅致歉与解决售后问题，不包含返现或诱导改评/删评表述。",
    },
  ],
  creatorCandidates: [
    {
      id: "demo-creator-01",
      nickname: "Maya Lin",
      username: "@mayaglowdaily",
      followerCount: 48_200,
      avgVideoViews: 19_400,
      gmv30dUsd: 6_840,
      fulfillmentRatePercent: 94,
      decision: "qualified",
      reason: "近 10 条视频有 4 条维C/提亮精华实测挂车，转化率稳定且履约率 94%。",
      outreachMessageEn:
        "Hi Maya! Loved your morning glass-skin routine video on dullness. Our Vitamin C Brightening Serum 30ml ($24.90) uses 15% gentle Ethyl Ascorbic Acid—we'd love to send a free sample with 18% commission for your audience!",
      outreachMessageZh:
        "Hi Maya！很喜欢你那条早间通透肌护肤实测视频。我们的 30ml 维C提亮精华（$24.90）采用温和 15% 乙基维C，想给你寄一份免费样品并开启 18% 高佣合作！",
    },
    {
      id: "demo-creator-02",
      nickname: "Chloe Bennett",
      username: "@chloeskinnotes",
      followerCount: 31_500,
      avgVideoViews: 14_200,
      gmv30dUsd: 4_120,
      fulfillmentRatePercent: 89,
      decision: "qualified",
      reason: "敏肌护肤垂直号，评论区高频提问平价修护精华，与 GlowLab 客单价完全吻合。",
      outreachMessageEn:
        "Hey Chloe! Your barrier-repair ingredient breakdown was super helpful. Would love to ship you our Vitamin C Brightening Serum + Barrier Repair Gel Cream duo with 18% open collab commission.",
      outreachMessageZh:
        "Hey Chloe！你的屏障修护成分解析非常专业，想给你寄一套维C精华+修护凝霜组合，佣金 18% 起，期待合作！",
    },
    {
      id: "demo-creator-03",
      nickname: "Nadia Patel",
      username: "@nadia_grwm",
      followerCount: 62_900,
      avgVideoViews: 24_600,
      gmv30dUsd: 8_310,
      fulfillmentRatePercent: 91,
      decision: "qualified",
      reason: "GRWM 晨间妆前保湿类目近 30 天出单 $8,310，适合展示不搓泥上妆效果。",
      outreachMessageEn:
        "Hi Nadia! Your GRWM skin-prep clips get amazing engagement. Our serum layers cleanly under makeup with zero pilling—can we send a sample box for your next routine?",
      outreachMessageZh:
        "Hi Nadia！你的 GRWM 妆前护肤视频互动很好，我们的精华叠加底妆不搓泥，想寄一套样品给你体验！",
    },
    {
      id: "demo-creator-04",
      nickname: "Sofia Morales",
      username: "@sofiaskincareus",
      followerCount: 22_400,
      avgVideoViews: 11_800,
      gmv30dUsd: 2_980,
      fulfillmentRatePercent: 88,
      decision: "qualified",
      reason: "美区双语美妆达人，近 14 天带货护肤单品复购转化突出。",
      outreachMessageEn:
        "Hola Sofia! We noticed your followers love affordable brightening serums. Sending over an invite for our Vitamin C Brightening Serum 30ml at 18% commission + sample!",
      outreachMessageZh:
        "Hola Sofia！看到你的粉丝很喜欢高性价比提亮精华，诚邀合作 30ml 维C精华（18% 佣金 + 免费寄样）！",
    },
    {
      id: "demo-creator-05",
      nickname: "Hannah Park",
      username: "@hannahkbeauty",
      followerCount: 41_000,
      avgVideoViews: 16_500,
      gmv30dUsd: 5_290,
      fulfillmentRatePercent: 92,
      decision: "qualified",
      reason: "成分党测评风格，擅长 14 天打卡对比视频，契合精华卖点。",
      outreachMessageEn:
        "Hi Hannah! Huge fan of your 14-day ingredient challenge videos. Our Vitamin C Serum would be a great fit—we'd love to send a sample and set up 18% commission.",
      outreachMessageZh:
        "Hi Hannah！很喜欢你的 14 天成分打卡视频，我们的维C精华非常适合这个选题，欢迎申样并享 18% 佣金。",
    },
    {
      id: "demo-creator-06",
      nickname: "Brianna Cole",
      username: "@briannaglowlab",
      followerCount: 18_600,
      avgVideoViews: 9_400,
      gmv30dUsd: 2_140,
      fulfillmentRatePercent: 85,
      decision: "qualified",
      reason: "中腰部高活跃美妆 KOC，周均更新 5 条挂车短视频，回复率高。",
      outreachMessageEn:
        "Hey Brianna! Love your daily skincare shelfie reels. Let us ship you our top-selling Vitamin C Serum 30ml for a quick try-on—18% commission ready for you!",
      outreachMessageZh:
        "Hey Brianna！很喜欢你的日常护肤分享，想为你寄出热卖款 30ml 维C精华试用，已为你预留 18% 佣金！",
    },
    {
      id: "demo-creator-07",
      nickname: "Tyler Brooks",
      username: "@freehaulclub",
      followerCount: 12_400,
      avgVideoViews: 620,
      gmv30dUsd: 45,
      fulfillmentRatePercent: 18,
      decision: "filtered",
      reason: "历史领样 11 次仅发 2 条视频（履约率 18%），疑似蹭样号 → AI 已自动排除",
    },
    {
      id: "demo-creator-08",
      nickname: "Kevin Deals",
      username: "@kevindeals99",
      followerCount: 8_900,
      avgVideoViews: 310,
      gmv30dUsd: 0,
      fulfillmentRatePercent: 12,
      decision: "filtered",
      reason: "近 30 天挂车 GMV 为 $0 且视频平均播放仅 310，转化预期过低 → AI 已自动排除",
    },
    {
      id: "demo-creator-09",
      nickname: "Tech Unboxing Max",
      username: "@unboxmax_us",
      followerCount: 54_000,
      avgVideoViews: 15_000,
      gmv30dUsd: 3_200,
      fulfillmentRatePercent: 82,
      decision: "filtered",
      reason: "历史带货类目为 3C 配件与数码拆箱，与美妆护肤人群不匹配 → AI 已自动排除",
    },
    {
      id: "demo-creator-10",
      nickname: "Lily Sampler",
      username: "@lilysamples24",
      followerCount: 6_300,
      avgVideoViews: 480,
      gmv30dUsd: 15,
      fulfillmentRatePercent: 9,
      decision: "filtered",
      reason: "多店铺黑名单风险特征（领样后从不挂载商品车） → AI 已自动排除",
    },
  ],
};
