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
}

export interface DemoAfterSaleRequest {
  requestId: string;
  orderId: string;
  kind: "RETURN" | "REFUND";
  productTitle: string;
  refundAmountUsd: number;
  reason: string;
  deadlineHoursLeft: number;
}

export interface DemoStoreFixture {
  shopId: string;
  shopName: string;
  region: "US";
  syncedProductCount: number;
  unreadInquiryCount: number;
  pendingSampleCount: number;
  pendingAfterSaleCount: number;
  badReviewTotalCount: number;
  products: readonly DemoProductItem[];
  sampleApplications: readonly DemoSampleApplication[];
  afterSaleRequests: readonly DemoAfterSaleRequest[];
}

const HERO_DEMO_PRODUCTS: readonly DemoProductItem[] = [
  {
    productId: "demo-prod-01",
    title: "Vitamin C Brightening Serum 30ml",
    priceUsd: "24.90",
    category: "Facial Serums",
    stock: 640,
    coverImage: null,
  },
  {
    productId: "demo-prod-02",
    title: "Barrier Repair Gel Cream 50ml",
    priceUsd: "29.00",
    category: "Moisturizers",
    stock: 520,
    coverImage: null,
  },
  {
    productId: "demo-prod-03",
    title: "Peptide Lip Plumping Balm 12ml",
    priceUsd: "16.50",
    category: "Lip Care",
    stock: 890,
    coverImage: null,
  },
  {
    productId: "demo-prod-04",
    title: "Niacinamide Pore Refining Toner 150ml",
    priceUsd: "19.90",
    category: "Toners",
    stock: 410,
    coverImage: null,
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
  badReviewTotalCount: 1,
  products: ALL_DEMO_PRODUCTS,
  sampleApplications: DEMO_SAMPLE_APPLICATIONS,
  afterSaleRequests: [
    {
      requestId: "AS-US-90412",
      orderId: "57690248192104",
      kind: "REFUND",
      productTitle: "Barrier Repair Gel Cream 50ml",
      refundAmountUsd: 29.0,
      reason: "Item damaged in transit (cracked jar cap)",
      deadlineHoursLeft: 9,
    },
    {
      requestId: "AS-US-90419",
      orderId: "57690248192055",
      kind: "RETURN",
      productTitle: "Vitamin C Brightening Serum 30ml",
      refundAmountUsd: 24.9,
      reason: "Bought wrong item / no longer needed",
      deadlineHoursLeft: 18,
    },
  ],
};
