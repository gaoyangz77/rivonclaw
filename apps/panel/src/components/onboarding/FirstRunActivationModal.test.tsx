// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import i18n from "../../i18n/index.js";
import {
  getOnboardingStateSnapshot,
  resetOnboardingStateForTests,
} from "../../lib/onboarding-state.js";
import { FirstRunActivationModal } from "./FirstRunActivationModal.js";

const mocks = vi.hoisted(() => ({
  setAffiliateServiceEnabled: vi.fn(async () => ({})),
  enableAffiliateServiceOnBackend: vi.fn(async () => ({})),
  update: vi.fn(async () => ({})),
  store: {
    currentUser: { userId: "seller-1", isOwner: true },
    shops: [] as unknown[],
    platformApps: [] as unknown[],
    fetchPlatformApps: vi.fn(async () => undefined),
    // The backend's credit-plan switch: false = off (trial wording), true = on, null = not known yet.
    copilotPlan: { enabled: false as boolean | null },
  },
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.store,
}));

vi.mock("../../hooks/useShopDiagnosticSnapshot.js", () => ({
  useShopDiagnosticSnapshot: () => ({
    loading: false,
    error: null,
    snapshot: null,
    refresh: vi.fn(),
    isDemo: false,
  }),
}));

vi.mock("../../hooks/useShopOAuthFlow.js", () => ({
  useShopOAuthFlow: () => ({
    oauthWaiting: false,
    cleanupOAuthWait: vi.fn(),
    initiateOAuth: vi.fn(),
  }),
}));

beforeEach(async () => {
  vi.clearAllMocks();
  resetOnboardingStateForTests();
  mocks.store.shops = [
    {
      id: "shop-1",
      shopName: "Glow Beauty US",
      services: {
        affiliateService: { enabled: false, campaignDailyCreatorOutreachLimit: null },
      },
      setAffiliateServiceEnabled: mocks.setAffiliateServiceEnabled,
      enableAffiliateServiceOnBackend: mocks.enableAffiliateServiceOnBackend,
      update: mocks.update,
    },
  ];
  mocks.store.copilotPlan.enabled = false;
  await i18n.changeLanguage("en");
});

afterEach(() => {
  cleanup();
});

describe("FirstRunActivationModal step 2", () => {
  it("changes no shop setting when it opens on a connected shop", async () => {
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
    // Let any effect-driven write run before asserting that none happened.
    await Promise.resolve();

    expect(mocks.setAffiliateServiceEnabled).not.toHaveBeenCalled();
    expect(mocks.enableAffiliateServiceOnBackend).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });

  it("explains both AIs, says neither is on yet, and points to where to decide later", () => {
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);

    expect(screen.getByText(i18n.t("onboardingEntry.firstRunSubtitleStep2"))).toBeTruthy();
    expect(screen.getByRole("heading", { name: "AI Affiliate" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "AI Customer Service" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunSetupAffiliateCta") }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunSetupCsCta") }),
    ).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.firstRunChooseLaterHint"))).toBeTruthy();
  });

  it("launching a setup guide still changes no shop setting", () => {
    const onNavigate = vi.fn();
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={onNavigate} />);

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunSetupAffiliateCta") }),
    );

    expect(onNavigate).toHaveBeenCalledWith("/commerce/affiliate/campaigns");
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("affiliate");
    expect(mocks.setAffiliateServiceEnabled).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
  });
});

describe("FirstRunActivationModal trial wording", () => {
  const trialClaim = /trial|14-day|14 days/i;

  function renderStep1() {
    mocks.store.shops = [];
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
  }

  it("promises the trial while credit plans are off", () => {
    renderStep1();
    expect(screen.getByText(i18n.t("onboardingEntry.firstRunSubtitleStep1"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.trialBadge"))).toBeTruthy();
  });

  it("promises no trial and states the Free plan while credit plans are on", () => {
    mocks.store.copilotPlan.enabled = true;
    renderStep1();
    expect(
      screen.getByText(
        "Connect a shop and start right away. The Free plan has no time limit; upgrade when you need more credits.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText(i18n.t("onboardingEntry.trialBadge"))).toBeNull();
    expect(document.body.textContent).not.toMatch(trialClaim);
  });

  it("claims nothing about price while the switch is not known", () => {
    mocks.store.copilotPlan.enabled = null;
    renderStep1();
    expect(screen.getByText("Connect a shop and start right away.")).toBeTruthy();
    expect(screen.queryByText(i18n.t("onboardingEntry.trialBadge"))).toBeNull();
    expect(document.body.textContent).not.toMatch(trialClaim);
  });

  it("shows the automatic trial note after connecting only while credit plans are off", () => {
    const note = i18n.t("onboardingAssistant.trialAutoNote");
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getByText(note)).toBeTruthy();
    cleanup();

    for (const enabled of [true, null]) {
      mocks.store.copilotPlan.enabled = enabled;
      render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
      expect(screen.queryByText(note)).toBeNull();
      expect(screen.queryByText(i18n.t("onboardingAssistant.trialAutoActiveBadge"))).toBeNull();
      cleanup();
    }
  });
});
