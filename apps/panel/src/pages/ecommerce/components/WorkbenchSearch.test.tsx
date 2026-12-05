import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import i18n from "../../../i18n/index.js";
import { ToastProvider } from "../../../components/Toast.js";
import {
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  AFFILIATE_WORKBENCH_PENDING_CONVERSATION_PAGE_QUERY,
} from "../../../api/shops-queries.js";
import { AffiliateWorkbenchEntityTabs } from "./AffiliateWorkbenchEntityTabs.js";

vi.mock("../../../components/ecommerce/ProductFilter.js", () => ({
  ProductFilter: ({
    onChange,
  }: {
    onChange: (value: Array<{ shopId: string; productId: string }>) => void;
  }) => (
    <button onClick={() => onChange([{ shopId: "shop-1", productId: "product-1" }])}>
      Choose product
    </button>
  ),
}));
vi.mock("./MerchantPidFilter.js", () => ({
  MerchantPidFilter: ({ onChange }: { onChange: (value: unknown) => void }) => (
    <button
      onClick={() =>
        onChange({ id: "knowledge-1", merchantPid: "BLENDER-1", name: "Blender", bindingCount: 2 })
      }
    >
      Choose internal code
    </button>
  ),
}));
beforeEach(async () => {
  await i18n.changeLanguage("zh");
});
afterEach(cleanup);

/** BD, protection and product sit behind the filter bar's "more filters" toggle. */
function openMoreFilters() {
  const toggle = screen.getByRole("button", {
    name: new RegExp(`^${i18n.t("patternParts.filters.more")}`),
  });
  if (toggle.getAttribute("aria-expanded") !== "true") fireEvent.click(toggle);
}

it.each(["SAMPLES", "MESSAGES"] as const)(
  "sends creator search on %s first/next pages and resets on clear",
  async (tab) => {
    const samples = tab === "SAMPLES";
    const query = samples
      ? AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY
      : AFFILIATE_WORKBENCH_PENDING_CONVERSATION_PAGE_QUERY;
    const field = samples
      ? "affiliateWorkbenchSamplePage"
      : "affiliateWorkbenchPendingConversationPage";
    const base = {
      shopId: null,
      businessDeveloperId: null,
      protected: null,
      sortOrder: "ASC",
      limit: 25,
      ...(samples
        ? { statusFilter: "PENDING_REVIEW", sortBy: "REVIEW_DEADLINE" }
        : { channel: null }),
    };
    const counts = samples
      ? { openCount: 0, expiringSoonCount: 0 }
      : {
          totalCount: 0,
          platformCount: 0,
          whatsappCount: 0,
          emailCount: 0,
          waitingOver24hCount: 0,
        };
    const selections = samples ? { products: [{ shopId: "shop-1", productId: "product-1" }] } : {};
    const steps = [
      { input: { ...base, cursor: null }, nextCursor: "initial" },
      { input: { ...base, cursor: null, creatorSearch: "@alice" }, nextCursor: "alice" },
      ...(samples
        ? [
            {
              input: { ...base, cursor: null, creatorSearch: "@alice", ...selections },
              nextCursor: "alice-product",
            },
          ]
        : []),
      {
        input: {
          ...base,
          cursor: samples ? "alice-product" : "alice",
          creatorSearch: "@alice",
          ...selections,
        },
        nextCursor: null,
      },
      { input: { ...base, cursor: null, ...selections }, nextCursor: null },
    ];
    const results = steps.map((step) =>
      vi.fn(() => ({
        data: {
          [field]: {
            items: [],
            nextCursor: step.nextCursor,
            hasMore: !!step.nextCursor,
            ...counts,
          },
        },
      })),
    );
    render(
      <MockedProvider
        mocks={steps.map((step, i) => ({
          request: { query, variables: { input: step.input } },
          result: results[i],
          delay: 0,
        }))}
      >
        <ToastProvider>
          <AffiliateWorkbenchEntityTabs
            tab={tab}
            selectedShopIds={null}
            shops={[{ id: "shop-1", alias: "MXTK-02", shopName: "Windboss Mexico" }]}
            onSelectShops={vi.fn()}
            businessDeveloperOptions={[]}
            selectedBusinessDeveloperId=""
            onSelectBusinessDeveloper={vi.fn()}
            refreshRevision={0}
            onOpen={vi.fn()}
          />
        </ToastProvider>
      </MockedProvider>,
    );
    await waitFor(() => expect(results[0]).toHaveBeenCalledOnce());
    openMoreFilters();
    for (const key of [
      "ecommerce.affiliateWorkspace.workbench.protectionFilter",
      "ecommerce.affiliateWorkspace.businessDeveloperFilter",
      "ecommerce.affiliateWorkspace.workbench.creatorSearch",
      ...(samples
        ? [
            "ecommerce.affiliateWorkspace.workbench.colShop",
            "ecommerce.affiliateWorkspace.workbench.colStatus",
            "ecommerce.affiliateWorkspace.workbench.colProduct",
          ]
        : ["ecommerce.affiliateWorkspace.workbench.colChannelSource"]),
    ]) {
      const label = screen.getByText(i18n.t(key));
      expect(label.classList.contains("tk-v1-label")).toBe(true);
      expect(label.classList.contains("tk-v1-label-hidden")).toBe(false);
    }
    expect(document.querySelector("select")).toBeNull();
    if (samples) {
      fireEvent.click(
        screen.getByRole("button", {
          name: i18n.t("ecommerce.affiliateWorkspace.workbench.colShop"),
        }),
      );
      fireEvent.change(screen.getByPlaceholderText(i18n.t("common.searchShops")), {
        target: { value: "Windboss Mexico" },
      });
      expect(screen.getByText("MXTK-02")).toBeTruthy();
      fireEvent.keyDown(document, { key: "Escape" });
    }
    // Search, refresh and the submit button all live in the one filter bar.
    const filterBar = screen
      .getByRole("searchbox", { name: "搜索达人" })
      .closest('[role="search"]');
    expect(filterBar).not.toBeNull();
    const submitLabel = i18n.t("patternParts.filters.search");
    expect(filterBar?.contains(screen.getByRole("button", { name: submitLabel }))).toBe(true);
    expect(filterBar?.contains(screen.getByRole("button", { name: "刷新" }))).toBe(true);
    fireEvent.change(screen.getByRole("searchbox", { name: "搜索达人" }), {
      target: { value: " @alice " },
    });
    expect(results[1]).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: submitLabel }));
    await waitFor(() => expect(results[1]).toHaveBeenCalledOnce());
    if (samples) {
      fireEvent.click(screen.getByText("Choose product"));
      await waitFor(() => expect(results[2]).toHaveBeenCalledOnce());
    } else expect(screen.queryByText("Choose product")).toBeNull();
    fireEvent.click(
      screen.getByRole("button", {
        name: i18n.t("ecommerce.affiliateWorkspace.workbench.loadMore"),
      }),
    );
    await waitFor(() => expect(results.at(-2)).toHaveBeenCalledOnce());
    // Emptying the field applies an empty search at once.
    fireEvent.change(screen.getByRole("searchbox", { name: "搜索达人" }), {
      target: { value: "" },
    });
    await waitFor(() => expect(results.at(-1)).toHaveBeenCalledOnce());
  },
);

it("passes selected Product Knowledge to both the first and next sample pages", async () => {
  const base = {
    shopId: null,
    businessDeveloperId: null,
    protected: null,
    statusFilter: "PENDING_REVIEW",
    sortBy: "REVIEW_DEADLINE",
    sortOrder: "ASC",
    limit: 25,
  };
  const initial = vi.fn(() => ({
    data: {
      affiliateWorkbenchSamplePage: {
        items: [],
        hasMore: false,
        nextCursor: null,
        openCount: 0,
        expiringSoonCount: 0,
      },
    },
  }));
  const filtered = vi.fn(() => ({
    data: {
      affiliateWorkbenchSamplePage: {
        items: [],
        hasMore: true,
        nextCursor: "next",
        openCount: 1,
        expiringSoonCount: 0,
      },
    },
  }));
  const next = vi.fn(() => ({
    data: {
      affiliateWorkbenchSamplePage: {
        items: [],
        hasMore: false,
        nextCursor: null,
        openCount: 1,
        expiringSoonCount: 0,
      },
    },
  }));
  render(
    <MockedProvider
      mocks={[
        {
          request: {
            query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
            variables: { input: { ...base, cursor: null } },
          },
          result: initial,
        },
        {
          request: {
            query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
            variables: { input: { ...base, productKnowledgeId: "knowledge-1", cursor: null } },
          },
          result: filtered,
        },
        {
          request: {
            query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
            variables: { input: { ...base, productKnowledgeId: "knowledge-1", cursor: "next" } },
          },
          result: next,
        },
      ]}
    >
      <ToastProvider>
        <AffiliateWorkbenchEntityTabs
          tab="SAMPLES"
          selectedShopIds={null}
          shops={[]}
          onSelectShops={vi.fn()}
          businessDeveloperOptions={[]}
          selectedBusinessDeveloperId=""
          onSelectBusinessDeveloper={vi.fn()}
          refreshRevision={0}
          onOpen={vi.fn()}
        />
      </ToastProvider>
    </MockedProvider>,
  );
  await waitFor(() => expect(initial).toHaveBeenCalledOnce());
  openMoreFilters();
  fireEvent.click(screen.getByRole("radio", { name: "内部编号" }));
  fireEvent.click(screen.getByText("Choose internal code"));
  await waitFor(() => expect(filtered).toHaveBeenCalledOnce());
  fireEvent.click(
    screen.getByRole("button", { name: i18n.t("ecommerce.affiliateWorkspace.workbench.loadMore") }),
  );
  await waitFor(() => expect(next).toHaveBeenCalledOnce());
});
