import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { getHost } from "../../../host/index.js";
import { useToast } from "../../../components/Toast.js";
import { isPlanRefusal } from "../../../components/billing/PlanNotices.js";
import { teamStructureErrorKey } from "../../../components/affiliate-team/affiliate-team-structure.js";
import type {
  RegionAdminSaveInput,
  TeamLeadSaveInput,
} from "../../../components/affiliate-team/hooks/useAffiliateTeamStructure.js";
import type { DeveloperDetailTab } from "../../../components/affiliate-team/hooks/useAffiliateDeveloperRoster.js";
import { memberEditTarget } from "../member-edit-target.js";
import type { useMemberAffiliateRecords } from "./useMemberAffiliateRecords.js";
import type { useSubAccounts } from "./useSubAccounts.js";

type SubAccounts = ReturnType<typeof useSubAccounts>;
type AffiliateRecords = ReturnType<typeof useMemberAffiliateRecords>;

/** Ids and primitives only: dialogs outlive the query results they were opened from. */
type ProfileEditor = { profileId: string | null; memberUserId: string };

/**
 * Which dialog the Members tab has open, and the actions that open and finish them.
 *
 * "Edit" opens the dialog of the member's role (`memberEditTarget`): the member form, a BD's
 * detail, or a team-lead / region-admin editor. A new member starts in the member form with the
 * role chosen first; a BD continues in the new-BD form and then the BD's login tab, a team lead or
 * region admin continues in that profile's editor with the new member preselected.
 *
 * State holds ids and flags, never records: every dialog re-reads its record at render.
 */
export function useMemberEditors({
  subAccounts,
  records,
}: {
  subAccounts: SubAccounts;
  records: AffiliateRecords;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { members, roles } = subAccounts;
  const { sources, team } = records;

  /** The member form; `memberId` null creates a member. */
  const [form, setForm] = useState<{ memberId: string | null } | null>(null);
  const [developerDetail, setDeveloperDetail] = useState<{
    developerId: string;
    tab: DeveloperDetailTab;
  } | null>(null);
  const [creatingDeveloper, setCreatingDeveloper] = useState(false);
  const [leadEditor, setLeadEditor] = useState<ProfileEditor | null>(null);
  const [adminEditor, setAdminEditor] = useState<ProfileEditor | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);
  // The last profile change the plan refused: shown inside the editor, which stays open.
  const [profilePlanRefusal, setProfilePlanRefusal] = useState<unknown>(null);
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<string | null>(null);
  const [switchingMemberId, setSwitchingMemberId] = useState<string | null>(null);

  function openCreate() {
    setForm({ memberId: null });
  }

  function openForm(memberId: string) {
    setForm({ memberId });
  }

  function closeForm() {
    subAccounts.clearPlanRefusal();
    setForm(null);
  }

  /** Edit: the dialog that belongs to the member's role. */
  function openEdit(memberId: string) {
    const member = members.find((candidate) => candidate.id === memberId);
    if (!member) return;
    const target = memberEditTarget(member, sources);
    switch (target.kind) {
      case "MEMBER_FORM":
        openForm(memberId);
        return;
      case "DEVELOPER":
        setDeveloperDetail({ developerId: target.developerId, tab: "CHANNELS" });
        return;
      case "TEAM_LEAD":
        setProfilePlanRefusal(null);
        setLeadEditor({ profileId: target.leadId, memberUserId: memberId });
        return;
      case "REGION_ADMIN":
        setProfilePlanRefusal(null);
        setAdminEditor({ profileId: target.adminId, memberUserId: memberId });
        return;
      case "UNAVAILABLE":
        return;
    }
  }

  /**
   * Create a member and, for a team lead or region admin, carry on in that role's editor with the
   * new member preselected. The structure is reloaded first so the editor lists the new member.
   */
  async function createMember(input: GQL.CreateAccountMemberInput): Promise<boolean> {
    const memberId = await subAccounts.createMember(input);
    if (!memberId) return false;
    const roleKey = roles.find((role) => role.id === input.roleId)?.systemKey;
    const profileRole =
      roleKey === GQL.AccountSystemRoleKey.AffiliateTeamLead ||
      roleKey === GQL.AccountSystemRoleKey.AffiliateRegionAdmin
        ? roleKey
        : null;
    if (profileRole) {
      try {
        await team.reload();
      } catch (error) {
        showToast(
          t("common.operationFailed", {
            message: error instanceof Error ? error.message : String(error),
          }),
          "error",
        );
        return true;
      }
      setProfilePlanRefusal(null);
      if (profileRole === GQL.AccountSystemRoleKey.AffiliateTeamLead) {
        setLeadEditor({ profileId: null, memberUserId: memberId });
      } else {
        setAdminEditor({ profileId: null, memberUserId: memberId });
      }
    }
    return true;
  }

  /** The new-member form's BD card: the member form hands over to the new-BD form. */
  function startNewDeveloper() {
    closeForm();
    setCreatingDeveloper(true);
  }

  function developerCreated(developerId: string) {
    setCreatingDeveloper(false);
    setDeveloperDetail({ developerId, tab: "LOGIN" });
  }

  function closeDeveloperDetail() {
    setDeveloperDetail(null);
    // A BD's login is made, disabled and deleted in its own dialog; reload the members to show it.
    // A failed reload shows in the page's load-error alert (the queries' own error state).
    void subAccounts.refresh().catch(() => undefined);
  }

  /** The one place a profile write's failure is shown. */
  function reportProfileFailure(error: unknown) {
    if (isPlanRefusal(error)) {
      setProfilePlanRefusal(error);
      return;
    }
    const key = teamStructureErrorKey(error);
    showToast(
      key ? t(key) : error instanceof Error ? error.message : t("ecommerce.updateFailed"),
      "error",
    );
  }

  async function saveProfile(write: () => Promise<void>, close: () => void) {
    setProfilePlanRefusal(null);
    setProfileSaving(true);
    try {
      await write();
      close();
      showToast(t("ecommerce.affiliateTeam.teamStructureSaved"), "success");
    } catch (error) {
      reportProfileFailure(error);
    } finally {
      setProfileSaving(false);
    }
  }

  function saveLead(input: TeamLeadSaveInput) {
    void saveProfile(
      () => team.saveTeamLead(input),
      () => setLeadEditor(null),
    );
  }

  function saveAdmin(input: RegionAdminSaveInput) {
    void saveProfile(
      () => team.saveRegionAdmin(input),
      () => setAdminEditor(null),
    );
  }

  function toggleDisabled(memberId: string) {
    const member = members.find((candidate) => candidate.id === memberId);
    if (!member) return;
    void subAccounts.updateMember({ memberId, disabled: !member.disabled });
  }

  function confirmDelete() {
    const memberId = confirmDeleteMemberId;
    setConfirmDeleteMemberId(null);
    if (memberId) void subAccounts.deleteMember(memberId);
  }

  async function loginAs(memberId: string) {
    setSwitchingMemberId(memberId);
    try {
      await getHost().auth.switchToMember(memberId);
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      const message =
        code === "ACCOUNT_SWITCH_CLIENT_UNAVAILABLE"
          ? t("subAccounts.loginAsClientUpdateRequired")
          : code === "ACCOUNT_SWITCH_BACKEND_UNAVAILABLE"
            ? t("subAccounts.loginAsServerUpdateRequired")
            : error instanceof Error
              ? error.message
              : String(error);
      showToast(t("common.operationFailed", { message }), "error");
    } finally {
      setSwitchingMemberId(null);
    }
  }

  return {
    form,
    developerDetail,
    creatingDeveloper,
    leadEditor,
    adminEditor,
    profileSaving,
    profilePlanRefusal,
    confirmDeleteMemberId,
    switchingMemberId,
    openCreate,
    openEdit,
    openForm,
    closeForm,
    createMember,
    startNewDeveloper,
    developerCreated,
    closeDeveloperDetail,
    closeNewDeveloper: () => setCreatingDeveloper(false),
    closeLeadEditor: () => setLeadEditor(null),
    closeAdminEditor: () => setAdminEditor(null),
    saveLead,
    saveAdmin,
    toggleDisabled,
    requestDelete: (memberId: string) => setConfirmDeleteMemberId(memberId),
    cancelDelete: () => setConfirmDeleteMemberId(null),
    confirmDelete,
    loginAs,
  };
}
