import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  CheckIcon,
  ChevronRightIcon,
  InfoIcon,
  UserIcon,
  UserPlusIcon,
} from "../../../components/icons.js";
import { LoadingSpinner } from "../../../components/LoadingSpinner.js";
import {
  TkButton,
  TkInteractiveTableRow,
  TkTableFrame,
} from "../../../components/design-system/index.js";
import {
  DEVELOPER_PAGE_SIZE,
  type useAffiliateDeveloperRoster,
} from "../hooks/useAffiliateDeveloperRoster.js";
import { AffiliateBusinessDeveloperShopScopeSummary } from "./AffiliateBusinessDeveloperShopScopeSummary.js";
import { ChannelCount } from "./AffiliateDeveloperChannels.js";

type Roster = ReturnType<typeof useAffiliateDeveloperRoster>;

/**
 * The team operations tab: the status and count cards over the paged BD table. Opening a row opens
 * that BD's detail (`AffiliateDeveloperDetailModal`).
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
  return (
    <>
      <section
        className="affiliate-team-overview"
        aria-label={t("ecommerce.affiliateTeam.operationsOverview")}
      >
        <div
          className={`affiliate-team-overview-status ${onboardingComplete ? "is-ready" : "needs-setup"}`}
        >
          <span className="affiliate-team-overview-icon">
            {onboardingComplete ? <CheckIcon /> : <InfoIcon />}
          </span>
          <div>
            <span>{t("ecommerce.affiliateTeam.setupStatus")}</span>
            <strong>
              {t(
                onboardingComplete
                  ? "ecommerce.affiliateTeam.setupReady"
                  : "ecommerce.affiliateTeam.setupRequired",
              )}
            </strong>
          </div>
        </div>
        <div>
          <span>{t("ecommerce.affiliateTeam.humanDevelopers")}</span>
          <strong>{activeDeveloperCount}</strong>
        </div>
        <div>
          <span>{t("ecommerce.affiliateTeam.connectedChannels")}</span>
          <strong>{totalChannelCount}</strong>
          <small>
            {t("ecommerce.affiliateTeam.unassignedChannels", {
              count: unassignedChannelCount,
            })}
          </small>
        </div>
        <div>
          <span>{t("ecommerce.affiliateTeam.protectedCreators")}</span>
          <strong>{protectedCreatorCount}</strong>
          <small>
            {t("ecommerce.affiliateTeam.appliedProtections", {
              count: appliedProtectionCount,
            })}
          </small>
        </div>
      </section>

      <section
        className="affiliate-team-responsibility"
        data-tutorial-id="affiliate-team-responsibilities"
      >
        <div className="affiliate-team-responsibility-head">
          <div>
            <span>{t("ecommerce.affiliateTeam.responsibilityMap")}</span>
            <h2>{t("ecommerce.affiliateTeam.responsibilityTitle")}</h2>
            <p>
              {t("ecommerce.affiliateTeam.responsibilityHint", {
                defaultValue: "Review each BD's workload and outreach accounts.",
              })}
            </p>
          </div>
          <span className="affiliate-team-owner-count">
            {t("ecommerce.affiliateTeam.ownerCount", { count: developerTotalCount })}
          </span>
        </div>
        <div className="affiliate-team-workspace">
          <div className="affiliate-bd-table-toolbar">
            <label className="affiliate-bd-search">
              <span>
                {t("ecommerce.affiliateTeam.tableSearch", { defaultValue: "Search BDs" })}
              </span>
              <input
                className="input"
                value={developerSearch}
                onChange={(event) => setDeveloperSearch(event.target.value)}
                placeholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder", {
                  defaultValue: "Search by name",
                })}
              />
            </label>
            <div className="affiliate-bd-table-filters">
              <label className="affiliate-bd-archive-toggle">
                <input
                  type="checkbox"
                  checked={showArchivedDevelopers}
                  onChange={(event) => setShowArchivedDevelopers(event.target.checked)}
                />
                <span>
                  {t("ecommerce.affiliateTeam.showArchived", {
                    defaultValue: "Show archived",
                  })}
                </span>
              </label>
              <TkButton
                variant="secondary"
                size="sm"
                type="button"
                onClick={() => setShowUnassignedAccounts(true)}
                disabled={unassignedChannelCount === 0}
              >
                {t("ecommerce.affiliateTeam.unassignedAccounts", {
                  count: unassignedChannelCount,
                  defaultValue: `Unassigned accounts (${unassignedChannelCount})`,
                })}
              </TkButton>
            </div>
          </div>

          {developerSummaries.length > 0 ? (
            <>
              <TkTableFrame variant="embedded" className="affiliate-bd-table-scroll">
                <table className="affiliate-bd-table">
                  <thead>
                    <tr>
                      <th>{t("ecommerce.affiliateTeam.businessDeveloper")}</th>
                      <th>{t("ecommerce.affiliateTeam.acceptingCreators")}</th>
                      <th className="is-numeric">
                        {t("ecommerce.affiliateTeam.managedCreators", {
                          defaultValue: "Creators",
                        })}
                      </th>
                      <th className="is-numeric">WhatsApp</th>
                      <th className="is-numeric">Outlook</th>
                      <th>{t("ecommerce.affiliateTeam.workMode")}</th>
                      <th>
                        <span className="sr-only">
                          {t("common.actions", { defaultValue: "Actions" })}
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {developerSummaries.map((summary) => {
                      const developer = summary.developer;
                      return (
                        <TkInteractiveTableRow
                          key={developer.id}
                          data-tutorial-id="affiliate-team-developer"
                          className={developer.archivedAt ? "is-archived" : undefined}
                          onActivate={() => openDeveloperDetail(summary)}
                        >
                          <td>
                            <div className="affiliate-bd-identity">
                              <span className="affiliate-bd-avatar">
                                <UserIcon />
                              </span>
                              <span>
                                <strong>
                                  {developer.displayName}
                                  {developer.profileStatus ===
                                    GQL.AffiliateBusinessDeveloperProfileStatus
                                      .NeedsConfiguration && (
                                    <span className="affiliate-bd-profile-status">
                                      {t("ecommerce.affiliateTeam.profileNeedsConfiguration")}
                                    </span>
                                  )}
                                </strong>
                                <small>
                                  <AffiliateBusinessDeveloperShopScopeSummary
                                    regions={developer.regions}
                                    shopIds={developer.shopIds}
                                  />
                                </small>
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`affiliate-bd-availability ${developer.acceptingCreators && !developer.archivedAt ? "is-accepting" : "is-paused"}`}
                            >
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
                            </span>
                          </td>
                          <td className="is-numeric">
                            <strong>{summary.creatorRelationshipCount}</strong>
                          </td>
                          <td className="is-numeric">
                            <ChannelCount
                              total={summary.whatsappAccountCount}
                              unhealthy={summary.unhealthyWhatsappAccountCount}
                            />
                          </td>
                          <td className="is-numeric">
                            <ChannelCount
                              total={summary.emailAccountCount}
                              unhealthy={summary.unhealthyEmailAccountCount}
                            />
                          </td>
                          <td>
                            {developer.agentAssistanceMode ===
                            GQL.AffiliateAgentAssistanceMode.HumanOnly
                              ? t("ecommerce.affiliateTeam.humanOnly")
                              : t("ecommerce.affiliateTeam.aiAssisted")}
                          </td>
                          <td className="affiliate-bd-row-action">
                            <ChevronRightIcon />
                          </td>
                        </TkInteractiveTableRow>
                      );
                    })}
                  </tbody>
                </table>
              </TkTableFrame>
              <div className="affiliate-bd-pagination">
                <span>
                  {t("ecommerce.affiliateTeam.paginationSummary", {
                    start: developerPage * DEVELOPER_PAGE_SIZE + 1,
                    end: Math.min((developerPage + 1) * DEVELOPER_PAGE_SIZE, developerTotalCount),
                    total: developerTotalCount,
                    defaultValue: `${developerPage * DEVELOPER_PAGE_SIZE + 1}-${Math.min((developerPage + 1) * DEVELOPER_PAGE_SIZE, developerTotalCount)} of ${developerTotalCount}`,
                  })}
                </span>
                <div>
                  <button
                    className="affiliate-bd-page-button is-previous"
                    type="button"
                    onClick={() => setDeveloperPage((page) => Math.max(0, page - 1))}
                    disabled={developerLoading || developerPage === 0}
                    title={t("ecommerce.affiliateTeam.previousPage", {
                      defaultValue: "Previous page",
                    })}
                    aria-label={t("ecommerce.affiliateTeam.previousPage", {
                      defaultValue: "Previous page",
                    })}
                  >
                    <ChevronRightIcon />
                  </button>
                  <span>
                    {developerPage + 1} / {developerTotalPages}
                  </span>
                  <button
                    className="affiliate-bd-page-button"
                    type="button"
                    onClick={() =>
                      setDeveloperPage((page) => Math.min(developerTotalPages - 1, page + 1))
                    }
                    disabled={developerLoading || developerPage + 1 >= developerTotalPages}
                    title={t("ecommerce.affiliateTeam.nextPage", {
                      defaultValue: "Next page",
                    })}
                    aria-label={t("ecommerce.affiliateTeam.nextPage", {
                      defaultValue: "Next page",
                    })}
                  >
                    <ChevronRightIcon />
                  </button>
                </div>
              </div>
            </>
          ) : developerLoading ? (
            <LoadingSpinner variant="page" />
          ) : (
            <div className="affiliate-team-empty-developers">
              <span className="affiliate-team-empty-developers-icon">
                <UserPlusIcon />
              </span>
              <h3>
                {deferredDeveloperSearch
                  ? t("ecommerce.affiliateTeam.noSearchResults", {
                      defaultValue: "No matching business developers",
                    })
                  : t("ecommerce.affiliateTeam.emptyDevelopersTitle")}
              </h3>
              <p>
                {deferredDeveloperSearch
                  ? t("ecommerce.affiliateTeam.noSearchResultsHint", {
                      defaultValue: "Try a different name or clear the archived filter.",
                    })
                  : t("ecommerce.affiliateTeam.emptyDevelopersHint")}
              </p>
              {!deferredDeveloperSearch && (
                <TkButton
                  variant="primary"
                  leadingIcon={<UserPlusIcon />}
                  type="button"
                  onClick={beginCreateDeveloper}
                >
                  {t("ecommerce.affiliateTeam.addDeveloper")}
                </TkButton>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
