import { isAffiliateDetailNumberField } from "../affiliate-detail-export.js";

/** Columns holding a date, a time, an id or a yes/no: one short line, so the column takes only what it needs. */
const SHORT_VALUE_FIELDS = new Set([
  "DATE",
  "SAMPLE_REVIEW_ACTION_AT",
  "SAMPLE_SHIPPED_DATE",
  "SAMPLE_ORDER_ID",
  "TRACKING_ID",
  "SAMPLE_HAS_SHIPMENT",
  "SAMPLE_HAS_CONTENT",
  "SAMPLE_HAS_POST_APPLICATION_ORDER",
  "ORDER_DATE",
  "ORDER_ID",
  "CONTENT_ID",
]);

/**
 * The table column helper (Design System README 6.6) of a detail column: compared numbers sit at
 * the end, short single-line values shrink to their content, other text takes the room left.
 */
export function affiliateDetailCellClass(key: string): string | undefined {
  if (isAffiliateDetailNumberField(key)) return "tk-v1-table-cell-numeric";
  if (SHORT_VALUE_FIELDS.has(key)) return "tk-v1-table-cell-shrink";
  return undefined;
}
