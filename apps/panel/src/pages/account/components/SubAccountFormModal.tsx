import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import {
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkField,
  TkFormStack,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkText,
} from "../../../components/design-system/index.js";
import { ShopScopeEditor } from "../../../components/ecommerce/ShopScopeEditor.js";
import {
  isShopScopeDraftSaveable,
  scopeShopsFrom,
  shopScopeDraftFrom,
  shopScopeOfDraft,
  type BusinessDeveloperShopScopeDraft,
} from "../../../lib/affiliate-bd-shop-scope.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import type { AccountMember, AccountRole } from "../hooks/useSubAccounts.js";
import {
  assignableMemberRoles,
  isBusinessDeveloperRole,
  roleTakesShopScope,
} from "../account-utils.js";
import { PlanRefusalAlert } from "../../../components/billing/PlanNotices.js";
import { NewMemberRoleCards } from "./NewMemberRoleCards.js";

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
  /**
   * Creating only: picking the Business Developer role hands over to the new-BD form (a BD's login
   * is made from the BD itself). Without it the role is not offered here.
   */
  onChooseBusinessDeveloper?: () => void;
  onCreate: (input: GQL.CreateAccountMemberInput) => Promise<boolean>;
  onUpdate: (input: GQL.UpdateAccountMemberInput) => Promise<boolean>;
  onClose: () => void;
}

const UNRESTRICTED_SHOP_SCOPE: BusinessDeveloperShopScopeDraft = {
  shopScopeMode: "ALL",
  regions: [],
  shopIds: [],
};

/**
 * Create or edit one team member: sign-in, role, and which regions and shops the member works
 * with (ADR-173). A new member starts with the role, as cards; editing keeps the role select. The shop scope applies to the sections the role opens; a role holding only
 * Affiliate scopes takes none, because its reach comes from the Affiliate team settings.
 */
export const SubAccountFormModal = observer(function SubAccountFormModal({
  isOpen,
  editingMember,
  roles,
  saving,
  planRefusal,
  reEnableBlocked = false,
  onChooseBusinessDeveloper,
  onCreate,
  onUpdate,
  onClose,
}: SubAccountFormModalProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const { ofRole, describeRole } = useRoleDisplayName(roles);
  // Editing never moves a member to or from the Business Developer role: a BD's login is made from
  // the BD itself, and creating one hands over to the new-BD form.
  const assignableRoles = assignableMemberRoles(roles, editingMember?.roleId);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [roleId, setRoleId] = useState("");
  const [disabled, setDisabled] = useState(false);
  const [shopScope, setShopScope] =
    useState<BusinessDeveloperShopScopeDraft>(UNRESTRICTED_SHOP_SCOPE);

  const editingMemberId = editingMember?.id ?? null;

  // Reseed the draft whenever the modal opens on a different member. These are
  // plain GraphQL objects, so holding their values as primitives is safe.
  useEffect(() => {
    if (!isOpen) return;
    setEmail(editingMember?.email ?? "");
    setName(editingMember?.name ?? "");
    setPassword("");
    setRoleId(editingMember?.roleId ?? "");
    setDisabled(editingMember?.disabled ?? false);
    // Ids of deleted shops are dropped so a save never sends them; a scope that only held deleted
    // shops stays "specific" and blocks the save instead of silently becoming every shop.
    setShopScope(
      editingMember
        ? shopScopeDraftFrom(
            editingMember.shopAccess,
            new Set(scopeShopsFrom(entityStore.shops).map((shop) => shop.id)),
          )
        : UNRESTRICTED_SHOP_SCOPE,
    );
  }, [isOpen, editingMemberId]); // eslint-disable-line react-hooks/exhaustive-deps

  const isEditing = editingMemberId !== null;
  const selectedRole = roles.find((role) => role.id === roleId) ?? null;
  // A new BD is made by the new-BD form, which this dialog hands over to with "next".
  const choosingBusinessDeveloper =
    !isEditing && selectedRole !== null && isBusinessDeveloperRole(selectedRole);
  const takesShopScope =
    !choosingBusinessDeveloper && selectedRole !== null && roleTakesShopScope(selectedRole);
  const canSave =
    (isEditing ? Boolean(roleId) : Boolean(email.trim() && password && roleId)) &&
    (!takesShopScope || isShopScopeDraftSaveable(shopScope));

  async function handleSave() {
    if (!canSave) return;
    // A role that takes no shop scope always saves an empty one: moving a scoped member to such a
    // role must clear the scope in the same update, or the backend refuses the move.
    const shopAccess = takesShopScope ? shopScopeOfDraft(shopScope) : { regions: [], shopIds: [] };
    const ok = isEditing
      ? await onUpdate({
          memberId: editingMemberId!,
          name: name.trim() || null,
          roleId,
          password: password || null,
          disabled,
          shopAccess,
        })
      : await onCreate({
          email: email.trim(),
          name: name.trim() || null,
          password,
          roleId,
          shopAccess,
        });
    if (ok) onClose();
  }

  const title = isEditing ? t("subAccounts.editMember") : t("subAccounts.createMember");

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} hideHeader padding="none" size="lg">
      <TkModalHeader title={title} />
      <TkModalBody scroll>
        <TkFormStack>
          <PlanRefusalAlert error={planRefusal} />
          {!isEditing && (
            <NewMemberRoleCards
              roles={roles}
              value={roleId}
              onChange={setRoleId}
              canChooseBusinessDeveloper={Boolean(onChooseBusinessDeveloper)}
            />
          )}
          {choosingBusinessDeveloper ? (
            <TkText as="p" tone="muted" size="supporting">
              {t("subAccounts.businessDeveloperNextStepHint")}
            </TkText>
          ) : (
            <>
              <TkField
                type="email"
                width="lg"
                label={t("subAccounts.emailLabel")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("subAccounts.emailPlaceholder")}
                disabled={isEditing}
                hint={isEditing ? t("subAccounts.emailImmutableHint") : undefined}
              />
              <TkField
                width="md"
                label={t("subAccounts.nameLabel")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("subAccounts.namePlaceholder")}
              />
              <TkField
                type="password"
                width="md"
                label={
                  isEditing ? t("subAccounts.newPasswordLabel") : t("subAccounts.passwordLabel")
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("subAccounts.passwordPlaceholder")}
                autoComplete="new-password"
                hint={isEditing ? t("subAccounts.newPasswordHint") : undefined}
              />
              {isEditing ? (
                <TkChoiceSelect
                  width="md"
                  label={t("subAccounts.roleLabel")}
                  hint={selectedRole ? describeRole(selectedRole) : t("subAccounts.roleHint")}
                  value={roleId}
                  onChange={setRoleId}
                  placeholder={t("subAccounts.rolePlaceholder")}
                  options={assignableRoles.map((role) => ({
                    value: role.id,
                    label: ofRole(role),
                    description: t("subAccounts.roleMemberCount", { count: role.memberCount }),
                  }))}
                />
              ) : null}
              {takesShopScope && (
                <ShopScopeEditor
                  value={shopScope}
                  onChange={setShopScope}
                  allHint={t("subAccounts.shopScopeAllHint")}
                  specificHint={t("subAccounts.shopScopeSpecificHint")}
                />
              )}
              {selectedRole !== null && !takesShopScope && !choosingBusinessDeveloper && (
                <TkText as="p" tone="muted" size="supporting">
                  {t("subAccounts.shopScopeAffiliateRoleHint", {
                    section: t("nav.affiliateManagement"),
                    page: t("nav.affiliateTeam"),
                  })}
                </TkText>
              )}
            </>
          )}
          {isEditing && (
            <TkCheckbox
              label={t("subAccounts.disabledLabel")}
              checked={disabled}
              disabled={reEnableBlocked && editingMember?.disabled === true}
              onChange={setDisabled}
            />
          )}
        </TkFormStack>
      </TkModalBody>

      <TkModalFooter
        cancel={<TkButton onClick={onClose}>{t("common.cancel")}</TkButton>}
        primary={
          choosingBusinessDeveloper ? (
            <TkButton variant="primary" onClick={onChooseBusinessDeveloper}>
              {t("subAccounts.businessDeveloperNextStep")}
            </TkButton>
          ) : (
            <TkButton variant="primary" onClick={handleSave} disabled={!canSave} loading={saving}>
              {t("common.save")}
            </TkButton>
          )
        }
      />
    </Modal>
  );
});
