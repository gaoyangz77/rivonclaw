import { useEffect, useRef, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { affiliateBusinessDeveloperSearchTerms } from "../../../components/ecommerce/AffiliateBusinessDeveloperSelect.js";
import { useToast } from "../../../components/Toast.js";
import {
  TkButton,
  TkChoiceSelect,
  TkConfirmDialog as ConfirmDialog,
  TkField,
  TkTableFrame,
  TkToolbar,
} from "../../../components/design-system/index.js";
import { REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION } from "../../../api/shops-queries.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useAffiliateBusinessDevelopers } from "../hooks/useAffiliateBusinessDevelopers.js";
import { useAffiliateProtectionDirectory } from "../hooks/useAffiliateProtectionDirectory.js";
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
  useAffiliateBusinessDevelopers();
  const activeDevelopers = workspace.businessDevelopers.filter(
    (developer) => !developer.archivedAt,
  );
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

  return (
    <>
      <section className="affiliate-protection-boundary affiliate-team-tokens">
        <div className="affiliate-protection-directory">
          <div className="affiliate-protection-directory-head">
            <div>
              <strong>{t("ecommerce.affiliateTeam.protectedCreators")}</strong>
              <span>
                {t("ecommerce.affiliateTeam.protectionDirectorySummary", {
                  resolved: protectionData?.resolvedCount ?? 0,
                  unresolved: protectionData?.unresolvedCount ?? 0,
                  defaultValue: `${protectionData?.resolvedCount ?? 0} matched · ${protectionData?.unresolvedCount ?? 0} waiting for identity`,
                })}
              </span>
            </div>
            <TkToolbar variant="open" className="affiliate-protection-directory-filters">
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
              <TkChoiceSelect
                width="sm"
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
            </TkToolbar>
          </div>
          <div className="affiliate-protection-directory-counts">
            {(protectionData?.businessDeveloperCounts ?? []).map((entry) => (
              <span key={entry.businessDeveloperId ?? UNASSIGNED_ID}>
                {entry.businessDeveloperId
                  ? (workspace.getBusinessDeveloper(entry.businessDeveloperId)?.displayName ??
                    entry.businessDeveloperId)
                  : t("ecommerce.affiliateTeam.protectedOnly")}
                : {entry.count}
              </span>
            ))}
          </div>
          <TkTableFrame variant="embedded" className="affiliate-protection-directory-table">
            <table className="affiliate-protection-directory-grid">
              <colgroup>
                <col className="affiliate-protection-directory-col-creator" />
                <col className="affiliate-protection-directory-col-owner" />
                <col className="affiliate-protection-directory-col-tags" />
                <col className="affiliate-protection-directory-col-note" />
                <col className="affiliate-protection-directory-col-date" />
                <col className="affiliate-protection-directory-col-action" />
              </colgroup>
              <thead>
                <tr>
                  <th>{t("ecommerce.affiliateTeam.creatorIdentity")}</th>
                  <th>{t("ecommerce.affiliateTeam.businessDeveloper")}</th>
                  <th>{t("ecommerce.affiliateWorkspace.manualTags.title")}</th>
                  <th>{t("ecommerce.affiliateTeam.note")}</th>
                  <th>
                    {t("ecommerce.affiliateTeam.protectionUpdatedAt", {
                      defaultValue: "Updated",
                    })}
                  </th>
                  <th className="tk-v1-table-cell-end">
                    <span className="sr-only">
                      {t("common.actions", { defaultValue: "Actions" })}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {(protectionData?.items ?? []).map((protection) => {
                  const developer = protection.businessDeveloperId
                    ? workspace.getBusinessDeveloper(protection.businessDeveloperId)
                    : null;
                  // Same chip vocabulary and overflow cap as the Creator list: a
                  // protection row's tags are that Creator's tags, not a second
                  // tag system.
                  const manualTags = protection.manualTags ?? [];
                  const visibleManualTags = manualTags.slice(0, PROTECTION_MANUAL_TAG_CHIP_LIMIT);
                  const hiddenManualTagCount = manualTags.length - visibleManualTags.length;
                  return (
                    <tr className="affiliate-protection-directory-row" key={protection.id}>
                      <td>
                        <div className="affiliate-protection-directory-creator">
                          <strong>
                            {protection.username
                              ? `@${protection.username}`
                              : (protection.creatorOpenId ?? protection.id)}
                          </strong>
                          <span
                            className={`affiliate-protection-directory-status ${protection.creatorId ? "is-resolved" : "is-unresolved"}`}
                          >
                            {protection.creatorId
                              ? t("ecommerce.affiliateTeam.protectionResolved", {
                                  defaultValue: "Matched Creator",
                                })
                              : t("ecommerce.affiliateTeam.protectionUnresolved", {
                                  defaultValue: "Waiting for Creator identity",
                                })}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="affiliate-protection-directory-owner">
                          <strong>
                            {developer?.displayName ?? t("ecommerce.affiliateTeam.protectedOnly")}
                          </strong>
                          <span>{protection.source}</span>
                        </div>
                      </td>
                      <td>
                        <span className="affiliate-protection-directory-tags">
                          {visibleManualTags.length ? (
                            <>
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
                            </>
                          ) : (
                            <span className="affiliate-creator-tag-empty">
                              {t("ecommerce.affiliateWorkspace.manualTagsEmpty")}
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="affiliate-protection-directory-note">
                        {protection.note || "—"}
                      </td>
                      <td className="affiliate-protection-directory-date">
                        {formatLocalizedDate(protection.updatedAt, i18n.language)}
                      </td>
                      <td className="tk-v1-table-cell-end">
                        <TkButton
                          variant="secondary"
                          size="sm"
                          className="affiliate-protection-directory-action"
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
                {!protectionQuery.loading && (protectionData?.items.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={6}>
                      <div className="affiliate-empty-state compact">
                        <p>
                          {t("ecommerce.affiliateTeam.noProtectedCreators", {
                            defaultValue: "No protected Creators match this search.",
                          })}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </TkTableFrame>
          {protectionTotalPages > 1 && (
            <div className="affiliate-pagination">
              <TkButton
                variant="secondary"
                size="sm"
                type="button"
                disabled={protectionPage === 0}
                onClick={() => setProtectionPage((page) => Math.max(0, page - 1))}
              >
                ‹
              </TkButton>
              <span>
                {protectionPage + 1} / {protectionTotalPages}
              </span>
              <TkButton
                variant="secondary"
                size="sm"
                type="button"
                disabled={protectionPage + 1 >= protectionTotalPages}
                onClick={() => setProtectionPage((page) => page + 1)}
              >
                ›
              </TkButton>
            </div>
          )}
        </div>
      </section>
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
