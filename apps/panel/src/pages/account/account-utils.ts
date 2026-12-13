import { GQL } from "@rivonclaw/core";

/**
 * Sub-account rules for the built-in Business Developer role (ADR 085).
 *
 * A business developer's login is created from the business developer itself
 * on the Affiliate Team & Settings page. The generic member editor therefore
 * never hands out that role, never edits or deletes a member holding it, and
 * never grants the BD workspace scope, whose only holder is that role. The
 * backend refuses all of these; the Panel does not offer them.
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
