import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkButton,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkItemList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../../components/design-system/index.js";
import { AccountListRow } from "./AccountChipList.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import type { AccountRole } from "../hooks/useSubAccounts.js";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import { isBusinessDeveloperRole } from "../account-utils.js";

interface AccountRolesPanelProps {
  roles: AccountRole[];
  deletingRole: boolean;
  onDeleteRole: (roleId: string) => Promise<boolean>;
}

/**
 * The account's roles and the sections each one opens. Members get only built-in roles
 * (founder, 2026-12-13): an owner can no longer create or edit a role. A custom role made
 * before then stays listed, keeps working for the members who have it, and can be deleted
 * once nobody uses it. A future customization starts from the access layer of ADR-173
 * (what a person may do × on which shops), not from section checkboxes.
 *
 * The built-in Business Developer role is handed out only by creating a business
 * developer's login on the Affiliate Team page (ADR 085).
 */
export function AccountRolesPanel({ roles, deletingRole, onDeleteRole }: AccountRolesPanelProps) {
  const { t } = useTranslation();
  const { ofRole } = useRoleDisplayName(roles);
  // Deleting a leftover custom role is still the plan's team-permissions feature (ADR-136 §4).
  const teamPermissions = usePlanFeature(GQL.PlanFeature.TeamPermissions);
  const rolesLocked = teamPermissions.state === "missing";
  const [confirmDeleteRoleId, setConfirmDeleteRoleId] = useState<string | null>(null);

  function roleHint(role: AccountRole): string | null {
    if (isBusinessDeveloperRole(role)) {
      return t("subAccounts.businessDeveloperRoleHint", {
        section: t("nav.affiliateManagement"),
        page: t("nav.affiliateTeam"),
      });
    }
    return role.isSystem ? null : t("subAccounts.customRoleRetiredHint");
  }

  const confirmDeleteRole = confirmDeleteRoleId
    ? (roles.find((role) => role.id === confirmDeleteRoleId) ?? null)
    : null;

  return (
    <>
      <TkPanel as="section" padding="none" clip data-tutorial-id="account-roles">
        <TkPanelHeader
          headingLevel={2}
          title={t("subAccounts.rolesTitle")}
          description={t("subAccounts.rolesDescription")}
        />
        <TkPanelBody>
          {roles.length === 0 ? (
            <TkEmptyState title={t("subAccounts.noRoles")} />
          ) : (
            <TkItemList divided>
              {roles.map((role) => (
                <AccountListRow
                  key={role.id}
                  name={ofRole(role)}
                  badges={role.isSystem ? <TkBadge>{t("subAccounts.systemRole")}</TkBadge> : null}
                  meta={[t("subAccounts.roleMemberCount", { count: role.memberCount })]}
                  hint={roleHint(role)}
                  chips={
                    role.scopes.length === 0
                      ? [{ key: "none", label: t("subAccounts.noScopes") }]
                      : role.scopes.map((scope) => ({
                          key: scope,
                          label: t(`subAccounts.scope.${scope}`),
                        }))
                  }
                  actions={
                    role.isSystem ? null : (
                      <TkButton
                        variant="danger"
                        size="sm"
                        onClick={() => setConfirmDeleteRoleId(role.id)}
                        disabled={role.memberCount > 0 || deletingRole || rolesLocked}
                      >
                        {t("common.delete")}
                      </TkButton>
                    )
                  }
                />
              ))}
            </TkItemList>
          )}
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
