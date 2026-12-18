import { GQL } from "@rivonclaw/core";

/**
 * Menu-level permission gating.
 *
 * This is job separation, not a security boundary: it decides which nav items
 * a member account sees, nothing more. Route resolution and page rendering are
 * deliberately left untouched.
 */

/** The scopes of the Affiliate pages reserved for full Affiliate control (owner, Affiliate Supervisor). */
export const AFFILIATE_SUPERVISOR_SCOPES: readonly GQL.PermissionScope[] = [
  GQL.PermissionScope.Affiliate,
];

/**
 * Affiliate pages that make up the business developer workspace (ADR 085):
 * open to full Affiliate control and to AFFILIATE_BUSINESS_DEVELOPER alike.
 */
export const AFFILIATE_WORKSPACE_SCOPES: readonly GQL.PermissionScope[] = [
  GQL.PermissionScope.Affiliate,
  GQL.PermissionScope.AffiliateBusinessDeveloper,
];

/**
 * Affiliate › Data tabs a region admin may open once its profile holds
 * `ANALYTICS` (ADR-113, amendment 1). Whether it does is a profile fact the scope
 * cannot carry, so `AffiliateStaffGate` decides it. Overview and Explore stay
 * closed to a BD; Details is the BD's tab. Intelligence is not listed: it stays
 * supervisor-only. A team lead has no analytics and is not listed.
 */
export const AFFILIATE_ANALYTICS_OVERVIEW_SCOPES: readonly GQL.PermissionScope[] = [
  ...AFFILIATE_SUPERVISOR_SCOPES,
  GQL.PermissionScope.AffiliateRegionAdmin,
];
export const AFFILIATE_ANALYTICS_DETAILS_SCOPES: readonly GQL.PermissionScope[] = [
  ...AFFILIATE_WORKSPACE_SCOPES,
  GQL.PermissionScope.AffiliateRegionAdmin,
];

export interface ScopedRoute {
  /**
   * Scopes that each unlock this route: holding ANY one of them is enough.
   * Absent = base page, visible to every account.
   */
  scopes?: readonly string[];
  /** Only the account owner sees it, whatever scopes a member's role grants (e.g. sub-account management). */
  ownerOnly?: boolean;
  /** Only an account whose agent profile is active sees it (ADR-153), owner or not. */
  agentOnly?: boolean;
  /**
   * An agent-only account (see `AgentAccountKind`) sees exactly the routes that set this, and no
   * other. Routes that leave it unset are the seller's tools.
   */
  forAgentOnlyAccount?: boolean;
}

/**
 * What an account is, for the agent portal (ADR-153):
 * - `none`: not an agent.
 * - `agent`: an active agent that also runs shops (or whose shops are not known yet). It keeps the
 *   whole Panel; the agent's page is one more entry in the account group.
 * - `agentOnly`: an active agent with no shops. The Panel offers it the agent's page and the
 *   account pages only, and opens on the agent's page.
 */
export type AgentAccountKind = "none" | "agent" | "agentOnly";

export interface AgentAccountFacts {
  /** The agent profile on the account is active. */
  agentActive: boolean;
  /**
   * The account's shops are known: the sign-in bootstrap finished and, for an account that sells,
   * the shop list has been read. Until then an agent is `agent`, never `agentOnly`, so a seller
   * who is also an agent never sees the reduced Panel flash by.
   */
  shopsKnown: boolean;
  shopCount: number;
}

export function agentAccountKind(facts: AgentAccountFacts): AgentAccountKind {
  if (!facts.agentActive) return "none";
  return facts.shopsKnown && facts.shopCount === 0 ? "agentOnly" : "agent";
}

export interface ScopeHolder {
  /** Main accounts are unrestricted. */
  isOwner: boolean;
  /** Effective scopes: role grant intersected with account entitlements. */
  permissionScopes: readonly string[];
  /** Absent = `none`. */
  agentAccount?: AgentAccountKind;
}

/** Whether the given user may see this route in the sidebar. */
export function canSeeRoute(route: ScopedRoute, user: ScopeHolder | null): boolean {
  // Signed out: unchanged behavior. `authRequired` already prompts for login.
  if (!user) return true;
  const agentAccount = user.agentAccount ?? "none";
  if (route.agentOnly && agentAccount === "none") return false;
  if (agentAccount === "agentOnly") return route.forAgentOnlyAccount === true;
  if (user.isOwner) return true;
  if (route.ownerOnly) return false;
  if (!route.scopes) return true;
  return route.scopes.some((scope) => user.permissionScopes.includes(scope));
}

/**
 * Whether the user works in the business developer (BD) workspace only
 * (ADR 085): a member holding AFFILIATE_BUSINESS_DEVELOPER without the full
 * AFFILIATE scope. Such a member sees a reduced Affiliate section — the
 * Analytics Details tab only and read-only Product Knowledge.
 *
 * Owners hold both scopes and are never BD-only; signed-out users are not
 * either. Like `canSeeRoute`, this shapes what the Panel offers, not what the
 * backend allows.
 */
export function isBusinessDeveloperOnly(user: ScopeHolder | null | undefined): boolean {
  if (!user || user.isOwner) return false;
  return (
    user.permissionScopes.includes(GQL.PermissionScope.AffiliateBusinessDeveloper) &&
    !user.permissionScopes.includes(GQL.PermissionScope.Affiliate)
  );
}

/**
 * Whether the user signs in to Affiliate as staff only (ADR-112): a member
 * whose role holds the team lead and/or region admin scope and nothing that
 * makes them a supervisor or a BD. Staff read (team lead) or allocate (region
 * admin); the Panel hides every daily-work control for them.
 *
 * The scopes only say which pages may open. Which facet the login really has
 * comes from its Affiliate-side profile, read through
 * `affiliateViewerCapabilities`; a scope without a profile sees nothing.
 */
export function isAffiliateStaffOnly(user: ScopeHolder | null | undefined): boolean {
  if (!user || user.isOwner) return false;
  const scopes = user.permissionScopes ?? [];
  return (
    (scopes.includes(GQL.PermissionScope.AffiliateTeamLead) ||
      scopes.includes(GQL.PermissionScope.AffiliateRegionAdmin)) &&
    !scopes.includes(GQL.PermissionScope.Affiliate) &&
    !scopes.includes(GQL.PermissionScope.AffiliateBusinessDeveloper)
  );
}

/**
 * Whether the user has full Affiliate control (owner or Affiliate Supervisor): the same condition
 * that opens the Team and Creator rules pages. It decides who sees the Creator ownership work on
 * the Creator list (add, import, tags, protected Creators); business developers, team leads and
 * region admins open that list too but do not hold it.
 */
export function hasFullAffiliateControl(user: ScopeHolder | null | undefined): boolean {
  if (!user) return false;
  return canSeeRoute({ scopes: AFFILIATE_SUPERVISOR_SCOPES }, user);
}
