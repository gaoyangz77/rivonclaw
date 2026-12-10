import { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";

/**
 * The stored source of a Sample Application (ADR-157), as the seller filters it.
 * Both the workbench Sample tab and the analytics Details tab offer the same
 * list; a group option stands for several kinds and sends all of them.
 */
type Kind = GQL.AffiliateSampleSourceKind;
const K = GQL.AffiliateSampleSourceKind;

/** Option values of the filter. "" is "all sources" (no filter sent). */
export const AFFILIATE_SAMPLE_SOURCE_ALL_CAMPAIGNS = "CAMPAIGN_ALL";

const CAMPAIGN_KINDS: readonly Kind[] = [K.CampaignCreatorList, K.CampaignSearch];

/**
 * Kinds in display order after the campaign group. CHECKING is not offered:
 * since ADR-159 the source is decided at ingest, and the kind only survives on
 * records the rule-version-2 backfill has not reached yet (it still renders
 * through `affiliateSampleSourceKindLabel`).
 */
const SINGLE_KINDS: readonly Kind[] = [
  K.CampaignCreatorList,
  K.CampaignSearch,
  K.SellerTarget,
  K.NotTarget,
  K.Partner,
  K.Refundable,
  K.Unknown,
];

/** The kinds a filter option sends; empty for "all sources". */
export function affiliateSampleSourceKinds(value: string): Kind[] {
  if (value === AFFILIATE_SAMPLE_SOURCE_ALL_CAMPAIGNS) return [...CAMPAIGN_KINDS];
  return SINGLE_KINDS.includes(value as Kind) ? [value as Kind] : [];
}

/** One kind in the seller's words; an unknown future kind stays readable. */
export function affiliateSampleSourceKindLabel(t: TFunction, kind: string): string {
  return t(`ecommerce.affiliateWorkspace.sampleSource.kinds.${kind}`, { defaultValue: kind });
}

export function affiliateSampleSourceSelectOptions(
  t: TFunction,
): Array<{ value: string; label: string }> {
  return [
    { value: "", label: t("ecommerce.affiliateWorkspace.sampleSource.filterAll") },
    {
      value: AFFILIATE_SAMPLE_SOURCE_ALL_CAMPAIGNS,
      label: t("ecommerce.affiliateWorkspace.sampleSource.filterCampaignAll"),
    },
    ...SINGLE_KINDS.map((kind) => ({
      value: kind,
      label: affiliateSampleSourceKindLabel(t, kind),
    })),
  ];
}
