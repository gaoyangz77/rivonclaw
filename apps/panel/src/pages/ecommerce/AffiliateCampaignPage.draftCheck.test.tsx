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
  analyze: vi.fn(),
  write: vi.fn(),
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
  useMutation: (document: { definitions: Array<{ kind: string; name?: { value: string } }> }) => {
    const operation = document.definitions.find((d) => d.kind === "OperationDefinition")?.name
      ?.value;
    const handler =
      operation === "AnalyzeAffiliateCampaignDraft"
        ? mockState.analyze
        : operation === "WriteAffiliateCampaign"
          ? mockState.write
          : vi.fn(async () => ({ data: undefined }));
    return [handler, { loading: false }];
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
    sidebarCounts: { refresh: mockState.refreshSidebar },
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

const Field = GQL.AffiliateCampaignDraftSuggestionField;

function analysis(patch: Partial<GQL.AffiliateCampaignDraftAnalysis> = {}) {
  return {
    verdict: GQL.AffiliateCampaignDraftAnalysisVerdict.Attention,
    sellerKind: GQL.AffiliateCampaignSellerKind.MidSize,
    sellerKindSummary: "额度充足，重点是找到足够多的达人",
    findings: [
      { title: "只找 Lv.3，本周已用完", detail: "调高每天目标也发不出去。", factIds: ["f1"] },
    ],
    suggestions: [{ field: Field.DailyOutreachTarget, value: "150", reason: "按剩余额度算。" }],
    advice: [
      {
        destination: GQL.AffiliateCampaignDraftAdviceDestination.CreatorRequirements,
        text: "把达人等级放宽到 Lv.2。",
      },
    ],
    quota: {
      kind: GQL.AffiliateOutreachQuotaKind.Weekly,
      gmvTier: 5,
      periodEnd: "2026-12-13T19:00:00.000Z",
      groups: [group([3], 200, 200, true)],
    },
    shopDailyLimit: 500,
    otherActiveCampaignCount: 0,
    otherActiveDailyTargetSum: 0,
    modelVersion: "m",
    analyzedAt: "2026-12-11T00:00:00.000Z",
    ...patch,
  } as unknown as GQL.AffiliateCampaignDraftAnalysis;
}

describe("the AI check on the last step of the edit wizard", () => {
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
    mockState.campaigns = [
      {
        ...makeCampaign(GQL.AffiliateCampaignStatus.Active),
        sellerContactEmail: "owner@brand.com",
        verticalCreatorsOnly: false,
        outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
        messageProductName: "Lip Gloss",
        products: [{ productId: "p1", commissionRatePercent: 10, shopAdsCommissionRatePercent: 5 }],
        productSnapshot: {
          productId: "p1",
          title: "Lip Gloss",
          categoryPathNames: [],
          minimumPriceUsdAmount: 10,
          maximumPriceUsdAmount: 10,
          observedAt: "2026-11-25T08:00:00.000Z",
          snapshotHash: "a".repeat(64),
          status: "ACTIVATE",
          brandName: null,
          coverImage: null,
        },
      } as unknown as GQL.AffiliateCampaign,
    ];
    mockState.quotaStatus = {
      campaignId: "c-us",
      timeZone: "America/Los_Angeles",
      quota: { kind: "NONE", groups: [], nextTier: null, fetchedAt: null },
      checks: [],
    };
    mockState.quotaError = false;
    mockState.refreshSidebar.mockReset().mockResolvedValue([]);
    mockState.showToast.mockReset();
    mockState.pageVariables = [];
    mockState.analyze.mockReset().mockResolvedValue({
      data: { analyzeAffiliateCampaignDraft: analysis() },
    });
    mockState.write
      .mockReset()
      .mockResolvedValue({ data: { writeAffiliateCampaign: { id: "c-us" } } });
    installHost(null as unknown as HostAdapter);
    // jsdom has no layout; the wizard scrolls a focused field into view.
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(cleanup);

  async function openEditAtStep(step: 1 | 2) {
    render(<AffiliateCampaignPage />);
    fireEvent.click(await screen.findByText("美国达人计划"));
    fireEvent.click(await screen.findByRole("button", { name: "修改配置" }));
    if (step === 2) {
      fireEvent.click(await screen.findByRole("button", { name: "继续" }));
      await screen.findByText("设置每日目标和筛选条件");
    }
  }

  async function reachLastStep() {
    await openEditAtStep(1);
    // Step 1 -> 2 -> 3 -> 4.
    fireEvent.click(await screen.findByRole("button", { name: "继续" }));
    await screen.findByText("设置每日目标和筛选条件");
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/);
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    return screen.findByTestId("campaign-draft-check");
  }

  it("asks once on reaching the last step of an edit, titled 保存前检查, and never offers a strategy", async () => {
    mockState.analyze.mockResolvedValue({
      data: {
        analyzeAffiliateCampaignDraft: analysis({
          suggestions: [
            { field: Field.DailyOutreachTarget, value: "150", reason: "按剩余额度算。" },
            { field: Field.SelectionStrategy, value: "AI_PRE_APPROVAL", reason: "更精准。" },
          ],
        }),
      },
    });
    const panel = await reachLastStep();
    expect(within(panel).getByText("保存前检查")).toBeTruthy();
    expect(await within(panel).findByText("额度充足，重点是找到足够多的达人")).toBeTruthy();
    expect(mockState.analyze).toHaveBeenCalledOnce();
    expect(mockState.analyze.mock.calls[0]![0].variables.input).toMatchObject({
      shopId: "shop-us-1",
      campaignId: "c-us",
      strategy: "MARKETPLACE_RULES",
      dailyOutreachTarget: 200,
      outreachPacingMode: "UNIFORM",
      verticalCreatorsOnly: false,
      uiLocale: "ZH",
    });
    const rows = within(panel).getAllByTestId("campaign-draft-suggestion");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.textContent).toContain("每日触达目标");
    expect(panel.textContent).not.toContain("达人筛选方式");
  });

  it("asks again only after the draft changed: back and forth keeps the answer", async () => {
    const panel = await reachLastStep();
    await within(panel).findByText("额度充足，重点是找到足够多的达人");
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/);
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    await screen.findByTestId("campaign-draft-check");
    expect(mockState.analyze).toHaveBeenCalledOnce();

    // Change the pacing on step 2, return: a new request.
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/);
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    await screen.findByText("设置每日目标和筛选条件");
    fireEvent.click(screen.getByRole("button", { name: "触达节奏" }));
    fireEvent.click(await screen.findByRole("option", { name: /快速触达/ }));
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    await screen.findByPlaceholderText(/你好 \{\{creator_name\}\}/);
    fireEvent.click(screen.getByRole("button", { name: "继续" }));
    await waitFor(() => expect(mockState.analyze).toHaveBeenCalledTimes(2));
    expect(mockState.analyze.mock.calls[1]![0].variables.input.outreachPacingMode).toBe("FAST");
  });

  it("adopts a suggestion into the form only, then undoes it, without asking again or saving", async () => {
    const panel = await reachLastStep();
    const row = await within(panel).findByTestId("campaign-draft-suggestion");
    fireEvent.click(within(row).getByRole("button", { name: "采用" }));
    expect(await within(panel).findByText("已采用，保存后生效")).toBeTruthy();
    // The summary below reads the form, which now holds the adopted target.
    expect(screen.getByText("每天触达 150 位达人")).toBeTruthy();
    fireEvent.click(within(panel).getByRole("button", { name: "撤销" }));
    await waitFor(() => expect(screen.getByText("每天触达 200 位达人")).toBeTruthy());
    expect(within(panel).getByRole("button", { name: "采用" })).toBeTruthy();
    expect(mockState.analyze).toHaveBeenCalledOnce();
    expect(mockState.write).not.toHaveBeenCalled();
  });

  it("says it could not check, lets the seller save anyway, and retries on 重新检查", async () => {
    mockState.analyze.mockRejectedValueOnce(new Error("provider down"));
    const panel = await reachLastStep();
    expect((await within(panel).findByTestId("campaign-draft-check-failed")).textContent).toContain(
      "暂时没能检查，可以直接保存。",
    );
    const save = screen.getByRole("button", { name: "保存修改" }) as HTMLButtonElement;
    expect(save.disabled).toBe(false);
    fireEvent.click(within(panel).getByRole("button", { name: "重新检查" }));
    expect(await within(panel).findByText("额度充足，重点是找到足够多的达人")).toBeTruthy();
    expect(mockState.analyze).toHaveBeenCalledTimes(2);
  });

  it("does not hold back saving while the check is still running", async () => {
    mockState.analyze.mockReturnValue(new Promise(() => {}));
    const panel = await reachLastStep();
    expect(await within(panel).findByText("正在对照额度和历史计划检查…")).toBeTruthy();
    expect((screen.getByRole("button", { name: "保存修改" }) as HTMLButtonElement).disabled).toBe(
      false,
    );
  });

  it("jumps to step 2 and focuses 搜索方向说明 from the creator-requirements advice", async () => {
    const panel = await reachLastStep();
    fireEvent.click(await within(panel).findByRole("button", { name: "修改搜索方向说明" }));
    const current = await waitFor(() => {
      const el = document.querySelector('[aria-current="step"]');
      expect(el?.textContent).toContain("目标与筛选");
      return el as Element;
    });
    expect(current).toBeTruthy();
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByLabelText(/^搜索方向说明/)),
    );
  });
});
