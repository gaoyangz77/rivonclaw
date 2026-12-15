import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import { mergeAffiliateStaffDevelopers } from "../../../lib/affiliate-staff-directory.js";
import { campaignCreatorLabel } from "../affiliate-campaign-access.js";

import { ChevronRightIcon } from "../../../components/icons.js";

import { ProductTableCell } from "../../../components/ecommerce/ProductTableCell.js";

import {
  filterBarLabels,
  paginationLabels,
  paginationSummary,
} from "../../../lib/pattern-labels.js";
import {
  TkAlert,
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkCluster,
  TkEmptyState,
  TkFilterBar,
  TkLoadingState,
  TkPagination,
  TkPanelFooter,
  TkInteractiveTableRow,
  TkBadge,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPrivate,
  TkTableFrame,
  TkText,
  TkHoverTip,
  TkInfoTip,
} from "../../../components/design-system/index.js";

import { useEntityStore } from "../../../store/EntityStoreProvider.js";

import {
  CAMPAIGNS_PER_PAGE,
  CAMPAIGN_CREATOR_ADMIN_VALUE,
  CAMPAIGN_SORT_CHOICES,
  DEFAULT_CAMPAIGN_SORT_CHOICE,
  type CampaignSortChoice,
} from "../affiliate-campaign-list-filters.js";

import { AffiliateWorkbenchTimeFilter } from "../components/AffiliateWorkbenchTimeFilter.js";

import {
  CAMPAIGN_SORT_LABEL_KEYS,
  CAMPAIGN_STATUS_FILTER_OPTIONS,
  campaignLeadProductId,
  campaignRuleSummary,
  campaignShopDisplayName,
  campaignStatusLabel,
  campaignStatusTone,
  campaignStrategyLabel,
  formatDateTime,
  formatNumber,
  formatProbability,
} from "../affiliate-campaign-view.js";

import type { CampaignDirectory } from "../hooks/useCampaignDirectory.js";

type PanelShop = ReturnType<typeof useEntityStore>["shops"][number];

/** The Campaign list: the portfolio states, the filter bar, the table and its pagination. */
export function AffiliateCampaignDirectory({
  directory,
  shops,
  isOwner,
  quickstartDone,
  justCreatedCampaignId,
  attentionCount,
  onSelect,
  onCreate,
}: {
  directory: CampaignDirectory;
  shops: readonly PanelShop[];
  isOwner: boolean;
  quickstartDone: boolean;
  justCreatedCampaignId: string | null | undefined;
  /** Campaigns whose conditions look too strict (the sidebar's count); undefined when unread. */
  attentionCount: number | undefined;
  onSelect: (campaignId: string) => void;
  onCreate: (options?: { guided?: boolean }) => void;
}) {
  const { t } = useTranslation();
  const {
    staffViewer,
    staffDirectory,
    businessDevelopersQuery,
    campaignTimeFilter,
    changeCampaignFilter,
    setCampaignTimeFilter,
    campaignNeedsAttentionOnly,
    setCampaignNeedsAttentionOnly,
    campaignTimeSelection,
    campaignSortChoice,
    setCampaignSortChoice,
    campaignPortfolio,
    portfolioQuery,
    campaignPortfolioTotal,
    campaignTotalCount,
    campaignStatusFilters,
    toggleCampaignStatusFilter,
    businessDeveloperViewer,
    campaignStrategyFilter,
    setCampaignStrategyFilter,
    campaignCreatorFilter,
    setCampaignCreatorFilter,
    resetCampaignFilters,
    campaignFiltersAreDefault,
    campaignPageQuery,
    campaignPageData,
    visibleCampaigns,
    campaignPage,
    campaignPageCount,
    setCampaignPage,
  } = directory;
  // Lifetime reach, Campaign-sourced sample applications and approvals of the rows on screen,
  // read with the page (plain query data, not store nodes).
  const outcomeByCampaignId = new Map(
    (campaignPageData?.outcomeTotals ?? []).map((totals) => [totals.campaignId, totals]),
  );
  const campaignStrategyFilterOptions = [
    { value: "", label: t("ecommerce.affiliateCampaign.listFilterAll") },
    ...[
      GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
      GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
      GQL.AffiliateCampaignSelectionStrategy.CreatorList,
    ].map((strategy) => ({ value: strategy, label: campaignStrategyLabel(strategy, t) })),
  ];
  const campaignCreatorDevelopers = staffViewer
    ? mergeAffiliateStaffDevelopers(staffDirectory.teamDevelopers, staffDirectory.regionDevelopers)
    : (businessDevelopersQuery.data?.affiliateBusinessDevelopers ?? [])
        .map((developer) => ({
          id: developer.id,
          displayName: developer.displayName,
          teamName: null,
        }))
        .sort((a, b) => a.displayName.localeCompare(b.displayName));
  const campaignCreatorFilterOptions = [
    { value: "", label: t("ecommerce.affiliateCampaign.listFilterAll") },
    { value: CAMPAIGN_CREATOR_ADMIN_VALUE, label: t("ecommerce.affiliateCampaign.createdByAdmin") },
    ...campaignCreatorDevelopers.map((developer) => ({
      value: developer.id,
      label: developer.displayName,
      description: developer.teamName ?? undefined,
    })),
  ];
  const createdTimeFilter = (
    <AffiliateWorkbenchTimeFilter
      label={t("ecommerce.affiliateCampaign.createdTimeFilter")}
      value={campaignTimeFilter}
      onChange={(next) => changeCampaignFilter(() => setCampaignTimeFilter(next))}
      selection={campaignTimeSelection}
    />
  );
  const campaignSortFilter = (
    <TkChoiceSelect
      label={t("ecommerce.affiliateCampaign.sortLabel")}
      width="sm"
      value={campaignSortChoice}
      onChange={(value) =>
        changeCampaignFilter(() => setCampaignSortChoice(value as CampaignSortChoice))
      }
      options={CAMPAIGN_SORT_CHOICES.map((choice) => ({
        value: choice,
        label: t(CAMPAIGN_SORT_LABEL_KEYS[choice]),
      }))}
    />
  );

  return (
    <>
      {!campaignPortfolio && portfolioQuery.loading ? (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelBody>
            <TkLoadingState label={t("common.loading")} />
          </TkPanelBody>
        </TkPanel>
      ) : !campaignPortfolio && portfolioQuery.error ? (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelBody>
            <TkAlert tone="danger">
              {portfolioQuery.error.message ||
                t("common.operationFailed", { message: t("common.unknown") })}
            </TkAlert>
            <TkCluster>
              <TkButton
                type="button"
                variant="secondary"
                onClick={() => void portfolioQuery.refetch()}
              >
                {t("common.retry")}
              </TkButton>
            </TkCluster>
          </TkPanelBody>
        </TkPanel>
      ) : campaignPortfolioTotal === 0 ? (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelBody>
            <TkEmptyState
              eyebrow={t("ecommerce.affiliateCampaign.emptyLabel")}
              title={t("ecommerce.affiliateCampaign.emptyTitle")}
              description={t("ecommerce.affiliateCampaign.emptyDescription")}
              action={
                <TkCluster>
                  {isOwner && !quickstartDone && (
                    <TkButton
                      type="button"
                      variant="primary"
                      data-testid="affiliate-empty-guided-cta"
                      onClick={() => onCreate({ guided: true })}
                    >
                      {t("onboardingAffiliate.guidedEmptyCta")}
                    </TkButton>
                  )}
                  <TkButton
                    type="button"
                    variant={isOwner && !quickstartDone ? "secondary" : "primary"}
                    onClick={() => onCreate()}
                  >
                    {t("ecommerce.affiliateCampaign.createFirst")}
                  </TkButton>
                </TkCluster>
              }
            />
          </TkPanelBody>
        </TkPanel>
      ) : (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelHeader
            headingLevel={2}
            eyebrow={t("ecommerce.affiliateCampaign.portfolio")}
            title={t("ecommerce.affiliateCampaign.campaignTableTitle")}
            description={t("ecommerce.affiliateCampaign.campaignTableDescription")}
            actions={
              <TkBadge>
                {formatNumber(campaignTotalCount)}{" "}
                {t("ecommerce.affiliateCampaign.campaignCountLabel")}
              </TkBadge>
            }
          />
          <TkFilterBar
            label={filterBarLabels(t).label}
            filters={
              <>
                <div
                  className="tk-v1-field"
                  role="group"
                  aria-labelledby="affiliate-campaign-status-filter-label"
                >
                  <span id="affiliate-campaign-status-filter-label" className="tk-v1-label">
                    {t("ecommerce.affiliateCampaign.statusFilter")}
                  </span>
                  <TkCluster>
                    {CAMPAIGN_STATUS_FILTER_OPTIONS.map((status) => (
                      <TkCheckbox
                        key={status}
                        label={campaignStatusLabel(status, t)}
                        checked={campaignStatusFilters.includes(status)}
                        onChange={() => toggleCampaignStatusFilter(status)}
                      />
                    ))}
                  </TkCluster>
                </div>
                <TkCheckbox
                  label={
                    attentionCount
                      ? t("ecommerce.affiliateCampaign.lowYield.listFilterWithCount", {
                          count: attentionCount,
                        })
                      : t("ecommerce.affiliateCampaign.lowYield.listFilter")
                  }
                  checked={campaignNeedsAttentionOnly}
                  onChange={() =>
                    changeCampaignFilter(() => setCampaignNeedsAttentionOnly((current) => !current))
                  }
                />
                {businessDeveloperViewer ? (
                  createdTimeFilter
                ) : (
                  <>
                    <TkChoiceSelect
                      label={t("ecommerce.affiliateCampaign.selectionBoundary")}
                      width="sm"
                      value={campaignStrategyFilter}
                      onChange={(value) =>
                        changeCampaignFilter(() =>
                          setCampaignStrategyFilter(
                            value as GQL.AffiliateCampaignSelectionStrategy | "",
                          ),
                        )
                      }
                      options={campaignStrategyFilterOptions}
                    />
                    <TkChoiceSelect
                      label={t("ecommerce.affiliateCampaign.createdByLabel")}
                      width="md"
                      searchable
                      searchPlaceholder={t(
                        "ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder",
                      )}
                      value={campaignCreatorFilter}
                      onChange={(value) =>
                        changeCampaignFilter(() => setCampaignCreatorFilter(value))
                      }
                      options={campaignCreatorFilterOptions}
                    />
                  </>
                )}
              </>
            }
            moreFilters={{
              label: filterBarLabels(t).more,
              activeCount: [
                !businessDeveloperViewer && campaignTimeFilter.preset !== "ALL",
                campaignSortChoice !== DEFAULT_CAMPAIGN_SORT_CHOICE,
              ].filter(Boolean).length,
              content: (
                <>
                  {businessDeveloperViewer ? null : createdTimeFilter}
                  {campaignSortFilter}
                </>
              ),
            }}
            reset={{
              label: filterBarLabels(t).reset,
              onClick: resetCampaignFilters,
              disabled: campaignFiltersAreDefault,
            }}
          />
          {campaignPageQuery.error && !campaignPageData ? (
            <TkPanelBody>
              <TkAlert tone="danger">
                {campaignPageQuery.error.message ||
                  t("common.operationFailed", { message: t("common.unknown") })}
              </TkAlert>
              <TkCluster>
                <TkButton
                  type="button"
                  variant="secondary"
                  onClick={() => void campaignPageQuery.refetch()}
                >
                  {t("common.retry")}
                </TkButton>
              </TkCluster>
            </TkPanelBody>
          ) : !campaignPageData ? (
            <TkPanelBody>
              <TkLoadingState label={t("common.loading")} />
            </TkPanelBody>
          ) : visibleCampaigns.length === 0 ? (
            <TkPanelBody>
              <TkEmptyState
                title={t("ecommerce.affiliateCampaign.noCampaignsForFilters")}
                action={
                  <TkButton type="button" variant="secondary" onClick={resetCampaignFilters}>
                    {filterBarLabels(t).reset}
                  </TkButton>
                }
              />
            </TkPanelBody>
          ) : (
            <TkTableFrame variant="embedded">
              <table className="affiliate-campaign-table">
                <thead>
                  <tr>
                    <th className="affiliate-campaign-table-col-campaign">
                      {t("ecommerce.affiliateCampaign.campaign")}
                    </th>
                    <th>{t("ecommerce.affiliateCampaign.shopAndMarket")}</th>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateCampaign.statusLabel")}
                    </th>
                    <th className="tk-v1-table-cell-numeric">
                      {t("ecommerce.affiliateCampaign.dailyTarget")}
                    </th>
                    <th className="tk-v1-table-cell-numeric">
                      {t("ecommerce.affiliateCampaign.listReachedOut")}{" "}
                      <TkInfoTip label={t("ecommerce.affiliateCampaign.listReachedOutHint")} />
                    </th>
                    <th className="tk-v1-table-cell-numeric">
                      {t("ecommerce.affiliateCampaign.listSampleApplications")}{" "}
                      <TkInfoTip label={t("ecommerce.affiliateCampaign.listSampleApplicationsHint")} />
                    </th>
                    <th className="tk-v1-table-cell-numeric">
                      {t("ecommerce.affiliateCampaign.listApprovedSamples")}{" "}
                      <TkInfoTip label={t("ecommerce.affiliateCampaign.listApprovedSamplesHint")} />
                    </th>
                    <th>{t("ecommerce.affiliateCampaign.selectionBoundary")}</th>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateCampaign.createdByLabel")}
                    </th>
                    <th>{t("ecommerce.affiliateCampaign.product")}</th>
                    <th
                      className="tk-v1-table-cell-shrink tk-v1-table-cell-end"
                      aria-label={t("ecommerce.affiliateCampaign.openDetail")}
                    />
                  </tr>
                </thead>
                <tbody>
                  {visibleCampaigns.map((campaign) => {
                    const campaignShop = shops.find((shop) => shop.id === campaign.shopId);
                    const campaignShopLabel = campaignShopDisplayName(
                      campaignShop,
                      campaign.shopId,
                    );
                    const campaignProductTitle = campaign.productSnapshot?.title?.trim() ?? "";
                    const isJustCreated = justCreatedCampaignId === campaign.id;
                    const outcome = outcomeByCampaignId.get(campaign.id);
                    return (
                      <TkInteractiveTableRow
                        key={campaign.id}
                        data-tutorial-id="affiliate-campaign-item"
                        highlighted={isJustCreated}
                        onActivate={() => onSelect(campaign.id)}
                      >
                        <td>
                          <div className="affiliate-quickstart-badge-row">
                            <TkHoverTip as="strong" onlyWhenClipped
                              className="tk-v1-table-record-name affiliate-campaign-table-name"
                              label={campaign.name}
                            >
                              {campaign.name}
                            </TkHoverTip>
                            {campaign.searchYield.needsAttention && (
                              <TkBadge
                                tone="warning"
                                title={t("ecommerce.affiliateCampaign.lowYield.listBadgeTitle")}
                              >
                                {t("ecommerce.affiliateCampaign.lowYield.listBadge")}
                              </TkBadge>
                            )}
                            {isJustCreated && (
                              <TkBadge tone="success">
                                {t("onboardingAffiliate.justCreatedBadge")}
                              </TkBadge>
                            )}
                          </div>
                          <TkText
                            as="div"
                            tone="muted"
                            size="supporting"
                            className="tk-v1-table-cell-shrink"
                          >
                            {t("ecommerce.affiliateCampaign.templateVersion", {
                              version: campaign.templateVersion,
                            })}{" "}
                            ·{" "}
                            {campaignSortChoice === "UPDATED_DESC"
                              ? t("ecommerce.affiliateCampaign.updatedAtLine", {
                                  time: formatDateTime(campaign.updatedAt),
                                })
                              : t("ecommerce.affiliateCampaign.createdAtLine", {
                                  time: formatDateTime(campaign.createdAt),
                                })}
                          </TkText>
                        </td>
                        <td>
                          <TkPrivate
                            as="strong"
                            className="tk-v1-table-record-name affiliate-campaign-table-shop"
                            title={campaignShopLabel.text}
                            sensitive={campaignShopLabel.sensitive}
                          >
                            {campaignShopLabel.text}
                          </TkPrivate>
                          <TkText as="div" tone="muted" size="supporting">
                            {campaign.market}
                          </TkText>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          <TkBadge tone={campaignStatusTone(campaign.status)}>
                            {campaignStatusLabel(campaign.status, t)}
                          </TkBadge>
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          <strong>{formatNumber(campaign.dailyOutreachTarget)}</strong>
                          <TkText as="div" tone="muted" size="supporting">
                            {t("ecommerce.affiliateCampaign.messagesPerDayShort")}
                          </TkText>
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          <strong>{outcome ? formatNumber(outcome.reachedOut) : "—"}</strong>
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          <strong>{outcome ? formatNumber(outcome.sampleApplications) : "—"}</strong>
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          <strong>
                            {outcome ? formatNumber(outcome.approvedSampleApplications) : "—"}
                          </strong>
                          {outcome && outcome.sampleApplications > 0 && (
                            <TkText as="div" tone="muted" size="supporting">
                              {t("ecommerce.affiliateCampaign.listApprovalRate", {
                                rate: formatProbability(
                                  outcome.approvedSampleApplications / outcome.sampleApplications,
                                ),
                              })}
                            </TkText>
                          )}
                        </td>
                        <td className="affiliate-campaign-table-boundary">
                          <strong>
                            {campaignStrategyLabel(campaign.selectionPolicy.strategy, t)}
                          </strong>
                          <TkText as="div" tone="muted" size="supporting">
                            {campaignRuleSummary(campaign, t)}
                          </TkText>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          {campaignCreatorLabel(campaign, t)}
                        </td>
                        <td>
                          <ProductTableCell
                            title={campaignProductTitle}
                            imageUrl={campaign.productSnapshot?.coverImage}
                            skus={campaign.productSnapshot?.sellerSkus}
                            skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                            productId={campaignLeadProductId(campaign)}
                            productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                          />
                        </td>
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                          <ChevronRightIcon />
                        </td>
                      </TkInteractiveTableRow>
                    );
                  })}
                </tbody>
              </table>
            </TkTableFrame>
          )}
          <TkPanelFooter>
            <TkPagination
              {...paginationLabels(t)}
              summary={paginationSummary(t, {
                page: campaignPage,
                pageSize: CAMPAIGNS_PER_PAGE,
                shown: visibleCampaigns.length,
                total: campaignTotalCount,
              })}
              page={campaignPage}
              pageCount={campaignPageCount}
              onPageChange={setCampaignPage}
            />
          </TkPanelFooter>
        </TkPanel>
      )}
    </>
  );
}
