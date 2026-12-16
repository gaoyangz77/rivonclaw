import { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";

/**
 * The stored source of a Sample Application (ADR-157), as the seller filters it.
 * Both the workbench Sample tab and the analytics Details tab offer this list;
 * a group option stands for several kinds and sends all of them.
 *
 * The service-provider and refundable kinds are offered only where those
 * Samples can appear (ADR-095 addendum 2026-12-16): never in the workbench,
 * which does not list them, and not in the Details tab of a business developer,
 * who is not shown them.
 */
type Kind = GQL.AffiliateSampleSourceKind;
const K = GQL.AffiliateSampleSourceKind;

/** Option values of the filter. "" is "all sources" (no filter sent). */
export const AFFILIATE_SAMPLE_SOURCE_ALL_CAMPAIGNS = "CAMPAIGN_ALL";

const CAMPAIGN_KINDS: readonly Kind[] = [K.CampaignCreatorList, K.CampaignSearch];

/** Kinds in display order after the campaign group (ADR-159, ADR-163: decided at ingest, never pending). */
const SINGLE_KINDS: readonly Kind[] = [
  K.CampaignCreatorList,
  K.CampaignSearch,
  K.SellerTarget,
  K.OtherTarget,
  K.OpenCollaboration,
  K.Partner,
  K.Refundable,
  K.Unknown,
];

/** Kinds that are not the seller's to work: a service provider's and a refundable Sample. */
const SELLER_UNMANAGED_KINDS: ReadonlySet<Kind> = new Set([K.Partner, K.Refundable]);

export interface AffiliateSampleSourceOfferOptions {
  /** Whether the list offers the service-provider and refundable kinds. */
  includeSellerUnmanaged: boolean;
}

function offeredKinds({ includeSellerUnmanaged }: AffiliateSampleSourceOfferOptions): Kind[] {
  return includeSellerUnmanaged
    ? [...SINGLE_KINDS]
    : SINGLE_KINDS.filter((kind) => !SELLER_UNMANAGED_KINDS.has(kind));
}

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
  offer: AffiliateSampleSourceOfferOptions,
): Array<{ value: string; label: string }> {
  return [
    { value: "", label: t("ecommerce.affiliateWorkspace.sampleSource.filterAll") },
    {
      value: AFFILIATE_SAMPLE_SOURCE_ALL_CAMPAIGNS,
      label: t("ecommerce.affiliateWorkspace.sampleSource.filterCampaignAll"),
    },
    ...offeredKinds(offer).map((kind) => ({
      value: kind,
      label: affiliateSampleSourceKindLabel(t, kind),
    })),
  ];
}

/**
 * The text behind the info tip on the source filter: one line per offered source, in filter
 * order, then a closing note. Lines are separated by line breaks, which the tooltip keeps.
 */
export function affiliateSampleSourceHelp(
  t: TFunction,
  offer: AffiliateSampleSourceOfferOptions,
): string {
  const base = "ecommerce.affiliateWorkspace.sampleSource.help";
  const lines = offeredKinds(offer).map((kind) =>
    t(`${base}.line`, {
      label: affiliateSampleSourceKindLabel(t, kind),
      text: t(`${base}.${kind}`),
    }),
  );
  return `${lines.join("\n")}\n\n${t(`${base}.note`)}`;
}
