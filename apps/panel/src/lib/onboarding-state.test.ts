import { renderHook, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installHost, type HostAdapter } from "../host/index.js";
import {
  CHAT_ONBOARDING_REQUIRED_COUNT,
  DEMO_STORE_FIXTURE,
  ONBOARDING_STATE_STORAGE_KEY,
  completeOnboardingMilestone,
  consumeOnboardingWizard,
  consumeOnboardingWizardStep,
  consumePendingReturnWizard,
  countCompletedMilestones,
  disableDemoModeForRealShop,
  dismissAllModuleGuides,
  dismissModuleGuide,
  getOnboardingStateSnapshot,
  hydrateOnboardingState,
  isOnboardingChecklistComplete,
  recordChatOnboardingInteraction,
  requestOnboardingWizard,
  resetOnboardingStateForTests,
  resolveEffectiveMilestones,
  setAssistantDismissed,
  setChecklistCollapsed,
  setChecklistDismissed,
  setDemoModeActive,
  setFirstRunModalDismissed,
  setLastCreatedCampaignId,
  setOnboardingAutoOpened,
  setOnboardingUserScope,
  setPendingReturnWizard,
  setOnboardingGoal,
  completeOnboardingSandbox,
  countCompletedSandboxes,
  markCapabilityExplored,
  shouldShowModuleNuxBanner,
  shouldShowRulesNuxHighlight,
  syncRealShopPresence,
  useOnboardingState,
} from "./onboarding-state.js";

function createMockHost(initialSettings: Record<string, string> = {}) {
  const settingsStore: Record<string, string> = { ...initialSettings };
  const getAll = vi.fn(async () => ({ ...settingsStore }));
  const update = vi.fn(async (entries: Record<string, string>) => {
    Object.assign(settingsStore, entries);
  });

  const host = {
    kind: "web",
    capabilities: new Set(),
    graphql: {} as HostAdapter["graphql"],
    cloud: {} as HostAdapter["cloud"],
    events: { subscribe: () => () => {} },
    auth: {} as HostAdapter["auth"],
    settings: {
      getAll,
      update,
      getWorkspace: async () => null,
      saveWorkspace: async () => {},
    },
    stateFeed: "local",
  } as unknown as HostAdapter;

  installHost(host);
  return { getAll, update, settingsStore };
}

describe("onboarding-state", () => {
  beforeEach(() => {
    resetOnboardingStateForTests();
  });

  afterEach(() => {
    installHost(null as unknown as HostAdapter);
  });

  it("works safely as a no-op when host adapter is not installed", async () => {
    await expect(hydrateOnboardingState()).resolves.toEqual(getOnboardingStateSnapshot());

    expect(() => {
      setDemoModeActive(true);
      setOnboardingAutoOpened(true);
      setChecklistCollapsed(true);
      setChecklistDismissed(true);
      completeOnboardingMilestone("shopConnectedAndDiagnosed");
      requestOnboardingWizard("affiliate");
      dismissModuleGuide("ads");
    }).not.toThrow();

    expect(getOnboardingStateSnapshot()).toMatchObject({
      demoModeActive: true,
      onboardingAutoOpened: true,
      checklistCollapsed: true,
      checklistDismissed: true,
      pendingWizard: "affiliate",
      milestones: {
        shopConnectedAndDiagnosed: true,
        affiliateQuickstartDone: false,
        csQuickstartDone: false,
        chatDiagnosisDone: false,
      },
      dismissedModuleGuides: { ads: true },
    });
  });

  it("notifies React subscribers via useOnboardingState and persists updates to host.settings", () => {
    const { update, settingsStore } = createMockHost();
    const { result } = renderHook(() => useOnboardingState());

    expect(result.current.demoModeActive).toBe(false);
    expect(countCompletedMilestones(result.current)).toBe(0);
    expect(isOnboardingChecklistComplete(result.current)).toBe(false);

    act(() => {
      setDemoModeActive(true);
      completeOnboardingMilestone("shopConnectedAndDiagnosed");
      completeOnboardingMilestone("affiliateQuickstartDone");
      completeOnboardingMilestone("csQuickstartDone");
      completeOnboardingMilestone("chatDiagnosisDone");
      requestOnboardingWizard("cs");
      dismissModuleGuide("bad-reviews");
    });

    expect(result.current.demoModeActive).toBe(true);
    expect(countCompletedMilestones(result.current)).toBe(4);
    expect(isOnboardingChecklistComplete(result.current)).toBe(true);
    expect(result.current.pendingWizard).toBe("cs");
    expect(result.current.dismissedModuleGuides).toEqual({ "bad-reviews": true });

    expect(update).toHaveBeenCalled();
    const persisted = JSON.parse(settingsStore[ONBOARDING_STATE_STORAGE_KEY]!);
    expect(persisted.demoModeActive).toBe(true);
    expect(persisted.milestones.csQuickstartDone).toBe(true);
  });

  it("consumes pendingWizard selectively when expected target matches", () => {
    createMockHost();

    requestOnboardingWizard("affiliate");
    expect(consumeOnboardingWizard("cs")).toBeNull();
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("affiliate");

    expect(consumeOnboardingWizard("affiliate")).toBe("affiliate");
    expect(getOnboardingStateSnapshot().pendingWizard).toBeNull();
    expect(consumeOnboardingWizard()).toBeNull();
  });

  it("hydrates valid persisted state, drops retired keys and ignores corrupt JSON", async () => {
    const saved = {
      demoModeActive: true,
      onboardingAutoOpened: true,
      firstRunModalDismissed: true,
      checklistCollapsed: true,
      checklistDismissed: false,
      milestones: {
        shopConnectedAndDiagnosed: true,
        affiliateQuickstartDone: true,
        csQuickstartDone: false,
        chatDiagnosisDone: false,
      },
      pendingWizard: "chat-diagnosis",
      dismissedModuleGuides: { "product-knowledge": true, invalid: "ignored" },
      lastCreatedCampaignId: "camp-123",
      csConfiguredSummary: {
        enabled: true,
        category: "beauty",
        refundCap: "$15",
        launchMode: "conservative",
        updatedAt: 1_700_000_000_000,
      },
      demoCampaigns: [
        {
          id: "demo-camp-1",
          name: "Vitamin C Mid-tier",
          productName: "Vitamin C Brightening Serum 30ml",
          region: "US",
          commissionRate: 18,
          strategyLabel: "Balanced",
          sendWindow: "08:00 PST",
          createdAt: 1_700_000_000_123,
        },
        { id: "broken-item" },
      ],
    };
    createMockHost({ [ONBOARDING_STATE_STORAGE_KEY]: JSON.stringify(saved) });

    const hydrated = await hydrateOnboardingState();
    expect(hydrated).toEqual({
      demoModeActive: true,
      onboardingAutoOpened: true,
      firstRunModalDismissed: true,
      assistantDismissed: false,
      checklistCollapsed: true,
      checklistDismissed: false,
      milestones: {
        shopConnectedAndDiagnosed: true,
        affiliateQuickstartDone: true,
        csQuickstartDone: false,
        chatDiagnosisDone: false,
      },
      pendingWizard: "chat-diagnosis",
      pendingWizardStep: null,
      pendingReturnWizard: null,
      dismissedModuleGuides: { "product-knowledge": true },
      lastCreatedCampaignId: "camp-123",
      chatOnboardingTriedTopics: [],
      // A state saved before the persona guide existed hydrates with its defaults.
      selectedGoal: "all",
      sandboxCompleted: { cs: false, affiliate: false, ops: false },
      exploredCapabilities: [],
    });

    resetOnboardingStateForTests();
    createMockHost({ [ONBOARDING_STATE_STORAGE_KEY]: "{not-valid-json" });
    const fallback = await hydrateOnboardingState();
    expect(fallback.demoModeActive).toBe(false);
    expect(fallback.firstRunModalDismissed).toBe(false);
    expect(fallback.lastCreatedCampaignId).toBeNull();
  });

  it("manages v2 NUX fields and supersedes demo mode when real shops appear", () => {
    const { settingsStore } = createMockHost();

    setFirstRunModalDismissed(true);
    setAssistantDismissed(true);
    setLastCreatedCampaignId("camp-real-1");

    let snap = getOnboardingStateSnapshot();
    expect(snap.firstRunModalDismissed).toBe(true);
    expect(snap.lastCreatedCampaignId).toBe("camp-real-1");

    setDemoModeActive(true);
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);

    // No-op when hasRealShops is false
    syncRealShopPresence(false);
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);

    // Real shop presence supersedes demo mode and marks shopConnectedAndDiagnosed
    syncRealShopPresence(true);
    snap = getOnboardingStateSnapshot();
    expect(snap.demoModeActive).toBe(false);
    expect(snap.milestones.shopConnectedAndDiagnosed).toBe(true);

    // disableDemoModeForRealShop behaves equivalently
    setDemoModeActive(true);
    disableDemoModeForRealShop();
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(false);

    const persisted = JSON.parse(settingsStore[ONBOARDING_STATE_STORAGE_KEY]!);
    expect(persisted.firstRunModalDismissed).toBe(true);
    expect(persisted.assistantDismissed).toBe(true);
    expect(persisted.lastCreatedCampaignId).toBe("camp-real-1");
    expect(persisted.demoModeActive).toBe(false);
  });

  it("exports DEMO_STORE_FIXTURE matching the product blueprint counts and hero SKUs", () => {
    expect(DEMO_STORE_FIXTURE.shopName).toBe("GlowLab Beauty US (演示店)");
    expect(DEMO_STORE_FIXTURE.region).toBe("US");
    expect(DEMO_STORE_FIXTURE.syncedProductCount).toBe(38);
    expect(DEMO_STORE_FIXTURE.products).toHaveLength(38);
    expect(DEMO_STORE_FIXTURE.products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Vitamin C Brightening Serum 30ml",
          priceUsd: "24.90",
        }),
        expect.objectContaining({
          title: "Barrier Repair Gel Cream 50ml",
          priceUsd: "29.00",
        }),
      ]),
    );
    expect(DEMO_STORE_FIXTURE.unreadInquiryCount).toBe(12);
    expect(DEMO_STORE_FIXTURE.pendingSampleCount).toBe(5);
    expect(DEMO_STORE_FIXTURE.sampleApplications).toHaveLength(5);
    expect(DEMO_STORE_FIXTURE.pendingAfterSaleCount).toBe(2);
    expect(DEMO_STORE_FIXTURE.afterSaleRequests).toHaveLength(2);
    expect(DEMO_STORE_FIXTURE.badReviewTotalCount).toBe(1);
  });

  it("scopes storage by userId with legacy fallback and resets in-memory state on switch", async () => {
    const legacyState = {
      demoModeActive: true,
      milestones: {
        shopConnectedAndDiagnosed: true,
        affiliateQuickstartDone: false,
        csQuickstartDone: false,
        chatDiagnosisDone: false,
      },
    };
    const user2State = {
      assistantDismissed: true,
      milestones: {
        shopConnectedAndDiagnosed: true,
        affiliateQuickstartDone: true,
        csQuickstartDone: true,
        chatDiagnosisDone: true,
      },
    };
    const { settingsStore } = createMockHost({
      [ONBOARDING_STATE_STORAGE_KEY]: JSON.stringify(legacyState),
      [`${ONBOARDING_STATE_STORAGE_KEY}:user-2`]: JSON.stringify(user2State),
    });

    // user-1 has no scoped key yet -> falls back to legacy key, then writes to user-1 scoped key.
    setOnboardingUserScope("user-1");
    await hydrateOnboardingState();
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);
    expect(getOnboardingStateSnapshot().milestones.shopConnectedAndDiagnosed).toBe(true);

    completeOnboardingMilestone("affiliateQuickstartDone");
    expect(settingsStore[`${ONBOARDING_STATE_STORAGE_KEY}:user-1`]).toBeTruthy();
    expect(JSON.parse(settingsStore[`${ONBOARDING_STATE_STORAGE_KEY}:user-1`]!).milestones.affiliateQuickstartDone).toBe(true);

    // Switching to user-2 resets in-memory state immediately and loads user-2's scoped key.
    setOnboardingUserScope("user-2");
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(false);
    expect(getOnboardingStateSnapshot().milestones.affiliateQuickstartDone).toBe(false);

    await hydrateOnboardingState();
    expect(getOnboardingStateSnapshot().assistantDismissed).toBe(true);
    expect(getOnboardingStateSnapshot().milestones.csQuickstartDone).toBe(true);

    // Switching to fresh user-3 with no scoped key does not inherit user-2's state.
    delete settingsStore[ONBOARDING_STATE_STORAGE_KEY];
    setOnboardingUserScope("user-3");
    await hydrateOnboardingState();
    expect(getOnboardingStateSnapshot().assistantDismissed).toBe(false);
    expect(getOnboardingStateSnapshot().milestones.shopConnectedAndDiagnosed).toBe(false);
  });

  it("supports wizard step, return-to-wizard handoff, effective milestones, and NUX banner rules", () => {
    createMockHost();

    requestOnboardingWizard("cs", 2);
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("cs");
    expect(getOnboardingStateSnapshot().pendingWizardStep).toBe(2);
    expect(consumeOnboardingWizard("cs")).toBe("cs");
    expect(getOnboardingStateSnapshot().pendingWizard).toBeNull();
    expect(consumeOnboardingWizardStep()).toBe(2);
    expect(consumeOnboardingWizardStep()).toBeNull();

    setPendingReturnWizard({
      target: "cs",
      step: 2,
      returnPath: "/commerce/customer-service/conversations",
    });
    expect(getOnboardingStateSnapshot().pendingReturnWizard).toEqual({
      target: "cs",
      step: 2,
      returnPath: "/commerce/customer-service/conversations",
    });
    expect(consumePendingReturnWizard()).toEqual({
      target: "cs",
      step: 2,
      returnPath: "/commerce/customer-service/conversations",
    });
    expect(consumePendingReturnWizard()).toBeNull();

    const effective = resolveEffectiveMilestones(getOnboardingStateSnapshot(), {
      shopCount: 2,
      hasAnyCsEnabled: true,
      hasAnyAffiliateCampaign: false,
    });
    expect(effective).toEqual({
      shopConnectedAndDiagnosed: true,
      affiliateQuickstartDone: false,
      csQuickstartDone: true,
      chatDiagnosisDone: false,
    });

    expect(
      shouldShowModuleNuxBanner(getOnboardingStateSnapshot(), {
        moduleKey: "ads",
        isOwner: true,
        allCoreDone: false,
        alreadyConfigured: false,
      }),
    ).toBe(true);
    expect(
      shouldShowModuleNuxBanner(getOnboardingStateSnapshot(), {
        moduleKey: "ads",
        isOwner: false,
        allCoreDone: false,
      }),
    ).toBe(false);
    expect(
      shouldShowModuleNuxBanner(getOnboardingStateSnapshot(), {
        moduleKey: "ads",
        isOwner: true,
        allCoreDone: true,
      }),
    ).toBe(false);
    expect(
      shouldShowModuleNuxBanner(getOnboardingStateSnapshot(), {
        moduleKey: "ads",
        isOwner: true,
        allCoreDone: false,
        alreadyConfigured: true,
      }),
    ).toBe(false);

    dismissAllModuleGuides();
    expect(
      shouldShowModuleNuxBanner(getOnboardingStateSnapshot(), {
        moduleKey: "afterSale",
        isOwner: true,
        allCoreDone: false,
      }),
    ).toBe(false);
  });

  it("controls shouldShowRulesNuxHighlight by owner, milestone completion, and dismissal", () => {
    expect(
      shouldShowRulesNuxHighlight(getOnboardingStateSnapshot(), {
        moduleKey: "csRulesNavNux",
        isOwner: true,
        milestoneDone: false,
      }),
    ).toBe(false);

    expect(
      shouldShowRulesNuxHighlight(getOnboardingStateSnapshot(), {
        moduleKey: "csRulesNavNux",
        isOwner: true,
        milestoneDone: true,
      }),
    ).toBe(true);

    expect(
      shouldShowRulesNuxHighlight(getOnboardingStateSnapshot(), {
        moduleKey: "csRulesNavNux",
        isOwner: false,
        milestoneDone: true,
      }),
    ).toBe(false);

    dismissModuleGuide("csRulesNavNux");
    expect(
      shouldShowRulesNuxHighlight(getOnboardingStateSnapshot(), {
        moduleKey: "csRulesNavNux",
        isOwner: true,
        milestoneDone: true,
      }),
    ).toBe(false);
  });

  it("requires 3 distinct chat topics before completing chatDiagnosisDone", () => {
    expect(CHAT_ONBOARDING_REQUIRED_COUNT).toBe(3);

    expect(recordChatOnboardingInteraction("checkup")).toEqual({ count: 1, completed: false });
    expect(getOnboardingStateSnapshot().milestones.chatDiagnosisDone).toBe(false);

    // Repeating the same topic does not advance the counter
    expect(recordChatOnboardingInteraction("checkup")).toEqual({ count: 1, completed: false });
    expect(getOnboardingStateSnapshot().chatOnboardingTriedTopics).toEqual(["checkup"]);

    expect(recordChatOnboardingInteraction("ads")).toEqual({ count: 2, completed: false });
    expect(getOnboardingStateSnapshot().milestones.chatDiagnosisDone).toBe(false);

    // Deferred completion keeps chatDiagnosisDone false until caller finishes streaming
    expect(recordChatOnboardingInteraction("csPlaybook", { deferComplete: true })).toEqual({
      count: 3,
      completed: false,
    });
    expect(getOnboardingStateSnapshot().chatOnboardingTriedTopics).toEqual([
      "checkup",
      "ads",
      "csPlaybook",
    ]);
    expect(getOnboardingStateSnapshot().milestones.chatDiagnosisDone).toBe(false);

    // Non-deferred third interaction (or freeform custom prompts) completes automatically
    resetOnboardingStateForTests();
    expect(recordChatOnboardingInteraction(null)).toEqual({ count: 1, completed: false });
    expect(recordChatOnboardingInteraction(null)).toEqual({ count: 2, completed: false });
    expect(recordChatOnboardingInteraction(null)).toEqual({ count: 3, completed: true });
    expect(getOnboardingStateSnapshot().milestones.chatDiagnosisDone).toBe(true);
  });

  it("persists the goal, the finished tryouts and the explored capabilities", async () => {
    const { update } = createMockHost();

    setOnboardingGoal("cs");
    completeOnboardingSandbox("ops");
    completeOnboardingSandbox("ops");
    markCapabilityExplored("dailyCrons");
    markCapabilityExplored(" dailyCrons ");
    markCapabilityExplored("");

    const state = getOnboardingStateSnapshot();
    expect(state.selectedGoal).toBe("cs");
    expect(state.sandboxCompleted).toEqual({ cs: false, affiliate: false, ops: true });
    expect(state.exploredCapabilities).toEqual(["dailyCrons"]);
    expect(countCompletedSandboxes(state)).toBe(1);
    // Repeats are no-ops: one write per real change, all under the same storage key.
    expect(update).toHaveBeenCalledTimes(3);
    const lastWrite = update.mock.calls.at(-1)![0] as Record<string, string>;
    expect(JSON.parse(lastWrite[ONBOARDING_STATE_STORAGE_KEY]!)).toMatchObject({
      selectedGoal: "cs",
      sandboxCompleted: { ops: true },
      exploredCapabilities: ["dailyCrons"],
    });
  });

  it("normalizes a malformed persisted goal, tryout record and capability list", async () => {
    createMockHost({
      [ONBOARDING_STATE_STORAGE_KEY]: JSON.stringify({
        selectedGoal: "everything",
        sandboxCompleted: { cs: true, affiliate: "yes", rogue: true },
        exploredCapabilities: ["aiChat", 7, "aiChat", "  ", "shopOauth"],
      }),
    });
    const hydrated = await hydrateOnboardingState();
    expect(hydrated.selectedGoal).toBe("all");
    expect(hydrated.sandboxCompleted).toEqual({ cs: true, affiliate: false, ops: false });
    expect(hydrated.exploredCapabilities).toEqual(["aiChat", "shopOauth"]);
    expect(setOnboardingGoal("nobody" as never).selectedGoal).toBe("all");
  });
});
