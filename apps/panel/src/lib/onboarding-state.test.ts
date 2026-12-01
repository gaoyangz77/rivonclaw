import { renderHook, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installHost, type HostAdapter } from "../host/index.js";
import {
  DEMO_STORE_FIXTURE,
  ONBOARDING_STATE_STORAGE_KEY,
  completeOnboardingMilestone,
  consumeOnboardingWizard,
  countCompletedMilestones,
  dismissModuleGuide,
  getOnboardingStateSnapshot,
  hydrateOnboardingState,
  isOnboardingChecklistComplete,
  requestOnboardingWizard,
  resetOnboardingStateForTests,
  setChecklistCollapsed,
  setChecklistDismissed,
  setDemoModeActive,
  setOnboardingAutoOpened,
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

  it("hydrates valid persisted state and ignores corrupt JSON", async () => {
    const saved = {
      demoModeActive: true,
      onboardingAutoOpened: true,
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
    };
    createMockHost({ [ONBOARDING_STATE_STORAGE_KEY]: JSON.stringify(saved) });

    const hydrated = await hydrateOnboardingState();
    expect(hydrated).toEqual({
      demoModeActive: true,
      onboardingAutoOpened: true,
      checklistCollapsed: true,
      checklistDismissed: false,
      milestones: {
        shopConnectedAndDiagnosed: true,
        affiliateQuickstartDone: true,
        csQuickstartDone: false,
        chatDiagnosisDone: false,
      },
      pendingWizard: "chat-diagnosis",
      dismissedModuleGuides: { "product-knowledge": true },
    });

    resetOnboardingStateForTests();
    createMockHost({ [ONBOARDING_STATE_STORAGE_KEY]: "{not-valid-json" });
    const fallback = await hydrateOnboardingState();
    expect(fallback.demoModeActive).toBe(false);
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
    expect(DEMO_STORE_FIXTURE.csConversations).toHaveLength(3);
    expect(DEMO_STORE_FIXTURE.pendingSampleCount).toBe(5);
    expect(DEMO_STORE_FIXTURE.sampleApplications).toHaveLength(5);
    expect(DEMO_STORE_FIXTURE.detailedSampleCards).toHaveLength(2);
    expect(DEMO_STORE_FIXTURE.pendingAfterSaleCount).toBe(2);
    expect(DEMO_STORE_FIXTURE.afterSaleRequests).toHaveLength(2);
    expect(DEMO_STORE_FIXTURE.recentBadReviewCount).toBe(1);
    expect(DEMO_STORE_FIXTURE.badReviews).toHaveLength(1);
    expect(DEMO_STORE_FIXTURE.creatorCandidates).toHaveLength(10);
    expect(
      DEMO_STORE_FIXTURE.creatorCandidates.filter((c) => c.decision === "qualified"),
    ).toHaveLength(6);
    expect(
      DEMO_STORE_FIXTURE.creatorCandidates.filter((c) => c.decision === "filtered"),
    ).toHaveLength(4);
  });
});
