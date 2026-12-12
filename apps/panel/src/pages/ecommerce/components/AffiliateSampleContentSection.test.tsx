// @vitest-environment jsdom
import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { AFFILIATE_RELATIONSHIP_CONTENTS_QUERY } from "../../../api/shops-queries.js";
import { AffiliateSampleContentSection } from "./AffiliateSampleContentSection.js";
import { tooltipTextOf } from "../../../../test/tooltip-text.js";

function post(id: number, patch: Record<string, unknown> = {}) {
  return {
    __typename: "AffiliateSampleContent",
    id: `content-${id}`,
    shopId: "1",
    sampleApplicationRecordId: "sample-1",
    platformContentId: `video-${id}`,
    productId: "product-1",
    contentFormat: "VIDEO",
    contentCreatedAt: `2026-09-${String(30 - id).padStart(2, "0")}T12:00:00.000Z`,
    tiktokUrl: `https://www.tiktok.com/@a/video/${id}`,
    coverImageUrl: `https://img.example/${id}.jpg`,
    description: null,
    viewCount: 100 + id,
    likeCount: 1,
    commentCount: 0,
    paidOrderCount: 0,
    lastLookupObservedAt: "2026-12-08T05:44:00.000Z",
    ...patch,
  };
}

const asContents = (rows: unknown[]) => rows as GQL.AffiliateSampleContent[];
const shipped = { sampleWorkStatus: GQL.SampleWorkStatus.Fulfilled };

function renderSection(
  ui: ReactNode,
  mocks: ConstructorParameters<typeof MockedProvider>[0]["mocks"] = [],
) {
  return render(<MockedProvider mocks={mocks}>{ui}</MockedProvider>);
}

function contentsMock(
  items: unknown[],
  extra: { hasMore?: boolean; nextCursor?: string | null } = {},
  cursor?: string,
) {
  const input: Record<string, unknown> = {
    creatorRelationshipId: "creator-1",
    sampleApplicationRecordId: "sample-1",
    limit: 50,
  };
  return {
    request: {
      query: AFFILIATE_RELATIONSHIP_CONTENTS_QUERY,
      variables: { input: cursor ? { ...input, cursor } : input },
    },
    result: {
      data: {
        affiliateRelationshipContents: {
          __typename: "AffiliateRelationshipContentPage",
          items,
          productSummaries: [],
          hasMore: extra.hasMore ?? false,
          nextCursor: extra.nextCursor ?? null,
        },
      },
    },
  };
}

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});
afterEach(cleanup);

describe("AffiliateSampleContentSection", () => {
  const nine = Array.from({ length: 9 }, (_, index) => post(index + 1));

  it("shows the newest four as tiles plus one +N tile for the rest", () => {
    renderSection(
      <AffiliateSampleContentSection
        sample={{ id: "sample-1", observedContentCount: 9, ...shipped }}
        creatorRelationshipId="creator-1"
        previews={asContents(nine.slice(0, 4))}
      />,
    );
    const strip = screen.getByRole("list", { name: "达人发布的内容" });
    expect(within(strip).getAllByRole("link")).toHaveLength(4);
    expect(screen.getByText("· 9 条")).toBeTruthy();
    const more = screen.getByRole("button", { name: "查看全部 9 条内容" });
    expect(more.textContent).toContain("+5");
    expect(more.textContent).toContain("查看全部");
  });

  it("shows no +N tile when every post is already in the strip", () => {
    renderSection(
      <AffiliateSampleContentSection
        sample={{ id: "sample-1", observedContentCount: 3, ...shipped }}
        creatorRelationshipId="creator-1"
        previews={asContents(nine.slice(0, 3))}
      />,
    );
    expect(screen.queryByRole("button", { name: /查看全部/ })).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("unfolds in place with this sample's full list, pages it, and folds back", async () => {
    renderSection(
      <AffiliateSampleContentSection
        sample={{ id: "sample-1", observedContentCount: 9, ...shipped }}
        creatorRelationshipId="creator-1"
        previews={asContents(nine.slice(0, 4))}
      />,
      [
        contentsMock(nine.slice(0, 6), { hasMore: true, nextCursor: "after-6" }),
        contentsMock(nine.slice(6), {}, "after-6"),
      ],
    );
    fireEvent.click(screen.getByRole("button", { name: "查看全部 9 条内容" }));
    await waitFor(() => expect(screen.getAllByRole("link")).toHaveLength(6));
    // The +N tile gives way to "show less".
    expect(screen.queryByRole("button", { name: "查看全部 9 条内容" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "加载更多" }));
    await waitFor(() => expect(screen.getAllByRole("link")).toHaveLength(9));
    expect(screen.queryByRole("button", { name: "加载更多" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "收起" }));
    expect(screen.getAllByRole("link")).toHaveLength(4);
    expect(screen.getByRole("button", { name: "查看全部 9 条内容" })).toBeTruthy();
  });

  it("does not read the full list until the strip is unfolded", () => {
    // A MockedProvider with no mocks would surface an error for any request that is sent.
    renderSection(
      <AffiliateSampleContentSection
        sample={{ id: "sample-1", observedContentCount: 9, ...shipped }}
        creatorRelationshipId="creator-1"
        previews={asContents(nine.slice(0, 4))}
      />,
    );
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText("加载中")).toBeNull();
  });

  it("renders a LIVE as a tile that is not a link, with its badge and the no-replay note", () => {
    renderSection(
      <AffiliateSampleContentSection
        sample={{ id: "sample-1", observedContentCount: 1, ...shipped }}
        creatorRelationshipId="creator-1"
        previews={asContents([
          post(1, { contentFormat: "LIVE", tiktokUrl: null, coverImageUrl: null }),
        ])}
      />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    const live = screen.getByRole("group", { name: /^直播，/ });
    expect(live.textContent).toContain("直播");
    expect(tooltipTextOf(live as HTMLElement)).toBe("TikTok 不提供直播回放链接");
  });

  it("keeps a video TikTok gave no address for as a tile that is not a link", () => {
    renderSection(
      <AffiliateSampleContentSection
        sample={{ id: "sample-1", observedContentCount: 2, ...shipped }}
        creatorRelationshipId="creator-1"
        previews={asContents([post(1, { tiktokUrl: null }), post(2, { contentFormat: null })])}
      />,
    );
    // The second has no format and an address, so it is a video link; the first is plain.
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("group", { name: /^视频，/ })).toBeTruthy();
  });

  describe("when there are no posts", () => {
    const empty = (patch: Record<string, unknown>) => (
      <AffiliateSampleContentSection
        sample={{
          id: "sample-1",
          observedContentCount: 0,
          sampleWorkStatus: GQL.SampleWorkStatus.RequestPendingReview,
          ...patch,
        }}
        creatorRelationshipId="creator-1"
        previews={[]}
      />
    );

    it("says so after shipment", () => {
      const { container } = renderSection(
        empty({ sampleWorkStatus: GQL.SampleWorkStatus.DeliveredAwaitingContent }),
      );
      expect(screen.getByText("还没有内容")).toBeTruthy();
      expect(screen.getByText("达人发布带这件商品的视频或直播后，会显示在这里。")).toBeTruthy();
      expect(container.querySelector(".tk-v1-empty-state-compact")).not.toBeNull();
    });

    it("says so when a tracking number proves shipment", () => {
      renderSection(
        empty({
          sampleWorkStatus: GQL.SampleWorkStatus.ApprovedAwaitingShipment,
          trackingNumber: "YT1",
        }),
      );
      expect(screen.getByText("还没有内容")).toBeTruthy();
    });

    it("shows nothing before shipment", () => {
      const { container } = renderSection(
        empty({ sampleWorkStatus: GQL.SampleWorkStatus.ApprovedAwaitingShipment }),
      );
      expect(container.textContent).toBe("");
    });
  });
});
