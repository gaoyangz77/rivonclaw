import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";

import { GQL } from "@rivonclaw/core";
import { useAffiliateAccess } from "../../../hooks/useAffiliateAccess.js";
import { useAffiliateStaffDirectory } from "../../../hooks/useAffiliateStaffDirectory.js";

import {
  CAMPAIGNS_PER_PAGE,
  DEFAULT_CAMPAIGN_SORT_CHOICE,
  campaignPageInput,
  type CampaignSortChoice,
} from "../affiliate-campaign-list-filters.js";
import {
  ALL_TIME_WORKBENCH_FILTER,
  affiliateWorkbenchTimeSelection,
  type AffiliateWorkbenchTimeFilter as CampaignTimeFilter,
} from "../affiliate-workbench-time-filter.js";

import {
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  AFFILIATE_CAMPAIGN_PAGE_QUERY,
  AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY,
} from "../../../api/shops-queries.js";

import {
  CAMPAIGN_STATUS_FILTER_OPTIONS,
  DEFAULT_CAMPAIGN_STATUS_FILTERS,
  NO_CAMPAIGNS,
  NO_SELLER_CONTACT_DEFAULTS,
} from "../affiliate-campaign-view.js";

type Access = ReturnType<typeof useAffiliateAccess>;

/**
 * The Campaign directory: the filters, sort and page of the list, the Backend page read, the
 * whole-portfolio facts and the "created by" directory. Holds only the rows on screen.
 */
export function useCampaignDirectory(access: Access) {
  const [campaignPage, setCampaignPage] = useState(1);
  const [campaignStatusFilters, setCampaignStatusFilters] = useState<GQL.AffiliateCampaignStatus[]>(
    () => [...DEFAULT_CAMPAIGN_STATUS_FILTERS],
  );
  const [campaignStrategyFilter, setCampaignStrategyFilter] = useState<
    GQL.AffiliateCampaignSelectionStrategy | ""
  >("");
  const [campaignCreatorFilter, setCampaignCreatorFilter] = useState("");
  const [campaignTimeFilter, setCampaignTimeFilter] =
    useState<CampaignTimeFilter>(ALL_TIME_WORKBENCH_FILTER);
  const [campaignNeedsAttentionOnly, setCampaignNeedsAttentionOnly] = useState(false);
  const [campaignSortChoice, setCampaignSortChoice] = useState<CampaignSortChoice>(
    DEFAULT_CAMPAIGN_SORT_CHOICE,
  );

  // The Backend filters, sorts and pages the list (`affiliateCampaignPage`); the page holds only
  // the rows on screen. A BD login is scoped by the Backend to its own Creator-list Campaigns and
  // refused any creator or strategy filter, so it sends neither.
  const businessDeveloperViewer = access.kind === GQL.AffiliateViewerKind.BusinessDeveloper;
  const staffViewer = access.kind === GQL.AffiliateViewerKind.Staff;
  // Resolved once per render, so the filter and the query variables read the same instants.
  const campaignTimeSelection = affiliateWorkbenchTimeSelection(campaignTimeFilter);
  const campaignPageQuery = useQuery<{ affiliateCampaignPage: GQL.AffiliateCampaignPage }>(
    AFFILIATE_CAMPAIGN_PAGE_QUERY,
    {
      variables: {
        input: campaignPageInput(
          {
            statuses: campaignStatusFilters,
            strategy: campaignStrategyFilter,
            creator: campaignCreatorFilter,
            createdTime: campaignTimeSelection,
            needsAttentionOnly: campaignNeedsAttentionOnly,
            sort: campaignSortChoice,
          },
          campaignPage,
          { businessDeveloperViewer },
        ),
      },
      fetchPolicy: "cache-and-network",
    },
  );
  // Whole-portfolio facts, independent of the list's filters and page: the summary cards, the
  // "no campaigns yet" state and each shop's seller contact email default.
  const portfolioQuery = useQuery<{ affiliateCampaignPortfolio: GQL.AffiliateCampaignPortfolio }>(
    AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY,
    { fetchPolicy: "cache-and-network" },
  );

  // The BDs the "created by" filter can name: a supervisor reads the BD roster, a staff login the
  // directory it may use. A BD login has no such filter.
  const businessDevelopersQuery = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
    skip: businessDeveloperViewer || staffViewer,
  });
  const staffDirectory = useAffiliateStaffDirectory(access);
  const campaignPageData = campaignPageQuery.data?.affiliateCampaignPage;
  const visibleCampaigns = campaignPageData?.items ?? NO_CAMPAIGNS;
  const campaignTotalCount = campaignPageData?.totalCount ?? 0;
  const campaignPageCount = Math.max(1, Math.ceil(campaignTotalCount / CAMPAIGNS_PER_PAGE));
  const campaignPortfolio = portfolioQuery.data?.affiliateCampaignPortfolio;
  const campaignPortfolioTotal = campaignPortfolio?.totalCount ?? 0;
  const sellerContactDefaults =
    campaignPortfolio?.sellerContactDefaults ?? NO_SELLER_CONTACT_DEFAULTS;

  // Any filter or sort change shows the first page of the new result.
  const changeCampaignFilter = (apply: () => void) => {
    apply();
    setCampaignPage(1);
  };
  const campaignFiltersAreDefault =
    campaignStatusFilters.length === DEFAULT_CAMPAIGN_STATUS_FILTERS.length &&
    DEFAULT_CAMPAIGN_STATUS_FILTERS.every((status) => campaignStatusFilters.includes(status)) &&
    campaignStrategyFilter === "" &&
    campaignCreatorFilter === "" &&
    campaignTimeFilter.preset === "ALL" &&
    !campaignNeedsAttentionOnly &&
    campaignSortChoice === DEFAULT_CAMPAIGN_SORT_CHOICE;
  const resetCampaignFilters = () =>
    changeCampaignFilter(() => {
      setCampaignStatusFilters([...DEFAULT_CAMPAIGN_STATUS_FILTERS]);
      setCampaignStrategyFilter("");
      setCampaignCreatorFilter("");
      setCampaignTimeFilter(ALL_TIME_WORKBENCH_FILTER);
      setCampaignNeedsAttentionOnly(false);
      setCampaignSortChoice(DEFAULT_CAMPAIGN_SORT_CHOICE);
    });

  const toggleCampaignStatusFilter = (status: GQL.AffiliateCampaignStatus) => {
    setCampaignPage(1);
    setCampaignStatusFilters((current) => {
      if (current.includes(status)) {
        return current.length === 1
          ? current
          : current.filter((selectedStatus) => selectedStatus !== status);
      }
      const next = new Set([...current, status]);
      return CAMPAIGN_STATUS_FILTER_OPTIONS.filter((option) => next.has(option));
    });
  };

  // After a delete leaves the current page past the end, step back to the last page. Only a
  // finished read counts: while a new page loads, the total is not known yet.
  useEffect(() => {
    if (!campaignPageData || campaignPageQuery.loading) return;
    setCampaignPage((currentPage) => Math.min(currentPage, campaignPageCount));
  }, [campaignPageCount, campaignPageData, campaignPageQuery.loading]);

  return {
    campaignPage,
    setCampaignPage,
    campaignStatusFilters,
    setCampaignStatusFilters,
    campaignStrategyFilter,
    setCampaignStrategyFilter,
    campaignCreatorFilter,
    setCampaignCreatorFilter,
    campaignTimeFilter,
    setCampaignTimeFilter,
    campaignNeedsAttentionOnly,
    setCampaignNeedsAttentionOnly,
    campaignSortChoice,
    setCampaignSortChoice,
    businessDeveloperViewer,
    staffViewer,
    campaignTimeSelection,
    campaignPageQuery,
    portfolioQuery,
    businessDevelopersQuery,
    staffDirectory,
    campaignPageData,
    visibleCampaigns,
    campaignTotalCount,
    campaignPageCount,
    campaignPortfolio,
    campaignPortfolioTotal,
    sellerContactDefaults,
    changeCampaignFilter,
    campaignFiltersAreDefault,
    resetCampaignFilters,
    toggleCampaignStatusFilter,
  };
}

export type CampaignDirectory = ReturnType<typeof useCampaignDirectory>;
