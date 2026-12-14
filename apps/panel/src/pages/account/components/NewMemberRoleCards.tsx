import { useTranslation } from "react-i18next";
import { TkChoiceCards, TkFormStack, TkText } from "../../../components/design-system/index.js";
import { useRoleDisplayName } from "../hooks/useRoleDisplayName.js";
import type { AccountRole } from "../hooks/useSubAccounts.js";
import { groupRoles, isBusinessDeveloperRole, type RoleGroupId } from "../account-utils.js";

const GROUP_LABEL_KEYS: Record<RoleGroupId, string> = {
  SHOPS_AND_SERVICE: "subAccounts.roleGroupShops",
  CREATORS: "subAccounts.roleGroupCreators",
  RETIRED: "subAccounts.roleGroupRetired",
};

/**
 * The first step of a new member: the role, as cards in two groups (stores and support, Creators),
 * each with a line on what it does; the chosen role's full description follows the cards, so the
 * owner reads what the member will be able to do before saving. Only built-in roles the account
 * has are offered.
 * `value` is a role id; "" means none chosen yet. The BD role is offered only when the caller can
 * start the new-BD form (`canChooseBusinessDeveloper`); selecting it only selects it — the dialog
 * then offers "next" to that form, so moving through the cards with the arrow keys never leaves.
 */
export function NewMemberRoleCards({
  roles,
  value,
  onChange,
  canChooseBusinessDeveloper,
}: {
  roles: AccountRole[];
  value: string;
  onChange: (roleId: string) => void;
  canChooseBusinessDeveloper: boolean;
}) {
  const { t } = useTranslation();
  const { ofRole, describeRole } = useRoleDisplayName(roles);
  const selected = roles.find((role) => role.id === value) ?? null;
  const groups = groupRoles(roles.filter((role) => role.isSystem)).map((group) => ({
    ...group,
    roles: group.roles.filter(
      (role) => canChooseBusinessDeveloper || !isBusinessDeveloperRole(role),
    ),
  }));

  return (
    <TkFormStack gap="sm">
      <TkText as="p" tone="muted" size="supporting" strong>
        {t("subAccounts.roleLabel")}
      </TkText>
      {groups
        .filter((group) => group.roles.length > 0)
        .map((group) => (
          <TkFormStack key={group.id} gap="sm">
            <TkText as="p" tone="muted" size="supporting">
              {t(GROUP_LABEL_KEYS[group.id])}
            </TkText>
            <TkChoiceCards
              label={t(GROUP_LABEL_KEYS[group.id])}
              value={value}
              onChange={onChange}
              options={group.roles.map((role) => ({
                value: role.id,
                title: ofRole(role),
                description: t(`subAccounts.systemRoleSummaries.${role.systemKey}`),
              }))}
            />
          </TkFormStack>
        ))}
      {selected && (
        <TkText as="p" tone="secondary" size="supporting" aria-live="polite">
          {describeRole(selected)}
        </TkText>
      )}
    </TkFormStack>
  );
}
