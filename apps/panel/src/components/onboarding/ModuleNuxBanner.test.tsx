// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { installHost, type HostAdapter } from "../../host/index.js";
import {
  DEMO_STORE_FIXTURE,
  ONBOARDING_STATE_STORAGE_KEY,
  dismissModuleGuide,
  getOnboardingStateSnapshot,
  hydrateOnboardingState,
  resetOnboardingStateForTests,
  setDemoModeActive,
} from "../../lib/onboarding-state.js";
import {
  ModuleNuxBanner,
  StoreDiagnosticPromptStrip,
  useStoreDiagnosticPrompts,
} from "./ModuleNuxBanner.js";

const mocks = vi.hoisted(() => ({
  store: {
    shops: [] as Array<{
      id: string;
      shopName: string;
      alias: string | null;
      authStatus: string;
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
        badgeLabel={i18n.t("onboardingModules.badReviewGuideBadge")}
        description={i18n.t("onboardingModules.badReviewGuideDesc")}
      />,
    );

    expect(screen.getByText("差评 24h 黄金安抚")).toBeTruthy();
    expect(screen.getByText("只出草稿 · 不自动发送")).toBeTruthy();
    expect(screen.getByText("24 小时内生成合规安抚草稿（无返现诱导），确认后再发送。")).toBeTruthy();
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
        moduleKey="productKnowledge"
        title="Product Knowledge Guide"
        description="Extract selling points."
        ctaLabel="Generate"
        ctaLoading
        onCtaClick={onCtaClick}
      />,
    );

    const btn = screen.getByRole("button", { name: "Generate" }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
  });
});

describe("StoreDiagnosticPromptStrip & useStoreDiagnosticPrompts", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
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

  it("uses DEMO_STORE_FIXTURE.shopName and shows Demo badge when demo mode is active", async () => {
    await i18n.changeLanguage("zh");
    setDemoModeActive(true);
    const onSelectPrompt = vi.fn();

    const { result } = renderHook(() => useStoreDiagnosticPrompts());
    expect(result.current.shopName).toBe(DEMO_STORE_FIXTURE.shopName);
    expect(result.current.isDemo).toBe(true);
    expect(result.current.prompts).toHaveLength(3);

    render(
      <StoreDiagnosticPromptStrip
        shopName={result.current.shopName!}
        isDemo={result.current.isDemo}
        prompts={result.current.prompts}
        onSelectPrompt={onSelectPrompt}
      />,
    );

    expect(screen.getByText(`一键诊断 ${DEMO_STORE_FIXTURE.shopName}`)).toBeTruthy();
    expect(screen.getByText("演示数据")).toBeTruthy();
    expect(screen.getByTestId("store-diag-card-checkup").textContent).toContain(
      DEMO_STORE_FIXTURE.shopName,
    );
    expect(screen.getByTestId("store-diag-card-affiliate").textContent).toContain(
      DEMO_STORE_FIXTURE.shopName,
    );
    expect(screen.getByTestId("store-diag-card-csPlaybook").textContent).toContain(
      DEMO_STORE_FIXTURE.shopName,
    );

    fireEvent.click(screen.getByTestId("store-diag-card-affiliate"));
    expect(onSelectPrompt).toHaveBeenCalledWith(result.current.prompts[1]!.prompt);
  });

  it("prefers authorized shop alias or shopName over demo fixture when shops exist", () => {
    setDemoModeActive(true);
    mocks.store.shops = [
      { id: "s1", shopName: "Old Store", alias: null, authStatus: "REVOKED" },
      { id: "s2", shopName: "Brightloom US", alias: "Brightloom Flagship", authStatus: "AUTHORIZED" },
    ];
    const onSelectPrompt = vi.fn();

    const { result } = renderHook(() => useStoreDiagnosticPrompts());
    expect(result.current.shopName).toBe("Brightloom Flagship");
    expect(result.current.isDemo).toBe(false);
    expect(result.current.prompts).toHaveLength(3);

    render(
      <StoreDiagnosticPromptStrip
        shopName={result.current.shopName!}
        isDemo={result.current.isDemo}
        prompts={result.current.prompts}
        onSelectPrompt={onSelectPrompt}
      />,
    );

    expect(screen.getByText("1-Click Store Diagnosis for Brightloom Flagship")).toBeTruthy();
    expect(screen.queryByText("Demo Preview")).toBeNull();

    fireEvent.click(screen.getByTestId("store-diag-card-csPlaybook"));
    expect(onSelectPrompt).toHaveBeenCalledWith(
      expect.stringContaining("Brightloom Flagship"),
    );
  });
});
