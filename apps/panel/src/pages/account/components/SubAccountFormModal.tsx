import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import {
  TkButton,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
} from "../../../components/design-system/index.js";
import { Select } from "../../../components/inputs/Select.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import type { AccountMember, AccountRole } from "../hooks/useSubAccounts.js";
import { assignableMemberRoles } from "../account-utils.js";
import { PlanRefusalAlert } from "../../../components/billing/PlanNotices.js";

interface SubAccountFormModalProps {
  isOpen: boolean;
  /** Null = create a new sub-account. */
  editingMember: AccountMember | null;
  roles: AccountRole[];
  saving: boolean;
  /** The last request the plan refused; shown in the form because the form stays open on a refusal. */
  planRefusal?: unknown;
  /** The plan's sub-account limit is reached: a disabled sub-account cannot be turned back on. */
  reEnableBlocked?: boolean;
  onCreate: (input: GQL.CreateAccountMemberInput) => Promise<boolean>;
  onUpdate: (input: GQL.UpdateAccountMemberInput) => Promise<boolean>;
  onClose: () => void;
}

export function SubAccountFormModal({
  isOpen,
  editingMember,
  roles,
  saving,
  planRefusal,
  reEnableBlocked = false,
  onCreate,
  onUpdate,
  onClose,
}: SubAccountFormModalProps) {
  const { t } = useTranslation();
  const { ofRole } = useRoleDisplayName(roles);
  // A business developer's login is created from the BD on the Affiliate Team
  // & Channels page, so this form never offers the Business Developer role.
  const assignableRoles = assignableMemberRoles(roles);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");
  const [disabled, setDisabled] = useState(false);

  const editingMemberId = editingMember?.id ?? null;

  // Reseed the draft whenever the modal opens on a different member. These are
  // plain GraphQL objects, so holding their values as primitives is safe.
  useEffect(() => {
    if (!isOpen) return;
    setEmail(editingMember?.email ?? "");
    setName(editingMember?.name ?? "");
    setPassword("");
    setRoleId(editingMember?.roleId ?? assignableRoles[0]?.id ?? "");
    setDisabled(editingMember?.disabled ?? false);
  }, [isOpen, editingMemberId]); // eslint-disable-line react-hooks/exhaustive-deps

  const isEditing = editingMemberId !== null;
  const canSave = isEditing ? Boolean(roleId) : Boolean(email.trim() && password && roleId);

  async function handleSave() {
    if (!canSave) return;
    const ok = isEditing
      ? await onUpdate({
          memberId: editingMemberId!,
          name: name.trim() || null,
          roleId,
          password: password || null,
          disabled,
        })
      : await onCreate({
          email: email.trim(),
          name: name.trim() || null,
          password,
          roleId,
        });
    if (ok) onClose();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? t("subAccounts.editMember") : t("subAccounts.createMember")}
      padding="none"
    >
      <TkModalBody className="modal-form-col">
        <PlanRefusalAlert error={planRefusal} />
        <div>
          <label className="form-label-block">{t("subAccounts.emailLabel")}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("subAccounts.emailPlaceholder")}
            className="input-full"
            disabled={isEditing}
          />
          {isEditing && <div className="form-hint">{t("subAccounts.emailImmutableHint")}</div>}
        </div>

        <div>
          <label className="form-label-block">{t("subAccounts.nameLabel")}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("subAccounts.namePlaceholder")}
            className="input-full"
          />
        </div>

        <div>
          <label className="form-label-block">
            {isEditing ? t("subAccounts.newPasswordLabel") : t("subAccounts.passwordLabel")}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("subAccounts.passwordPlaceholder")}
            className="input-full"
            autoComplete="new-password"
          />
          {isEditing && <div className="form-hint">{t("subAccounts.newPasswordHint")}</div>}
        </div>

        <div>
          <label className="form-label-block">{t("subAccounts.roleLabel")}</label>
          <div className="form-hint">{t("subAccounts.roleHint")}</div>
          <Select
            value={roleId}
            onChange={setRoleId}
            className="input-full"
            placeholder={t("subAccounts.rolePlaceholder")}
            options={assignableRoles.map((role) => ({
              value: role.id,
              label: ofRole(role),
              description: t("subAccounts.roleMemberCount", { count: role.memberCount }),
            }))}
          />
        </div>

        {isEditing && (
          <label className="form-checkbox-row">
            <input
              type="checkbox"
              checked={disabled}
              disabled={reEnableBlocked && editingMember?.disabled === true}
              onChange={(e) => setDisabled(e.target.checked)}
            />
            <span className="form-checkbox-label">{t("subAccounts.disabledLabel")}</span>
          </label>
        )}
      </TkModalBody>

      <TkModalFooter
        cancel={<TkButton onClick={onClose}>{t("common.cancel")}</TkButton>}
        primary={
          <TkButton variant="primary" onClick={handleSave} disabled={!canSave || saving}>
            {saving ? t("common.loading") : t("common.save")}
          </TkButton>
        }
      />
    </Modal>
  );
}
