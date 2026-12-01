import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { GQL } from "@rivonclaw/core";
import { READ_AFTER_SALE_REQUESTS_QUERY } from "../../api/after-sale-queries.js";
import { READ_BAD_REVIEWS_QUERY } from "../../api/bad-review-queries.js";
import {
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  CS_CONVERSATION_INBOX_COUNTS_QUERY,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
} from "../../api/shops-queries.js";
import i18n from "../../i18n/index.js";
import { installHost, type HostAdapter } from "../../host/index.js";
import {
  DEMO_STORE_FIXTURE,
  completeOnboardingMilestone,
  getOnboardingStateSnapshot,
  resetOnboardingStateForTests,
  setDemoModeActive,
} from "../../lib/onboarding-state.js";
import { OnboardingPage } from "./OnboardingPage.js";
import { OnboardingChecklistBar } from "../../components/onboarding/OnboardingChecklistBar.js";
import { GlobalBannerStack } from "../../components/banners/GlobalBannerStack.js";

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

beforeEach(async () => {
  vi.clearAllMocks();
  resetOnboardingStateForTests();
  mocks.store.currentUser = null;
  mocks.store.shops = [];
  mocks.store.platformApps = [];
  mocks.store.providerKeys = [];
  installMockHost();
  await i18n.changeLanguage("zh");
});

afterEach(() => {
  cleanup();
});

describe("OnboardingPage", () => {
  it("renders State A 2-path hero and routes unsigned-in users to sign in on primary CTA", () => {
    render(<OnboardingPage />);

    expect(screen.getByText(i18n.t("onboardingEntry.connectPrimaryCta"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.reassureOAuth"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.reassureUnbind"))).toBeTruthy();
    expect(screen.getByText(i18n.t("onboardingEntry.reassureNoAutoSend"))).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.connectPrimaryCta") }));
    expect(mocks.startSignIn).toHaveBeenCalledWith("/onboarding");
  });

  it("opens ConnectShopModal for signed-in users and fetches platform apps", () => {
    mocks.store.currentUser = { userId: "seller-1", isOwner: true };
    render(<OnboardingPage />);

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.connectPrimaryCta") }));

    expect(mocks.startSignIn).not.toHaveBeenCalled();
    expect(mocks.store.fetchPlatformApps).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("transitions immediately to State B diagnostic snapshot when entering Demo Store mode", async () => {
    render(<OnboardingPage />);

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.demoButton") }));

    await waitFor(() => {
      expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);
      expect(getOnboardingStateSnapshot().milestones.shopConnectedAndDiagnosed).toBe(true);
    });

    expect(
      screen.getByText(
        i18n.t("onboardingEntry.demoBannerTitle", { shopName: DEMO_STORE_FIXTURE.shopName }),
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        i18n.t("onboardingEntry.syncedProducts", { count: DEMO_STORE_FIXTURE.syncedProductCount }),
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        i18n.t("onboardingEntry.unreadInquiries", { count: DEMO_STORE_FIXTURE.unreadInquiryCount }),
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        i18n.t("onboardingEntry.pendingSamples", { count: DEMO_STORE_FIXTURE.pendingSampleCount }),
      ),
    ).toBeTruthy();
  });

  it("loads live shop snapshot in State B and launches all 3 activation workflows with correct wizards & routes", async () => {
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
        return { data: { affiliateWorkbenchSamplePage: { openCount: 7, expiringSoonCount: 2, items: [] } } };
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
      expect(screen.getByText(i18n.t("onboardingEntry.pendingSamples", { count: 7 }))).toBeTruthy();
      expect(
        screen.getByText(i18n.t("onboardingEntry.urgentAfterSale", { count: 3, urgentCount: 0 })),
      ).toBeTruthy();
      expect(screen.getByText(i18n.t("onboardingEntry.recentBadReviews", { count: 4 }))).toBeTruthy();

      fireEvent.click(
        screen.getByRole("button", { name: i18n.t("onboardingEntry.nextAffiliateButton") }),
      );
      expect(getOnboardingStateSnapshot().pendingWizard).toBe("affiliate");

      fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.nextCsButton") }));
      expect(getOnboardingStateSnapshot().pendingWizard).toBe("cs");

      fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.nextChatButton") }));
      expect(getOnboardingStateSnapshot().pendingWizard).toBe("chat-diagnosis");

      expect(openedRoutes).toEqual([
        "/commerce/affiliate/campaigns",
        "/commerce/customer-service/conversations",
        "/",
      ]);
    } finally {
      window.removeEventListener("rivonclaw:open-route", onOpenRoute);
    }
  });
});

describe("OnboardingChecklistBar", () => {
  it("stays hidden when 0 shops and demoModeActive is false", () => {
    const { container } = render(<OnboardingChecklistBar onNavigate={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders progress, navigates with pendingWizard on click, collapses, and dismisses", () => {
    setDemoModeActive(true);
    completeOnboardingMilestone("shopConnectedAndDiagnosed");
    const onNavigate = vi.fn();

    render(<OnboardingChecklistBar onNavigate={onNavigate} />);

    expect(
      screen.getByText(i18n.t("onboardingEntry.progressLabel", { completed: 1, total: 4 })),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(i18n.t("onboardingEntry.stepAffiliate")) }),
    );
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("affiliate");
    expect(onNavigate).toHaveBeenCalledWith("/commerce/affiliate/campaigns");

    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(i18n.t("onboardingEntry.stepCs")) }),
    );
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("cs");
    expect(onNavigate).toHaveBeenCalledWith("/commerce/customer-service/conversations");

    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(i18n.t("onboardingEntry.stepChat")) }),
    );
    expect(getOnboardingStateSnapshot().pendingWizard).toBe("chat-diagnosis");
    expect(onNavigate).toHaveBeenCalledWith("/");

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.collapse") }));
    expect(
      screen.queryByRole("button", { name: new RegExp(i18n.t("onboardingEntry.stepAffiliate")) }),
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: i18n.t("onboardingEntry.dismiss") }));
    expect(getOnboardingStateSnapshot().checklistDismissed).toBe(true);
    expect(screen.queryByRole("region")).toBeNull();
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
