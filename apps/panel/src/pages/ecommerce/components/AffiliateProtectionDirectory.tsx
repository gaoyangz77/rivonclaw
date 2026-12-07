import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { affiliateBusinessDeveloperSearchTerms } from "../../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import { useToast } from "../../../components/Toast.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkCluster,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkLoadingState,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkTableFrame,
  TkText,
} from "../../../components/design-system/index.js";
import {
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION,
} from "../../../api/shops-queries.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import {
  filterBarLabels,
  paginationLabels,
  paginationSummary,
} from "../../../lib/pattern-labels.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  PROTECTION_PAGE_SIZE,
  useAffiliateProtectionDirectory,
} from "../hooks/useAffiliateProtectionDirectory.js";
import { UNASSIGNED_ID } from "./AffiliateDeveloperChannels.js";

/** Matches the Creator list's chip cap so both tables truncate at the same point. */
const PROTECTION_MANUAL_TAG_CHIP_LIMIT = 3;

type PendingProtectionRemoval = { protectionId: string; creator: string } | null;

/**
 * The protected Creator directory: every Creator the AI must not work on, with who owns it and
 * the tags it carries. Removing a protection makes that Creator's work eligible for the AI at
 * once, so it asks first.
 */
export const AffiliateProtectionDirectory = observer(function AffiliateProtectionDirectory({
  revision = 0,
}: {
  /** Raised by the page when a Creator change may have changed the list; the directory reads it again. */
  revision?: number;
}) {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const workspace = useEntityStore().affiliateWorkspace;
  // Read directly from Apollo's shared query cache without mutating MST
  // `workspace.businessDevelopers` on mount (multiple concurrent writers clearing the MST array
  // can orphan active developer references held by observers).
  const developersQuery = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
  });
  const developers =
    developersQuery.data?.affiliateBusinessDevelopers ?? workspace.businessDevelopers;
  const developerById = new Map(developers.map((developer) => [developer.id, developer] as const));
  const activeDevelopers = developers.filter((developer) => !developer.archivedAt);
  const {
    query: protectionQuery,
    data: protectionData,
    page: protectionPage,
    setPage: setProtectionPage,
    totalPages: protectionTotalPages,
    search: protectionSearch,
    setSearch: setProtectionSearch,
    businessDeveloperId: protectionDeveloperId,
    setBusinessDeveloperId: setProtectionDeveloperId,
    resolution: protectionResolution,
    setResolution: setProtectionResolution,
  } = useAffiliateProtectionDirectory();
  const [removeProtection, removeProtectionState] = useMutation<
    { removeAffiliateCreatorProtection: GQL.AffiliateCreatorProtectionRemovalPayload },
    { id: string }
  >(REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION);
  const [pendingRemoval, setPendingRemoval] = useState<PendingProtectionRemoval>(null);
  const refetchProtections = protectionQuery.refetch;
  const seenRevision = useRef(revision);
  useEffect(() => {
    if (seenRevision.current === revision) return;
    seenRevision.current = revision;
    void refetchProtections();
  }, [revision, refetchProtections]);

  function requestRemovePersistedProtection(protection: GQL.AffiliateCreatorProtection) {
    const creator = protection.username
      ? `@${protection.username}`
      : (protection.creatorOpenId ?? protection.id);
    setPendingRemoval({ protectionId: protection.id, creator });
  }

  async function removePersistedProtection(protectionId: string) {
    try {
      await removeProtection({ variables: { id: protectionId } });
      await protectionQuery.refetch();
      showToast(
        t("ecommerce.affiliateTeam.protectionRemoved", { defaultValue: "Protection removed" }),
        "success",
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : t("ecommerce.updateFailed"), "error");
    }
  }

  function confirmRemoval() {
    const removal = pendingRemoval;
    if (!removal) return;
    setPendingRemoval(null);
    void removePersistedProtection(removal.protectionId);
  }

  const protectionItems = protectionData?.items ?? [];
  const filterLabels = filterBarLabels(t);

  return (
    <>
      <TkPanel as="section" padding="none" clip className="affiliate-team-tokens">
        <TkPanelHeader
          headingLevel={2}
          title={t("ecommerce.affiliateTeam.protectedCreators")}
          description={t("ecommerce.affiliateTeam.protectionDirectorySummary", {
            resolved: protectionData?.resolvedCount ?? 0,
            unresolved: protectionData?.unresolvedCount ?? 0,
            defaultValue: `${protectionData?.resolvedCount ?? 0} matched · ${protectionData?.unresolvedCount ?? 0} waiting for identity`,
          })}
        />
        <TkFilterBar
          label={filterLabels.label}
          search={
            <TkField
              type="search"
              width="lg"
              label={t("ecommerce.affiliateWorkspace.searchFilter")}
              value={protectionSearch}
              onChange={(event) => setProtectionSearch(event.target.value)}
              placeholder={t("ecommerce.affiliateTeam.searchProtectedCreators", {
                defaultValue: "Search username or OpenID",
              })}
            />
          }
          filters={
            <>
              <TkChoiceSelect
                width="md"
                label={t("ecommerce.affiliateWorkspace.businessDeveloperFilter")}
                value={protectionDeveloperId}
                onChange={setProtectionDeveloperId}
                searchable
                searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                options={[
                  {
                    value: "",
                    label: t("ecommerce.affiliateTeam.allDevelopers", {
                      defaultValue: "All BD",
                    }),
                  },
                  ...activeDevelopers.map((developer) => ({
                    value: developer.id,
                    label: developer.displayName,
                    searchTerms: affiliateBusinessDeveloperSearchTerms(developer),
                  })),
                ]}
              />
              <TkChoiceSelect
                width="sm"
                label={t("ecommerce.affiliateWorkspace.statusFilter")}
                value={protectionResolution}
                onChange={(value) =>
                  setProtectionResolution(value as "" | GQL.AffiliateCreatorProtectionResolution)
                }
                options={[
                  { value: "", label: t("common.all", { defaultValue: "All" }) },
                  {
                    value: GQL.AffiliateCreatorProtectionResolution.Resolved,
                    label: t("ecommerce.affiliateTeam.protectionResolved", {
                      defaultValue: "Matched Creator",
                    }),
                  },
                  {
                    value: GQL.AffiliateCreatorProtectionResolution.Unresolved,
                    label: t("ecommerce.affiliateTeam.protectionUnresolved", {
                      defaultValue: "Waiting for Creator identity",
                    }),
                  },
                ]}
              />
            </>
          }
        />
        {(protectionData?.businessDeveloperCounts.length ?? 0) > 0 && (
          <TkPanelBody>
            <TkCluster>
              {(protectionData?.businessDeveloperCounts ?? []).map((entry) => (
                <TkBadge key={entry.businessDeveloperId ?? UNASSIGNED_ID}>
                  {entry.businessDeveloperId
                    ? (developerById.get(entry.businessDeveloperId)?.displayName ??
                      entry.businessDeveloperId)
                    : t("ecommerce.affiliateTeam.protectedOnly")}
                  : {entry.count}
                </TkBadge>
              ))}
            </TkCluster>
          </TkPanelBody>
        )}
        {protectionItems.length > 0 ? (
          <>
            <TkTableFrame variant="embedded">
              <table className="affiliate-wide-table">
                <thead>
                  <tr>
                    <th>{t("ecommerce.affiliateTeam.creatorIdentity")}</th>
                    <th>{t("ecommerce.affiliateTeam.businessDeveloper")}</th>
                    <th>{t("ecommerce.affiliateWorkspace.manualTags.title")}</th>
                    <th>{t("ecommerce.affiliateTeam.note")}</th>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateTeam.protectionUpdatedAt", {
                        defaultValue: "Updated",
                      })}
                    </th>
                    <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                      <span className="sr-only">
                        {t("common.actions", { defaultValue: "Actions" })}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {protectionItems.map((protection) => {
                    const developer = protection.businessDeveloperId
                      ? developerById.get(protection.businessDeveloperId)
                      : null;
                    // Same chip vocabulary and overflow cap as the Creator list: a
                    // protection row's tags are that Creator's tags, not a second
                    // tag system.
                    const manualTags = protection.manualTags ?? [];
                    const visibleManualTags = manualTags.slice(0, PROTECTION_MANUAL_TAG_CHIP_LIMIT);
                    const hiddenManualTagCount = manualTags.length - visibleManualTags.length;
                    return (
                      <tr key={protection.id}>
                        <td>
                          <strong>
                            {protection.username
                              ? `@${protection.username}`
                              : (protection.creatorOpenId ?? protection.id)}
                          </strong>
                          <br />
                          <TkBadge tone={protection.creatorId ? "success" : "warning"}>
                            {protection.creatorId
                              ? t("ecommerce.affiliateTeam.protectionResolved", {
                                  defaultValue: "Matched Creator",
                                })
                              : t("ecommerce.affiliateTeam.protectionUnresolved", {
                                  defaultValue: "Waiting for Creator identity",
                                })}
                          </TkBadge>
                        </td>
                        <td>
                          <strong>
                            {developer?.displayName ?? t("ecommerce.affiliateTeam.protectedOnly")}
                          </strong>
                          <br />
                          <TkText tone="muted" size="supporting">
                            {t(`ecommerce.affiliateTeam.protectionSources.${protection.source}`)}
                          </TkText>
                        </td>
                        <td>
                          {visibleManualTags.length ? (
                            <span className="affiliate-creator-tag-list">
                              {visibleManualTags.map((tag) => (
                                <span className="affiliate-creator-tag" key={tag.id}>
                                  <span>{tag.name}</span>
                                </span>
                              ))}
                              {hiddenManualTagCount > 0 ? (
                                <span
                                  className="affiliate-creator-tag affiliate-creator-tag-overflow"
                                  title={manualTags.map((tag) => tag.name).join(", ")}
                                >
                                  <span>+{hiddenManualTagCount}</span>
                                </span>
                              ) : null}
                            </span>
                          ) : (
                            <span className="affiliate-creator-tag-empty">
                              {t("ecommerce.affiliateWorkspace.manualTagsEmpty")}
                            </span>
                          )}
                        </td>
                        <td>
                          <span
                            className="tk-v1-table-truncate tk-v1-table-truncate-wide"
                            title={protection.note || undefined}
                          >
                            {protection.note || "—"}
                          </span>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          {formatLocalizedDate(protection.updatedAt, i18n.language)}
                        </td>
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                          <TkButton
                            variant="secondary"
                            size="sm"
                            type="button"
                            disabled={removeProtectionState.loading}
                            onClick={() => requestRemovePersistedProtection(protection)}
                          >
                            {t("ecommerce.affiliateTeam.removeProtection", {
                              defaultValue: "Remove protection",
                            })}
                          </TkButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TkTableFrame>
            <TkPanelFooter>
              <TkPagination
                {...paginationLabels(t)}
                summary={paginationSummary(t, {
                  page: protectionPage + 1,
                  pageSize: PROTECTION_PAGE_SIZE,
                  shown: protectionItems.length,
                  total: protectionData?.totalCount ?? 0,
                })}
                page={protectionPage + 1}
                pageCount={protectionTotalPages}
                onPageChange={(page) => setProtectionPage(page - 1)}
                loading={protectionQuery.loading}
              />
            </TkPanelFooter>
          </>
        ) : (
          <TkPanelBody>
            {protectionQuery.loading ? (
              <TkLoadingState label={t("common.loading")} />
            ) : protectionQuery.error ? (
              <TkAlert tone="danger">{protectionQuery.error.message}</TkAlert>
            ) : (
              <TkEmptyState
                title={t("ecommerce.affiliateTeam.noProtectedCreators", {
                  defaultValue: "No protected Creators match this search.",
                })}
              />
            )}
          </TkPanelBody>
        )}
      </TkPanel>
      <ConfirmDialog
        isOpen={Boolean(pendingRemoval)}
        onCancel={() => setPendingRemoval(null)}
        onConfirm={confirmRemoval}
        title={t("ecommerce.affiliateTeam.removeProtection", { defaultValue: "Remove protection" })}
        message={t("ecommerce.affiliateTeam.removeProtectionConfirm", {
          creator: pendingRemoval?.creator,
          defaultValue: `Remove protection for ${pendingRemoval?.creator}? Existing work may become eligible for AI immediately.`,
        })}
        confirmLabel={t("common.remove")}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
      />
    </>
  );
});
