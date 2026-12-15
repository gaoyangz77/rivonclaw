// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { installHost, type HostAdapter } from "../../host/index.js";
import i18n from "../../i18n/index.js";
import {
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  AFFILIATE_CAMPAIGN_PAGE_QUERY,
  AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY,
} from "../../api/shops-queries.js";
import { resetOnboardingStateForTests } from "../../lib/onboarding-state.js";
import { AffiliateCampaignPage } from "./AffiliateCampaignPage.js";

/**
 * The Campaign list reads one server-filtered page (`affiliateCampaignPage`) and the portfolio
 * facts (`affiliateCampaignPortfolio`): what each control sends, and what the cards show.
 */

const mockState = vi.hoisted(() => ({
  campaigns: [] as unknown[],
  outcomeTotals: [] as Array<{
    campaignId: string;
    reachedOut: number;
    sampleApplications: number;
    approvedSampleApplications: number;
  }>,
  totalCount: 0,
  viewerKind: "SUPERVISOR" as string,
  pageVariables: [] as Array<{ input: Record<string, unknown> }>,
  roster: [] as Array<{ id: string; displayName: string }>,
  portfolio: {
    totalCount: 12,
    activeCount: 7,
    activeShopCount: 3,
    activeDailyOutreachTarget: 210,
    sellerContactDefaults: [] as Array<{ shopId: string; email: string }>,
  },
  rosterSkipped: [] as boolean[],
  attentionCount: undefined as number | undefined,
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: (document: unknown, options?: { variables?: unknown; skip?: boolean }) => {
    const refetch = vi.fn(async () => ({}));
    const result = (data: unknown) => ({ data, loading: false, error: undefined, refetch });
    if (document === AFFILIATE_CAMPAIGN_PAGE_QUERY) {
      mockState.pageVariables.push(options?.variables as { input: Record<string, unknown> });
      return result({
        affiliateCampaignPage: {
          items: mockState.campaigns,
          outcomeTotals: mockState.outcomeTotals,
          totalCount: mockState.totalCount,
          offset: 0,
          limit: 20,
          hasMore: false,
        },
      });
    }
    if (document === AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY) {
      return result({ affiliateCampaignPortfolio: mockState.portfolio });
    }
    if (document === AFFILIATE_BUSINESS_DEVELOPERS_QUERY) {
      mockState.rosterSkipped.push(Boolean(options?.skip));
      return result(options?.skip ? undefined : { affiliateBusinessDevelopers: mockState.roster });
    }
    return { ...result(undefined), fetchMore: vi.fn(async () => ({})) };
  },
  useLazyQuery: () => [vi.fn(async () => ({ data: undefined })), { loading: false }],
  useMutation: () => [vi.fn(async () => ({ data: undefined })), { loading: false }],
}));

vi.mock("../../hooks/useAffiliateAccess.js", () => ({
  useAffiliateAccess: () => ({
    kind: mockState.viewerKind,
    isTeamLead: false,
    isRegionAdmin: false,
    campaignStrategies:
      mockState.viewerKind === "BUSINESS_DEVELOPER"
        ? ["CREATOR_LIST"]
        : ["MARKETPLACE_RULES", "AI_PRE_APPROVAL", "CREATOR_LIST"],
  }),
}));
vi.mock("../../lib/workspace-tab-context.js", () => ({
  useWorkspaceTab: () => ({ active: true }),
  useWorkspaceViewId: () => [null, vi.fn()],
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    shops: [],
    shopListLoadedAt: 1,
    ensureShopsLoaded: async () => {},
    fetchShops: async () => {},
    currentUser: { email: "owner@brand.com", isOwner: true },
    sidebarCounts: {
      refresh: vi.fn(),
      count: (key: string) =>
        key === "affiliateCampaignAttention" ? mockState.attentionCount : undefined,
    },
  }),
}));
vi.mock("../../components/Toast.js", () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock("./hooks/useCampaignDefaultName.js", () => ({
  defaultCampaignName: () => "",
  useCampaignNamingContext: () => ({}),
  useFollowedCampaignDefaultName: () => {},
}));

function makeCampaign(id: string, name: string): unknown {
  return {
    id,
    shopId: "shop-1",
    name,
    status: GQL.AffiliateCampaignStatus.Active,
    market: "US",
    templateVersion: 1,
    dailyOutreachTarget: 30,
    products: [],
    selectionPolicy: { strategy: GQL.AffiliateCampaignSelectionStrategy.CreatorList },
    searchYield: { needsAttention: false },
    updatedAt: "2026-12-04T08:00:00.000Z",
    createdAt: "2026-11-20T08:00:00.000Z",
    createdBy: null,
  };
}

const lastInput = () => mockState.pageVariables.at(-1)!.input;

function pick(label: string, option: string) {
  fireEvent.click(screen.getByRole("button", { name: new RegExp(label) }));
  fireEvent.click(screen.getByRole("option", { name: option }));
}

beforeEach(async () => {
  resetOnboardingStateForTests();
  await i18n.changeLanguage("zh");
  installHost(null as unknown as HostAdapter);
  mockState.campaigns = [makeCampaign("c-1", "第一个计划")];
  mockState.outcomeTotals = [];
  mockState.totalCount = 1;
  mockState.viewerKind = "SUPERVISOR";
  mockState.pageVariables = [];
  mockState.rosterSkipped = [];
  mockState.attentionCount = undefined;
  mockState.roster = [
    { id: "bd-2", displayName: "Zed" },
    { id: "bd-1", displayName: "Amy" },
  ];
});
afterEach(cleanup);

describe("Campaign list filters", () => {
  it("sends the selection strategy a supervisor picks, from page one", async () => {
    mockState.totalCount = 45;
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    fireEvent.click(screen.getByRole("button", { name: "下一页" }));
    expect(lastInput().offset).toBe(20);

    pick("筛选边界", "达人名单");
    expect(lastInput()).toMatchObject({ strategies: ["CREATOR_LIST"], offset: 0 });
  });

  it("sends the admin choice and a named BD, with the BD roster sorted by name", async () => {
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    fireEvent.click(screen.getByRole("button", { name: /创建人/ }));
    const names = screen.getAllByRole("option").map((option) => option.textContent);
    expect(names.indexOf("Amy")).toBeLessThan(names.indexOf("Zed"));
    fireEvent.click(screen.getByRole("option", { name: "管理员" }));
    expect(lastInput()).toMatchObject({ createdByAdmin: true });
    expect(lastInput().createdByBusinessDeveloperIds).toBeUndefined();

    pick("创建人", "Amy");
    expect(lastInput()).toMatchObject({ createdByBusinessDeveloperIds: ["bd-1"] });
    expect(lastInput().createdByAdmin).toBeUndefined();
  });

  it("sends the creation time range and the sort from the more-filters row", async () => {
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    fireEvent.click(screen.getByRole("button", { name: /更多筛选/ }));

    pick("创建时间", "近 7 天");
    expect(typeof lastInput().createdFrom).toBe("string");
    expect(typeof lastInput().createdTo).toBe("string");

    expect(lastInput()).toMatchObject({ sortBy: "UPDATED_AT", sortOrder: "DESC" });
    pick("排序", "最早创建");
    expect(lastInput()).toMatchObject({ sortBy: "CREATED_AT", sortOrder: "ASC" });
    // The row's second line follows the sort key.
    expect(screen.getByText(/创建于/)).toBeTruthy();
    pick("排序", "最近创建");
    expect(lastInput()).toMatchObject({ sortBy: "CREATED_AT", sortOrder: "DESC" });
  });

  it("shows only the campaigns whose conditions look too strict, with the sidebar's count", async () => {
    mockState.attentionCount = 2;
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    expect(lastInput().needsAttentionOnly).toBeUndefined();
    fireEvent.click(screen.getByRole("checkbox", { name: "只看条件过严（2）" }));
    expect(lastInput()).toMatchObject({ needsAttentionOnly: true, offset: 0 });
    fireEvent.click(screen.getByRole("button", { name: /重置|Reset/ }));
    expect(lastInput().needsAttentionOnly).toBeUndefined();
  });

  it("names the too-strict filter without a number when the count is unread or zero", async () => {
    mockState.attentionCount = 0;
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    expect(screen.getByRole("checkbox", { name: "只看条件过严" })).toBeTruthy();
  });

  it("resets every filter and the sort to their defaults", async () => {
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    pick("筛选边界", "达人名单");
    expect(lastInput().strategies).toEqual(["CREATOR_LIST"]);
    fireEvent.click(screen.getByRole("button", { name: /重置|Reset/ }));
    expect(lastInput().strategies).toBeUndefined();
    expect(lastInput()).toMatchObject({ statuses: ["ACTIVE", "PAUSED", "DRAFT"], offset: 0 });
  });

  it("offers a reset when the filters match no campaign", async () => {
    mockState.campaigns = [];
    mockState.totalCount = 0;
    render(<AffiliateCampaignPage />);
    expect(await screen.findByText("没有符合条件的定邀计划。")).toBeTruthy();
  });

  it("hides the creator and selection filters from a BD login and sends neither", async () => {
    mockState.viewerKind = "BUSINESS_DEVELOPER";
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    expect(screen.queryByRole("button", { name: /筛选边界/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /创建人/ })).toBeNull();
    // The creation time filter moves up into the main row.
    expect(screen.getByRole("button", { name: /创建时间/ })).toBeTruthy();
    for (const variables of mockState.pageVariables) {
      expect(variables.input.strategies).toBeUndefined();
      expect(variables.input.createdByAdmin).toBeUndefined();
      expect(variables.input.createdByBusinessDeveloperIds).toBeUndefined();
    }
    // The BD roster is not read for a BD.
    expect(mockState.rosterSkipped.every(Boolean)).toBe(true);
  });
});

describe("Campaign list summary", () => {
  it("shows the portfolio's counts, not the counts of the page on screen", async () => {
    render(<AffiliateCampaignPage />);
    await screen.findByText("第一个计划");
    const cards = document.querySelector("[data-tutorial-id='affiliate-campaign-summary']")!;
    const text = cards.textContent ?? "";
    expect(text).toContain("7");
    expect(text).toContain("210");
    expect(within(cards as HTMLElement).getByText(/12/)).toBeTruthy();
  });
});

describe("Campaign list outcome columns", () => {
  const rowOf = async (name: string) => (await screen.findByText(name)).closest("tr") as HTMLElement;

  it("shows each campaign's reached, sample applications and approved totals, with the approval rate", async () => {
    mockState.campaigns = [makeCampaign("c-1", "第一个计划"), makeCampaign("c-2", "第二个计划")];
    mockState.totalCount = 2;
    mockState.outcomeTotals = [
      { campaignId: "c-1", reachedOut: 1234, sampleApplications: 81, approvedSampleApplications: 5 },
      { campaignId: "c-2", reachedOut: 40, sampleApplications: 0, approvedSampleApplications: 0 },
    ];
    render(<AffiliateCampaignPage />);

    const header = screen.getAllByRole("columnheader").map((cell) => cell.textContent?.trim());
    expect(header).toEqual(expect.arrayContaining(["触达", "申样", "通过"]));

    const first = within(await rowOf("第一个计划"));
    expect(first.getByText((1234).toLocaleString())).toBeTruthy();
    expect(first.getByText("81")).toBeTruthy();
    expect(first.getByText("5")).toBeTruthy();
    expect(first.getByText(/通过率 6\.2%/)).toBeTruthy();

    // No applications yet: zeros, and no rate to divide by.
    const second = within(await rowOf("第二个计划"));
    expect(second.getByText("40")).toBeTruthy();
    expect(second.getAllByText("0")).toHaveLength(2);
    expect(second.queryByText(/通过率/)).toBeNull();
  });
});
