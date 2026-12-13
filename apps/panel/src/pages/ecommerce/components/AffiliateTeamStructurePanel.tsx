import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkConfirmDialog as ConfirmDialog,
  TkDisclosure,
  TkEmptyState,
  TkItemList,
  TkItemListRow,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPrivate,
  TkTableFrame,
  TkText,
} from "../../../components/design-system/index.js";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import {
  PlanFeatureNotice,
  PlanRefusalAlert,
  isPlanRefusal,
} from "../../../components/billing/PlanNotices.js";
import { useToast } from "../../../components/Toast.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import { UserPlusIcon } from "../../../components/icons.js";
import {
  buildTeamTree,
  memberLabel,
  teamStructureErrorKey,
  type RegionAdminProfile,
  type TeamStructure,
} from "../../../components/affiliate-team/affiliate-team-structure.js";
import {
  useAffiliateTeamStructure,
  type RegionAdminSaveInput,
  type TeamLeadSaveInput,
} from "../../../components/affiliate-team/hooks/useAffiliateTeamStructure.js";
import { ShopScopeSummary } from "../../../components/ecommerce/ShopScopeSummary.js";
import { AffiliateRegionAdminEditor } from "../../../components/affiliate-team/AffiliateRegionAdminEditor.js";
import { AffiliateStaffPermissionBadges } from "../../../components/affiliate-team/AffiliateStaffPermissionsField.js";
import { AffiliateTeamLeadEditor } from "../../../components/affiliate-team/AffiliateTeamLeadEditor.js";
import { AffiliateTeamStructureTree, type ParentSubject } from "./AffiliateTeamStructureTree.js";
import "../../../components/affiliate-team/AffiliateTeamStructure.css";

/** Ids and names only: the confirmation outlives the query result it was opened from. */
type PendingArchive =
  | { kind: "TEAM_LEAD"; id: string; displayName: string }
  | { kind: "REGION_ADMIN"; id: string; displayName: string };

/**
 * The admin's team-structure tab (ADR-112): the hierarchy tree, team lead
 * profiles, region admin profiles and the parent of every BD and lead.
 *
 * Editors and confirmations hold ids and primitive drafts only. The query
 * result is plain data, re-read on every render, so a refetch after a write can
 * never leave an editor pointing at a stale object.
 */
export const AffiliateTeamStructurePanel = observer(function AffiliateTeamStructurePanel() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const team = useAffiliateTeamStructure();
  const [leadEditor, setLeadEditor] = useState<{ leadId: string | null } | null>(null);
  const [adminEditor, setAdminEditor] = useState<{ adminId: string | null } | null>(null);
  const [pendingArchive, setPendingArchive] = useState<PendingArchive | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  // Changing the structure is the team-permissions feature of the plan (ADR-136 §4).
  const locked = usePlanFeature(GQL.PlanFeature.TeamPermissions).state === "missing";
  // The last change the plan refused, shown as the plan notice instead of a raw error toast.
  const [planRefusal, setPlanRefusal] = useState<unknown>(null);

  const structure = team.structure;

  /**
   * The one place write failures are shown: a plan refusal as the plan notice, otherwise translated
   * when the Backend refused with a known code.
   */
  function reportFailure(error: unknown) {
    if (isPlanRefusal(error)) {
      setPlanRefusal(error);
      return;
    }
    const key = teamStructureErrorKey(error);
    showToast(
      key ? t(key) : error instanceof Error ? error.message : t("ecommerce.updateFailed"),
      "error",
    );
  }

  async function runSave(write: () => Promise<void>, onSaved: () => void) {
    setPlanRefusal(null);
    setSaving(true);
    try {
      await write();
      onSaved();
      showToast(t("ecommerce.affiliateTeam.teamStructureSaved"), "success");
    } catch (error) {
      reportFailure(error);
    } finally {
      setSaving(false);
    }
  }

  function saveLead(input: TeamLeadSaveInput) {
    void runSave(
      () => team.saveTeamLead(input),
      () => setLeadEditor(null),
    );
  }

  function saveAdmin(input: RegionAdminSaveInput) {
    void runSave(
      () => team.saveRegionAdmin(input),
      () => setAdminEditor(null),
    );
  }

  async function setParent(subject: ParentSubject, parentLeadId: string | null) {
    setPlanRefusal(null);
    setBusyId(subject.id);
    try {
      await team.setParent(
        subject.kind === "TEAM_LEAD"
          ? GQL.AffiliateTeamParentSubjectKind.TeamLead
          : GQL.AffiliateTeamParentSubjectKind.BusinessDeveloper,
        subject.id,
        parentLeadId,
      );
      showToast(t("ecommerce.affiliateTeam.teamStructureSaved"), "success");
    } catch (error) {
      reportFailure(error);
    } finally {
      setBusyId(null);
    }
  }

  async function archivePending(pending: PendingArchive) {
    setPendingArchive(null);
    setPlanRefusal(null);
    setSaving(true);
    try {
      if (pending.kind === "TEAM_LEAD") await team.archiveTeamLead(pending.id);
      else await team.archiveRegionAdmin(pending.id);
      showToast(
        t(
          pending.kind === "TEAM_LEAD"
            ? "ecommerce.affiliateTeam.teamLeadArchived"
            : "ecommerce.affiliateTeam.regionAdminArchived",
        ),
        "success",
      );
    } catch (error) {
      reportFailure(error);
    } finally {
      setSaving(false);
    }
  }

  if (!structure) {
    return team.error ? (
      <TkAlert
        tone="danger"
        actions={
          <TkButton size="sm" onClick={() => void team.reload()}>
            {t("common.refresh")}
          </TkButton>
        }
      >
        {team.error.message}
      </TkAlert>
    ) : (
      <TkLoadingState label={t("common.loading")} />
    );
  }

  const tree = buildTeamTree(structure);
  const liveAdmins = structure.regionAdmins.filter((admin) => !admin.archivedAt);
  const archivedAdmins = structure.regionAdmins.filter((admin) => admin.archivedAt);
  const archivedCount = tree.archivedLeads.length + archivedAdmins.length;
  // The editors re-read their profile from the structure; if it is gone, close them.
  const leadEditorMissing =
    leadEditor?.leadId && !structure.teamLeads.some((lead) => lead.id === leadEditor.leadId);
  const adminEditorMissing =
    adminEditor?.adminId &&
    !structure.regionAdmins.some((admin) => admin.id === adminEditor.adminId);

  return (
    <div className="affiliate-team-structure">
      <PlanFeatureNotice feature={GQL.PlanFeature.TeamPermissions} />
      {!leadEditor && !adminEditor && <PlanRefusalAlert error={planRefusal} />}
      <TkPanel padding="none">
        <TkPanelHeader
          headingLevel={2}
          title={t("ecommerce.affiliateTeam.teamStructureTitle")}
          description={t("ecommerce.affiliateTeam.teamStructureDescription")}
          actions={
            <TkButton
              variant="primary"
              leadingIcon={<UserPlusIcon />}
              disabled={locked}
              onClick={() => setLeadEditor({ leadId: null })}
            >
              {t("ecommerce.affiliateTeam.teamLeadAdd")}
            </TkButton>
          }
        />
        <TkPanelBody>
          <AffiliateTeamStructureTree
            tree={tree}
            structure={structure}
            busyId={busyId}
            locked={locked}
            onSetParent={(subject, parentLeadId) => void setParent(subject, parentLeadId)}
            onEditLead={(leadId) => setLeadEditor({ leadId })}
            onArchiveLead={(leadId) => {
              const lead = structure.teamLeads.find((candidate) => candidate.id === leadId);
              if (lead)
                setPendingArchive({
                  kind: "TEAM_LEAD",
                  id: lead.id,
                  displayName: lead.displayName,
                });
            }}
          />
        </TkPanelBody>
      </TkPanel>

      <TkPanel padding="none">
        <TkPanelHeader
          headingLevel={2}
          title={t("ecommerce.affiliateTeam.regionAdminsTitle")}
          description={t("ecommerce.affiliateTeam.regionAdminsDescription")}
          actions={
            <TkButton
              variant="primary"
              leadingIcon={<UserPlusIcon />}
              disabled={locked}
              onClick={() => setAdminEditor({ adminId: null })}
            >
              {t("ecommerce.affiliateTeam.regionAdminAdd")}
            </TkButton>
          }
        />
        {liveAdmins.length === 0 ? (
          <TkPanelBody>
            <TkEmptyState title={t("ecommerce.affiliateTeam.regionAdminsEmpty")} />
          </TkPanelBody>
        ) : (
          <TkTableFrame variant="embedded">
            <table>
              <tbody>
                {liveAdmins.map((admin) => (
                  <RegionAdminRow
                    key={admin.id}
                    admin={admin}
                    structure={structure}
                    locked={locked}
                    onEdit={() => setAdminEditor({ adminId: admin.id })}
                    onArchive={() =>
                      setPendingArchive({
                        kind: "REGION_ADMIN",
                        id: admin.id,
                        displayName: admin.displayName,
                      })
                    }
                  />
                ))}
              </tbody>
            </table>
          </TkTableFrame>
        )}
      </TkPanel>

      {archivedCount > 0 && (
        <TkDisclosure
          label={t("ecommerce.affiliateTeam.teamStructureArchivedTitle", { count: archivedCount })}
        >
          <TkItemList>
            {tree.archivedLeads.map((lead) => (
              <TkItemListRow
                key={lead.id}
                title={<TkPrivate>{lead.displayName}</TkPrivate>}
                badges={<TkBadge tone="info">{t("ecommerce.affiliateTeam.teamLeadRole")}</TkBadge>}
                description={formatLocalizedDate(lead.archivedAt, i18n.language)}
              />
            ))}
            {archivedAdmins.map((admin) => (
              <TkItemListRow
                key={admin.id}
                title={<TkPrivate>{admin.displayName}</TkPrivate>}
                badges={
                  <TkBadge tone="accent">{t("ecommerce.affiliateTeam.regionAdminRole")}</TkBadge>
                }
                description={formatLocalizedDate(admin.archivedAt, i18n.language)}
              />
            ))}
          </TkItemList>
        </TkDisclosure>
      )}

      {leadEditor && !leadEditorMissing && (
        <AffiliateTeamLeadEditor
          structure={structure}
          leadId={leadEditor.leadId}
          saving={saving}
          planRefusal={planRefusal}
          onClose={() => setLeadEditor(null)}
          onSave={saveLead}
        />
      )}
      {adminEditor && !adminEditorMissing && (
        <AffiliateRegionAdminEditor
          structure={structure}
          adminId={adminEditor.adminId}
          saving={saving}
          planRefusal={planRefusal}
          onClose={() => setAdminEditor(null)}
          onSave={saveAdmin}
        />
      )}
      <ConfirmDialog
        isOpen={pendingArchive !== null}
        title={t(
          pendingArchive?.kind === "REGION_ADMIN"
            ? "ecommerce.affiliateTeam.regionAdminArchiveTitle"
            : "ecommerce.affiliateTeam.teamLeadArchiveTitle",
        )}
        message={t(
          pendingArchive?.kind === "REGION_ADMIN"
            ? "ecommerce.affiliateTeam.regionAdminArchiveMessage"
            : "ecommerce.affiliateTeam.teamLeadArchiveMessage",
          { name: pendingArchive?.displayName ?? "" },
        )}
        confirmLabel={t("ecommerce.affiliateTeam.teamStructureArchive")}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
        onConfirm={() => pendingArchive && void archivePending(pendingArchive)}
        onCancel={() => setPendingArchive(null)}
      />
    </div>
  );
});

function RegionAdminRow({
  admin,
  structure,
  locked,
  onEdit,
  onArchive,
}: {
  admin: RegionAdminProfile;
  structure: TeamStructure;
  locked: boolean;
  onEdit: () => void;
  onArchive: () => void;
}) {
  const { t } = useTranslation();
  const member = structure.eligibleRegionAdminMembers.find(
    (candidate) => candidate.userId === admin.memberUserId,
  );
  return (
    <tr>
      <td className="tk-v1-table-cell-shrink">
        <TkBadge tone="accent">{t("ecommerce.affiliateTeam.regionAdminRole")}</TkBadge>
      </td>
      <td>
        <strong>
          <TkPrivate>{admin.displayName}</TkPrivate>
        </strong>
        {member && (
          <>
            <br />
            <TkText tone="muted" size="supporting">
              <TkPrivate>{memberLabel(member)}</TkPrivate>
            </TkText>
          </>
        )}
        {!member && (
          <>
            {" "}
            <TkBadge tone="warning">
              {t("ecommerce.affiliateTeam.teamStructureMemberIneligibleShort")}
            </TkBadge>
          </>
        )}
      </td>
      <td>
        <AffiliateStaffPermissionBadges permissions={admin.permissions} />
      </td>
      <td>
        <TkText tone="muted" size="supporting">
          <ShopScopeSummary regions={admin.regions} shopIds={admin.shopIds} />
        </TkText>
      </td>
      <td className="tk-v1-table-cell-end">
        <TkCluster gap="sm" justify="end">
          <TkButton size="sm" variant="ghost" disabled={locked} onClick={onEdit}>
            {t("common.edit")}
          </TkButton>
          <TkButton size="sm" variant="ghost" disabled={locked} onClick={onArchive}>
            {t("ecommerce.affiliateTeam.teamStructureArchive")}
          </TkButton>
        </TkCluster>
      </td>
    </tr>
  );
}
