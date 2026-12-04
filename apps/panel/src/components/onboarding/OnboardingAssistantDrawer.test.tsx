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
  syncRealShopPresence,
} from "../../lib/onboarding-state.js";
import { OnboardingAssistantDrawer } from "./OnboardingAssistantDrawer.js";

const mockStore = {
  currentUser: { userId: "user-1", isOwner: true },
  shops: [{ id: "shop-1", shopName: "GlowLab US" }],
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

  it("renders persistent floating guide trigger and opens the linear checklist drawer", () => {
    syncRealShopPresence(true);
    const onNavigate = vi.fn();

    render(<OnboardingAssistantDrawer currentPath="/commerce/shops" onNavigate={onNavigate} />);

    const fab = screen.getByTestId("onboarding-assistant-fab");
    expect(fab.textContent).toContain("新手引导 · 1/3");

    fireEvent.click(fab);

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

    render(
      <OnboardingAssistantDrawer currentPath="/commerce/affiliate/campaigns" onNavigate={onNavigate} />,
    );

    const handoff = screen.getByTestId("onboarding-handoff-affiliate");
    expect(handoff.textContent).toContain("第 1 个达人定邀计划已生效");

    fireEvent.click(screen.getByTestId("onboarding-handoff-to-cs"));
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("cs");
    expect(onNavigate).toHaveBeenCalledWith("/commerce/customer-service/conversations");
  });

  it("shows graduation banner once all steps complete and permanently hides floating pill on acknowledge, while sidebar icon reopens it", () => {
    syncRealShopPresence(true);
    completeOnboardingMilestone("affiliateQuickstartDone");
    completeOnboardingMilestone("csQuickstartDone");

    render(<OnboardingAssistantDrawer currentPath="/commerce/shops" onNavigate={vi.fn()} />);

    const fab = screen.getByTestId("onboarding-assistant-fab");
    expect(fab.textContent).toContain("新手引导 ✓");
    fireEvent.click(fab);

    const graduation = screen.getByTestId("onboarding-graduation-banner");
    expect(graduation.textContent).toContain("新手设置全部完成");

    fireEvent.click(screen.getByTestId("onboarding-graduate-hide"));
    expect(getOnboardingStateSnapshot().assistantDismissed).toBe(true);
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);
    expect(screen.queryByTestId("onboarding-assistant-fab")).toBeNull();

    // The account flyout's setup guide entry reopens the drawer anytime (layout/account-menu.test.tsx).
    act(() => {
      openOnboardingAssistant(null);
    });
    expect(screen.getByTestId("onboarding-assistant-drawer")).toBeTruthy();
    expect(screen.queryByTestId("onboarding-assistant-fab")).toBeNull();
  });

  it("allows hiding the floating guide early via Hide guide button in drawer footer", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant(null);

    render(<OnboardingAssistantDrawer currentPath="/commerce/shops" onNavigate={vi.fn()} />);

    fireEvent.click(screen.getByTestId("onboarding-hide-guide"));
    expect(getOnboardingStateSnapshot().assistantDismissed).toBe(true);
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);
    expect(screen.queryByTestId("onboarding-assistant-fab")).toBeNull();
  });

  it("tells about the automatic trial only while credit plans are off", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant(null);

    render(<OnboardingAssistantDrawer currentPath="/commerce/shops" onNavigate={vi.fn()} />);
    expect(document.querySelector(".onboarding-assistant-trial-note")).toBeTruthy();
    cleanup();

    for (const enabled of [true, null]) {
      mockStore.copilotPlan.enabled = enabled;
      render(<OnboardingAssistantDrawer currentPath="/commerce/shops" onNavigate={vi.fn()} />);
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
      render(<OnboardingAssistantDrawer currentPath="/commerce/shops" onNavigate={vi.fn()} />);
      const connectCard = screen.getByTestId("onboarding-assistant-step-shopConnectedAndDiagnosed");
      expect(connectCard.textContent).toContain("店铺已连好");
      expect(connectCard.textContent).not.toMatch(/试用|额度|生效/);
      cleanup();
    }
  });

  it("words the trial note as an offer for new accounts, not as a fact about this account", () => {
    syncRealShopPresence(true);
    openOnboardingAssistant(null);

    render(<OnboardingAssistantDrawer currentPath="/commerce/shops" onNavigate={vi.fn()} />);
    const note = document.querySelector(".onboarding-assistant-trial-note");
    expect(note?.textContent).toContain("可获赠 14 天试用");
    expect(note?.textContent).not.toContain("已自动开启");
  });
});
