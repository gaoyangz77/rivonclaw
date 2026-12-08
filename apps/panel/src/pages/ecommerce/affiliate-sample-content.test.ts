import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  formatContentCount,
  groupContentPreviewsBySample,
  mergeContentPages,
  newestContentLookupAt,
  sampleHasShipped,
} from "./affiliate-sample-content.js";

const status = GQL.SampleWorkStatus;
const sample = (patch: Record<string, unknown> = {}) =>
  ({ sampleWorkStatus: status.RequestPendingReview, ...patch }) as Parameters<
    typeof sampleHasShipped
  >[0];

describe("sampleHasShipped", () => {
  it.each([
    status.RequestPendingReview,
    status.RequestPendingPartnerReview,
    status.ApprovedAwaitingShipment,
    status.Cancelled,
    status.Expired,
    status.FulfillmentFailed,
    status.PlatformStatusUnknown,
  ])("is false for %s with no shipping fact", (workStatus) => {
    expect(sampleHasShipped(sample({ sampleWorkStatus: workStatus }))).toBe(false);
  });

  it.each([
    status.ShippedInTransit,
    status.DeliveredAwaitingContent,
    status.ContentObservedReviewing,
    status.Fulfilled,
  ])("is true once the work status is %s", (workStatus) => {
    expect(sampleHasShipped(sample({ sampleWorkStatus: workStatus }))).toBe(true);
  });

  it.each([
    ["a shipping time", { shippedAt: "2026-09-17T00:00:00Z" }],
    ["a delivery time", { deliveredAt: "2026-09-20T00:00:00Z" }],
    ["a tracking number", { trackingNumber: "YT1" }],
    ["an order tracking number", { order: { trackingNumber: "YT2" } }],
    ["an order on its way", { order: { status: "IN_TRANSIT" } }],
  ])("is true with %s even while the work status lags", (_name, patch) => {
    expect(
      sampleHasShipped(sample({ sampleWorkStatus: status.ApprovedAwaitingShipment, ...patch })),
    ).toBe(true);
  });

  it("is false for an order that is still waiting to be shipped", () => {
    expect(
      sampleHasShipped(
        sample({ sampleWorkStatus: status.ApprovedAwaitingShipment, order: { status: "AWAITING_SHIPMENT" } }),
      ),
    ).toBe(false);
  });
});

const content = (id: string, patch: Record<string, unknown> = {}) =>
  ({ id, sampleApplicationRecordId: "s1", ...patch }) as GQL.AffiliateSampleContent;

describe("content list helpers", () => {
  it("groups previews by sample and keeps their order", () => {
    const grouped = groupContentPreviewsBySample([
      content("a"),
      content("b", { sampleApplicationRecordId: "s2" }),
      content("c"),
    ]);
    expect(grouped.get("s1")?.map((c) => c.id)).toEqual(["a", "c"]);
    expect(grouped.get("s2")?.map((c) => c.id)).toEqual(["b"]);
  });

  it("finds the newest lookup time and ignores missing ones", () => {
    expect(newestContentLookupAt([])).toBeNull();
    expect(newestContentLookupAt([{ lastLookupObservedAt: null }])).toBeNull();
    expect(
      newestContentLookupAt([
        { lastLookupObservedAt: "2026-12-07T10:00:00Z" },
        { lastLookupObservedAt: null },
        { lastLookupObservedAt: "2026-12-08T05:44:00Z" },
      ]),
    ).toBe("2026-12-08T05:44:00Z");
  });

  it("formats counts with grouped digits, compact from ten thousand, and a dash for unknown", () => {
    expect(formatContentCount(1482, "en")).toBe("1,482");
    expect(formatContentCount(12500, "en")).toBe("12.5K");
    expect(formatContentCount(0, "en")).toBe("0");
    expect(formatContentCount(null, "en")).toBe("—");
  });

  it("merges pages: items append, products de-duplicate by shop and product", () => {
    const product = (shopId: string, productId: string) =>
      ({ shopId, product: { productId } }) as GQL.AffiliateRelationshipProductSummary;
    const merged = mergeContentPages(
      { items: [content("a")], productSummaries: [product("1", "p")], hasMore: true, nextCursor: "c" },
      { items: [content("b")], productSummaries: [product("1", "p"), product("2", "p")], hasMore: false, nextCursor: null },
    );
    expect(merged.items.map((c) => c.id)).toEqual(["a", "b"]);
    expect(merged.productSummaries).toHaveLength(2);
    expect(merged.hasMore).toBe(false);
  });
});
