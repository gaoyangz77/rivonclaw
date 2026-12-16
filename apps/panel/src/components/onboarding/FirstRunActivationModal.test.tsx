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
  oauth: { oauthWaiting: false },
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
    oauthWaiting: mocks.oauth.oauthWaiting,
    oauthAuthUrl: "https://services.tiktokshop.us/open/authorize?x=1",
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
  mocks.store.platformApps = [];
  mocks.oauth.oauthWaiting = false;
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
    expect(screen.getByRole("heading", { name: "AI Creators" })).toBeTruthy();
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

describe("FirstRunActivationModal Free plan wording", () => {
  const trialClaim = /trial|14-day|14 days|14 天|免费试用/i;

  function renderStep1() {
    mocks.store.shops = [];
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
  }

  it.each([false, true])(
    "shows promotional Free plan copy and badge when credit plans switch is %s (with zero 14-day trial claims)",
    (enabled) => {
      mocks.store.copilotPlan.enabled = enabled;
      renderStep1();
      expect(screen.getByText(i18n.t("onboardingEntry.firstRunSubtitleStep1"))).toBeTruthy();
      expect(screen.getByText(i18n.t("onboardingEntry.trialBadge"))).toBeTruthy();
      expect(document.body.textContent).not.toMatch(trialClaim);
    },
  );

  it("claims nothing about Free plan badges while the switch is not known", () => {
    mocks.store.copilotPlan.enabled = null;
    renderStep1();
    expect(screen.getByText(i18n.t("onboardingEntry.firstRunSubtitleStep1Neutral"))).toBeTruthy();
    expect(screen.queryByText(i18n.t("onboardingEntry.trialBadge"))).toBeNull();
    expect(document.body.textContent).not.toMatch(trialClaim);
  });

  it("shows the Free plan active strip after connecting whenever the switch is known, and hides it when null", () => {
    const note = i18n.t("onboardingAssistant.trialAutoNote");
    for (const enabled of [false, true]) {
      mocks.store.copilotPlan.enabled = enabled;
      render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
      expect(screen.getByText(note)).toBeTruthy();
      expect(screen.getByText(i18n.t("onboardingAssistant.trialAutoActiveBadge"))).toBeTruthy();
      expect(document.body.textContent).not.toMatch(trialClaim);
      cleanup();
    }

    mocks.store.copilotPlan.enabled = null;
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.queryByText(note)).toBeNull();
    expect(screen.queryByText(i18n.t("onboardingAssistant.trialAutoActiveBadge"))).toBeNull();
  });

  it("dismisses and closes when clicking the top-right × close button in both step 1 and step 2", () => {
    mocks.store.shops = [];
    const onRequestClose1 = vi.fn();
    render(<FirstRunActivationModal isOpen onRequestClose={onRequestClose1} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: i18n.t("common.close") }));
    expect(onRequestClose1).toHaveBeenCalledTimes(1);
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(true);
    cleanup();

    resetOnboardingStateForTests();
    mocks.store.shops = [
      { id: "shop-1", shopName: "GlowLab US", services: { customerService: { enabled: false } } },
    ];
    const onRequestClose2 = vi.fn();
    render(<FirstRunActivationModal isOpen onRequestClose={onRequestClose2} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: i18n.t("common.close") }));
    expect(onRequestClose2).toHaveBeenCalledTimes(1);
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(true);
  });
});

describe("FirstRunActivationModal cross-border account-type guide", () => {
  const usApp = (sellerType: string) => ({
    id: `us-${sellerType}`,
    market: "US",
    platform: "TIKTOK_SHOP",
    sellerType,
    status: "ACTIVE",
  });
  const guideTitle = () => i18n.t("ecommerce.addShopModal.crossBorderGuide.title");

  beforeEach(() => {
    mocks.store.shops = [];
  });

  it("shows for a US cross-border seller on the copy-link step only, not in the form", () => {
    mocks.store.platformApps = [usApp("CROSS_BORDER")];
    const { rerender } = render(
      <FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />,
    );
    expect(screen.queryByText(guideTitle())).toBeNull();

    mocks.oauth.oauthWaiting = true;
    rerender(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getByText(guideTitle())).toBeTruthy();
  });

  it("stays hidden for a US local seller while waiting", () => {
    mocks.store.platformApps = [usApp("LOCAL")];
    mocks.oauth.oauthWaiting = true;
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.queryByText(guideTitle())).toBeNull();
  });
});
