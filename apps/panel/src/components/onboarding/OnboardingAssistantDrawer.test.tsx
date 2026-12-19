// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import panelI18n from "../../i18n/index.js";
import { installHost, type HostAdapter } from "../../host/index.js";
import {
  completeOnboardingMilestone,
  getOnboardingAssistantUiSnapshot,
  getOnboardingStateSnapshot,
  openOnboardingAssistant,
  resetOnboardingStateForTests,
  setDemoModeActive,
  syncRealShopPresence,
} from "../../lib/onboarding-state.js";
import { OnboardingAssistantDrawer } from "./OnboardingAssistantDrawer.js";
import { OnboardingGuideEntry } from "./OnboardingGuideEntry.js";

/** The sidebar entry and the drawer, as the layout and the app render them together. */
function renderGuide(onNavigate = vi.fn(), currentPath = "/commerce/shops") {
  return render(
    <>
      <OnboardingGuideEntry currentPath={currentPath} collapsed={false} />
      <OnboardingAssistantDrawer onNavigate={onNavigate} />
    </>,
  );
}

const guideEntry = () => screen.queryByRole("button", { name: /新手引导/ });

const mockStore = {
  currentUser: { userId: "user-1", isOwner: true },
  shops: [{ id: "shop-1", shopName: "GlowLab US" }] as Array<{
    id: string;
    shopName: string;
    services?: { customerService?: { enabled?: boolean } };
  }>,
  copilotPlan: { enabled: false as boolean | null },
};

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mockStore,
}));

describe("OnboardingAssistantDrawer", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await panelI18n.changeLanguage("zh");
    installHost({
      kind: "web",
      capabilities: new Set(),
    } as unknown as HostAdapter);
    mockStore.currentUser = { userId: "user-1", isOwner: true };
    mockStore.shops = [{ id: "shop-1", shopName: "GlowLab US" }];
    mockStore.copilotPlan.enabled = false;
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the guide entry with its progress in the sidebar and opens the linear checklist drawer", () => {
    syncRealShopPresence(true);
    const onNavigate = vi.fn();

    renderGuide(onNavigate);

    const entry = guideEntry();
    expect(entry?.textContent).toContain("新手引导 · 1/3");

    fireEvent.click(entry!);

    const drawer = screen.getByTestId("onboarding-assistant-drawer");
    expect(drawer).toBeTruthy();
    expect(screen.getByTestId("onboarding-assistant-step-shopConnectedAndDiagnosed")).toBeTruthy();
    const affiliateCard = screen.getByTestId("onboarding-assistant-step-affiliateQuickstartDone");
    expect(affiliateCard).toBeTruthy();
    expect(screen.getByTestId("onboarding-assistant-step-csQuickstartDone")).toBeTruthy();

    fireEvent.click(within(affiliateCard).getByRole("button", { name: "开始手把手引导 →" }));
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("affiliate");
    expect(onNavigate).toHaveBeenCalledWith("/commerce/affiliate/campaigns");
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);
  });

  it("shows linear completion handoff after finishing affiliate campaign and jumps to AI CS setup", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant("affiliate");
    const onNavigate = vi.fn();

    renderGuide(onNavigate, "/commerce/affiliate/campaigns");

    const handoff = screen.getByTestId("onboarding-handoff-affiliate");
    expect(handoff.textContent).toContain("第 1 个达人定邀计划已生效");

    fireEvent.click(screen.getByTestId("onboarding-handoff-to-cs"));
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("cs");
    expect(onNavigate).toHaveBeenCalledWith("/commerce/customer-service/conversations");
  });

  it("auto-hides the sidebar entry when all core milestones complete and omits the bloated ops jump wall", () => {
    mockStore.shops = [
      { id: "shop-1", shopName: "GlowLab US", services: { customerService: { enabled: true } } },
    ];
    completeOnboardingMilestone("affiliateQuickstartDone");

    const onNavigate = vi.fn();
    renderGuide(onNavigate);

    // Sidebar entry auto-graduates once effective milestones are all complete.
    expect(guideEntry()).toBeNull();

    // The account flyout's setup guide entry reopens the drawer anytime (layout/account-menu.test.tsx).
    act(() => {
      openOnboardingAssistant(null);
    });
    expect(screen.getByTestId("onboarding-assistant-drawer")).toBeTruthy();

    const graduation = screen.getByTestId("onboarding-graduation-banner");
    expect(graduation.textContent).toContain("新手设置全部完成");
    expect(screen.queryByTestId("onboarding-operations-map")).toBeNull();

    // Reopening the full completion guide from the graduation banner works cleanly
    fireEvent.click(screen.getByTestId("onboarding-open-completion-modal"));
    expect(getOnboardingAssistantUiSnapshot().completionModalOpen).toBe(true);
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);

    // Reopen and test graduation hide button
    act(() => {
      openOnboardingAssistant(null);
    });
    fireEvent.click(screen.getByTestId("onboarding-graduate-hide"));
    expect(getOnboardingStateSnapshot().assistantDismissed).toBe(true);
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);
    expect(guideEntry()).toBeNull();
  });

  it("includes the AI Chat onboarding step and CS-to-Chat handoff when backendChat is supported", () => {
    installHost({
      kind: "web",
      capabilities: new Set(["backendChat"]),
    } as unknown as HostAdapter);
    syncRealShopPresence(true);
    completeOnboardingMilestone("affiliateQuickstartDone");
    completeOnboardingMilestone("csQuickstartDone");
    openOnboardingAssistant("cs");

    const onNavigate = vi.fn();
    renderGuide(onNavigate);

    const chatStep = screen.getByTestId("onboarding-assistant-step-chatDiagnosisDone");
    expect(chatStep.textContent).toContain("体验 AI 经营对话助手");
    expect(chatStep.textContent).toContain("自动拉取经营报表");

    fireEvent.click(screen.getByTestId("onboarding-handoff-to-chat"));
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("chat-diagnosis");
    expect(onNavigate).toHaveBeenCalledWith("/");
  });

  it("allows hiding the guide entry early via Hide guide button in drawer footer", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant(null);

    renderGuide();

    fireEvent.click(screen.getByTestId("onboarding-hide-guide"));
    expect(getOnboardingStateSnapshot().assistantDismissed).toBe(true);
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);
    expect(guideEntry()).toBeNull();
  });

  it("does not render the retired Free plan banner inside the drawer in any pricing mode", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant(null);

    for (const enabled of [false, true, null]) {
      mockStore.copilotPlan.enabled = enabled;
      render(<OnboardingAssistantDrawer onNavigate={vi.fn()} />);
      expect(screen.getByTestId("onboarding-assistant-drawer")).toBeTruthy();
      expect(document.querySelector(".onboarding-assistant-trial-note")).toBeNull();
      cleanup();
    }
  });

  it("says only that the shop is connected in the connect step, in every pricing mode", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant(null);

    for (const enabled of [false, true, null]) {
      mockStore.copilotPlan.enabled = enabled;
      render(<OnboardingAssistantDrawer onNavigate={vi.fn()} />);
      const connectCard = screen.getByTestId("onboarding-assistant-step-shopConnectedAndDiagnosed");
      expect(connectCard.textContent).toContain("店铺已连好");
      expect(connectCard.textContent).not.toMatch(/试用|额度|生效/);
      cleanup();
    }
  });

  it("keeps the guide entry off the onboarding page and away from non-owners", () => {
    syncRealShopPresence(true);
    renderGuide(vi.fn(), "/onboarding");
    expect(guideEntry()).toBeNull();
    cleanup();

    mockStore.currentUser = { userId: "user-2", isOwner: false };
    renderGuide();
    expect(guideEntry()).toBeNull();
  });

  it("speaks through the next step's specialist and always leads back to the onboarding page", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant(null);
    const onNavigate = vi.fn();
    renderGuide(onNavigate);

    // The next step is the creator campaign, so Leo gives the hint.
    const hint = screen.getByTestId("onboarding-assistant-persona-hint");
    expect(hint.textContent).toContain(panelI18n.t("onboardingHub.persona.lu.name"));
    expect(hint.textContent).toContain(panelI18n.t("onboardingHub.drawer.hintAffiliate"));

    fireEvent.click(screen.getByTestId("onboarding-assistant-open-hub"));
    expect(onNavigate).toHaveBeenCalledWith("/onboarding");
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);
  });

  it("finishes the chat step through Vera's tryout in the demo store instead of an empty chat", () => {
    installHost({
      kind: "web",
      capabilities: new Set(["backendChat"]),
    } as unknown as HostAdapter);
    mockStore.shops = [];
    setDemoModeActive(true);
    completeOnboardingMilestone("affiliateQuickstartDone");
    completeOnboardingMilestone("csQuickstartDone");
    openOnboardingAssistant(null);
    const onNavigate = vi.fn();
    renderGuide(onNavigate);

    const chatStep = screen.getByTestId("onboarding-assistant-step-chatDiagnosisDone");
    expect(chatStep.textContent).toContain(panelI18n.t("onboardingHub.drawer.hintChatDemo"));
    fireEvent.click(within(chatStep).getByRole("button"));

    expect(onNavigate).toHaveBeenCalledWith("/onboarding");
    expect(getOnboardingStateSnapshot().selectedGoal).toBe("ops");
    expect(getOnboardingStateSnapshot().pendingWizard).toBeNull();
  });
});
