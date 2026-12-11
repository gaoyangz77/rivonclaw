// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../../i18n/index.js";
import { AFFILIATE_RELATIONSHIP_CONTENTS_QUERY } from "../../../api/shops-queries.js";
import { AffiliateCreatorContentsPanel } from "./AffiliateCreatorContentsPanel.js";

vi.mock("../../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({ appSettings: { privacyMode: false } }),
}));

function post(id: number, patch: Record<string, unknown> = {}) {
  return {
    __typename: "AffiliateSampleContent",
    id: `content-${id}`,
    shopId: "1",
    sampleApplicationRecordId: "sample-1",
    platformContentId: `video-${id}`,
    productId: "product-1",
    contentFormat: "VIDEO",
    contentCreatedAt: "2026-09-24T15:59:00.000Z",
    tiktokUrl: `https://www.tiktok.com/@a/video/${id}`,
    coverImageUrl: `https://img.example/${id}.jpg`,
    description: null,
    viewCount: 1482,
    likeCount: 11,
    commentCount: 0,
    paidOrderCount: 0,
    lastLookupObservedAt: "2026-12-08T05:44:00.000Z",
    ...patch,
  };
}

const product = {
  __typename: "AffiliateRelationshipProductSummary",
  shopId: "1",
  product: {
    __typename: "EcomProductSummary",
    productId: "product-1",
    title: "【Black Friday】Windboss Ashwagandha KSM-66",
    coverImage: null,
  },
};

function mock(
  items: unknown[],
  opts: { cursor?: string; hasMore?: boolean; nextCursor?: string; shopId?: string | null } = {},
) {
  const input: Record<string, unknown> = {
    creatorRelationshipId: "creator-1",
    shopId: opts.shopId ?? null,
    limit: 50,
  };
  return {
    request: {
      query: AFFILIATE_RELATIONSHIP_CONTENTS_QUERY,
      variables: { input: opts.cursor ? { ...input, cursor: opts.cursor } : input },
    },
    result: {
      data: {
        affiliateRelationshipContents: {
          __typename: "AffiliateRelationshipContentPage",
          items,
          productSummaries: items.length ? [product] : [],
          hasMore: opts.hasMore ?? false,
          nextCursor: opts.nextCursor ?? null,
        },
      },
    },
  };
}

function view(mocks: unknown[], scopeShopId = "") {
  return render(
    <MockedProvider mocks={mocks as never}>
      <AffiliateCreatorContentsPanel
        creatorRelationshipId="creator-1"
        scopeShopId={scopeShopId}
        scopeKey={`creator-1:${scopeShopId}`}
        shopLabelFor={(shopId) => ({ text: `MXTK-0${shopId}`, sensitive: false })}
      />
    </MockedProvider>,
  );
}

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});
afterEach(cleanup);

describe("AffiliateCreatorContentsPanel", () => {
  it("lists posts with date, shop, product and numbers under each tile, plus the data time", async () => {
    view([
      mock([post(1), post(2, { contentFormat: "LIVE", tiktokUrl: null, coverImageUrl: null })]),
    ]);
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(2));
    expect(screen.getByText("这位达人为你的店铺发布的视频和直播，最新的在前。")).toBeTruthy();
    expect(screen.getByText(/^数据截至 /)).toBeTruthy();
    const first = screen.getAllByRole("listitem")[0];
    expect(within(first).getByText("MXTK-01")).toBeTruthy();
    expect(within(first).getByText("【Black Friday】Windboss Ashwagandha KSM-66")).toBeTruthy();
    expect(within(first).getByText("播放 1,482 · 点赞 11 · 订单 0")).toBeTruthy();
    // The LIVE is a tile that is not a link.
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("group", { name: /^直播，/ })).toBeTruthy();
  });

  it("pages with a load-more button", async () => {
    view([mock([post(1)], { hasMore: true, nextCursor: "c2" }), mock([post(2)], { cursor: "c2" })]);
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "加载更多" }));
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(2));
    expect(screen.queryByRole("button", { name: "加载更多" })).toBeNull();
  });

  it("reads only the scoped shop when the dialog is scoped", async () => {
    view([mock([post(1)], { shopId: "1" })], "1");
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(1));
  });

  it("says there are no posts yet", async () => {
    view([mock([])]);
    await waitFor(() => expect(screen.getByText("还没有内容")).toBeTruthy());
    expect(screen.getByText("达人为你的店铺发布视频或直播后，会显示在这里。")).toBeTruthy();
    expect(screen.queryByText(/^数据截至/)).toBeNull();
  });
});
