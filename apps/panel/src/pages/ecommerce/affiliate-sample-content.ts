import { GQL } from "@rivonclaw/core";

/** Tiles a sample card shows before "view all"; the Backend returns at most this many previews per sample. */
export const SAMPLE_CONTENT_STRIP_LIMIT = 4;

/** Contents per request when a card or the Posts tab loads a full list. */
export const SAMPLE_CONTENT_PAGE_SIZE = 50;

type SampleShipmentFacts = Pick<
  GQL.SampleApplicationRecord,
  "sampleWorkStatus" | "shippedAt" | "deliveredAt" | "trackingNumber"
> & { order?: Pick<GQL.SampleApplicationOrderRecord, "status" | "trackingNumber"> | null };

const SHIPPED_WORK_STATUSES: ReadonlySet<GQL.SampleWorkStatus> = new Set([
  GQL.SampleWorkStatus.ShippedInTransit,
  GQL.SampleWorkStatus.DeliveredAwaitingContent,
  GQL.SampleWorkStatus.ContentObservedReviewing,
  GQL.SampleWorkStatus.Fulfilled,
]);

const SHIPPED_ORDER_STATUSES: ReadonlySet<string> = new Set([
  "PARTIALLY_SHIPPING",
  "IN_TRANSIT",
  "DELIVERED",
  "COMPLETED",
]);

/**
 * Whether the sample has left the warehouse. A shipping or delivery time, a tracking number, an order
 * that is on its way or done, or a work status past shipment each prove it. An approved sample that
 * still awaits shipment, a failed fulfillment with none of those facts, and an expired or cancelled
 * request have not shipped, so no content is expected yet.
 */
export function sampleHasShipped(sample: SampleShipmentFacts): boolean {
  return Boolean(
    sample.shippedAt ||
      sample.deliveredAt ||
      sample.trackingNumber ||
      sample.order?.trackingNumber ||
      (sample.order?.status && SHIPPED_ORDER_STATUSES.has(sample.order.status)) ||
      SHIPPED_WORK_STATUSES.has(sample.sampleWorkStatus),
  );
}

/** A LIVE has no link; everything else is a video-like tile, a link only when TikTok gave an address. */
export function isLiveContent(content: Pick<GQL.AffiliateSampleContent, "contentFormat">): boolean {
  return content.contentFormat === GQL.AffiliateSampleContentFormat.Live;
}

/** The previews of one page grouped by the sample they belong to, keeping their newest-first order. */
export function groupContentPreviewsBySample(
  previews: readonly GQL.AffiliateSampleContent[],
): Map<string, GQL.AffiliateSampleContent[]> {
  const bySample = new Map<string, GQL.AffiliateSampleContent[]>();
  for (const preview of previews) {
    const list = bySample.get(preview.sampleApplicationRecordId);
    if (list) list.push(preview);
    else bySample.set(preview.sampleApplicationRecordId, [preview]);
  }
  return bySample;
}

/** The newest time TikTok was asked about these contents, as an ISO string, or null when none has one. */
export function newestContentLookupAt(
  items: readonly Pick<GQL.AffiliateSampleContent, "lastLookupObservedAt">[],
): string | null {
  let newest: string | null = null;
  let newestMs = Number.NEGATIVE_INFINITY;
  for (const item of items) {
    const value = item.lastLookupObservedAt;
    const ms = value ? Date.parse(value) : Number.NaN;
    if (Number.isFinite(ms) && ms > newestMs) {
      newest = value ?? null;
      newestMs = ms;
    }
  }
  return newest;
}

/** A metric as the Posts views show it: grouped digits, compact from ten thousand, a dash when unknown. */
export function formatContentCount(value: number | null | undefined, locale: string): string {
  if (value == null) return "—";
  return new Intl.NumberFormat(locale, {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: value >= 10000 ? 1 : 0,
  }).format(value);
}

/** Merge a loaded page into earlier ones: items append, products de-duplicate by shop and product. */
export function mergeContentPages(
  previous: GQL.AffiliateRelationshipContentPage,
  next: GQL.AffiliateRelationshipContentPage,
): GQL.AffiliateRelationshipContentPage {
  return {
    ...next,
    items: [...previous.items, ...next.items],
    productSummaries: [
      ...new Map(
        [...previous.productSummaries, ...next.productSummaries].map((entry) => [
          `${entry.shopId}:${entry.product.productId}`,
          entry,
        ]),
      ).values(),
    ],
  };
}
