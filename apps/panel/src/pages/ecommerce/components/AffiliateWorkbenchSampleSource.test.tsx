import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import i18n from "../../../i18n/index.js";
import { ToastProvider } from "../../../components/Toast.js";
import {
  AFFILIATE_PRODUCT_SUMMARIES_QUERY,
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
} from "../../../api/shops-queries.js";
import { AffiliateWorkbenchEntityTabs } from "./AffiliateWorkbenchEntityTabs.js";
import { AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE } from "../../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import { AFFILIATE_WORKBENCH_MY_BD_VALUE } from "../affiliate-workbench-bd-filter.js";

vi.mock("../../../components/ecommerce/ProductFilter.js", () => ({
  ProductFilter: () => null,
}));

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});
afterEach(cleanup);

/** These controls sit behind the filter bar's "more filters" toggle; open it when closed. */
function openMoreFilters() {
  const toggle = screen.getByRole("button", {
    name: new RegExp(`^${i18n.t("patternParts.filters.more")}`),
  });
  if (toggle.getAttribute("aria-expanded") !== "true") fireEvent.click(toggle);
}

interface Source {
  campaign: string | null;
  bd: string | null;
  /** The stored sample source kind (ADR-157); null until derived. */
  kind?: string | null;
}

function sampleRow(index: number, source: Source) {
  return {
    __typename: "AffiliateWorkbenchSampleRow" as const,
    creatorGmv: null,
    creatorPostRate: null,
    creatorAverageVideoViews: null,
    creatorUnitsSold: null,
    creatorPerformanceMarket: null,
    creatorPerformanceObservedAt: null,
    viewerCanPerformDailyOperations: true,
    id: `sample-${index}`,
    hasPendingAgentProposal: false,
    creatorRelationshipId: `rel-${index}`,
    creatorName: `Creator ${index}`,
    creatorUsername: `creator${index}`,
    creatorAvatarUrl: null,
    shopName: "Shop",
    productTitle: "Product",
    businessDeveloperName: "Owner BD",
    sourceCampaignId: source.campaign ? `campaign-${index}` : null,
    sourceCampaignName: source.campaign,
    sourceBusinessDeveloperId: source.bd ? `bd-${index}` : null,
    sourceBusinessDeveloperName: source.bd,
    protected: false,
    humanOnly: false,
    sampleTier: null,
    systemTags: [],
    manualTags: [],
    sampleApplication: {
      __typename: "SampleApplicationRecord" as const,
      id: `app-${index}`,
      userId: "user-1",
      shopId: "shop-1",
      platformApplicationId: `platform-${index}`,
      creatorRelationshipId: `rel-${index}`,
      creatorId: `creator-${index}`,
      creatorOpenId: `open-${index}`,
      productId: "product-1",
      skuId: null,
      skuName: null,
      skuImageUrl: null,
      sampleWorkStatus: "REQUEST_PENDING_REVIEW",
      source: source.kind
        ? {
            __typename: "SampleApplicationSource" as const,
            kind: source.kind,
            campaignStrategy: null,
          }
        : null,
      reviewDisposition: "OPEN",
      reviewDispositionRevision: 1,
      merchantReviewDecision: null,
      merchantReviewExecutionMode: null,
      merchantReviewRejectReason: null,
      merchantReviewRejectReasonExplanation: null,
      merchantReviewNote: null,
      merchantReviewDecidedAt: null,
      merchantReviewActorType: null,
      merchantReviewActor: null,
      platformStatus: null,
      approveExpirationAt: null,
      firstObservedAt: "2026-09-01T00:00:00.000Z",
      lastObservedAt: "2026-09-01T00:00:00.000Z",
      projectionRevision: 1,
      order: null,
      shippedAt: null,
      deliveredAt: null,
    },
    proposal: null,
  };
}

const PRODUCT_SUMMARY_MOCK = {
  request: {
    query: AFFILIATE_PRODUCT_SUMMARIES_QUERY,
    variables: { input: { refs: [{ shopId: "shop-1", productId: "product-1" }] } },
  },
  result: {
    data: {
      affiliateProductSummaries: [
        {
          shopId: "shop-1",
          product: {
            productId: "product-1",
            title: "Product",
            coverImage: null,
            status: null,
            priceMin: null,
            priceMax: null,
            skus: [],
          },
        },
      ],
    },
  },
  maxUsageCount: Number.POSITIVE_INFINITY,
};

function pageMock(
  items: unknown[],
  extra: {
    sourceBusinessDeveloperId?: string;
    sourceKinds?: string[];
    cursor?: string | null;
    nextCursor?: string | null;
  } = {},
) {
  const nextCursor = extra.nextCursor ?? null;
  return {
    request: {
      query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
      variables: {
        input: {
          shopId: null,
          businessDeveloperId: null,
          ...(extra.sourceBusinessDeveloperId
            ? { sourceBusinessDeveloperId: extra.sourceBusinessDeveloperId }
            : {}),
          ...(extra.sourceKinds ? { sourceKinds: extra.sourceKinds } : {}),
          protected: null,
          statusFilter: "PENDING_REVIEW",
          sortBy: "REVIEW_DEADLINE",
          sortOrder: "ASC",
          limit: 25,
          cursor: extra.cursor ?? null,
        },
      },
    },
    result: vi.fn(() => ({
      data: {
        affiliateWorkbenchSamplePage: {
          __typename: "AffiliateWorkbenchSamplePage",
          items,
          hasMore: Boolean(nextCursor),
          nextCursor,
          openCount: items.length,
          expiringSoonCount: 0,
        },
      },
    })),
    delay: 0,
  };
}

const BD_OPTIONS = [
  { value: "", label: "全部 BD" },
  { value: AFFILIATE_WORKBENCH_MY_BD_VALUE, label: "我的达人" },
  { value: AFFILIATE_BUSINESS_DEVELOPER_UNASSIGNED_VALUE, label: "公海达人" },
  { value: "bd-9", label: "孙浩鹏" },
];

function renderSamples(mocks: unknown[], businessDeveloperOnly = false) {
  render(
    <MockedProvider mocks={mocks as never[]}>
      <ToastProvider>
        <AffiliateWorkbenchEntityTabs
          tab="SAMPLES"
          selectedShopIds={null}
          shops={[]}
          onSelectShops={vi.fn()}
          businessDeveloperOptions={BD_OPTIONS}
          selectedBusinessDeveloperId=""
          onSelectBusinessDeveloper={vi.fn()}
          businessDeveloperOnly={businessDeveloperOnly}
          refreshRevision={0}
          onOpen={vi.fn()}
        />
      </ToastProvider>
    </MockedProvider>,
  );
}

const sourceFilterLabel = () =>
  i18n.t("ecommerce.affiliateWorkspace.workbench.sourceBusinessDeveloperFilter");

describe("workbench Sample source column", () => {
  it("labels the column and shows Campaign with BD, Campaign alone, or a dash", async () => {
    expect(i18n.t("ecommerce.affiliateWorkspace.workbench.colSource")).toBe("来源");
    renderSamples([
      pageMock([
        sampleRow(0, { campaign: "春季上新", bd: "孙浩鹏" }),
        sampleRow(1, { campaign: "老板活动", bd: null }),
        sampleRow(2, { campaign: null, bd: null }),
      ]),
      PRODUCT_SUMMARY_MOCK,
    ]);
    await waitFor(() => expect(document.querySelectorAll("tbody tr")).toHaveLength(3));

    const headers = [...document.querySelectorAll("thead th")].map((th) => th.textContent?.trim());
    expect(headers).toContain("来源");
    const cells = [...document.querySelectorAll("tbody tr")].map((row) => {
      const cell = row.querySelector(".affiliate-workbench-cell-source");
      return {
        campaign:
          cell?.querySelector(".affiliate-workbench-cell-source-campaign")?.textContent ?? null,
        // The BD, when there is one, is the last badge of the cell (the kind badge comes first).
        bd: cell ? ([...cell.querySelectorAll(".tk-v1-badge")].at(-1)?.textContent ?? null) : null,
        dash: row.querySelector(".affiliate-workbench-cell-source-empty")?.textContent ?? null,
      };
    });
    expect(cells).toEqual([
      { campaign: "春季上新", bd: "孙浩鹏", dash: null },
      { campaign: "老板活动", bd: null, dash: null },
      { campaign: null, bd: null, dash: "—" },
    ]);
  });
});

describe("workbench source BD filter", () => {
  it("sends sourceBusinessDeveloperId and restarts from the first page, offering only real BDs", async () => {
    const first = pageMock([sampleRow(0, { campaign: "A", bd: "孙浩鹏" })], { nextCursor: "c1" });
    const second = pageMock([sampleRow(1, { campaign: "B", bd: "孙浩鹏" })], { cursor: "c1" });
    const filtered = pageMock([sampleRow(2, { campaign: "C", bd: "孙浩鹏" })], {
      sourceBusinessDeveloperId: "bd-9",
    });
    renderSamples([first, second, filtered, PRODUCT_SUMMARY_MOCK]);

    await waitFor(() => expect(first.result).toHaveBeenCalledOnce());
    fireEvent.click(
      await screen.findByRole("button", {
        name: i18n.t("ecommerce.affiliateWorkspace.workbench.loadMore"),
      }),
    );
    await waitFor(() => expect(second.result).toHaveBeenCalledOnce());

    openMoreFilters();
    fireEvent.click(screen.getByRole("button", { name: sourceFilterLabel() }));
    const popup = document.querySelector(".custom-select-dropdown")!;
    const options = Array.from(popup.querySelectorAll(".custom-select-option"));
    // Creator-ownership entries (mine, public pool) do not describe a Campaign author.
    expect(options.map((node) => node.textContent?.trim())).toEqual(["全部 BD", "孙浩鹏"]);
    fireEvent.click(options.find((node) => node.textContent?.trim() === "孙浩鹏")!);

    // Page 1 again: no cursor, so the backend never sees a cursor minted for another filter.
    await waitFor(() => expect(filtered.result).toHaveBeenCalledOnce());
    await waitFor(() => expect(document.querySelectorAll("tbody tr")).toHaveLength(1));
    expect(document.querySelector(".affiliate-workbench-cell-source-campaign")?.textContent).toBe(
      "C",
    );
  });

  it("is hidden for a BD-only login and shown otherwise", async () => {
    const supervisor = pageMock([]);
    renderSamples([supervisor, PRODUCT_SUMMARY_MOCK]);
    await waitFor(() => expect(supervisor.result).toHaveBeenCalledOnce());
    openMoreFilters();
    expect(screen.queryByRole("button", { name: sourceFilterLabel() })).not.toBeNull();
    cleanup();

    const bdOnly = pageMock([]);
    renderSamples([bdOnly, PRODUCT_SUMMARY_MOCK], true);
    await waitFor(() => expect(bdOnly.result).toHaveBeenCalledOnce());
    openMoreFilters();
    expect(screen.queryByRole("button", { name: sourceFilterLabel() })).toBeNull();
    // The Creator-owner filter stays: this is a separate control.
    expect(
      screen.queryByRole("button", {
        name: i18n.t("ecommerce.affiliateWorkspace.businessDeveloperFilter"),
      }),
    ).not.toBeNull();
  });
});

describe("workbench Sample source kind", () => {
  it("shows the kind label on every row that has one, beside the campaign name", async () => {
    renderSamples([
      pageMock([
        sampleRow(0, { campaign: "春季上新", bd: null, kind: "CAMPAIGN_SEARCH" }),
        sampleRow(1, { campaign: null, bd: null, kind: "PARTNER" }),
        sampleRow(2, { campaign: null, bd: null }),
      ]),
      PRODUCT_SUMMARY_MOCK,
    ]);
    await waitFor(() => expect(document.querySelectorAll("tbody tr")).toHaveLength(3));
    const cellText = [...document.querySelectorAll("tbody tr")].map(
      (row) =>
        row.querySelector(
          ".affiliate-workbench-cell-source, .affiliate-workbench-cell-source-empty",
        )?.textContent,
    );
    expect(cellText).toEqual(["定邀计划 · 搜索达人春季上新", "服务商申样", "—"]);
  });

  it("sends both campaign kinds for the group option, one kind for a single option, nothing for all", async () => {
    const all = pageMock([sampleRow(0, { campaign: null, bd: null })]);
    const group = pageMock([sampleRow(1, { campaign: null, bd: null })], {
      sourceKinds: ["CAMPAIGN_CREATOR_LIST", "CAMPAIGN_SEARCH"],
    });
    const single = pageMock([sampleRow(2, { campaign: null, bd: null })], {
      sourceKinds: ["REFUNDABLE"],
    });
    renderSamples([all, group, single, PRODUCT_SUMMARY_MOCK]);
    await waitFor(() => expect(all.result).toHaveBeenCalledOnce());

    const choose = (name: string) => {
      openMoreFilters();
      fireEvent.click(
        screen.getByRole("button", {
          name: i18n.t("ecommerce.affiliateWorkspace.sampleSource.filterLabel"),
        }),
      );
      const popup = document.querySelector(".custom-select-dropdown")!;
      const option = Array.from(popup.querySelectorAll(".custom-select-option")).find(
        (node) => node.textContent?.trim() === name,
      )!;
      fireEvent.click(option);
    };
    choose("定邀计划（全部）");
    await waitFor(() => expect(group.result).toHaveBeenCalledOnce());
    choose("买返样品");
    await waitFor(() => expect(single.result).toHaveBeenCalledOnce());
  });

  it("offers the ingest-time kinds in order, without the retired one", async () => {
    renderSamples([pageMock([sampleRow(0, { campaign: null, bd: null })]), PRODUCT_SUMMARY_MOCK]);
    await waitFor(() => expect(document.querySelectorAll("tbody tr")).toHaveLength(1));
    openMoreFilters();
    fireEvent.click(
      screen.getByRole("button", {
        name: i18n.t("ecommerce.affiliateWorkspace.sampleSource.filterLabel"),
      }),
    );
    const options = Array.from(
      document.querySelectorAll(".custom-select-dropdown .custom-select-option"),
    ).map((node) => node.textContent?.trim());
    expect(options).toEqual([
      "全部来源",
      "定邀计划（全部）",
      "定邀计划 · 达人名单",
      "定邀计划 · 搜索达人",
      "定向邀约 · 手动",
      "其他定向邀约",
      "开放合作",
      "服务商申样",
      "买返样品",
      "来源未知",
    ]);
  });

  it("keeps a readable label for the retired kind on old records", async () => {
    renderSamples([
      pageMock([sampleRow(0, { campaign: null, bd: null, kind: "NOT_TARGET" })]),
      PRODUCT_SUMMARY_MOCK,
    ]);
    await waitFor(() => expect(document.querySelectorAll("tbody tr")).toHaveLength(1));
    expect(document.querySelector(".affiliate-workbench-cell-source")?.textContent).toBe(
      "其他来源",
    );
  });

  it("explains every offered source in an info tip beside the filter label", async () => {
    renderSamples([pageMock([sampleRow(0, { campaign: null, bd: null })]), PRODUCT_SUMMARY_MOCK]);
    await waitFor(() => expect(document.querySelectorAll("tbody tr")).toHaveLength(1));
    openMoreFilters();
    const tip = document.querySelector(".tk-v1-label-info-row .tk-v1-info-tip");
    const text = tip?.getAttribute("aria-label") ?? "";
    expect(text.split("\n")).toEqual([
      "定邀计划 · 达人名单：用你上传的达人名单创建的定邀计划发出的邀约。",
      "定邀计划 · 搜索达人：由系统搜索达人的定邀计划发出的邀约。",
      "定向邀约 · 手动：在 TK Copilot 里单独发出的定向邀约，包括让 AI 帮你发的，不属于任何定邀计划。",
      "其他定向邀约：在 TikTok 卖家中心或其他服务商软件里发出的定向邀约。",
      "开放合作：达人通过你的开放合作申请的样品。",
      "服务商申样：服务商替达人提交的申样。",
      "买返样品：达人自己下单、之后由你返款的样品。",
      "来源未知：申样进来时无法判断来源。",
      "",
      "来源按达人、商品和佣金推断，个别申样可能归错。",
    ]);
  });
});
