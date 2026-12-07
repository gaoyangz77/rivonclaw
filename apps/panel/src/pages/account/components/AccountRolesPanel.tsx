import { useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkButton,
  TkCheckbox,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkItemList,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../../components/design-system/index.js";
import { AccountListRow } from "./AccountChipList.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import type { AccountRole } from "../hooks/useSubAccounts.js";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import { PlanFeatureNotice } from "../../../components/billing/PlanNotices.js";
import { GRANTABLE_ROLE_SCOPES, isBusinessDeveloperRole } from "../account-utils.js";

interface AccountRolesPanelProps {
  roles: AccountRole[];
  savingRole: boolean;
  deletingRole: boolean;
  onWriteRole: (input: GQL.WriteAccountRoleInput) => Promise<boolean>;
  onDeleteRole: (roleId: string) => Promise<boolean>;
}

/**
 * The roles panel and its form dialog, so the owner can adjust what each sub-account sees.
 *
 * The built-in Business Developer role is shown but never edited: its sections
 * are fixed, and it is handed out only by creating a business developer's
 * login on the Affiliate Team & Settings page (ADR 085).
 */
export function AccountRolesPanel({
  roles,
  savingRole,
  deletingRole,
  onWriteRole,
  onDeleteRole,
}: AccountRolesPanelProps) {
  const { t } = useTranslation();
  const { ofRole } = useRoleDisplayName(roles);
  // Writing and deleting roles is the team-permissions feature of the plan (ADR-136 §4).
  const teamPermissions = usePlanFeature(GQL.PlanFeature.TeamPermissions);
  const rolesLocked = teamPermissions.state === "missing";
  // "new" = the create dialog; a role id = that role's edit dialog.
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftScopes, setDraftScopes] = useState<GQL.PermissionScope[]>([]);
  const [confirmDeleteRoleId, setConfirmDeleteRoleId] = useState<string | null>(null);

  function openCreate() {
    setEditingKey("new");
    setDraftName("");
    setDraftScopes([]);
  }

  function openEdit(role: AccountRole) {
    setEditingKey(role.id);
    setDraftName(role.name);
    setDraftScopes([...role.scopes]);
  }

  function closeEditor() {
    setEditingKey(null);
  }

  function toggleDraftScope(scope: GQL.PermissionScope) {
    setDraftScopes((current) =>
      current.includes(scope) ? current.filter((s) => s !== scope) : [...current, scope],
    );
  }

  async function handleSave() {
    if (!draftName.trim()) return;
    const ok = await onWriteRole({
      roleId: editingKey === "new" ? null : editingKey,
      name: draftName.trim(),
      scopes: draftScopes,
    });
    if (ok) closeEditor();
  }

  /**
   * Why a role cannot be changed, or null when it can be.
   *
   * Built-in roles are fixed by the product: the backend refuses to edit or
   * delete them, so they get no Edit/Delete buttons at all. A custom role can
   * be deleted only once no sub-account uses it.
   */
  function roleLockedHint(role: AccountRole): string | null {
    if (isBusinessDeveloperRole(role)) {
      return t("subAccounts.businessDeveloperRoleHint", {
        section: t("nav.affiliateManagement"),
        page: t("nav.affiliateTeam"),
      });
    }
    if (role.isSystem) return t("subAccounts.systemRoleLockedHint");
    if (role.memberCount > 0) return t("subAccounts.roleInUseHint");
    return null;
  }

  const confirmDeleteRole = confirmDeleteRoleId
    ? (roles.find((role) => role.id === confirmDeleteRoleId) ?? null)
    : null;

  const editorOpen = editingKey !== null;

  return (
    <>
      <PlanFeatureNotice feature={GQL.PlanFeature.TeamPermissions} />
      <TkPanel as="section" padding="none" clip data-tutorial-id="account-roles">
        <TkPanelHeader
          headingLevel={2}
          title={t("subAccounts.rolesTitle")}
          description={t("subAccounts.rolesDescription")}
          actions={
            <TkButton onClick={openCreate} disabled={rolesLocked}>
              {t("subAccounts.createRole")}
            </TkButton>
          }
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
                  hint={roleLockedHint(role)}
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
                      <>
                        <TkButton size="sm" onClick={() => openEdit(role)} disabled={rolesLocked}>
                          {t("common.edit")}
                        </TkButton>
                        <TkButton
                          variant="danger"
                          size="sm"
                          onClick={() => setConfirmDeleteRoleId(role.id)}
                          disabled={role.memberCount > 0 || deletingRole || rolesLocked}
                          title={roleLockedHint(role) ?? undefined}
                        >
                          {t("common.delete")}
                        </TkButton>
                      </>
                    )
                  }
                />
              ))}
            </TkItemList>
          )}
        </TkPanelBody>
      </TkPanel>

      <TkModal
        isOpen={editorOpen}
        onClose={closeEditor}
        title={editingKey === "new" ? t("subAccounts.createRole") : t("subAccounts.editRole")}
        hideHeader
        padding="none"
        size="lg"
      >
        <TkModalHeader
          title={editingKey === "new" ? t("subAccounts.createRole") : t("subAccounts.editRole")}
        />
        <TkModalBody scroll>
          <TkFormStack>
            <TkField
              width="md"
              label={t("subAccounts.roleNameLabel")}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder={t("subAccounts.roleNamePlaceholder")}
            />
            <TkFormGroup
              title={t("subAccounts.roleScopesLabel")}
              description={t("subAccounts.roleScopesHint")}
            >
              <div className="acct-role-scope-grid">
                {GRANTABLE_ROLE_SCOPES.map((scope) => (
                  <TkCheckbox
                    key={scope}
                    label={t(`subAccounts.scope.${scope}`)}
                    checked={draftScopes.includes(scope)}
                    onChange={() => toggleDraftScope(scope)}
                  />
                ))}
              </div>
            </TkFormGroup>
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          cancel={<TkButton onClick={closeEditor}>{t("common.cancel")}</TkButton>}
          primary={
            <TkButton
              variant="primary"
              onClick={handleSave}
              disabled={!draftName.trim()}
              loading={savingRole}
            >
              {t("common.save")}
            </TkButton>
          }
        />
      </TkModal>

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
