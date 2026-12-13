import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { useToast } from "../../../components/Toast.js";
import { isPlanRefusal } from "../../../components/billing/PlanNotices.js";
import {
  ACCOUNT_MEMBERS_QUERY,
  ACCOUNT_ROLES_QUERY,
  CREATE_ACCOUNT_MEMBER_MUTATION,
  DELETE_ACCOUNT_MEMBER_MUTATION,
  DELETE_ACCOUNT_ROLE_MUTATION,
  UPDATE_ACCOUNT_MEMBER_MUTATION,
} from "../../../api/account-members-queries.js";

export type AccountMember = GQL.AccountMember;
export type AccountRole = GQL.AccountRoleType;

interface MembersResult {
  accountMembers: AccountMember[];
}

interface RolesResult {
  accountRoles: AccountRole[];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Sub-account (member) and role administration for the owner of an account.
 *
 * Members and roles live on the backend only — there is no Desktop MST mirror
 * for them — so this reads through Apollo directly and refetches after every
 * mutation rather than patching a local cache by hand.
 */
export function useSubAccounts() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  // The last request the plan refused (feature group or sub-account limit): the page shows it as
  // the plan notice, with the way to the plan page, instead of a raw error toast.
  const [planRefusal, setPlanRefusal] = useState<unknown>(null);

  const membersQuery = useQuery<MembersResult>(ACCOUNT_MEMBERS_QUERY, {
    fetchPolicy: "cache-and-network",
  });
  const rolesQuery = useQuery<RolesResult>(ACCOUNT_ROLES_QUERY, {
    fetchPolicy: "cache-and-network",
  });

  const [createMemberMutation, createMemberState] = useMutation<{
    createAccountMember: AccountMember;
  }>(CREATE_ACCOUNT_MEMBER_MUTATION);
  const [updateMemberMutation, updateMemberState] = useMutation(UPDATE_ACCOUNT_MEMBER_MUTATION);
  const [deleteMemberMutation, deleteMemberState] = useMutation(DELETE_ACCOUNT_MEMBER_MUTATION);
  const [deleteRoleMutation, deleteRoleState] = useMutation(DELETE_ACCOUNT_ROLE_MUTATION);

  async function refetchAll() {
    await Promise.all([membersQuery.refetch(), rolesQuery.refetch()]);
  }

  /**
   * Run one mutation, refetch, and report the outcome. The caller learns
   * whether it succeeded so it can close its modal; the error text itself is
   * always surfaced to the user rather than swallowed. A refusal by the plan is
   * kept as `planRefusal` for the plan notice rather than shown as a toast.
   */
  async function runWithResult<T>(
    action: () => Promise<T>,
    successMessage: string,
  ): Promise<{ ok: true; value: T } | { ok: false }> {
    setPlanRefusal(null);
    try {
      const value = await action();
      await refetchAll();
      showToast(successMessage);
      return { ok: true, value };
    } catch (error) {
      if (isPlanRefusal(error)) {
        setPlanRefusal(error);
        return { ok: false };
      }
      showToast(t("common.operationFailed", { message: errorMessage(error) }), "error");
      return { ok: false };
    }
  }

  async function run(action: () => Promise<unknown>, successMessage: string): Promise<boolean> {
    return (await runWithResult(action, successMessage)).ok;
  }

  return {
    members: membersQuery.data?.accountMembers ?? [],
    roles: rolesQuery.data?.accountRoles ?? [],
    loading: membersQuery.loading || rolesQuery.loading,
    planRefusal,
    clearPlanRefusal: () => setPlanRefusal(null),
    loadError: membersQuery.error ?? rolesQuery.error ?? null,
    savingMember: createMemberState.loading || updateMemberState.loading,
    deletingMember: deleteMemberState.loading,
    deletingRole: deleteRoleState.loading,

    /** Reload both lists (a BD's login is created from the BD's own dialog, outside this hook). */
    refresh: refetchAll,

    /** Resolves to the new member's id, or null when the create failed or the plan refused it. */
    createMember: async (input: GQL.CreateAccountMemberInput): Promise<string | null> => {
      const result = await runWithResult(
        () => createMemberMutation({ variables: { input } }),
        t("subAccounts.memberCreated"),
      );
      if (!result.ok) return null;
      const memberId = result.value.data?.createAccountMember.id;
      if (!memberId) throw new Error("AccountMember was not returned");
      return memberId;
    },

    updateMember: (input: GQL.UpdateAccountMemberInput) =>
      run(() => updateMemberMutation({ variables: { input } }), t("subAccounts.memberUpdated")),

    deleteMember: (memberId: string) =>
      run(() => deleteMemberMutation({ variables: { memberId } }), t("subAccounts.memberDeleted")),

    deleteRole: (roleId: string) =>
      run(() => deleteRoleMutation({ variables: { roleId } }), t("subAccounts.roleDeleted")),
  };
}
