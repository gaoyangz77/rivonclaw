// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { installHost, type HostAdapter } from "../../host/index.js";
import i18n from "../../i18n/index.js";
import {
  AFFILIATE_CAMPAIGN_QUOTA_STATUS_QUERY,
  AFFILIATE_CAMPAIGN_SUMMARY_QUERY,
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
  quotaStatus: undefined as unknown,
  quotaError: false,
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
    if (document === AFFILIATE_CAMPAIGN_QUOTA_STATUS_QUERY) {
      return {
        data: mockState.quotaStatus
          ? { affiliateCampaignQuotaStatus: mockState.quotaStatus }
          : undefined,
        loading: false,
        error: mockState.quotaError ? new Error("quota read failed") : undefined,
        refetch,
      };
    }
    if (document === AFFILIATE_CAMPAIGN_SUMMARY_QUERY) {
      // The old create-limit alert and retry block read these; the detail page no longer shows them.
      return {
        data: {
          affiliateCampaignSummary: {
            campaignId: "c-us",
            lifetimeReachedOut: 1906,
            activeDayCount: 12,
            deliveryFailureReasons: [],
            deliveryRetryReasons: [
              { reason: "OLD-RETRY-REASON", count: 5, lastFailedAt: null, nextRetryAt: null },
            ],
            counters: { scanned: 1240, sent: 38, failed: 96 },
            targetCollaborationCreateQuota: {
              active: true,
              waitingDeliveryCount: 9,
              liveQuotaErrorCountToday: 4,
              affectedDeliveryCountToday: 9,
              recentEvents: [],
            },
            latestExecution: null,
          },
        },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    if (document === AFFILIATE_CAMPAIGNS_QUERY) {
      return {
        data: { affiliateCampaigns: mockState.campaigns },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    return {
      data: undefined,
      loading: false,
      error: undefined,
      refetch,
      fetchMore: vi.fn(async () => ({})),
    };
  },
  useLazyQuery: () => [vi.fn(async () => ({ data: undefined })), { loading: false }],
  useMutation: () => [vi.fn(async () => ({ data: undefined })), { loading: false }],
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
vi.mock("../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mockState.showToast }),
}));
vi.mock("./hooks/useCampaignDefaultName.js", () => ({
  defaultCampaignName: () => "",
  useCampaignNamingContext: () => ({}),
  useFollowedCampaignDefaultName: () => {},
}));

const Code = GQL.AffiliateCampaignStallCheckCode;
const Status = GQL.AffiliateCampaignStallCheckStatus;
const QUIET_YIELD = {
  needsAttention: false,
  zeroYieldRounds: 0,
  streakStartedAt: null,
  scanned: 0,
  matched: 0,
  slowedUntil: null,
};

function makeCampaign(status: GQL.AffiliateCampaignStatus): GQL.AffiliateCampaign {
  return {
    id: "c-us",
    shopId: "shop-us-1",
    name: "美国达人计划",
    status,
    market: "US",
    resolvedTimeZone: "America/Los_Angeles",
    templateVersion: 1,
    dailyOutreachTarget: 200,
    products: [],
    messageTemplateText: "Hi {{creator_name}}",
    messageTemplateSource: "MANUAL",
    collaborationInvitationText: "",
    searchPlanGuidance: "",
    selectionPolicy: { strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules },
    reachProtectedCreators: false,
    excludeOtherBusinessDevelopersCreators: false,
    searchPlanning: { state: "WAITING", activePlanId: null },
    updatedAt: "2026-12-04T00:00:00.000Z",
    searchYield: QUIET_YIELD,
  } as unknown as GQL.AffiliateCampaign;
}

const group = (levels: number[], limit: number | null, used: number, targeted = false) => ({
  levels,
  periodLimit: limit,
  periodUsed: used,
  bonusLimit: 0,
  bonusUsed: 0,
  limit,
  used,
  remaining: limit === null ? null : Math.max(0, limit - used),
  targetedByCampaign: targeted,
});

const QUOTA_STATUS = {
  campaignId: "c-us",
  timeZone: "America/Los_Angeles",
  quota: {
    kind: "WEEKLY",
    gmvTier: 5,
    periodEnd: "2026-12-13T19:00:00.000Z",
    fetchedAt: new Date().toISOString(),
    groups: [group([2], 500, 254), group([3], 200, 200, true)],
    nextTier: null,
  },
  checks: [
    {
      code: Code.WeeklyQuotaGroupsFull,
      status: Status.Problem,
      evidence: { levels: [3], remaining: 0, resumeAt: "2026-12-13T19:00:00.000Z" },
      fix: { kind: "USE_LEVEL_GROUP_WITH_ROOM", levels: [2], remaining: 246 },
    },
    {
      code: Code.ShopDailyLimitReached,
      status: Status.Ok,
      evidence: { remaining: 312 },
      fix: null,
    },
  ],
};

describe("AffiliateCampaignPage weekly quota and diagnosis", () => {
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
        services: { affiliateService: { enabled: true, campaignDailyCreatorOutreachLimit: 500 } },
      } as unknown as GQL.Shop,
    ];
    mockState.campaigns = [makeCampaign(GQL.AffiliateCampaignStatus.Active)];
    mockState.quotaStatus = QUOTA_STATUS;
    mockState.quotaError = false;
    mockState.refreshSidebar.mockReset().mockResolvedValue([]);
    mockState.showToast.mockReset();
    mockState.pageVariables = [];
    installHost(null as unknown as HostAdapter);
  });
  afterEach(cleanup);

  async function openDetail() {
    render(<AffiliateCampaignPage />);
    fireEvent.click(await screen.findByText("美国达人计划"));
    return screen.findByTestId("campaign-stall-diagnosis");
  }

  it("replaces the create-limit alert and the retry block with one diagnosis and the quota card", async () => {
    const diagnosis = await openDetail();
    expect(diagnosis.textContent).toContain("为什么今天没发够");
    expect(screen.getByTestId("campaign-stall-lead").textContent).toContain(
      "TikTok 本周给 Lv.3 达人的邀约额度已用完",
    );
    expect(screen.getByTestId("campaign-outreach-quota-card").textContent).toContain(
      "本周 TikTok 邀约额度",
    );
    // The summary still says create refusals are active and deliveries retry; neither has its own block now.
    expect(screen.queryByText("TikTok 定向合作组创建额度暂时受限")).toBeNull();
    expect(screen.queryByText("定向邀请发送失败，正在自动重试")).toBeNull();
    expect(screen.queryByText("OLD-RETRY-REASON")).toBeNull();
    // The today metric points at the list below, and the funnel's refused count says why.
    expect(screen.getByText("今天发不满，原因见下方")).toBeTruthy();
    expect(screen.getByText("可能与本周额度用完有关")).toBeTruthy();
  });

  it("opens the edit dialog on step 2, where the creator requirements are", async () => {
    await openDetail();
    fireEvent.click(
      within(screen.getByTestId("campaign-stall-lead")).getByRole("button", {
        name: "修改搜索方向说明",
      }),
    );
    const current = await waitFor(() => {
      const el = document.querySelector('[aria-current="step"]');
      expect(el).not.toBeNull();
      return el as Element;
    });
    expect(current.textContent).toContain("目标与筛选");
  });

  it("offers no edit button on an ended campaign", async () => {
    mockState.campaigns = [makeCampaign(GQL.AffiliateCampaignStatus.Completed)];
    // The list hides ended campaigns by default; the page still opens one by id elsewhere, so reuse the list row.
    render(<AffiliateCampaignPage />);
    fireEvent.click(await screen.findByText("美国达人计划"));
    const lead = await screen.findByTestId("campaign-stall-lead");
    expect(within(lead).queryByRole("button")).toBeNull();
  });

  it("keeps the page when the quota read fails and says so in one line", async () => {
    mockState.quotaStatus = undefined;
    mockState.quotaError = true;
    const diagnosis = await openDetail();
    expect(diagnosis.textContent).toContain("暂时查不到原因，页面其他内容不受影响。");
    expect(screen.queryByTestId("campaign-outreach-quota-card")).toBeNull();
    expect(screen.queryByText("今天发不满，原因见下方")).toBeNull();
  });

  it("shows no quota card for a shop without a weekly quota, only the other checks", async () => {
    mockState.quotaStatus = {
      ...QUOTA_STATUS,
      quota: { kind: "NONE", groups: [], nextTier: null, fetchedAt: null },
      checks: [QUOTA_STATUS.checks[1]],
    };
    const diagnosis = await openDetail();
    expect(diagnosis.textContent).toContain("今天的发送情况");
    expect(diagnosis.textContent).toContain("每日自动联系达人上限：今天还可自动联系 312 位");
    expect(screen.queryByTestId("campaign-outreach-quota-card")).toBeNull();
  });
});
