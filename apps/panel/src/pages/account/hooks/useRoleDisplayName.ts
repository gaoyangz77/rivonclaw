import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import type { AccountMember, AccountRole } from "./useSubAccounts.js";

/**
 * Display names for account roles, and the line on what each lets a member do.
 *
 * A built-in role is translated by its stable `systemKey` (ADR 085 retired
 * matching built-in roles by their stored English name). A role the owner
 * created keeps its name verbatim in every locale.
 *
 * @param roles the account's roles, as loaded by `useSubAccounts`
 */
export function useRoleDisplayName(roles: AccountRole[]) {
  const { t } = useTranslation();

  function translate(name: string, systemKey: GQL.AccountSystemRoleKey | null | undefined): string {
    return systemKey ? (t(`subAccounts.systemRoleNames.${systemKey}`) as string) : name;
  }

  /** What a role lets a member do: a built-in role's description, or the retired note for a custom one. */
  function describe(systemKey: GQL.AccountSystemRoleKey | null | undefined): string {
    return systemKey
      ? (t(`subAccounts.systemRoleDescriptions.${systemKey}`, { chat: t("nav.chat") }) as string)
      : (t("subAccounts.customRoleRetiredHint") as string);
  }

  return {
    /** For a role row, which carries its built-in key itself. */
    ofRole: (role: AccountRole) => translate(role.name, role.systemKey),

    /**
     * For a member row: the member carries its role's built-in key; a custom
     * role's current name comes from the role list loaded alongside it, falling
     * back to the name the member row carries when its role is gone.
     */
    ofMember: (member: AccountMember): string => {
      if (member.roleSystemKey) return translate(member.roleName ?? "", member.roleSystemKey);
      const role = roles.find((candidate) => candidate.id === member.roleId);
      return role ? translate(role.name, role.systemKey) : (member.roleName ?? "");
    },

    /** What the role lets a member do, for a role row. */
    describeRole: (role: AccountRole): string => describe(role.isSystem ? role.systemKey : null),

    /**
     * What the member's role lets them do; empty when the member has no role. The loaded role
     * decides whether it is built in (a custom role may carry a built-in key it was copied from).
     */
    describeMember: (member: AccountMember): string => {
      const role = roles.find((candidate) => candidate.id === member.roleId);
      if (role) return describe(role.isSystem ? role.systemKey : null);
      if (member.roleSystemKey) return describe(member.roleSystemKey);
      return member.roleId ? describe(null) : "";
    },
  };
}
