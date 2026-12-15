// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { installHost, type HostAdapter } from "../../host/index.js";
import i18n from "../../i18n/index.js";
import {
  ACKNOWLEDGE_AFFILIATE_CAMPAIGN_LOW_YIELD_MUTATION,
  AFFILIATE_CAMPAIGNS_QUERY,
  AFFILIATE_CAMPAIGN_PAGE_QUERY,
  AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY,
} from "../../api/shops-queries.js";
import {
  campaignPageFixture,
  campaignPortfolioFixture,
} from "../../../test/affiliate-campaign-page-fixtures.js";
import { resetOnboardingStateForTests } from "../../lib/onboarding-state.js";
import { AffiliateCampaignPage } from "./AffiliateCampaignPage.js";

const mockState = vi.hoisted(() => ({
  shops: [] as GQL.Shop[],
  campaigns: [] as GQL.AffiliateCampaign[],
  acknowledge: vi.fn(),
  refreshSidebar: vi.fn(),
  showToast: vi.fn(),
  pageVariables: [] as unknown[],
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: (document: unknown, options?: { variables?: unknown }) => {
    const refetch = vi.fn(async () => ({}));
    if (document === AFFILIATE_CAMPAIGN_PAGE_QUERY) {
      mockState.pageVariables.push(options?.variables);
      return {
        data: { affiliateCampaignPage: campaignPageFixture(mockState.campaigns) },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    if (document === AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY) {
      return {
        data: { affiliateCampaignPortfolio: campaignPortfolioFixture(mockState.campaigns) },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    if (document === AFFILIATE_CAMPAIGNS_QUERY) {
      return { data: { affiliateCampaigns: mockState.campaigns }, loading: false, error: undefined, refetch };
    }
    return { data: undefined, loading: false, error: undefined, refetch, fetchMore: vi.fn(async () => ({})) };
  },
  useLazyQuery: () => [vi.fn(async () => ({ data: undefined })), { loading: false }],
  useMutation: (document: unknown) => {
    if (document === ACKNOWLEDGE_AFFILIATE_CAMPAIGN_LOW_YIELD_MUTATION) {
      return [mockState.acknowledge, { loading: false }];
    }
    return [vi.fn(async () => ({ data: undefined })), { loading: false }];
  },
}));

vi.mock("../../hooks/useAffiliateAccess.js", () => ({
  useAffiliateAccess: () => ({
    role: "ADMIN",
    campaignStrategies: [GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules],
    canManageCampaigns: true,
  }),
}));
// The open Campaign lives in the workspace view id; keep it in state like the real hook does.
vi.mock("../../lib/workspace-tab-context.js", async () => {
  const { useState } = await import("react");
  return {
    useWorkspaceTab: () => ({ active: true }),
    useWorkspaceViewId: () => useState<string | null>(null),
  };
});
vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    get shops() {
      return mockState.shops;
    },
    shopListLoadedAt: 1,
    ensureShopsLoaded: async () => {},
    fetchShops: async () => {},
    currentUser: { email: "owner@brand.com" },
    sidebarCounts: { refresh: mockState.refreshSidebar, count: () => undefined },
  }),
}));
vi.mock("../../components/Toast.js", () => ({ useToast: () => ({ showToast: mockState.showToast }) }));
vi.mock("./hooks/useCampaignDefaultName.js", () => ({
  defaultCampaignName: () => "",
  useCampaignNamingContext: () => ({}),
  useFollowedCampaignDefaultName: () => {},
}));

const QUIET_YIELD = {
  needsAttention: false,
  zeroYieldRounds: 2,
  streakStartedAt: null,
  scanned: 0,
  matched: 0,
  slowedUntil: null,
};
const STRICT_YIELD = {
  needsAttention: true,
  zeroYieldRounds: 21,
  streakStartedAt: "2026-12-01T00:00:00.000Z",
  scanned: 3210,
  matched: 7,
  slowedUntil: "2026-12-06T00:00:00.000Z",
};

function makeCampaign(id: string, name: string, searchYield: object): GQL.AffiliateCampaign {
  return {
    id,
    shopId: "shop-us-1",
    name,
    status: GQL.AffiliateCampaignStatus.Active,
    market: "US",
    resolvedTimeZone: "America/Los_Angeles",
    templateVersion: 1,
    dailyOutreachTarget: 30,
    products: [],
    selectionPolicy: { strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules },
    reachProtectedCreators: false,
    excludeOtherBusinessDevelopersCreators: false,
    searchPlanning: { state: "WAITING", activePlanId: null },
    updatedAt: "2026-12-04T00:00:00.000Z",
    searchYield,
  } as unknown as GQL.AffiliateCampaign;
}

describe("AffiliateCampaignPage low-yield attention", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await i18n.changeLanguage("zh");
    mockState.shops = [
      {
        id: "shop-us-1",
        platform: GQL.ShopPlatform.TiktokShop,
        authStatus: GQL.ShopAuthStatus.Authorized,
        shopName: "Glow Beauty US",
        region: "US",
        timezone: "America/Los_Angeles",
        services: { affiliateService: { enabled: true, campaignDailyCreatorOutreachLimit: 100 } },
      } as unknown as GQL.Shop,
    ];
    mockState.campaigns = [
      makeCampaign("c-strict", "条件过严计划", STRICT_YIELD),
      makeCampaign("c-fine", "正常计划", QUIET_YIELD),
    ];
    mockState.acknowledge.mockReset().mockResolvedValue({ data: {} });
    mockState.refreshSidebar.mockReset().mockResolvedValue([]);
    mockState.showToast.mockReset();
    mockState.pageVariables = [];
    installHost(null as unknown as HostAdapter);
  });
  afterEach(cleanup);

  it("marks only the rows whose conditions are too strict", async () => {
    render(<AffiliateCampaignPage />);
    await screen.findByText("条件过严计划");
    expect(screen.getAllByText("条件过严")).toHaveLength(1);
    const strictRow = screen.getByText("条件过严计划").closest("tr")!;
    expect(strictRow.textContent).toContain("条件过严");
    expect(screen.getByText("正常计划").closest("tr")!.textContent).not.toContain("条件过严");
  });

  it("shows the notice on the detail and dismisses it with the Campaign id", async () => {
    render(<AffiliateCampaignPage />);
    fireEvent.click(await screen.findByText("条件过严计划"));

    const notice = await screen.findByTestId("campaign-low-yield-notice");
    expect(notice.textContent).toContain("最近 21 轮搜索没有找到新的合格达人");
    expect(notice.textContent).toContain("3,210");
    expect(notice.textContent).toContain("搜索已自动放慢");

    fireEvent.click(screen.getByTestId("campaign-low-yield-keep"));
    await waitFor(() => {
      expect(mockState.acknowledge).toHaveBeenCalledWith({ variables: { input: { campaignId: "c-strict" } } });
    });
    await waitFor(() => {
      expect(mockState.refreshSidebar).toHaveBeenCalledWith(["affiliateCampaignAttention"]);
    });
  });

  it("shows no notice for a Campaign that needs no attention", async () => {
    render(<AffiliateCampaignPage />);
    fireEvent.click(await screen.findByText("正常计划"));
    await screen.findAllByText("正常计划");
    expect(screen.queryByTestId("campaign-low-yield-notice")).toBeNull();
  });

  it("asks the Backend for the default statuses instead of filtering the list itself", async () => {
    mockState.campaigns = [makeCampaign("c-fine", "正常计划", QUIET_YIELD)];
    render(<AffiliateCampaignPage />);
    await screen.findByText("正常计划");
    expect(mockState.pageVariables.length).toBeGreaterThan(0);
    for (const variables of mockState.pageVariables) {
      expect(variables).toMatchObject({
        input: { statuses: ["ACTIVE", "PAUSED", "DRAFT"], offset: 0, limit: 20 },
      });
    }
  });
});
