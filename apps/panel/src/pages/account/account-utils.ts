import { GQL } from "@rivonclaw/core";

/**
 * Sub-account rules for the built-in Business Developer role (ADR 085).
 *
 * A business developer's login is created from the business developer itself (the new-BD form,
 * then the BD detail's login tab) and edited in the BD detail dialog of Creators › Team. The
 * generic member form therefore never hands out that role to an existing member, never edits or
 * deletes a member holding it, and never grants the BD workspace scope, whose only holder is that
 * role. The backend refuses all of these; the Panel does not offer them.
 */

type RoleKeyed = Pick<GQL.AccountRoleType, "systemKey">;
type MemberKeyed = Pick<GQL.AccountMember, "roleSystemKey">;

/** Whether the role is the built-in Business Developer role, matched by key, never by name. */
export function isBusinessDeveloperRole(role: RoleKeyed): boolean {
  return role.systemKey === GQL.AccountSystemRoleKey.BusinessDeveloper;
}

/** Whether the member is a business developer's login, administered from the Team page. */
export function isBusinessDeveloperMember(member: MemberKeyed): boolean {
  return member.roleSystemKey === GQL.AccountSystemRoleKey.BusinessDeveloper;
}

/**
 * Roles an owner may assign through the sub-account form: the built-in roles except Business
 * Developer (founder, 2026-12-13: custom roles are retired). A member already on a leftover custom
 * role keeps it, so editing that member still offers its current role.
 */
export function assignableMemberRoles<
  T extends RoleKeyed & Pick<GQL.AccountRoleType, "id" | "isSystem">,
>(roles: readonly T[], currentRoleId?: string | null): T[] {
  return roles.filter(
    (role) => (role.isSystem && !isBusinessDeveloperRole(role)) || role.id === currentRoleId,
  );
}

/**
 * Affiliate scopes reach shops through the Affiliate profile (a BD's or region admin's own scope,
 * a team lead's BDs), never through a member shop scope (ADR-173 D1). Mirrors the backend's
 * `AFFILIATE_ONLY_SCOPES`.
 */
const AFFILIATE_SCOPES: ReadonlySet<GQL.PermissionScope> = new Set([
  GQL.PermissionScope.Affiliate,
  GQL.PermissionScope.AffiliateBusinessDeveloper,
  GQL.PermissionScope.AffiliateTeamLead,
  GQL.PermissionScope.AffiliateRegionAdmin,
]);

/**
 * Whether a member with this role can carry a shop scope. A role holding only Affiliate scopes
 * cannot: the backend refuses one and the form hides the shop editor for it.
 */
export function roleTakesShopScope(role: Pick<GQL.AccountRoleType, "scopes">): boolean {
  return !(role.scopes.length > 0 && role.scopes.every((scope) => AFFILIATE_SCOPES.has(scope)));
}

/** The built-in roles that work with the shops and customer service, in the order they are offered. */
export const SHOP_AND_SERVICE_ROLE_KEYS: readonly GQL.AccountSystemRoleKey[] = [
  GQL.AccountSystemRoleKey.ShopOperator,
  GQL.AccountSystemRoleKey.CustomerService,
  GQL.AccountSystemRoleKey.InventorySpecialist,
];

/** The built-in Creator roles, in the order they are offered. */
export const CREATOR_ROLE_KEYS: readonly GQL.AccountSystemRoleKey[] = [
  GQL.AccountSystemRoleKey.BusinessDeveloper,
  GQL.AccountSystemRoleKey.AffiliateTeamLead,
  GQL.AccountSystemRoleKey.AffiliateRegionAdmin,
  GQL.AccountSystemRoleKey.AffiliateSupervisor,
];

export type RoleGroupId = "SHOPS_AND_SERVICE" | "CREATORS" | "RETIRED";

/**
 * Roles in the order of the Roles tab and the new-member role cards: shops and customer service,
 * then Creators, then leftover custom roles last. A built-in role the account does not have is
 * skipped, so a group never offers a role that cannot be given.
 */
export function groupRoles<T extends RoleKeyed & Pick<GQL.AccountRoleType, "isSystem">>(
  roles: readonly T[],
): Array<{ id: RoleGroupId; roles: T[] }> {
  // A role is in exactly one group: built-in ones by their key, every custom one under retired.
  const builtIn = roles.filter((role) => role.isSystem);
  const byKey = (keys: readonly GQL.AccountSystemRoleKey[]) =>
    keys.flatMap((key) => builtIn.filter((role) => role.systemKey === key));
  return [
    { id: "SHOPS_AND_SERVICE" as const, roles: byKey(SHOP_AND_SERVICE_ROLE_KEYS) },
    { id: "CREATORS" as const, roles: byKey(CREATOR_ROLE_KEYS) },
    { id: "RETIRED" as const, roles: roles.filter((role) => !role.isSystem) },
  ].filter((group) => group.roles.length > 0);
}

/** Whether the member holds one of the built-in Creator roles. */
export function isCreatorMember(member: MemberKeyed): boolean {
  return member.roleSystemKey != null && CREATOR_ROLE_KEYS.includes(member.roleSystemKey);
}
