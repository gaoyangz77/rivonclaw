import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { GQL } from "@rivonclaw/core";
import { TkAlert, TkTabs } from "../../../components/design-system/index.js";
import { usePlanFeature, usePlanSubAccounts } from "../../../components/billing/usePlanAccess.js";
import {
  PlanRefusalAlert,
  PlanSubAccountLimitNotice,
} from "../../../components/billing/PlanNotices.js";
import { useMemberAffiliateRecords } from "../hooks/useMemberAffiliateRecords.js";
import { useMemberEditors } from "../hooks/useMemberEditors.js";
import { useSubAccounts } from "../hooks/useSubAccounts.js";
import { NO_MEMBER_FILTERS, type MemberFilters } from "../member-filter.js";
import { assignableMemberRoles } from "../account-utils.js";
import { MemberEditors } from "./MemberEditors.js";
import { MembersTab } from "./MembersTab.js";
import { RolesTab } from "./RolesTab.js";

type MembersPageTab = "MEMBERS" | "ROLES";

/**
 * Members & permissions for the account owner: a Members tab (every sub-account in one table, with
 * the role's own edit dialog) and a read-only Roles tab. The section only composes: the lists come
 * from `useSubAccounts`, the Affiliate records behind the shop-range column from
 * `useMemberAffiliateRecords`, and the open dialogs from `useMemberEditors`.
 */
export const SubAccountsSection = observer(function SubAccountsSection() {
  const { t } = useTranslation();
  const subAccounts = useSubAccounts();
  const records = useMemberAffiliateRecords();
  const editors = useMemberEditors({ subAccounts, records });
  // Credit plans (ADR-136 §4): the plan's sub-account limit. Adding and re-enabling take a slot.
  const planSlots = usePlanSubAccounts();
  const noFreeSlot = planSlots.applies && planSlots.reached;
  // Changing the team structure (a lead's or region admin's profile) is the team-permissions feature.
  const profilesLocked = usePlanFeature(GQL.PlanFeature.TeamPermissions).state === "missing";
  const [tab, setTab] = useState<MembersPageTab>("MEMBERS");
  const [filters, setFilters] = useState<MemberFilters>(NO_MEMBER_FILTERS);

  const { members, roles } = subAccounts;
  const canCreateMember = assignableMemberRoles(roles).length > 0 && !noFreeSlot;

  return (
    <>
      <PlanSubAccountLimitNotice />
      {editors.form === null && <PlanRefusalAlert error={subAccounts.planRefusal} />}
      {subAccounts.loadError && (
        <TkAlert tone="danger">
          {t("common.operationFailed", { message: subAccounts.loadError.message })}
        </TkAlert>
      )}

      <TkTabs
        label={t("subAccounts.tabsLabel")}
        items={[
          { id: "MEMBERS", label: t("subAccounts.tabMembers"), count: members.length },
          { id: "ROLES", label: t("subAccounts.tabRoles"), count: roles.length },
        ]}
        value={tab}
        onChange={(value) => setTab(value as MembersPageTab)}
      />

      {tab === "MEMBERS" ? (
        <MembersTab
          members={members}
          roles={roles}
          loading={subAccounts.loading}
          filters={filters}
          onFiltersChange={setFilters}
          sources={records.sources}
          canCreate={canCreateMember}
          onCreate={editors.openCreate}
          actions={{
            onEdit: editors.openEdit,
            onEditSignIn: editors.openForm,
            onToggleDisabled: editors.toggleDisabled,
            onDelete: editors.requestDelete,
            onLoginAs: (memberId) => void editors.loginAs(memberId),
          }}
          rowState={{
            profilesLocked,
            noFreeSlot,
            savingMember: subAccounts.savingMember,
            deletingMember: subAccounts.deletingMember,
            switchingMemberId: editors.switchingMemberId,
          }}
        />
      ) : (
        <RolesTab
          roles={roles}
          deletingRole={subAccounts.deletingRole}
          onDeleteRole={subAccounts.deleteRole}
          onShowMembers={(roleId) => {
            setFilters({ ...NO_MEMBER_FILTERS, roleId });
            setTab("MEMBERS");
          }}
        />
      )}

      <MemberEditors
        editors={editors}
        subAccounts={subAccounts}
        records={records}
        reEnableBlocked={noFreeSlot}
      />
    </>
  );
});
