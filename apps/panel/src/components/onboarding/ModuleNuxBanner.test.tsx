// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { installHost, type HostAdapter } from "../../host/index.js";
import {
  ONBOARDING_STATE_STORAGE_KEY,
  completeOnboardingMilestone,
  dismissModuleGuide,
  getOnboardingStateSnapshot,
  hydrateOnboardingState,
  recordChatOnboardingInteraction,
  resetOnboardingStateForTests,
  setAssistantDismissed,
  setDemoModeActive,
} from "../../lib/onboarding-state.js";
import {
  ModuleNuxBanner,
  RulesGuideBanner,
  StoreDiagnosticPromptStrip,
  useStoreDiagnosticPrompts,
} from "./ModuleNuxBanner.js";

const mocks = vi.hoisted(() => ({
  store: {
    currentUser: { userId: "user-1", isOwner: true } as { userId: string; isOwner?: boolean } | null,
    shops: [] as Array<{
      id: string;
      shopName: string;
      alias: string | null;
      authStatus: string;
      services?: { customerService?: { enabled?: boolean } };
    }>,
  },
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.store,
}));

function installMockHost(initialSettings: Record<string, string> = {}) {
  const settingsStore: Record<string, string> = { ...initialSettings };
  const update = vi.fn(async (entries: Record<string, string>) => {
    Object.assign(settingsStore, entries);
  });
  const getAll = vi.fn(async () => ({ ...settingsStore }));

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
  return { settingsStore, update, getAll };
}

describe("ModuleNuxBanner", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    mocks.store.currentUser = { userId: "user-1", isOwner: true };
    mocks.store.shops = [];
    await i18n.changeLanguage("en");
  });

  afterEach(() => {
    cleanup();
    installHost(null as unknown as HostAdapter);
  });

  it("renders title, safety badge, description, and CTA, and persists dismissal via onboarding-state", async () => {
    const { settingsStore, update } = installMockHost();
    const onCtaClick = vi.fn();

    render(
      <ModuleNuxBanner
        moduleKey="ads"
        title="Read-Only GMV Max Diagnostics"
        badgeLabel="Strict Read-Only · Never modifies your ad budgets or bids"
        badgeTone="success"
        description="Connect to inspect 7-day creative health without altering budgets."
        ctaLabel="Authorize Read-Only Ads Access"
        onCtaClick={onCtaClick}
      />,
    );

    expect(screen.getByText("Read-Only GMV Max Diagnostics")).toBeTruthy();
    expect(screen.getByText("Strict Read-Only · Never modifies your ad budgets or bids")).toBeTruthy();
    expect(
      screen.getByText("Connect to inspect 7-day creative health without altering budgets."),
    ).toBeTruthy();
    expect(screen.getByTestId("module-nux-banner-ads").querySelector(".module-nux-banner-row")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Authorize Read-Only Ads Access" }));
    expect(onCtaClick).toHaveBeenCalledOnce();

    const dismissButton = screen.getByRole("button", { name: "Got it, hide guide" });
    expect(dismissButton.textContent).toBe("×");
    fireEvent.click(dismissButton);
    expect(screen.queryByTestId("module-nux-banner-ads")).toBeNull();
    expect(getOnboardingStateSnapshot().dismissedModuleGuides.ads).toBe(true);
    expect(update).toHaveBeenCalled();

    const persisted = JSON.parse(settingsStore[ONBOARDING_STATE_STORAGE_KEY]!);
    expect(persisted.dismissedModuleGuides.ads).toBe(true);

    // Simulate a new session hydrating from persisted host settings.
    resetOnboardingStateForTests();
    await hydrateOnboardingState();

    render(
      <ModuleNuxBanner
        moduleKey="ads"
        title="Read-Only GMV Max Diagnostics"
        description="Should stay dismissed"
      />,
    );
    expect(screen.queryByTestId("module-nux-banner-ads")).toBeNull();

    // Other module keys remain visible independently.
    render(
      <ModuleNuxBanner
        moduleKey="afterSale"
        title="After-Sale Interception"
        description="Still visible"
      />,
    );
    expect(screen.getByTestId("module-nux-banner-afterSale")).toBeTruthy();
  });

  it("supports localized zh copy for all module guides", async () => {
    await i18n.changeLanguage("zh");
    render(
      <ModuleNuxBanner
        moduleKey="badReview"
        title={i18n.t("onboardingModules.badReviewGuideTitle")}
        description={i18n.t("onboardingModules.badReviewGuideDesc")}
      />,
    );

    expect(screen.getByText("差评跟进")).toBeTruthy();
    expect(screen.queryByText(/只出草稿/)).toBeNull();
    expect(screen.getByText(/差评跟进是「客服规则」里的开关，默认关闭/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "知道了，收起提示" })).toBeTruthy();

    act(() => {
      dismissModuleGuide("badReview");
    });
    expect(screen.queryByTestId("module-nux-banner-badReview")).toBeNull();
  });

  it("renders disabled or loading CTA states cleanly", () => {
    const onCtaClick = vi.fn();
    render(
      <ModuleNuxBanner
        moduleKey="badReview"
        title="Bad-Review Follow-up"
        description="Open the first review."
        ctaLabel="Generate"
        ctaLoading
        onCtaClick={onCtaClick}
      />,
    );

    const btn = screen.getByRole("button", { name: "Generate" }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
  });

  it("auto-hides for sub-accounts, graduated users, dismissed assistant, or already-configured modules", () => {
    // Sub-account hides banner
    mocks.store.currentUser = { userId: "staff-1", isOwner: false };
    render(<ModuleNuxBanner moduleKey="ads" title="Ads" description="Desc" />);
    expect(screen.queryByTestId("module-nux-banner-ads")).toBeNull();
    cleanup();

    // Owner sees banner when not configured and not graduated
    mocks.store.currentUser = { userId: "owner-1", isOwner: true };
    const { rerender } = render(
      <ModuleNuxBanner moduleKey="ads" title="Ads" description="Desc" />,
    );
    expect(screen.getByTestId("module-nux-banner-ads")).toBeTruthy();

    // alreadyConfigured hides banner
    rerender(
      <ModuleNuxBanner moduleKey="ads" title="Ads" description="Desc" alreadyConfigured />,
    );
    expect(screen.queryByTestId("module-nux-banner-ads")).toBeNull();

    // assistantDismissed hides banner
    rerender(<ModuleNuxBanner moduleKey="ads" title="Ads" description="Desc" />);
    expect(screen.getByTestId("module-nux-banner-ads")).toBeTruthy();
    act(() => {
      setAssistantDismissed(true);
    });
    expect(screen.queryByTestId("module-nux-banner-ads")).toBeNull();

    // All core milestones complete (with derived CS enabled) hides banner
    act(() => {
      setAssistantDismissed(false);
      completeOnboardingMilestone("affiliateQuickstartDone");
    });
    mocks.store.shops = [
      {
        id: "s1",
        shopName: "Shop 1",
        alias: null,
        authStatus: "AUTHORIZED",
        services: { customerService: { enabled: true } },
      },
    ];
    cleanup();
    render(<ModuleNuxBanner moduleKey="ads" title="Ads" description="Desc" />);
    expect(screen.queryByTestId("module-nux-banner-ads")).toBeNull();
  });
});

describe("StoreDiagnosticPromptStrip & useStoreDiagnosticPrompts", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    mocks.store.currentUser = { userId: "user-1", isOwner: true };
    mocks.store.shops = [];
    await i18n.changeLanguage("en");
  });

  afterEach(() => {
    cleanup();
  });

  it("returns no prompts when no shop is connected and demo mode is off", () => {
    const { result } = renderHook(() => useStoreDiagnosticPrompts());
    expect(result.current.shopName).toBeNull();
    expect(result.current.prompts).toEqual([]);
  });

  it("offers no diagnosis cards in demo mode: the demo shop does not exist for the assistant", () => {
    setDemoModeActive(true);

    const { result } = renderHook(() => useStoreDiagnosticPrompts());
    expect(result.current.shopName).toBeNull();
    expect(result.current.prompts).toEqual([]);
  });

  it("uses the authorized shop alias or shopName when shops exist, even in demo mode", () => {
    setDemoModeActive(true);
    mocks.store.shops = [
      { id: "s1", shopName: "Old Store", alias: null, authStatus: "REVOKED" },
      { id: "s2", shopName: "Brightloom US", alias: "Brightloom Flagship", authStatus: "AUTHORIZED" },
    ];
    const onSelectPrompt = vi.fn();

    const { result } = renderHook(() => useStoreDiagnosticPrompts());
    expect(result.current.shopName).toBe("Brightloom Flagship");
    expect(result.current.prompts).toHaveLength(3);

    render(
      <StoreDiagnosticPromptStrip
        shopName={result.current.shopName!}
        prompts={result.current.prompts}
        onSelectPrompt={onSelectPrompt}
      />,
    );

    expect(screen.getByText("Try Asking AI in Chat · Brightloom Flagship")).toBeTruthy();
    expect(screen.getByTestId("store-diag-progress-badge").textContent).toBe("Try 0/3");

    fireEvent.click(screen.getByTestId("store-diag-card-checkup"));
    expect(onSelectPrompt).toHaveBeenCalledWith(
      expect.stringContaining("Brightloom Flagship"),
      "checkup",
    );

    fireEvent.click(screen.getByTestId("store-diag-card-ads"));
    expect(onSelectPrompt).toHaveBeenCalledWith(
      expect.stringContaining("GMV Max"),
      "ads",
    );

    fireEvent.click(screen.getByTestId("store-diag-card-csPlaybook"));
    expect(onSelectPrompt).toHaveBeenCalledWith(
      expect.stringContaining("TK Copilot"),
      "csPlaybook",
    );

    // Tracks tried progress (1/3) and badges tried cards while staying visible
    act(() => {
      recordChatOnboardingInteraction("checkup", { deferComplete: true });
    });
    expect(screen.getByTestId("store-diag-progress-badge").textContent).toBe("Try 1/3");
    expect(screen.getByTestId("store-diag-tried-checkup")).toBeTruthy();
    expect(screen.queryByTestId("store-diag-tried-ads")).toBeNull();

    // Dismiss button hides the strip
    fireEvent.click(screen.getByTestId("store-diagnostic-strip-dismiss"));
    expect(getOnboardingStateSnapshot().dismissedModuleGuides.chatDiagnosis).toBe(true);
    expect(screen.queryByTestId("store-diagnostic-strip")).toBeNull();
  });

  it("hides StoreDiagnosticPromptStrip when chatDiagnosisDone, assistantDismissed, or non-owner", () => {
    mocks.store.currentUser = { userId: "owner-1", isOwner: true };
    mocks.store.shops = [
      { id: "s2", shopName: "Brightloom US", alias: null, authStatus: "AUTHORIZED" },
    ];
    const { result } = renderHook(() => useStoreDiagnosticPrompts());
    const { rerender } = render(
      <StoreDiagnosticPromptStrip
        shopName={result.current.shopName!}
        prompts={result.current.prompts}
        onSelectPrompt={vi.fn()}
      />,
    );
    expect(screen.getByTestId("store-diagnostic-strip")).toBeTruthy();

    act(() => {
      completeOnboardingMilestone("chatDiagnosisDone");
    });
    expect(screen.queryByTestId("store-diagnostic-strip")).toBeNull();

    resetOnboardingStateForTests();
    act(() => {
      setAssistantDismissed(true);
    });
    rerender(
      <StoreDiagnosticPromptStrip
        shopName={result.current.shopName!}
        prompts={result.current.prompts}
        onSelectPrompt={vi.fn()}
      />,
    );
    expect(screen.queryByTestId("store-diagnostic-strip")).toBeNull();

    resetOnboardingStateForTests();
    mocks.store.currentUser = { userId: "staff-1", isOwner: false };
    cleanup();
    render(
      <StoreDiagnosticPromptStrip
        shopName={result.current.shopName!}
        prompts={result.current.prompts}
        onSelectPrompt={vi.fn()}
      />,
    );
    expect(screen.queryByTestId("store-diagnostic-strip")).toBeNull();
  });

  it("renders RulesGuideBanner and dismisses independently", () => {
    mocks.store.currentUser = { userId: "owner-1", isOwner: true };
    render(
      <RulesGuideBanner
        moduleKey="csRulesPageNux"
        badgeLabel="Full Settings"
        title="Configure every AI Customer Service rule here"
        description="Account defaults + per-shop overrides."
      />,
    );

    expect(screen.getByTestId("rules-guide-banner-csRulesPageNux")).toBeTruthy();
    fireEvent.click(screen.getByTestId("rules-guide-dismiss-csRulesPageNux"));
    expect(getOnboardingStateSnapshot().dismissedModuleGuides.csRulesPageNux).toBe(true);
    expect(screen.queryByTestId("rules-guide-banner-csRulesPageNux")).toBeNull();
  });
});
