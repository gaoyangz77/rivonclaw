import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { GQL } from "@rivonclaw/core";
import { READ_AFTER_SALE_REQUESTS_QUERY } from "../../api/after-sale-queries.js";
import { READ_BAD_REVIEWS_QUERY } from "../../api/bad-review-queries.js";
import {
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  CS_CONVERSATION_INBOX_COUNTS_QUERY,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
  INITIATE_TIKTOK_OAUTH_MUTATION,
} from "../../api/shops-queries.js";
import i18n from "../../i18n/index.js";
import { installHost, type HostAdapter } from "../../host/index.js";
import {
  DEMO_STORE_FIXTURE,
  completeOnboardingMilestone,
  getOnboardingStateSnapshot,
  resetOnboardingStateForTests,
  setDemoModeActive,
  setFirstRunModalDismissed,
} from "../../lib/onboarding-state.js";
import { FirstRunActivationModal } from "../../components/onboarding/FirstRunActivationModal.js";
import { OnboardingChecklistBar } from "../../components/onboarding/OnboardingChecklistBar.js";
import { GlobalBannerStack } from "../../components/banners/GlobalBannerStack.js";
import { OnboardingPage } from "./OnboardingPage.js";
import { useShopDiagnosticSnapshot } from "../../hooks/useShopDiagnosticSnapshot.js";

const mocks = vi.hoisted(() => {
  const apolloQuery = vi.fn();
  const apolloMutate = vi.fn();
  return {
    store: {
      currentUser: null as { userId: string; isOwner?: boolean } | null,
      authBootstrap: { status: "ready" },
      shops: [] as Array<{
        id: string;
        shopName: string;
        alias?: string;
        region?: string;
        authStatus?: string;
        services?: { customerService?: { assembledPrompt?: string } };
        handlesCustomerServiceOnDevice: () => boolean;
        getCustomerServiceRoutingIssue: () => null;
      }>,
      platformApps: [] as Array<{
        id: string;
        platform: GQL.PlatformType;
        market: GQL.PlatformMarket;
        sellerType: GQL.PlatformSellerType;
      }>,
      providerKeys: [] as Array<{ isDefault: boolean; provider: string }>,
      // The backend's credit-plan switch: false = off (trial wording), true = on, null = not known yet.
      copilotPlan: { enabled: false as boolean | null },
      channelAccounts: [] as unknown[],
      billingOverview: null,
      fetchShops: vi.fn().mockResolvedValue(undefined),
      fetchPlatformApps: vi.fn().mockResolvedValue(undefined),
      refreshBilling: vi.fn().mockResolvedValue(undefined),
      refreshAccountLlmBilling: vi.fn().mockResolvedValue(undefined),
    },
    runtimeStatus: {
      deviceId: "",
      appSettings: { privacyMode: false },
      cloudTools: { state: "ready" },
      openClawConnector: { startupFailure: "" },
      csBridge: { state: "connected", reconnectAttempt: 0 },
    },
    apolloQuery,
    apolloMutate,
    apolloClient: {
      query: apolloQuery,
      mutate: apolloMutate,
    },
    showToast: vi.fn(),
    startSignIn: vi.fn(),
  };
});

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.store,
}));

vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => mocks.runtimeStatus,
}));

vi.mock("@apollo/client/react", () => ({
  useApolloClient: () => mocks.apolloClient,
  useQuery: () => ({ data: undefined }),
}));

vi.mock("../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
  useOptionalToast: () => ({ showToast: mocks.showToast }),
}));

vi.mock("../../components/banners/AccountSwitchBanner.js", () => ({
  AccountSwitchBanner: () => null,
}));
vi.mock("../../components/banners/UpdateBanner.js", () => ({
  UpdateBanner: () => null,
}));
vi.mock("../../components/banners/CloudLlmQuotaBanner.js", () => ({
  CloudLlmQuotaBanner: () => null,
}));
vi.mock("../../components/banners/CloudToolsBanner.js", () => ({
  CloudToolsBanner: () => null,
}));
vi.mock("../../components/banners/GatewayStartupFailureBanner.js", () => ({
  GatewayStartupFailureBanner: () => null,
}));
vi.mock("../../components/banners/AffiliateBdDeviceBanner.js", () => ({
  AffiliateBdDeviceBanner: () => null,
}));
vi.mock("../../components/banners/CustomerServiceBanners.js", () => ({
  CustomerServiceBridgeBanner: () => null,
  CustomerServiceRoutingBanner: () => null,
}));

function installMockHost(capabilities: string[] = ["localGateway", "desktopAuthFlows"]) {
  const host = {
    kind: capabilities.includes("localGateway") ? "desktop" : "web",
    capabilities: new Set(capabilities),
    graphql: {} as HostAdapter["graphql"],
    cloud: {} as HostAdapter["cloud"],
    events: { subscribe: () => () => {} },
    auth: {
      startSignIn: mocks.startSignIn,
    } as unknown as HostAdapter["auth"],
    settings: {
      getAll: async () => ({}),
      update: async () => {},
      getWorkspace: async () => null,
      saveWorkspace: async () => {},
    },
    stateFeed: "local",
  } as unknown as HostAdapter;
  installHost(host);
}

const SAMPLE_PLATFORM_APPS = [
  {
    id: "app-us-cross",
    platform: GQL.PlatformType.TiktokShop,
    market: GQL.PlatformMarket.Us,
    sellerType: GQL.PlatformSellerType.CrossBorder,
  },
  {
    id: "app-us-local",
    platform: GQL.PlatformType.TiktokShop,
    market: GQL.PlatformMarket.Us,
    sellerType: GQL.PlatformSellerType.Local,
  },
];

beforeEach(async () => {
  vi.clearAllMocks();
  resetOnboardingStateForTests();
  mocks.store.currentUser = null;
  mocks.store.shops = [];
  mocks.store.platformApps = [];
  mocks.store.providerKeys = [];
  mocks.store.copilotPlan.enabled = false;
  installMockHost();
  await i18n.changeLanguage("zh");
});

afterEach(() => {
  cleanup();
});

describe("FirstRunActivationModal", () => {
  it("blocks Escape & backdrop dismissal while allowing top-right browse-first dismissal", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.platformApps = SAMPLE_PLATFORM_APPS;
    const onRequestClose = vi.fn();

    render(
      <FirstRunActivationModal
        isOpen
        onRequestClose={onRequestClose}
        onNavigate={vi.fn()}
      />,
    );

    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(document, { key: "Escape" });
    const backdrop = dialog.parentElement as HTMLElement;
    fireEvent.mouseDown(backdrop);
    fireEvent.click(backdrop);

    expect(onRequestClose).not.toHaveBeenCalled();
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(false);

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunBrowseFirst") }),
    );
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(true);
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });

  it("runs inline OAuth link generation, browser launch, and keeps Demo Mode escape visible during waiting", async () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.platformApps = SAMPLE_PLATFORM_APPS;
    mocks.apolloMutate.mockImplementation(async ({ mutation }: { mutation: unknown }) => {
      if (mutation === INITIATE_TIKTOK_OAUTH_MUTATION) {
        return {
          data: {
            initiateTikTokOAuth: {
              authUrl: "https://auth.tiktok-shops.example/oauth?state=123",
              state: "123",
            },
          },
        };
      }
      return { data: {} };
    });

    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);

    try {
      render(
        <FirstRunActivationModal
          isOpen
          onRequestClose={vi.fn()}
          onNavigate={vi.fn()}
        />,
      );

      expect(
        screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunDemoEscape") }),
      ).toBeTruthy();

      fireEvent.click(
        screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunGenerateAuthLink") }),
      );

      await waitFor(() => {
        expect(
          screen.getByDisplayValue("https://auth.tiktok-shops.example/oauth?state=123"),
        ).toBeTruthy();
      });

      fireEvent.click(
        screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunOpenAuthBrowser") }),
      );
      expect(openSpy).toHaveBeenCalledWith(
        "https://auth.tiktok-shops.example/oauth?state=123",
        "_blank",
        "noopener,noreferrer",
      );

      // Demo Mode escape remains visible during waiting and switches directly to Step 2
      fireEvent.click(
        screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunDemoEscape") }),
      );

      await waitFor(() => {
        expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);
      });
      // Demo data is not a connected shop.
      expect(getOnboardingStateSnapshot().milestones.shopConnectedAndDiagnosed).toBe(false);
      expect(screen.getByText(i18n.t("onboardingEntry.demoReadOnlyBadge"))).toBeTruthy();
    } finally {
      openSpy.mockRestore();
    }
  });

  it("shows Step 2 snapshot & 2 primary setup cards and routes straight to Affiliate / CS wizards", async () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    setDemoModeActive(true);
    const onRequestClose = vi.fn();
    const onNavigate = vi.fn();

    render(
      <FirstRunActivationModal
        isOpen
        onRequestClose={onRequestClose}
        onNavigate={onNavigate}
      />,
    );

    expect(screen.getByText(String(DEMO_STORE_FIXTURE.syncedProductCount))).toBeTruthy();
    expect(screen.getByText(String(DEMO_STORE_FIXTURE.unreadInquiryCount))).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunSetupAffiliateCta") }),
    );
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("affiliate");
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(true);
    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("/commerce/affiliate/campaigns");

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunSetupCsCta") }),
    );
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("cs");
    expect(onNavigate).toHaveBeenCalledWith("/commerce/customer-service/conversations");
  });

  it("warns and blocks authorization when US Cross-Border (POP) is picked, offering a demo escape", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.platformApps = SAMPLE_PLATFORM_APPS;

    render(
      <FirstRunActivationModal
        isOpen
        onRequestClose={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    const authBtn = screen.getByRole("button", {
      name: i18n.t("onboardingEntry.firstRunGenerateAuthLink"),
    }) as HTMLButtonElement;
    expect(authBtn.disabled).toBe(false);

    fireEvent.click(
      screen.getByRole("radio", { name: new RegExp(i18n.t("onboardingEntry.usCrossBorderCardDesc")) }),
    );

    expect(screen.getByText(i18n.t("onboardingEntry.usCrossBorderUnsupportedTitle"))).toBeTruthy();
    expect(authBtn.disabled).toBe(true);

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.usCrossBorderTryDemo") }),
    );
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);
    expect(screen.getByTestId("onboarding-live-preview")).toBeTruthy();
  });

  it("shows zero-risk live-shop AI preview card with sample vetting default and inquiry simulation", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    setDemoModeActive(true);

    render(
      <FirstRunActivationModal
        isOpen
        onRequestClose={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    expect(screen.getByText(i18n.t("onboardingEntry.previewReadOnlyBadge"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.previewSampleVerdictApprove"))).toBeTruthy();

    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp(i18n.t("onboardingEntry.previewTabInquiry")) }),
    );
    expect(screen.getByText(i18n.t("onboardingEntry.previewDraftReady"))).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.previewSimulateAnother") }),
    );
    expect(screen.getByText(i18n.t("onboardingEntry.previewDraftReady"))).toBeTruthy();
  });
});

describe("OnboardingChecklistBar", () => {
  it("hides when 0 shops & no demo mode, when on /onboarding, or while FirstRunActivationModal is active", () => {
    const { container, rerender } = render(
      <OnboardingChecklistBar currentPath="/" onNavigate={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();

    // Active FirstRunActivationModal suppresses the strip
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    rerender(<OnboardingChecklistBar currentPath="/" onNavigate={vi.fn()} />);
    expect(container.firstChild).toBeNull();

    // Even in demo mode, /onboarding page itself hides the strip
    setDemoModeActive(true);
    rerender(<OnboardingChecklistBar currentPath="/onboarding" onNavigate={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("hides step 4 (AI checkup) when host lacks localGateway & backendChat (P0-2 fix)", () => {
    installMockHost([]);
    setDemoModeActive(true);
    completeOnboardingMilestone("shopConnectedAndDiagnosed");
    const onNavigate = vi.fn();

    render(<OnboardingChecklistBar currentPath="/" onNavigate={onNavigate} />);

    expect(
      screen.getByText(i18n.t("onboardingEntry.progressLabel", { completed: 1, total: 3 })),
    ).toBeTruthy();
    expect(screen.queryByText(i18n.t("onboardingEntry.stepChat"))).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(i18n.t("onboardingEntry.stepAffiliate")) }),
    );
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("affiliate");
    expect(onNavigate).toHaveBeenCalledWith("/commerce/affiliate/campaigns");
  });

  it("renders 4 steps when Chat is supported, supports Demo Mode switch-to-real CTA, collapses, and dismisses", () => {
    installMockHost(["backendChat"]);
    setDemoModeActive(true);
    setFirstRunModalDismissed(true);
    completeOnboardingMilestone("shopConnectedAndDiagnosed");
    const onNavigate = vi.fn();

    render(<OnboardingChecklistBar currentPath="/" onNavigate={onNavigate} />);

    expect(
      screen.getByText(i18n.t("onboardingEntry.progressLabel", { completed: 1, total: 4 })),
    ).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.demoStripBadge"))).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: new RegExp(i18n.t("onboardingEntry.stepChat")) }));
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("chat-diagnosis");
    expect(onNavigate).toHaveBeenCalledWith("/");

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.connectRealShop") }),
    );
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(false);
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(false);
  });

  it("collapses and dismisses when a real shop is connected", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "Brightloom US",
        region: "US",
        authStatus: "AUTHORIZED",
        handlesCustomerServiceOnDevice: () => false,
        getCustomerServiceRoutingIssue: () => null,
      },
    ];
    completeOnboardingMilestone("shopConnectedAndDiagnosed");

    render(<OnboardingChecklistBar currentPath="/" onNavigate={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.collapse") }));
    expect(
      screen.queryByRole("button", { name: new RegExp(i18n.t("onboardingEntry.stepAffiliate")) }),
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.dismiss") }));
    expect(getOnboardingStateSnapshot().checklistDismissed).toBe(true);
    expect(screen.queryByRole("region")).toBeNull();
  });
});

describe("OnboardingPage", () => {
  it("renders State A 2-path hero and routes unsigned-in users to sign in on primary CTA", () => {
    render(<OnboardingPage />);

    expect(screen.getByText(i18n.t("onboardingEntry.connectPrimaryCta"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.reassureOAuth"))).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.connectPrimaryCta") }),
    );
    expect(mocks.startSignIn).toHaveBeenCalledWith("/onboarding");
  });

  it("promises the trial in the title, badge and description while credit plans are off", () => {
    render(<OnboardingPage />);
    expect(screen.getByText(i18n.t("onboardingEntry.title"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.trialBadge"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.connectPathDesc"))).toBeTruthy();
  });

  it.each([true, null])(
    "promises no trial anywhere on the page when credit plans are %s",
    (enabled) => {
      mocks.store.copilotPlan.enabled = enabled;
      render(<OnboardingPage />);
      expect(screen.getByText(i18n.t("onboardingEntry.titleNoTrial"))).toBeTruthy();
      expect(screen.getByText(i18n.t("onboardingEntry.connectPathDescNoTrial"))).toBeTruthy();
      expect(screen.queryByText(i18n.t("onboardingEntry.trialBadge"))).toBeNull();
      expect(document.body.textContent).not.toMatch(/试用|14 天/);
    },
  );

  it("opens ConnectShopModal for signed-in users and fetches platform apps", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    render(<OnboardingPage />);

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.connectPrimaryCta") }),
    );

    expect(mocks.startSignIn).not.toHaveBeenCalled();
    expect(mocks.store.fetchPlatformApps).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("transitions immediately to State B read-only diagnostic snapshot when entering Demo Store mode", async () => {
    render(<OnboardingPage />);

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.demoButton") }));

    await waitFor(() => {
      expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);
    });

    // Demo data is not a connected shop.
    expect(getOnboardingStateSnapshot().milestones.shopConnectedAndDiagnosed).toBe(false);
    expect(screen.getByText(i18n.t("onboardingEntry.demoReadOnlyBadge"))).toBeTruthy();
    expect(
      screen.getByText(
        i18n.t("onboardingEntry.syncedProducts", { count: DEMO_STORE_FIXTURE.syncedProductCount }),
      ),
    ).toBeTruthy();
  });

  it("loads live shop snapshot in State B and hides Chat card when host has no Chat capability", async () => {
    installMockHost([]);
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "Brightloom US",
        region: "US",
        authStatus: "AUTHORIZED",
        handlesCustomerServiceOnDevice: () => false,
        getCustomerServiceRoutingIssue: () => null,
      },
    ];

    mocks.apolloQuery.mockImplementation(async ({ query }: { query: unknown }) => {
      if (query === ECOMMERCE_SEARCH_PRODUCTS_QUERY) {
        return { data: { ecommerceSearchProducts: [{ productId: "p1", title: "Serum" }] } };
      }
      if (query === CS_CONVERSATION_INBOX_COUNTS_QUERY) {
        return { data: { ecommerceGetCustomerServiceInboxCounts: { pending: 9, escalated: 1 } } };
      }
      if (query === AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY) {
        return {
          data: { affiliateWorkbenchSamplePage: { openCount: 7, expiringSoonCount: 2, items: [] } },
        };
      }
      if (query === READ_AFTER_SALE_REQUESTS_QUERY) {
        return { data: { page: { totalCount: 3, items: [] } } };
      }
      if (query === READ_BAD_REVIEWS_QUERY) {
        return { data: { page: { totalCount: 4, items: [] } } };
      }
      return { data: {} };
    });

    const openedRoutes: string[] = [];
    const onOpenRoute = (event: Event) => {
      openedRoutes.push((event as CustomEvent<{ path: string }>).detail.path);
    };
    window.addEventListener("rivonclaw:open-route", onOpenRoute);

    try {
      render(<OnboardingPage />);

      await waitFor(() => {
        expect(screen.getByText(i18n.t("onboardingEntry.unreadInquiries", { count: 9 }))).toBeTruthy();
      });

      expect(screen.queryByText(i18n.t("onboardingEntry.nextChatButton"))).toBeNull();

      fireEvent.click(
        screen.getByRole("button", { name: i18n.t("onboardingEntry.nextAffiliateButton") }),
      );
      fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.nextCsButton") }));

      expect(openedRoutes).toEqual([
        "/commerce/affiliate/campaigns",
        "/commerce/customer-service/conversations",
      ]);
    } finally {
      window.removeEventListener("rivonclaw:open-route", onOpenRoute);
    }
  });

  it("supports interactive 3-creator sample triage via buttons and A/R/S shortcuts with replay & connect CTA", async () => {
    setDemoModeActive(true);
    render(<OnboardingPage />);

    // Card 1: Maya Lin (approve)
    expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("Maya Lin");
    expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("1 / 3");
    expect(screen.getByTestId("onboarding-triage-progress").textContent).toContain("0 / 3");

    // Keyboard 'A' approves creator 1
    fireEvent.keyDown(window, { key: "a" });
    expect(mocks.showToast).toHaveBeenLastCalledWith(
      i18n.t("onboardingEntry.previewTriageToastApprove", { creator: "Maya Lin" }),
      expect.objectContaining({
        type: "ai",
        description: i18n.t("onboardingEntry.previewTriageToastDesc"),
      }),
    );

    // Card 2: Chloe Bennett
    expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("Chloe Bennett");
    expect(screen.getByTestId("onboarding-triage-progress").textContent).toContain("1 / 3");
    expect(screen.getByTestId("onboarding-triage-progress").textContent).toContain("$6,840");

    // Keyboard 'S' skips creator 2
    fireEvent.keyDown(window, { key: "s" });
    expect(mocks.showToast).toHaveBeenLastCalledWith(
      i18n.t("onboardingEntry.previewTriageToastSkip", { creator: "Chloe Bennett" }),
      expect.objectContaining({ type: "ai" }),
    );

    // Card 3: Tyler Brooks (review/caution verdict)
    expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("Tyler Brooks");
    expect(screen.getByText(i18n.t("onboardingEntry.previewSampleVerdictReview"))).toBeTruthy();

    // Shortcuts inside an input must be ignored
    const input = document.createElement("input");
    document.body.appendChild(input);
    try {
      input.focus();
      fireEvent.keyDown(input, { key: "r" });
      expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("Tyler Brooks");
    } finally {
      input.remove();
    }

    // Keyboard 'R' declines creator 3 and reaches completion state
    fireEvent.keyDown(window, { key: "r" });
    const completeEl = screen.getByTestId("onboarding-triage-complete");
    expect(completeEl.textContent).toContain(
      i18n.t("onboardingEntry.previewTriageCompleteTitle", { count: 3 }),
    );
    expect(completeEl.textContent).toContain(
      i18n.t("onboardingEntry.previewTriageCompleteDetail", {
        approved: 1,
        rejected: 1,
        skipped: 1,
        minutes: 12,
      }),
    );

    // Demo completion CTA connects real shop (unsigned-in routes to signIn)
    const connectButtons = screen.getAllByRole("button", {
      name: i18n.t("onboardingEntry.connectRealShop"),
    });
    fireEvent.click(connectButtons[connectButtons.length - 1]!);
    expect(mocks.startSignIn).toHaveBeenCalledWith("/onboarding");

    // Replay resets the 3-creator queue back to creator 1
    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.previewTriageReplay") }),
    );
    expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("Maya Lin");
    expect(screen.getByTestId("onboarding-triage-progress").textContent).toContain("0 / 3");

    // Clicking the tactile Approve button advances to creator 2
    fireEvent.click(
      screen.getByRole("button", {
        name: (accessibleName) =>
          accessibleName.includes(i18n.t("onboardingEntry.previewTriageApprove")),
      }),
    );
    expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("Chloe Bennett");

    // Shortcuts must also be ignored when an external dialog/modal is open
    const modal = document.createElement("div");
    modal.setAttribute("role", "dialog");
    document.body.appendChild(modal);
    try {
      fireEvent.keyDown(window, { key: "a" });
      expect(screen.getByTestId("onboarding-triage-card").textContent).toContain("Chloe Bennett");
    } finally {
      modal.remove();
    }
  });

  it("supports buyer inquiry chat-bubble tone switching and simulated reply adoption", () => {
    setDemoModeActive(true);
    render(<OnboardingPage />);

    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp(i18n.t("onboardingEntry.previewTabInquiry")) }),
    );

    const chatPreview = screen.getByTestId("onboarding-chat-preview");
    const aiBubble = screen.getByTestId("onboarding-ai-bubble");
    expect(chatPreview).toBeTruthy();
    expect(aiBubble.className).toContain("tk-v1-chat-bubble-ai");

    const friendlyText = aiBubble.textContent;

    // Switch tone to Concise
    fireEvent.click(
      screen.getByRole("radio", { name: i18n.t("onboardingEntry.previewToneConcise") }),
    );
    const conciseText = screen.getByTestId("onboarding-ai-bubble").textContent;
    expect(conciseText).not.toBe(friendlyText);

    // Switch tone to Conversion
    fireEvent.click(
      screen.getByRole("radio", { name: i18n.t("onboardingEntry.previewToneConversion") }),
    );
    const conversionText = screen.getByTestId("onboarding-ai-bubble").textContent;
    expect(conversionText).not.toBe(conciseText);

    // Adopt simulated reply -> switches bubble to confirmed emerald state + fires AI toast
    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.previewAdoptReplyCta") }),
    );
    expect(screen.getByTestId("onboarding-ai-bubble").className).toContain("tk-v1-chat-bubble-sent");
    expect(screen.getByText(i18n.t("onboardingEntry.previewReplyAdoptedStatus"))).toBeTruthy();
    expect(mocks.showToast).toHaveBeenLastCalledWith(
      i18n.t("onboardingEntry.previewAdoptToastTitle"),
      expect.objectContaining({
        type: "ai",
        description: i18n.t("onboardingEntry.previewAdoptToastDesc"),
      }),
    );

    // Trying another buyer question resets adopted state
    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.previewSimulateAnother") }),
    );
    expect(screen.getByTestId("onboarding-ai-bubble").className).toContain("tk-v1-chat-bubble-ai");
  });

  it("choreographs staggered demo diagnostic reveals over 1.18s when instantDemo is disabled", () => {
    vi.useFakeTimers();
    try {
      setDemoModeActive(true);
      const { result } = renderHook(() => useShopDiagnosticSnapshot({ instantDemo: false }));

      expect(result.current.loading).toBe(true);
      expect(result.current.progress.completedCount).toBe(0);

      act(() => {
        vi.advanceTimersByTime(180);
      });
      expect(result.current.progress.sections.products).toBe("ready");
      expect(result.current.progress.completedCount).toBe(1);

      act(() => {
        vi.advanceTimersByTime(500); // total 680ms -> products, inquiries, samples
      });
      expect(result.current.progress.sections.inquiries).toBe("ready");
      expect(result.current.progress.sections.samples).toBe("ready");
      expect(result.current.progress.completedCount).toBe(3);
      expect(result.current.loading).toBe(true);

      act(() => {
        vi.advanceTimersByTime(500); // total 1180ms -> all 5 settled
      });
      expect(result.current.progress.completedCount).toBe(5);
      expect(result.current.progress.allSettled).toBe(true);
      expect(result.current.loading).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("GlobalBannerStack noise suppression", () => {
  it("suppresses LlmUnavailableBanner when shops.length === 0 and shows it when a shop exists", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.providerKeys = [];
    mocks.store.shops = [];

    const { rerender } = render(
      <GlobalBannerStack onNavigate={vi.fn()} onCurrentVersionChange={vi.fn()} />,
    );
    expect(screen.queryByText(i18n.t("ecommerce.llmUnavailableTitle"))).toBeNull();

    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "Brightloom US",
        handlesCustomerServiceOnDevice: () => false,
        getCustomerServiceRoutingIssue: () => null,
      },
    ];
    rerender(<GlobalBannerStack onNavigate={vi.fn()} onCurrentVersionChange={vi.fn()} />);
    expect(screen.getByText(i18n.t("ecommerce.llmUnavailableTitle"))).toBeTruthy();
  });
});
