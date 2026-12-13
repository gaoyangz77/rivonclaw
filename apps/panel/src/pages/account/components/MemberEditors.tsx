import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkConfirmDialog as ConfirmDialog } from "../../../components/design-system/index.js";
import { AffiliateDeveloperCreateHost } from "../../../components/affiliate-team/AffiliateDeveloperCreateHost.js";
import { AffiliateDeveloperDetailHost } from "../../../components/affiliate-team/AffiliateDeveloperDetailHost.js";
import { AffiliateRegionAdminEditor } from "../../../components/affiliate-team/AffiliateRegionAdminEditor.js";
import { AffiliateTeamLeadEditor } from "../../../components/affiliate-team/AffiliateTeamLeadEditor.js";
import type { useMemberAffiliateRecords } from "../hooks/useMemberAffiliateRecords.js";
import type { useMemberEditors } from "../hooks/useMemberEditors.js";
import type { useSubAccounts } from "../hooks/useSubAccounts.js";
import { SubAccountFormModal } from "./SubAccountFormModal.js";

/**
 * Every dialog the Members tab can open: the member form, the delete confirmation, a BD's detail
 * and new-BD form (the same dialogs as Creators › Team), and the team-lead and region-admin
 * editors. Each reads its record at render from the id the editors hook holds.
 */
export const MemberEditors = observer(function MemberEditors({
  editors,
  subAccounts,
  records,
  reEnableBlocked,
}: {
  editors: ReturnType<typeof useMemberEditors>;
  subAccounts: ReturnType<typeof useSubAccounts>;
  records: ReturnType<typeof useMemberAffiliateRecords>;
  reEnableBlocked: boolean;
}) {
  const { t } = useTranslation();
  const { members, roles } = subAccounts;
  const structure = records.team.structure;

  const formMember = editors.form?.memberId
    ? (members.find((member) => member.id === editors.form?.memberId) ?? null)
    : null;
  const confirmDeleteMember = editors.confirmDeleteMemberId
    ? (members.find((member) => member.id === editors.confirmDeleteMemberId) ?? null)
    : null;
  const detailDeveloper = editors.developerDetail
    ? (records.developers?.find(
        (developer) => developer.id === editors.developerDetail?.developerId,
      ) ?? null)
    : null;
  // An editor whose profile has gone from the structure (archived elsewhere) closes with it.
  const leadEditorProfileGone =
    editors.leadEditor?.profileId &&
    !structure?.teamLeads.some((lead) => lead.id === editors.leadEditor?.profileId);
  const adminEditorProfileGone =
    editors.adminEditor?.profileId &&
    !structure?.regionAdmins.some((admin) => admin.id === editors.adminEditor?.profileId);

  return (
    <>
      <SubAccountFormModal
        isOpen={editors.form !== null}
        editingMember={formMember}
        roles={roles}
        saving={subAccounts.savingMember}
        planRefusal={subAccounts.planRefusal}
        reEnableBlocked={reEnableBlocked}
        onChooseBusinessDeveloper={editors.startNewDeveloper}
        onCreate={editors.createMember}
        onUpdate={subAccounts.updateMember}
        onClose={editors.closeForm}
      />

      <ConfirmDialog
        isOpen={confirmDeleteMember !== null}
        title={t("subAccounts.deleteMemberTitle")}
        message={t("subAccounts.deleteMemberMessage", { email: confirmDeleteMember?.email ?? "" })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={editors.confirmDelete}
        onCancel={editors.cancelDelete}
      />

      {editors.creatingDeveloper && (
        <AffiliateDeveloperCreateHost
          onCreated={editors.developerCreated}
          onClose={editors.closeNewDeveloper}
        />
      )}
      {editors.developerDetail && detailDeveloper && (
        <AffiliateDeveloperDetailHost
          developer={detailDeveloper}
          initialTab={editors.developerDetail.tab}
          onClose={editors.closeDeveloperDetail}
        />
      )}

      {editors.leadEditor && structure && !leadEditorProfileGone && (
        <AffiliateTeamLeadEditor
          structure={structure}
          leadId={editors.leadEditor.profileId}
          initialMemberUserId={editors.leadEditor.memberUserId}
          saving={editors.profileSaving}
          planRefusal={editors.profilePlanRefusal}
          onClose={editors.closeLeadEditor}
          onSave={editors.saveLead}
        />
      )}
      {editors.adminEditor && structure && !adminEditorProfileGone && (
        <AffiliateRegionAdminEditor
          structure={structure}
          adminId={editors.adminEditor.profileId}
          initialMemberUserId={editors.adminEditor.memberUserId}
          saving={editors.profileSaving}
          planRefusal={editors.profilePlanRefusal}
          onClose={editors.closeAdminEditor}
          onSave={editors.saveAdmin}
        />
      )}
    </>
  );
});
