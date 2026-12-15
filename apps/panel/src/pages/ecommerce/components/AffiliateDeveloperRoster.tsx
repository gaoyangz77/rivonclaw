import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { ChevronRightIcon, UserPlusIcon } from "../../../components/icons.js";
import {
  TkBadge,
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkInteractiveTableRow,
  TkLoadingState,
  TkMetric,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkStatGrid,
  TkTableFrame,
  TkText,
  TkVisuallyHidden,
} from "../../../components/design-system/index.js";
import { SHOP_REGIONS } from "../../../lib/affiliate-bd-shop-scope.js";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import {
  filterBarLabels,
  paginationLabels,
  paginationSummary,
} from "../../../lib/pattern-labels.js";
import {
  DEVELOPER_PAGE_SIZE,
  type DeveloperIntakeFilter,
  type useAffiliateDeveloperRoster,
} from "../../../components/affiliate-team/hooks/useAffiliateDeveloperRoster.js";
import { ShopScopeSummary } from "../../../components/ecommerce/ShopScopeSummary.js";
import { ChannelCount } from "../../../components/affiliate-team/AffiliateDeveloperChannels.js";
import { AffiliateSearchCampaignsBulkActions } from "../../../components/affiliate-team/AffiliateSearchCampaignsBulkActions.js";

type Roster = ReturnType<typeof useAffiliateDeveloperRoster>;

/**
 * The team operations tab, a list page: the numbers of the team over one panel with the BD table
 * (header, filter bar, table, pagination). Opening a row opens that BD's detail
 * (`AffiliateDeveloperDetailModal`).
 */
export function AffiliateDeveloperRoster({
  overview,
  list,
  protectedCreatorCount,
  appliedProtectionCount,
}: {
  overview: Roster["overview"];
  list: Roster["list"];
  /** The protected Creator counts the overview shows; read from the protection directory's query. */
  protectedCreatorCount: number;
  appliedProtectionCount: number;
}) {
  const { t } = useTranslation();
  const { onboardingComplete, activeDeveloperCount, totalChannelCount, unassignedChannelCount } =
    overview;
  const {
    developerSearch,
    setDeveloperSearch,
    showArchivedDevelopers,
    setShowArchivedDevelopers,
    developerRegion,
    setDeveloperRegion,
    developerIntake,
    setDeveloperIntake,
    developerWorkMode,
    setDeveloperWorkMode,
    deferredDeveloperSearch,
    developerSummaries,
    developerTotalCount,
    developerPage,
    setDeveloperPage,
    developerTotalPages,
    developerLoading,
    setShowUnassignedAccounts,
    openDeveloperDetail,
    beginCreateDeveloper,
  } = list;
  const filterLabels = filterBarLabels(t);
  const filtersSet =
    developerSearch !== "" ||
    showArchivedDevelopers ||
    developerRegion !== "" ||
    developerIntake !== "" ||
    developerWorkMode !== "";
  const anyLabel = t("ecommerce.affiliateTeam.filterAny");
  // Anything that narrows the list (the archive toggle only widens it): an empty
  // page then means "no match", not "no developers yet".
  const listNarrowed =
    deferredDeveloperSearch !== "" ||
    developerRegion !== "" ||
    developerIntake !== "" ||
    developerWorkMode !== "";
  return (
    <>
      <TkStatGrid role="group" aria-label={t("ecommerce.affiliateTeam.operationsOverview")}>
        <TkMetric
          label={t("ecommerce.affiliateTeam.setupStatus")}
          value={t(
            onboardingComplete
              ? "ecommerce.affiliateTeam.setupReady"
              : "ecommerce.affiliateTeam.setupRequired",
          )}
        />
        <TkMetric
          label={t("ecommerce.affiliateTeam.humanDevelopers")}
          value={String(activeDeveloperCount)}
        />
        <TkMetric
          label={t("ecommerce.affiliateTeam.connectedChannels")}
          value={String(totalChannelCount)}
          note={t("ecommerce.affiliateTeam.unassignedChannels", {
            count: unassignedChannelCount,
          })}
        />
        <TkMetric
          label={t("ecommerce.affiliateTeam.protectedCreators")}
          value={String(protectedCreatorCount)}
          note={t("ecommerce.affiliateTeam.appliedProtections", {
            count: appliedProtectionCount,
          })}
        />
      </TkStatGrid>

      <TkPanel padding="none" clip as="section" data-tutorial-id="affiliate-team-responsibilities">
        <TkPanelHeader
          headingLevel={2}
          eyebrow={t("ecommerce.affiliateTeam.responsibilityMap")}
          title={t("ecommerce.affiliateTeam.responsibilityTitle")}
          description={t("ecommerce.affiliateTeam.responsibilityHint", {
            defaultValue: "Review each BD's workload and outreach accounts.",
          })}
          actions={
            <>
              <TkBadge>
                {t("ecommerce.affiliateTeam.ownerCount", { count: developerTotalCount })}
              </TkBadge>
              <AffiliateSearchCampaignsBulkActions />
              <TkButton
                variant="secondary"
                type="button"
                onClick={() => setShowUnassignedAccounts(true)}
                disabled={unassignedChannelCount === 0}
              >
                {t("ecommerce.affiliateTeam.unassignedAccounts", {
                  count: unassignedChannelCount,
                  defaultValue: `Unassigned accounts (${unassignedChannelCount})`,
                })}
              </TkButton>
            </>
          }
        />
        <TkFilterBar
          label={filterLabels.label}
          search={
            <TkField
              type="search"
              width="lg"
              label={t("ecommerce.affiliateTeam.tableSearch", { defaultValue: "Search BDs" })}
              value={developerSearch}
              onChange={(event) => setDeveloperSearch(event.target.value)}
              placeholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder", {
                defaultValue: "Search by name",
              })}
            />
          }
          filters={[
            <TkChoiceSelect
              key="region"
              label={t("ecommerce.affiliateTeam.regions")}
              width="md"
              value={developerRegion}
              onChange={(value) => setDeveloperRegion(value as GQL.ShopRegion | "")}
              options={[
                { value: "", label: t("ecommerce.affiliateTeam.allRegions") },
                ...SHOP_REGIONS.map((region) => ({
                  value: region,
                  label: formatShopRegionLabel(region, t),
                })),
              ]}
              searchable
            />,
            <TkChoiceSelect
              key="intake"
              label={t("ecommerce.affiliateTeam.acceptingCreators")}
              width="sm"
              value={developerIntake}
              onChange={(value) => setDeveloperIntake(value as DeveloperIntakeFilter)}
              options={[
                { value: "", label: anyLabel },
                { value: "ACCEPTING", label: t("ecommerce.affiliateTeam.acceptingStatus") },
                { value: "PAUSED", label: t("ecommerce.affiliateTeam.pausedStatus") },
              ]}
            />,
            <TkChoiceSelect
              key="workMode"
              label={t("ecommerce.affiliateTeam.workMode")}
              width="md"
              value={developerWorkMode}
              onChange={(value) =>
                setDeveloperWorkMode(value as GQL.AffiliateAgentAssistanceMode | "")
              }
              options={[
                { value: "", label: anyLabel },
                {
                  value: GQL.AffiliateAgentAssistanceMode.AiAssisted,
                  label: t("ecommerce.affiliateTeam.aiAssisted"),
                },
                {
                  value: GQL.AffiliateAgentAssistanceMode.HumanOnly,
                  label: t("ecommerce.affiliateTeam.humanOnly"),
                },
              ]}
            />,
          ]}
          // The bar shows three filters in its row; the archive toggle is the least used.
          moreFilters={{
            label: filterLabels.more,
            activeCount: showArchivedDevelopers ? 1 : 0,
            content: (
              <TkCheckbox
                label={t("ecommerce.affiliateTeam.showArchived", {
                  defaultValue: "Show archived",
                })}
                checked={showArchivedDevelopers}
                onChange={setShowArchivedDevelopers}
              />
            ),
          }}
          reset={{
            label: filterLabels.reset,
            disabled: !filtersSet,
            onClick: () => {
              setDeveloperSearch("");
              setShowArchivedDevelopers(false);
              setDeveloperRegion("");
              setDeveloperIntake("");
              setDeveloperWorkMode("");
            },
          }}
        />

        {developerSummaries.length > 0 ? (
          <>
            <TkTableFrame variant="embedded">
              <table className="affiliate-wide-table">
                <thead>
                  <tr>
                    <th>{t("ecommerce.affiliateTeam.businessDeveloper")}</th>
                    <th>{t("ecommerce.affiliateTeam.workMode")}</th>
                    <th className="tk-v1-table-cell-numeric">
                      {t("ecommerce.affiliateTeam.managedCreators", {
                        defaultValue: "Creators",
                      })}
                    </th>
                    <th className="tk-v1-table-cell-numeric">WhatsApp</th>
                    <th className="tk-v1-table-cell-numeric">Outlook</th>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateTeam.acceptingCreators")}
                    </th>
                    <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                      <TkVisuallyHidden>
                        {t("common.actions", { defaultValue: "Actions" })}
                      </TkVisuallyHidden>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {developerSummaries.map((summary) => {
                    const developer = summary.developer;
                    const accepting = developer.acceptingCreators && !developer.archivedAt;
                    return (
                      <TkInteractiveTableRow
                        key={developer.id}
                        data-tutorial-id="affiliate-team-developer"
                        onActivate={() => openDeveloperDetail(summary)}
                      >
                        <td>
                          <strong>{developer.displayName}</strong>
                          {developer.profileStatus ===
                            GQL.AffiliateBusinessDeveloperProfileStatus.NeedsConfiguration && (
                            <>
                              {" "}
                              <TkBadge tone="warning">
                                {t("ecommerce.affiliateTeam.profileNeedsConfiguration")}
                              </TkBadge>
                            </>
                          )}
                          <br />
                          <TkText tone="muted" size="supporting">
                            <ShopScopeSummary
                              regions={developer.regions}
                              shopIds={developer.shopIds}
                            />
                          </TkText>
                        </td>
                        <td>
                          {developer.agentAssistanceMode ===
                          GQL.AffiliateAgentAssistanceMode.HumanOnly
                            ? t("ecommerce.affiliateTeam.humanOnly")
                            : t("ecommerce.affiliateTeam.aiAssisted")}
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          {summary.creatorRelationshipCount}
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          <ChannelCount
                            total={summary.whatsappAccountCount}
                            unhealthy={summary.unhealthyWhatsappAccountCount}
                          />
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          <ChannelCount
                            total={summary.emailAccountCount}
                            unhealthy={summary.unhealthyEmailAccountCount}
                          />
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          <TkBadge dot tone={accepting ? "success" : "neutral"}>
                            {developer.archivedAt
                              ? t("ecommerce.affiliateTeam.archivedStatus", {
                                  defaultValue: "Archived",
                                })
                              : developer.acceptingCreators
                                ? t("ecommerce.affiliateTeam.acceptingStatus", {
                                    defaultValue: "Accepting",
                                  })
                                : t("ecommerce.affiliateTeam.pausedStatus", {
                                    defaultValue: "Paused",
                                  })}
                          </TkBadge>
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
            <TkPanelFooter>
              <TkPagination
                {...paginationLabels(t)}
                summary={paginationSummary(t, {
                  page: developerPage + 1,
                  pageSize: DEVELOPER_PAGE_SIZE,
                  shown: developerSummaries.length,
                  total: developerTotalCount,
                })}
                page={developerPage + 1}
                pageCount={developerTotalPages}
                onPageChange={(page) => setDeveloperPage(page - 1)}
                loading={developerLoading}
              />
            </TkPanelFooter>
          </>
        ) : (
          <TkPanelBody>
            {developerLoading ? (
              <TkLoadingState label={t("common.loading")} />
            ) : (
              <TkEmptyState
                icon={<UserPlusIcon />}
                title={
                  listNarrowed
                    ? t("ecommerce.affiliateTeam.noSearchResults", {
                        defaultValue: "No matching business developers",
                      })
                    : t("ecommerce.affiliateTeam.emptyDevelopersTitle")
                }
                description={
                  listNarrowed
                    ? t("ecommerce.affiliateTeam.noSearchResultsHint", {
                        defaultValue: "Try a different name or change the filters.",
                      })
                    : t("ecommerce.affiliateTeam.emptyDevelopersHint")
                }
                action={
                  listNarrowed ? undefined : (
                    <TkButton
                      variant="primary"
                      leadingIcon={<UserPlusIcon />}
                      type="button"
                      onClick={beginCreateDeveloper}
                    >
                      {t("ecommerce.affiliateTeam.addDeveloper")}
                    </TkButton>
                  )
                }
              />
            )}
          </TkPanelBody>
        )}
      </TkPanel>
    </>
  );
}
