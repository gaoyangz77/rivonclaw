import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { GQL } from "@rivonclaw/core";
import { READ_AFTER_SALE_REQUESTS_QUERY } from "../../api/after-sale-queries.js";
import { READ_BAD_REVIEWS_QUERY } from "../../api/bad-review-queries.js";
import {
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  CS_CONVERSATION_INBOX_COUNTS_QUERY,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
  START_SHOP_AUTHORIZATION_MUTATION,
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
  setOnboardingGoal,
} from "../../lib/onboarding-state.js";
import { ONBOARDING_CAPABILITIES } from "../../components/onboarding/onboarding-catalog.js";
import { FirstRunActivationModal } from "../../components/onboarding/FirstRunActivationModal.js";
import { GlobalBannerStack } from "../../components/banners/GlobalBannerStack.js";
import { OnboardingPage } from "./OnboardingPage.js";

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
      if (mutation === START_SHOP_AUTHORIZATION_MUTATION) {
        return {
          data: {
            ecommerceStartShopAuthorization: {
              authorizationUrl: "https://auth.tiktok-shops.example/oauth?state=123",
              expiresAt: "2026-12-11T00:00:00.000Z",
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

      expect(screen.getByText(i18n.t("onboardingEntry.step2Label"))).toBeTruthy();
      expect(screen.getByText(i18n.t("onboardingEntry.browserHint"))).toBeTruthy();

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

  it("allows selecting and authorizing US Cross-Border cleanly with zero unsupported warning", async () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.platformApps = SAMPLE_PLATFORM_APPS;
    mocks.apolloMutate.mockImplementation(
      async ({
        mutation,
        variables,
      }: {
        mutation: unknown;
        variables?: { market?: string; sellerType?: string };
      }) => {
        if (mutation === START_SHOP_AUTHORIZATION_MUTATION) {
          return {
            data: {
              ecommerceStartShopAuthorization: {
                authorizationUrl: `https://auth.tiktok-shops.example/oauth?market=${variables?.market ?? ""}&type=${variables?.sellerType ?? ""}`,
                expiresAt: "2026-12-11T00:00:00.000Z",
              },
            },
          };
        }
        return { data: {} };
      },
    );

    render(
      <FirstRunActivationModal
        isOpen
        onRequestClose={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    expect(document.querySelectorAll("select").length).toBe(0);

    const marketButton = screen.getByRole("button", {
      name: i18n.t("ecommerce.addShopModal.marketLabel"),
    });
    fireEvent.click(marketButton);
    expect(
      screen.getByPlaceholderText(i18n.t("ecommerce.addShopModal.marketSearchPlaceholder")),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole("option", {
        name: i18n.t("ecommerce.market.US", { defaultValue: "US" }),
      }),
    );

    const sellerButton = screen.getByRole("button", {
      name: i18n.t("ecommerce.addShopModal.sellerTypeLabel"),
    });
    fireEvent.click(sellerButton);
    const crossBorderLabel = i18n.t(`ecommerce.sellerType.${GQL.PlatformSellerType.CrossBorder}`, {
      defaultValue: GQL.PlatformSellerType.CrossBorder,
    });
    fireEvent.click(screen.getByRole("option", { name: crossBorderLabel }));
    expect(sellerButton.textContent).toContain(crossBorderLabel);
    expect(document.body.textContent).not.toMatch(/暂不支持|not supported|跨境店暂不支持/i);

    const generateBtn = screen.getByRole("button", {
      name: i18n.t("onboardingEntry.firstRunGenerateAuthLink"),
    }) as HTMLButtonElement;
    expect(generateBtn.disabled).toBe(false);

    fireEvent.click(generateBtn);

    await waitFor(() => {
      expect(
        screen.getByDisplayValue("https://auth.tiktok-shops.example/oauth?market=US&type=CROSS_BORDER"),
      ).toBeTruthy();
    });
    expect(mocks.apolloMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        mutation: START_SHOP_AUTHORIZATION_MUTATION,
        variables: { market: "US", sellerType: "CROSS_BORDER" },
      }),
    );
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

  it.each([false, true])(
    "shows promotional Free plan wording with zero 14-day trial claims when credit plans switch is %s",
    (enabled) => {
      mocks.store.copilotPlan.enabled = enabled;
      render(<OnboardingPage />);
      expect(screen.getByText(i18n.t("onboardingEntry.title"))).toBeTruthy();
      expect(screen.getByText(i18n.t("onboardingEntry.trialBadge"))).toBeTruthy();
      expect(screen.getByText(i18n.t("onboardingEntry.connectPathDesc"))).toBeTruthy();
      expect(document.body.textContent).not.toMatch(/试用|14 天/);
    },
  );

  it("shows neutral wording with no Free plan badge while credit plans switch is unknown", () => {
    mocks.store.copilotPlan.enabled = null;
    render(<OnboardingPage />);
    expect(screen.getByText(i18n.t("onboardingEntry.titleNoTrial"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.connectPathDescNoTrial"))).toBeTruthy();
    expect(screen.queryByText(i18n.t("onboardingEntry.trialBadge"))).toBeNull();
    expect(document.body.textContent).not.toMatch(/试用|14 天/);
  });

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

describe("OnboardingPage persona hub", () => {
  it("pins the chosen specialist's tryout first and remembers the goal", () => {
    render(<OnboardingPage />);

    expect(screen.getByTestId("onboarding-sandbox-cs")).toBeTruthy();
    fireEvent.click(screen.getByTestId("onboarding-goal-ops"));

    expect(getOnboardingStateSnapshot().selectedGoal).toBe("ops");
    expect(screen.getByTestId("onboarding-goal-ops").getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByTestId("onboarding-sandbox-ops")).toBeTruthy();
    expect(screen.queryByTestId("onboarding-sandbox-cs")).toBeNull();
  });

  it("lets anyone without a shop finish Lin's refund tryout in one click", () => {
    render(<OnboardingPage />);

    expect(screen.queryByTestId("onboarding-sandbox-cs-outcome")).toBeNull();
    fireEvent.click(screen.getByTestId("onboarding-sandbox-cs-partial"));

    const outcome = screen.getByTestId("onboarding-sandbox-cs-outcome");
    expect(outcome.textContent).toContain("$15 partial refund");
    expect(getOnboardingStateSnapshot().sandboxCompleted.cs).toBe(true);
    expect(screen.getByTestId("onboarding-sandbox-progress").textContent).toBe(
      i18n.t("onboardingHub.sandbox.progress", { done: 1, total: 3 }),
    );
    // Nothing in a tryout touches a real shop or the real chat.
    expect(mocks.apolloMutate).not.toHaveBeenCalled();
  });

  it("runs Leo's pre-check on both creators at once and pauses the fee demand", () => {
    setOnboardingGoal("affiliate");
    render(<OnboardingPage />);

    fireEvent.click(screen.getByTestId("onboarding-sandbox-affiliate-run"));

    const outcome = screen.getByTestId("onboarding-sandbox-affiliate-outcome");
    expect(outcome.textContent).toContain(i18n.t("onboardingHub.sandboxAffiliate.outcomeA"));
    expect(outcome.textContent).toContain(i18n.t("onboardingHub.sandboxAffiliate.outcomeB"));
    expect(getOnboardingStateSnapshot().sandboxCompleted.affiliate).toBe(true);
  });

  it("completes the chat step through Vera's tryout in the demo store, never with a real shop", () => {
    setDemoModeActive(true);
    setOnboardingGoal("ops");
    const { unmount } = render(<OnboardingPage />);

    fireEvent.click(screen.getByTestId("onboarding-sandbox-ops-report"));
    expect(screen.getByTestId("onboarding-sandbox-ops-outcome").textContent).toContain(
      i18n.t("onboardingHub.sandboxOps.reportLine1"),
    );
    expect(getOnboardingStateSnapshot().sandboxCompleted.ops).toBe(true);
    expect(getOnboardingStateSnapshot().milestones.chatDiagnosisDone).toBe(true);
    unmount();

    resetOnboardingStateForTests();
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    mocks.store.shops = [
      {
        id: "shop-1",
        shopName: "Brightloom US",
        handlesCustomerServiceOnDevice: () => false,
        getCustomerServiceRoutingIssue: () => null,
      },
    ];
    setOnboardingGoal("ops");
    render(<OnboardingPage />);
    fireEvent.click(screen.getByTestId("onboarding-sandbox-ops-checkup"));
    expect(getOnboardingStateSnapshot().sandboxCompleted.ops).toBe(true);
    // A real shop finishes the chat step in the real assistant only.
    expect(getOnboardingStateSnapshot().milestones.chatDiagnosisDone).toBe(false);
  });

  it("maps all 16 capabilities by specialist and records the ones opened", () => {
    expect(ONBOARDING_CAPABILITIES).toHaveLength(16);
    expect(new Set(ONBOARDING_CAPABILITIES.map((cap) => cap.id)).size).toBe(16);
    const listener = vi.fn();
    window.addEventListener("rivonclaw:open-route", listener);
    render(<OnboardingPage />);

    for (const cap of ONBOARDING_CAPABILITIES) {
      expect(screen.getByTestId(`onboarding-atlas-cap-${cap.id}`)).toBeTruthy();
    }
    // This host has no scheduled tasks: the card says so instead of linking to a dead page.
    expect(screen.getByTestId("onboarding-atlas-cap-dailyCrons").textContent).toContain(
      i18n.t("onboardingHub.atlas.unavailable"),
    );
    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingHub.route.knowledge") }));

    expect(getOnboardingStateSnapshot().exploredCapabilities).toEqual(["productKnowledge"]);
    expect(listener).toHaveBeenCalledTimes(1);
    expect((listener.mock.calls[0]![0] as CustomEvent).detail.path).toBe("/commerce/product-knowledge");
    expect(screen.getByTestId("onboarding-atlas-progress").textContent).toBe(
      i18n.t("onboardingHub.atlas.progress", { explored: 1, total: 16 }),
    );
    window.removeEventListener("rivonclaw:open-route", listener);

    fireEvent.click(screen.getByRole("tab", { name: new RegExp(i18n.t("onboardingHub.atlas.filterLin")) }));
    expect(screen.queryByTestId("onboarding-atlas-group-jiang")).toBeNull();
    expect(screen.getByTestId("onboarding-atlas-group-lin")).toBeTruthy();
  });

  it("says where to come back after leaving the first-run dialog, and can open the tryout", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    const onNavigate = vi.fn();
    const onRequestClose = vi.fn();
    render(<FirstRunActivationModal isOpen onRequestClose={onRequestClose} onNavigate={onNavigate} />);

    fireEvent.click(screen.getByTestId("first-run-tryout"));

    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("/onboarding");
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(true);
    expect(mocks.showToast).toHaveBeenCalledWith(
      i18n.t("onboardingHub.firstRun.laterTitle"),
      expect.objectContaining({ description: i18n.t("onboardingHub.firstRun.laterBody") }),
    );
  });

  it("offers the tryout shortcut in the notice after browsing first", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    const onNavigate = vi.fn();
    render(<FirstRunActivationModal isOpen onRequestClose={vi.fn()} onNavigate={onNavigate} />);

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("onboardingEntry.firstRunBrowseFirst") }),
    );
    const options = mocks.showToast.mock.calls.at(-1)![1] as { action: { label: string; onClick: () => void } };
    expect(options.action.label).toBe(i18n.t("onboardingHub.firstRun.openHubCta"));
    options.action.onClick();
    expect(onNavigate).toHaveBeenCalledWith("/onboarding");
  });
});
