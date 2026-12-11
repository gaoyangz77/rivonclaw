import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { LoadingSpinner } from "../../../components/LoadingSpinner.js";
import {
  TkAlert,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkFormStack,
  TkList,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkTableFrame,
  TkText,
} from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import {
  CREATE_CREATOR_MANUAL_TAG_MUTATION,
  CREATOR_MANUAL_TAGS_QUERY,
  CREATOR_MANUAL_TAG_USAGE_QUERY,
  DELETE_CREATOR_MANUAL_TAG_MUTATION,
  RENAME_CREATOR_MANUAL_TAG_MUTATION,
} from "../../../api/shops-queries.js";
import {
  canCreateManualTag,
  isDuplicateManualTagNameError,
  manualTagRenameIssue,
} from "./AffiliateCreatorManualTagEditor.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";

/**
 * One consequence line the delete confirmation renders. Deleting a tag cascades
 * in four separate directions and the seller has to see each one that actually
 * applies to this tag.
 */
export type ManualTagDeleteConsequence =
  | { kind: "CREATORS"; count: number }
  | { kind: "POLICY_MATCHES"; count: number }
  | { kind: "POLICY_EXCLUSIONS"; count: number }
  | { kind: "POLICIES_DISABLED"; count: number };

/**
 * Which consequences the confirmation should state, given what the tag is
 * currently used for.
 *
 * The creator count is always stated, zero included: "no creator carries this"
 * is the fact that makes an unused tag safe to delete, so it has to be visible.
 * The three approval-policy lines are stated ONLY when their count is non-zero.
 * Most deletes are of an unused tag, and a dialog padded with three zeroes is a
 * dialog people learn to click through — which is exactly the habit that would
 * carry them past the one delete that does disable a live approval rule.
 */
export function manualTagDeleteConsequences(
  usage: Pick<
    GQL.CreatorManualTagUsage,
    | "creatorRelationshipCount"
    | "approvalPolicyMatchCount"
    | "approvalPolicyExclusionCount"
    | "approvalPolicyDisableCount"
  >,
): ManualTagDeleteConsequence[] {
  const lines: ManualTagDeleteConsequence[] = [
    { kind: "CREATORS", count: usage.creatorRelationshipCount },
  ];
  if (usage.approvalPolicyMatchCount > 0) {
    lines.push({ kind: "POLICY_MATCHES", count: usage.approvalPolicyMatchCount });
  }
  if (usage.approvalPolicyExclusionCount > 0) {
    lines.push({ kind: "POLICY_EXCLUSIONS", count: usage.approvalPolicyExclusionCount });
  }
  if (usage.approvalPolicyDisableCount > 0) {
    lines.push({ kind: "POLICIES_DISABLED", count: usage.approvalPolicyDisableCount });
  }
  return lines;
}

const CONSEQUENCE_KEYS: Record<ManualTagDeleteConsequence["kind"], string> = {
  CREATORS: "ecommerce.affiliateTeam.tagCatalog.deleteCreators",
  POLICY_MATCHES: "ecommerce.affiliateTeam.tagCatalog.deletePolicyMatches",
  POLICY_EXCLUSIONS: "ecommerce.affiliateTeam.tagCatalog.deletePolicyExclusions",
  POLICIES_DISABLED: "ecommerce.affiliateTeam.tagCatalog.deletePoliciesDisabled",
};

/**
 * The seller's whole manual-tag catalog: create, rename, delete.
 *
 * Deliberately NOT the same thing as the tag editor in the relationship drawer.
 * That one attaches and detaches tags on one creator; this one governs which
 * tags exist at all for the entire seller account, so a rename here renames the
 * tag everywhere and a delete here removes it from every creator that carries
 * it. The copy leads with that distinction because the two live one tab apart.
 *
 * Holds only ids and primitive drafts — every row is re-read from the current
 * query result on render, so a refetch between opening a form and submitting it
 * cannot write through a stale row.
 */
export function AffiliateCreatorTagCatalogPanel() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const [search, setSearch] = useState("");
  const [createDraft, setCreateDraft] = useState("");
  const [creating, setCreating] = useState(false);
  const [renameTagId, setRenameTagId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [deleteTagId, setDeleteTagId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    data: catalogData,
    loading: catalogLoading,
    refetch: refetchCatalog,
  } = useQuery<
    { creatorManualTags: GQL.CreatorManualTag[] },
    { input: GQL.ReadCreatorManualTagsInput }
  >(CREATOR_MANUAL_TAGS_QUERY, {
    variables: { input: { search: search.trim() || undefined } },
    fetchPolicy: "cache-and-network",
  });
  // Read fresh every time the dialog opens: a count the seller is about to act
  // on must not come from a cache that predates someone else's policy edit.
  const { data: usageData, loading: usageLoading } = useQuery<
    { creatorManualTagUsage: GQL.CreatorManualTagUsage },
    { tagId: string }
  >(CREATOR_MANUAL_TAG_USAGE_QUERY, {
    variables: { tagId: deleteTagId ?? "" },
    skip: deleteTagId === null,
    fetchPolicy: "network-only",
  });
  const [createTag] = useMutation<
    { createCreatorManualTag: GQL.CreatorManualTag },
    { input: GQL.CreateCreatorManualTagInput }
  >(CREATE_CREATOR_MANUAL_TAG_MUTATION);
  const [renameTag] = useMutation<
    { renameCreatorManualTag: GQL.CreatorManualTag },
    { input: GQL.RenameCreatorManualTagInput }
  >(RENAME_CREATOR_MANUAL_TAG_MUTATION);
  const [deleteTag] = useMutation<
    { deleteCreatorManualTag: GQL.DeleteCreatorManualTagResult },
    { tagId: string }
  >(DELETE_CREATOR_MANUAL_TAG_MUTATION);

  const catalog = catalogData?.creatorManualTags ?? [];
  const trimmedCreateDraft = createDraft.trim();
  const canCreate = canCreateManualTag(catalog, trimmedCreateDraft);
  const createIsDuplicate = trimmedCreateDraft.length > 0 && !canCreate;
  const renameTarget = renameTagId ? (catalog.find((tag) => tag.id === renameTagId) ?? null) : null;
  const renameIssue = renameTarget
    ? manualTagRenameIssue(catalog, renameTarget.id, renameTarget.name, renameDraft)
    : null;
  const deleteTarget = deleteTagId ? (catalog.find((tag) => tag.id === deleteTagId) ?? null) : null;
  // Apollo can hand back the previous tag's data while the new query is in
  // flight. Counts shown under the wrong tag's name would be a lie the seller
  // cannot detect, so the id has to match before anything is rendered.
  const usageResult = usageData?.creatorManualTagUsage ?? null;
  const usage = usageResult && usageResult.manualTagId === deleteTagId ? usageResult : null;
  const busy = creating || renaming || deleting;

  async function create(): Promise<void> {
    if (!canCreate) return;
    setCreating(true);
    try {
      await createTag({ variables: { input: { name: trimmedCreateDraft, sensitive: false } } });
      setCreateDraft("");
      await refetchCatalog();
      showToast(t("ecommerce.affiliateTeam.tagCatalog.createSuccess"), "success");
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      showToast(
        isDuplicateManualTagNameError(message)
          ? t("ecommerce.affiliateWorkspace.manualTags.renameDuplicate", {
              name: trimmedCreateDraft,
            })
          : message || t("ecommerce.affiliateWorkspace.manualTags.createFailed"),
        "error",
      );
    } finally {
      setCreating(false);
    }
  }

  async function rename(tagId: string, sensitive: boolean): Promise<void> {
    const name = renameDraft.trim();
    setRenaming(true);
    try {
      await renameTag({ variables: { input: { tagId, name, sensitive } } });
      setRenameTagId(null);
      setRenameDraft("");
      await refetchCatalog();
      showToast(t("ecommerce.affiliateWorkspace.manualTags.renameSuccess"), "success");
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      showToast(
        isDuplicateManualTagNameError(message)
          ? t("ecommerce.affiliateWorkspace.manualTags.renameDuplicate", { name })
          : message || t("ecommerce.affiliateWorkspace.manualTags.renameFailed"),
        "error",
      );
    } finally {
      setRenaming(false);
    }
  }

  async function confirmDelete(tagId: string): Promise<void> {
    setDeleting(true);
    try {
      const result = await deleteTag({ variables: { tagId } });
      const outcome = result.data?.deleteCreatorManualTag;
      setDeleteTagId(null);
      await refetchCatalog();
      // Report what the delete actually did, not what was predicted. The
      // predicted counts were read before the mutation and can have moved.
      showToast(
        t("ecommerce.affiliateTeam.tagCatalog.deleteSuccess", {
          creators: outcome?.creatorRelationshipsDetached ?? 0,
          policies: outcome?.approvalPoliciesDisabled ?? 0,
        }),
        "success",
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t("ecommerce.affiliateTeam.tagCatalog.deleteFailed"),
        "error",
      );
    } finally {
      setDeleting(false);
    }
  }

  const searching = search.trim().length > 0;
  const catalogEmpty = !catalogLoading && catalog.length === 0;

  return (
    <TkPanel as="section" padding="none" clip>
      <TkPanelHeader
        headingLevel={2}
        eyebrow={t("ecommerce.affiliateTeam.tagCatalog.eyebrow")}
        title={t("ecommerce.affiliateTeam.tagCatalog.title")}
        description={t("ecommerce.affiliateTeam.tagCatalog.hint")}
      />
      <TkFilterBar
        label={t("ecommerce.affiliateTeam.tagCatalog.title")}
        search={
          <TkField
            type="search"
            width="lg"
            label={t("ecommerce.affiliateTeam.tagCatalog.searchLabel")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("ecommerce.affiliateTeam.tagCatalog.searchPlaceholder")}
          />
        }
        filters={
          <>
            <TkField
              width="md"
              label={t("ecommerce.affiliateTeam.tagCatalog.createLabel")}
              value={createDraft}
              onChange={(event) => setCreateDraft(event.target.value)}
              placeholder={t("ecommerce.affiliateTeam.tagCatalog.createPlaceholder")}
              error={
                createIsDuplicate
                  ? t("ecommerce.affiliateWorkspace.manualTags.renameDuplicate", {
                      name: trimmedCreateDraft,
                    })
                  : undefined
              }
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                void create();
              }}
            />
            <TkButton
              variant="primary"
              type="button"
              onClick={() => void create()}
              disabled={busy || !canCreate}
            >
              {creating
                ? t("common.loading")
                : t("ecommerce.affiliateTeam.tagCatalog.createAction")}
            </TkButton>
          </>
        }
      />
      {catalogEmpty ? (
        <TkPanelBody>
          <TkEmptyState
            size="compact"
            title={t(
              searching
                ? "ecommerce.affiliateTeam.tagCatalog.noSearchResults"
                : "ecommerce.affiliateTeam.tagCatalog.empty",
            )}
          />
        </TkPanelBody>
      ) : (
        <TkTableFrame variant="embedded">
          <table>
            <thead>
              <tr>
                <th>{t("ecommerce.affiliateTeam.tagCatalog.columnName")}</th>
                <th className="tk-v1-table-cell-shrink">
                  {t("ecommerce.affiliateTeam.protectionUpdatedAt")}
                </th>
                <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                  {t("ecommerce.affiliateTeam.tagCatalog.columnActions")}
                </th>
              </tr>
            </thead>
            <tbody>
              {catalog.map((tag) => (
                <tr key={tag.id}>
                  <td>
                    {renameTarget?.id === tag.id ? (
                      <TkFormStack gap="sm">
                        <TkField
                          width="lg"
                          label={t("ecommerce.affiliateWorkspace.manualTags.renameLabel", {
                            name: tag.name,
                          })}
                          hideLabel
                          value={renameDraft}
                          onChange={(event) => setRenameDraft(event.target.value)}
                          placeholder={t(
                            "ecommerce.affiliateWorkspace.manualTags.renamePlaceholder",
                          )}
                          error={
                            renameIssue === "DUPLICATE"
                              ? t("ecommerce.affiliateWorkspace.manualTags.renameDuplicate", {
                                  name: renameDraft.trim(),
                                })
                              : undefined
                          }
                          autoFocus
                        />
                        <TkText as="p" tone="muted" size="supporting">
                          {t("ecommerce.affiliateWorkspace.manualTags.renameScopeWarning")}
                        </TkText>
                        {/* Confirm and cancel live with the field they act on, which
                        also keeps the actions column narrow enough to reserve a
                        fixed width in every locale — the only way the header,
                        an ordinary row and a row being renamed stay aligned. */}
                        <TkCluster justify="end">
                          <TkButton
                            variant="secondary"
                            size="sm"
                            type="button"
                            onClick={() => {
                              setRenameTagId(null);
                              setRenameDraft("");
                            }}
                            disabled={renaming}
                          >
                            {t("common.cancel")}
                          </TkButton>
                          <TkButton
                            variant="primary"
                            size="sm"
                            type="button"
                            onClick={() => void rename(tag.id, tag.sensitive)}
                            disabled={busy || renameIssue !== null}
                          >
                            {renaming
                              ? t("common.loading")
                              : t("ecommerce.affiliateWorkspace.manualTags.renameConfirm")}
                          </TkButton>
                        </TkCluster>
                      </TkFormStack>
                    ) : (
                      <TkText strong breakAnywhere>
                        {tag.name}
                      </TkText>
                    )}
                  </td>
                  <td className="tk-v1-table-cell-shrink">
                    <TkText tone="muted" size="supporting" numeric>
                      {formatLocalizedDate(tag.updatedAt, i18n.language)}
                    </TkText>
                  </td>
                  <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                    {renameTarget?.id === tag.id ? null : (
                      <TkCluster justify="end" nowrap>
                        <TkButton
                          variant="secondary"
                          size="sm"
                          type="button"
                          onClick={() => {
                            setRenameTagId(tag.id);
                            setRenameDraft(tag.name);
                          }}
                          disabled={busy}
                        >
                          {t("ecommerce.affiliateTeam.tagCatalog.renameAction")}
                        </TkButton>
                        <TkButton
                          variant="danger"
                          size="sm"
                          type="button"
                          onClick={() => setDeleteTagId(tag.id)}
                          disabled={busy}
                        >
                          {t("ecommerce.affiliateTeam.tagCatalog.deleteAction")}
                        </TkButton>
                      </TkCluster>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TkTableFrame>
      )}

      <Modal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTagId(null)}
        title={t("ecommerce.affiliateTeam.tagCatalog.deleteTitle", {
          name: deleteTarget?.name ?? "",
        })}
        size="md"
        closeLabel={t("common.close")}
        preventBackdropClose={deleting}
        portal
        padding="none"
      >
        <TkModalBody>
          <TkFormStack>
            <TkText as="p">
              {t("ecommerce.affiliateTeam.tagCatalog.deleteLead", {
                name: deleteTarget?.name ?? "",
              })}
            </TkText>
            {usageLoading || usage === null ? (
              <LoadingSpinner variant="inline" />
            ) : (
              <>
                <TkPanel variant="subtle" padding="md">
                  <TkList>
                    {manualTagDeleteConsequences(usage)
                      .filter((line) => line.kind !== "POLICIES_DISABLED")
                      .map((line) => (
                        <li key={line.kind}>
                          {t(CONSEQUENCE_KEYS[line.kind], { count: line.count })}
                        </li>
                      ))}
                  </TkList>
                </TkPanel>
                {/* Disabling an approval rule is the one consequence the seller cannot see
                coming from the tag name, so it carries the warning weight on its own. */}
                {manualTagDeleteConsequences(usage)
                  .filter((line) => line.kind === "POLICIES_DISABLED")
                  .map((line) => (
                    <TkAlert tone="warning" key={line.kind}>
                      {t(CONSEQUENCE_KEYS[line.kind], { count: line.count })}
                    </TkAlert>
                  ))}
              </>
            )}
            <TkText as="p" tone="danger" size="supporting" strong>
              {t("ecommerce.affiliateTeam.tagCatalog.deleteIrreversible")}
            </TkText>
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          cancel={
            <TkButton
              variant="secondary"
              type="button"
              onClick={() => setDeleteTagId(null)}
              disabled={deleting}
            >
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton
              variant="danger"
              type="button"
              onClick={() => {
                if (deleteTarget) void confirmDelete(deleteTarget.id);
              }}
              disabled={deleting || usageLoading || usage === null}
            >
              {deleting
                ? t("common.loading")
                : t("ecommerce.affiliateTeam.tagCatalog.deleteConfirm", {
                    name: deleteTarget?.name ?? "",
                  })}
            </TkButton>
          }
        />
      </Modal>
    </TkPanel>
  );
}
