import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkButton,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkFormStack,
  TkItemList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
} from "../../../components/design-system/index.js";
import { AccountListRow } from "./AccountChipList.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import type { AccountRole } from "../hooks/useSubAccounts.js";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import { groupRoles, type RoleGroupId } from "../account-utils.js";

const GROUP_LABEL_KEYS: Record<RoleGroupId, string> = {
  SHOPS_AND_SERVICE: "subAccounts.roleGroupShops",
  CREATORS: "subAccounts.roleGroupCreators",
  RETIRED: "subAccounts.roleGroupRetired",
};

/**
 * The Roles tab: what each role can do and how many members hold it. Read-only. Three short notes
 * come first — the main account can do everything, the AI works within the member's role in chat
 * and for their channel contacts, BDs are also managed on the Affiliate team page. Members get only
 * built-in roles (founder, 2026-12-13): an owner can no longer create or edit a role. A custom
 * role made before then stays listed last, keeps working for the members who have it, and can be
 * deleted once nobody uses it. A future customization starts from the access layer of ADR-173
 * (what a person may do × on which shops), not from section checkboxes.
 *
 * A role's member count opens the Members tab filtered by that role.
 */
export function RolesTab({
  roles,
  deletingRole,
  onDeleteRole,
  onShowMembers,
}: {
  roles: AccountRole[];
  deletingRole: boolean;
  onDeleteRole: (roleId: string) => Promise<boolean>;
  onShowMembers: (roleId: string) => void;
}) {
  const { t } = useTranslation();
  const { ofRole, describeRole } = useRoleDisplayName(roles);
  // Deleting a leftover custom role is still the plan's team-permissions feature (ADR-136 §4).
  const teamPermissions = usePlanFeature(GQL.PlanFeature.TeamPermissions);
  const rolesLocked = teamPermissions.state === "missing";
  const [confirmDeleteRoleId, setConfirmDeleteRoleId] = useState<string | null>(null);

  const confirmDeleteRole = confirmDeleteRoleId
    ? (roles.find((role) => role.id === confirmDeleteRoleId) ?? null)
    : null;
  const groups = groupRoles(roles);

  return (
    <>
      <TkPanel as="section" padding="none" clip data-tutorial-id="account-roles">
        <TkPanelHeader
          headingLevel={2}
          title={t("subAccounts.rolesTitle")}
          description={t("subAccounts.rolesDescription")}
        />
        <TkPanelBody>
          <TkFormStack>
            <TkPanel as="aside" variant="subtle" padding="sm">
              <TkFormStack gap="sm">
                <TkText as="p" tone="secondary" size="supporting">
                  {t("subAccounts.rolesNoteOwner")}
                </TkText>
                <TkText as="p" tone="secondary" size="supporting">
                  {t("subAccounts.rolesNoteAi", {
                    chat: t("nav.chat"),
                    channels: t("nav.channels"),
                  })}
                </TkText>
                <TkText as="p" tone="secondary" size="supporting">
                  {t("subAccounts.rolesNoteBusinessDeveloper", {
                    section: t("nav.affiliateManagement"),
                    page: t("nav.affiliateTeam"),
                  })}
                </TkText>
              </TkFormStack>
            </TkPanel>
            {groups.length === 0 ? (
              <TkEmptyState title={t("subAccounts.noRoles")} />
            ) : (
              <TkFormStack>
                {groups.map((group) => (
                  <TkFormStack key={group.id} gap="sm">
                    <TkText as="p" tone="muted" size="supporting" strong>
                      {t(GROUP_LABEL_KEYS[group.id])}
                    </TkText>
                    <TkItemList divided>
                      {group.roles.map((role) => (
                        <AccountListRow
                          key={role.id}
                          name={ofRole(role)}
                          hint={describeRole(role)}
                          chips={
                            role.scopes.length === 0
                              ? [{ key: "none", label: t("subAccounts.noScopes") }]
                              : role.scopes.map((scope) => ({
                                  key: scope,
                                  label: t(`subAccounts.scope.${scope}`),
                                }))
                          }
                          actions={
                            <>
                              <TkButton
                                size="sm"
                                variant="link"
                                onClick={() => onShowMembers(role.id)}
                              >
                                {t("subAccounts.roleMemberCount", { count: role.memberCount })}
                              </TkButton>
                              {!role.isSystem && (
                                <TkButton
                                  variant="danger"
                                  size="sm"
                                  onClick={() => setConfirmDeleteRoleId(role.id)}
                                  disabled={role.memberCount > 0 || deletingRole || rolesLocked}
                                >
                                  {t("common.delete")}
                                </TkButton>
                              )}
                            </>
                          }
                        />
                      ))}
                    </TkItemList>
                  </TkFormStack>
                ))}
              </TkFormStack>
            )}
          </TkFormStack>
        </TkPanelBody>
      </TkPanel>

      <ConfirmDialog
        isOpen={confirmDeleteRole !== null}
        title={t("subAccounts.deleteRoleTitle")}
        message={t("subAccounts.deleteRoleMessage", {
          name: confirmDeleteRole ? ofRole(confirmDeleteRole) : "",
        })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          const roleId = confirmDeleteRoleId;
          setConfirmDeleteRoleId(null);
          if (roleId) onDeleteRole(roleId);
        }}
        onCancel={() => setConfirmDeleteRoleId(null)}
      />
    </>
  );
}
