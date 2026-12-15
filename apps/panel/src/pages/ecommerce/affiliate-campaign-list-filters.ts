import { GQL } from "@rivonclaw/core";
import {
  affiliateWorkbenchTimeBounds,
  type AffiliateWorkbenchTimeSelection,
} from "./affiliate-workbench-time-filter.js";

/**
 * What the Campaign list page asks the Backend for (`affiliateCampaignPage`): the filters, the
 * sort and the offset of one page. The Backend filters, sorts and counts, so the page never
 * holds the whole portfolio.
 */

export const CAMPAIGNS_PER_PAGE = 20;

/** The "created by" choice that stands for Campaigns no Business Developer created. */
export const CAMPAIGN_CREATOR_ADMIN_VALUE = "__ADMIN__";

export type CampaignSortChoice = "UPDATED_DESC" | "CREATED_DESC" | "CREATED_ASC";

export const DEFAULT_CAMPAIGN_SORT_CHOICE: CampaignSortChoice = "UPDATED_DESC";

export const CAMPAIGN_SORT_CHOICES: readonly CampaignSortChoice[] = [
  "UPDATED_DESC",
  "CREATED_DESC",
  "CREATED_ASC",
];

export const CAMPAIGN_SORT_INPUT: Record<
  CampaignSortChoice,
  { sortBy: GQL.AffiliateCampaignSortKey; sortOrder: GQL.EcomSortOrder }
> = {
  UPDATED_DESC: {
    sortBy: GQL.AffiliateCampaignSortKey.UpdatedAt,
    sortOrder: GQL.EcomSortOrder.Desc,
  },
  CREATED_DESC: {
    sortBy: GQL.AffiliateCampaignSortKey.CreatedAt,
    sortOrder: GQL.EcomSortOrder.Desc,
  },
  CREATED_ASC: {
    sortBy: GQL.AffiliateCampaignSortKey.CreatedAt,
    sortOrder: GQL.EcomSortOrder.Asc,
  },
};

export interface CampaignListFilters {
  statuses: readonly GQL.AffiliateCampaignStatus[];
  /** Empty means every strategy. */
  strategy: GQL.AffiliateCampaignSelectionStrategy | "";
  /** Empty means everyone; {@link CAMPAIGN_CREATOR_ADMIN_VALUE} or a Business Developer id. */
  creator: string;
  createdTime: AffiliateWorkbenchTimeSelection;
  /** Keep only Campaigns whose conditions look too strict (the sidebar's attention count). */
  needsAttentionOnly: boolean;
  sort: CampaignSortChoice;
}

/**
 * The page input. A Business Developer login sends neither a creator nor a strategy: the Backend
 * scopes it to its own Creator-list Campaigns and refuses any other creator filter.
 */
export function campaignPageInput(
  filters: CampaignListFilters,
  page: number,
  options: { businessDeveloperViewer: boolean },
): GQL.ReadAffiliateCampaignPageInput {
  const created = affiliateWorkbenchTimeBounds(filters.createdTime);
  const creatorFilter =
    options.businessDeveloperViewer || filters.creator === ""
      ? {}
      : filters.creator === CAMPAIGN_CREATOR_ADMIN_VALUE
        ? { createdByAdmin: true }
        : { createdByBusinessDeveloperIds: [filters.creator] };
  return {
    ...(filters.statuses.length > 0 ? { statuses: [...filters.statuses] } : {}),
    ...(!options.businessDeveloperViewer && filters.strategy
      ? { strategies: [filters.strategy] }
      : {}),
    ...creatorFilter,
    ...(created ? { createdFrom: created.geIso, createdTo: created.ltIso } : {}),
    ...(filters.needsAttentionOnly ? { needsAttentionOnly: true } : {}),
    ...CAMPAIGN_SORT_INPUT[filters.sort],
    offset: (Math.max(1, Math.trunc(page)) - 1) * CAMPAIGNS_PER_PAGE,
    limit: CAMPAIGNS_PER_PAGE,
  };
}

/** The seller contact email a new Campaign for `shopId` starts with, from the portfolio read. */
export function sellerContactDefaultEmail(
  defaults: readonly Pick<GQL.AffiliateCampaignSellerContactDefault, "shopId" | "email">[],
  shopId: string,
): string {
  return defaults.find((entry) => entry.shopId === shopId)?.email.trim() ?? "";
}
