import { useSyncExternalStore } from "react";
import { getHost } from "../host/index.js";

export const ONBOARDING_STATE_STORAGE_KEY = "onboarding_nux_state_v1";
export const CHAT_ONBOARDING_REQUIRED_COUNT = 3;

export type OnboardingMilestoneKey =
  | "shopConnectedAndDiagnosed"
  | "affiliateQuickstartDone"
  | "csQuickstartDone"
  | "chatDiagnosisDone";

export type OnboardingWizardTarget = "affiliate" | "cs" | "chat-diagnosis";

export type OnboardingAssistantCompletion = "affiliate" | "cs" | null;

/** Which AI specialist the owner wants working first; `all` keeps the default order. */
export type OnboardingGoal = "all" | "affiliate" | "cs" | "ops";

/** The three 30-second tryouts on the onboarding page, one per business specialist. */
export type OnboardingSandboxKey = "cs" | "affiliate" | "ops";

export type OnboardingSandboxProgress = Record<OnboardingSandboxKey, boolean>;

export const ONBOARDING_GOALS: readonly OnboardingGoal[] = ["all", "affiliate", "cs", "ops"];
export const ONBOARDING_SANDBOX_KEYS: readonly OnboardingSandboxKey[] = ["cs", "affiliate", "ops"];
/** Upper bound of remembered capability ids: the atlas has 16, the rest is headroom. */
const MAX_EXPLORED_CAPABILITIES = 32;

export interface OnboardingAssistantUiState {
  open: boolean;
  justCompleted: OnboardingAssistantCompletion;
  completionModalOpen: boolean;
}

export type OnboardingMilestones = Record<OnboardingMilestoneKey, boolean>;

export interface OnboardingReturnWizard {
  target: OnboardingWizardTarget;
  step?: number;
  returnPath: string;
}

export interface OnboardingBusinessFacts {
  shopCount: number;
  hasAnyCsEnabled?: boolean;
  hasAnyAffiliateCampaign?: boolean;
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
  pendingWizardStep: number | null;
  pendingReturnWizard: OnboardingReturnWizard | null;
  dismissedModuleGuides: Record<string, boolean>;
  lastCreatedCampaignId: string | null;
  chatOnboardingTriedTopics: string[];
  selectedGoal: OnboardingGoal;
  sandboxCompleted: OnboardingSandboxProgress;
  exploredCapabilities: string[];
}

const DEFAULT_MILESTONES: OnboardingMilestones = {
  shopConnectedAndDiagnosed: false,
  affiliateQuickstartDone: false,
  csQuickstartDone: false,
  chatDiagnosisDone: false,
};

const ALL_MODULE_GUIDE_KEYS = [
  "afterSale",
  "badReview",
  "ads",
  "cs",
  "affiliate",
  "chatDiagnosis",
  "csRulesNavNux",
  "affiliateRulesNavNux",
  "csRulesPageNux",
  "affiliateRulesPageNux",
  "onboardingCompletionModal",
] as const;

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
    pendingWizardStep: null,
    pendingReturnWizard: null,
    dismissedModuleGuides: {},
    lastCreatedCampaignId: null,
    chatOnboardingTriedTopics: [],
    selectedGoal: "all",
    sandboxCompleted: { cs: false, affiliate: false, ops: false },
    exploredCapabilities: [],
  };
}

let currentUserScope: string | null = null;
let currentState: OnboardingState = createDefaultState();
const listeners = new Set<() => void>();
let hydrateInFlight: Promise<OnboardingState> | null = null;
let stateRevision = 0;

let assistantUiState: OnboardingAssistantUiState = {
  open: false,
  justCompleted: null,
  completionModalOpen: false,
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
  assistantUiState = { open: true, justCompleted, completionModalOpen: false };
  notifyAssistantUiListeners();
  return assistantUiState;
}

export function closeOnboardingAssistant(): OnboardingAssistantUiState {
  if (!assistantUiState.open && assistantUiState.justCompleted === null) {
    return assistantUiState;
  }
  assistantUiState = { ...assistantUiState, open: false, justCompleted: null };
  notifyAssistantUiListeners();
  return assistantUiState;
}

export function openOnboardingCompletionModal(): OnboardingAssistantUiState {
  assistantUiState = { open: false, justCompleted: null, completionModalOpen: true };
  notifyAssistantUiListeners();
  return assistantUiState;
}

export function closeOnboardingCompletionModal(): OnboardingAssistantUiState {
  if (!assistantUiState.completionModalOpen) {
    return assistantUiState;
  }
  assistantUiState = { ...assistantUiState, completionModalOpen: false };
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

function isOnboardingGoal(value: unknown): value is OnboardingGoal {
  return typeof value === "string" && (ONBOARDING_GOALS as readonly string[]).includes(value);
}

function isSandboxKey(value: unknown): value is OnboardingSandboxKey {
  return typeof value === "string" && (ONBOARDING_SANDBOX_KEYS as readonly string[]).includes(value);
}

function normalizeSandboxProgress(raw: unknown): OnboardingSandboxProgress {
  const record = isPlainRecord(raw) ? raw : {};
  return {
    cs: record.cs === true,
    affiliate: record.affiliate === true,
    ops: record.ops === true,
  };
}

function normalizeCapabilityIds(raw: unknown): string[] {
  const ids: string[] = [];
  if (!Array.isArray(raw)) return ids;
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const id = item.trim();
    if (!id || ids.includes(id)) continue;
    ids.push(id);
    if (ids.length >= MAX_EXPLORED_CAPABILITIES) break;
  }
  return ids;
}

function normalizeUserScope(userId: string | null): string | null {
  if (typeof userId !== "string") return null;
  const trimmed = userId.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function getStorageKey(userId: string | null): string {
  return userId ? `${ONBOARDING_STATE_STORAGE_KEY}:${userId}` : ONBOARDING_STATE_STORAGE_KEY;
}

function normalizeStep(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
}

function normalizeReturnWizard(raw: unknown): OnboardingReturnWizard | null {
  if (!isPlainRecord(raw)) return null;
  if (!isWizardTarget(raw.target)) return null;
  const returnPath = typeof raw.returnPath === "string" ? raw.returnPath.trim() : "";
  if (!returnPath) return null;
  const step = normalizeStep(raw.step);
  return step !== null
    ? { target: raw.target, step, returnPath }
    : { target: raw.target, returnPath };
}

function areReturnWizardsEqual(
  a: OnboardingReturnWizard | null,
  b: OnboardingReturnWizard | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.target === b.target && a.step === b.step && a.returnPath === b.returnPath;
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

  const pendingWizard = isWizardTarget(raw.pendingWizard) ? raw.pendingWizard : null;
  const chatOnboardingTriedTopics: string[] = [];
  if (Array.isArray(raw.chatOnboardingTriedTopics)) {
    for (const item of raw.chatOnboardingTriedTopics) {
      if (typeof item === "string" && item.trim() && !chatOnboardingTriedTopics.includes(item.trim())) {
        chatOnboardingTriedTopics.push(item.trim());
        if (chatOnboardingTriedTopics.length >= 10) break;
      }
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
    pendingWizard,
    pendingWizardStep: pendingWizard ? normalizeStep(raw.pendingWizardStep) : null,
    pendingReturnWizard: normalizeReturnWizard(raw.pendingReturnWizard),
    dismissedModuleGuides,
    lastCreatedCampaignId:
      typeof raw.lastCreatedCampaignId === "string" && raw.lastCreatedCampaignId.length > 0
        ? raw.lastCreatedCampaignId
        : null,
    chatOnboardingTriedTopics,
    selectedGoal: isOnboardingGoal(raw.selectedGoal) ? raw.selectedGoal : "all",
    sandboxCompleted: normalizeSandboxProgress(raw.sandboxCompleted),
    exploredCapabilities: normalizeCapabilityIds(raw.exploredCapabilities),
  };
}

function persistState(state: OnboardingState): void {
  try {
    const host = getHost();
    const storageKey = getStorageKey(currentUserScope);
    void host.settings
      .update({ [storageKey]: JSON.stringify(state) })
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

export function setOnboardingUserScope(userId: string | null): void {
  const nextScope = normalizeUserScope(userId);
  if (nextScope === currentUserScope) return;
  currentUserScope = nextScope;
  stateRevision += 1;
  hydrateInFlight = null;
  currentState = createDefaultState();
  assistantUiState = { open: false, justCompleted: null, completionModalOpen: false };
  notifyListeners();
  notifyAssistantUiListeners();
}

export async function hydrateOnboardingState(): Promise<OnboardingState> {
  if (hydrateInFlight) return hydrateInFlight;

  const startRevision = stateRevision;
  const startScope = currentUserScope;
  let thisPromise: Promise<OnboardingState> | null = null;
  thisPromise = (async () => {
    try {
      const host = getHost();
      const all = await host.settings.getAll();
      // Do not overwrite user/test mutations or scope switches that happened while reading settings.
      if (stateRevision !== startRevision || currentUserScope !== startScope) return currentState;

      const scopedKey = getStorageKey(startScope);
      const rawJson =
        all[scopedKey] ?? (startScope !== null ? all[ONBOARDING_STATE_STORAGE_KEY] : undefined);
      if (!rawJson) return currentState;

      const parsed = JSON.parse(rawJson) as unknown;
      currentState = normalizeState(parsed);
      notifyListeners();
    } catch {
      // Safe no-op if host is unavailable or persisted JSON is invalid.
    } finally {
      if (hydrateInFlight === thisPromise) {
        hydrateInFlight = null;
      }
    }
    return currentState;
  })();

  hydrateInFlight = thisPromise;
  return thisPromise;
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

/**
 * Records one AI chat onboarding interaction toward the 3-category goal.
 * Named starter topics (e.g. "checkup", "ads", "csPlaybook") are deduplicated so the user tries
 * distinct capabilities; custom freeform prompts allocate sequential custom slots.
 * When `deferComplete` is true, the caller marks `chatDiagnosisDone` once the 3rd reply finishes.
 */
export function recordChatOnboardingInteraction(
  topicId?: string | null,
  options?: { deferComplete?: boolean },
): { count: number; completed: boolean } {
  const prev = currentState;
  if (prev.milestones.chatDiagnosisDone) {
    return { count: CHAT_ONBOARDING_REQUIRED_COUNT, completed: true };
  }

  const trimmedTopic = typeof topicId === "string" ? topicId.trim() : "";
  let token = trimmedTopic;
  if (!token) {
    const customCount = prev.chatOnboardingTriedTopics.filter((id) =>
      id.startsWith("custom-"),
    ).length;
    token = `custom-${customCount + 1}`;
  }

  const alreadyRecorded = prev.chatOnboardingTriedTopics.includes(token);
  const nextTopics = alreadyRecorded
    ? prev.chatOnboardingTriedTopics
    : [...prev.chatOnboardingTriedTopics, token];
  const reachedTarget = nextTopics.length >= CHAT_ONBOARDING_REQUIRED_COUNT;
  const shouldCompleteNow = reachedTarget && !options?.deferComplete;

  if (!alreadyRecorded || shouldCompleteNow) {
    commitState((latest) => {
      const latestTopics = latest.chatOnboardingTriedTopics.includes(token)
        ? latest.chatOnboardingTriedTopics
        : [...latest.chatOnboardingTriedTopics, token];
      const latestComplete =
        latest.milestones.chatDiagnosisDone ||
        (latestTopics.length >= CHAT_ONBOARDING_REQUIRED_COUNT && !options?.deferComplete);
      if (
        latestTopics === latest.chatOnboardingTriedTopics &&
        latestComplete === latest.milestones.chatDiagnosisDone
      ) {
        return null;
      }
      return {
        ...latest,
        chatOnboardingTriedTopics: latestTopics,
        milestones: {
          ...latest.milestones,
          chatDiagnosisDone: latestComplete,
        },
      };
    });
  }

  return {
    count: currentState.chatOnboardingTriedTopics.length,
    completed: currentState.milestones.chatDiagnosisDone,
  };
}

/** Pins one specialist's tryout and setup steps first on the onboarding page (persisted). */
export function setOnboardingGoal(goal: OnboardingGoal): OnboardingState {
  if (!isOnboardingGoal(goal)) return currentState;
  return commitState((prev) => {
    if (prev.selectedGoal === goal) return null;
    return { ...prev, selectedGoal: goal };
  });
}

/** Records that the owner finished one 30-second tryout on sample data. */
export function completeOnboardingSandbox(key: OnboardingSandboxKey): OnboardingState {
  if (!isSandboxKey(key)) return currentState;
  return commitState((prev) => {
    if (prev.sandboxCompleted[key]) return null;
    return { ...prev, sandboxCompleted: { ...prev.sandboxCompleted, [key]: true } };
  });
}

/** Records that the owner opened one capability of the atlas; repeats are ignored. */
export function markCapabilityExplored(capabilityId: string): OnboardingState {
  const id = typeof capabilityId === "string" ? capabilityId.trim() : "";
  if (!id) return currentState;
  return commitState((prev) => {
    if (prev.exploredCapabilities.includes(id)) return null;
    if (prev.exploredCapabilities.length >= MAX_EXPLORED_CAPABILITIES) return null;
    return { ...prev, exploredCapabilities: [...prev.exploredCapabilities, id] };
  });
}

export function countCompletedSandboxes(state: OnboardingState): number {
  return ONBOARDING_SANDBOX_KEYS.filter((key) => state.sandboxCompleted[key]).length;
}

export function requestOnboardingWizard(
  target: OnboardingWizardTarget | null,
  step?: number | null,
): OnboardingState {
  const normalizedStep = target !== null ? normalizeStep(step) : null;
  return commitState((prev) => {
    if (prev.pendingWizard === target && prev.pendingWizardStep === normalizedStep) return null;
    return { ...prev, pendingWizard: target, pendingWizardStep: normalizedStep };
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

export function consumeOnboardingWizardStep(): number | null {
  const current = currentState.pendingWizardStep;
  if (current === null) return null;
  commitState((prev) => {
    if (prev.pendingWizardStep === null) return null;
    return { ...prev, pendingWizardStep: null };
  });
  return current;
}

export function setPendingReturnWizard(value: OnboardingReturnWizard | null): OnboardingState {
  const normalized = normalizeReturnWizard(value);
  return commitState((prev) => {
    if (areReturnWizardsEqual(prev.pendingReturnWizard, normalized)) return null;
    return { ...prev, pendingReturnWizard: normalized };
  });
}

export function consumePendingReturnWizard(): OnboardingReturnWizard | null {
  const current = currentState.pendingReturnWizard;
  if (!current) return null;
  commitState((prev) => {
    if (!prev.pendingReturnWizard) return null;
    return { ...prev, pendingReturnWizard: null };
  });
  return current;
}

export function resolveEffectiveMilestones(
  state: OnboardingState,
  facts: OnboardingBusinessFacts,
): OnboardingMilestones {
  return {
    shopConnectedAndDiagnosed: Boolean(
      state.milestones.shopConnectedAndDiagnosed || facts.shopCount > 0,
    ),
    affiliateQuickstartDone: Boolean(
      state.milestones.affiliateQuickstartDone || facts.hasAnyAffiliateCampaign,
    ),
    csQuickstartDone: Boolean(state.milestones.csQuickstartDone || facts.hasAnyCsEnabled),
    chatDiagnosisDone: Boolean(state.milestones.chatDiagnosisDone),
  };
}

export function shouldShowModuleNuxBanner(
  state: OnboardingState,
  opts: {
    moduleKey: string;
    isOwner: boolean;
    allCoreDone: boolean;
    alreadyConfigured?: boolean;
  },
): boolean {
  if (!opts.isOwner) return false;
  if (opts.allCoreDone) return false;
  if (opts.alreadyConfigured) return false;
  if (state.assistantDismissed) return false;
  if (state.dismissedModuleGuides[opts.moduleKey]) return false;
  return true;
}

export function shouldShowRulesNuxHighlight(
  state: OnboardingState,
  opts: {
    moduleKey: string;
    isOwner: boolean;
    milestoneDone: boolean;
  },
): boolean {
  if (!opts.isOwner) return false;
  if (!opts.milestoneDone) return false;
  if (state.assistantDismissed) return false;
  if (state.dismissedModuleGuides[opts.moduleKey]) return false;
  return true;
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

export function dismissAllModuleGuides(): OnboardingState {
  return commitState((prev) => {
    const alreadyAllDismissed = ALL_MODULE_GUIDE_KEYS.every(
      (key) => prev.dismissedModuleGuides[key] === true,
    );
    if (alreadyAllDismissed) return null;
    const nextDismissed = { ...prev.dismissedModuleGuides };
    for (const key of ALL_MODULE_GUIDE_KEYS) {
      nextDismissed[key] = true;
    }
    return {
      ...prev,
      dismissedModuleGuides: nextDismissed,
    };
  });
}

export function resetOnboardingStateForTests(): void {
  currentUserScope = null;
  stateRevision += 1;
  hydrateInFlight = null;
  currentState = createDefaultState();
  assistantUiState = { open: false, justCompleted: null, completionModalOpen: false };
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
