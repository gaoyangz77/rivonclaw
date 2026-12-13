import { GQL } from "@rivonclaw/core";
import {
  descendantLeadIds,
  type TeamStructure,
} from "../../components/affiliate-team/affiliate-team-structure.js";
import {
  shopScopeCoversShop,
  type BusinessDeveloperShopScope,
  type ScopeShop,
} from "../../lib/affiliate-bd-shop-scope.js";

/**
 * Which shops a member works with, for the members table's shop-range column and its shop filter
 * (ADR-173). Where the answer lives depends on the role, so this is derived from several sources:
 *
 * - Shop Operator, Customer Service, Inventory Specialist and a leftover custom role: the member's
 *   own `shopAccess`.
 * - Business Developer: the BD record the member's login belongs to.
 * - Creator Region Admin: the bound region-admin profile of the team structure.
 * - Creator Team Lead: follows the BDs under the bound team-lead profile.
 * - Creator Supervisor: every shop.
 *
 * Pure functions on plain data; no React, no entity store.
 */
export type MemberShopRange =
  /** A scope of regions and shops; both empty means every shop. */
  | { kind: "SCOPE"; regions: readonly string[]; shopIds: readonly string[] }
  /** A team lead: the shops follow the BDs they lead. */
  | { kind: "FOLLOWS_BDS"; developerCount: number }
  /** A BD, lead or region admin whose Affiliate record does not exist yet. */
  | { kind: "NOT_SET_UP" }
  /** The record the answer depends on is still loading. */
  | { kind: "PENDING" };

export interface DeveloperShopScope extends BusinessDeveloperShopScope {
  /** The BD record's id, to open its detail. */
  developerId: string;
}

/** What the derivation reads besides the member itself. `null` means "not loaded yet". */
export interface MemberShopRangeSources {
  /** BD records that have a login, by that login's user id. */
  developersByLoginUserId: ReadonlyMap<string, DeveloperShopScope> | null;
  structure: Pick<TeamStructure, "teamLeads" | "regionAdmins" | "businessDevelopers"> | null;
}

type RangedMember = {
  id: string;
  roleSystemKey?: GQL.AccountSystemRoleKey | null;
  shopAccess: BusinessDeveloperShopScope;
};

const EVERY_SHOP: MemberShopRange = { kind: "SCOPE", regions: [], shopIds: [] };

export function memberShopRange(
  member: RangedMember,
  sources: MemberShopRangeSources,
): MemberShopRange {
  switch (member.roleSystemKey) {
    case GQL.AccountSystemRoleKey.AffiliateSupervisor:
      return EVERY_SHOP;
    case GQL.AccountSystemRoleKey.BusinessDeveloper: {
      if (!sources.developersByLoginUserId) return { kind: "PENDING" };
      const developer = sources.developersByLoginUserId.get(member.id);
      return developer
        ? { kind: "SCOPE", regions: developer.regions, shopIds: developer.shopIds }
        : { kind: "NOT_SET_UP" };
    }
    case GQL.AccountSystemRoleKey.AffiliateRegionAdmin: {
      if (!sources.structure) return { kind: "PENDING" };
      const admin = boundRegionAdmin(sources.structure, member.id);
      return admin
        ? { kind: "SCOPE", regions: admin.regions, shopIds: admin.shopIds }
        : { kind: "NOT_SET_UP" };
    }
    case GQL.AccountSystemRoleKey.AffiliateTeamLead: {
      if (!sources.structure) return { kind: "PENDING" };
      const lead = boundTeamLead(sources.structure, member.id);
      return lead
        ? { kind: "FOLLOWS_BDS", developerCount: developersUnderLead(sources.structure, lead.id) }
        : { kind: "NOT_SET_UP" };
    }
    default:
      return {
        kind: "SCOPE",
        regions: member.shopAccess.regions,
        shopIds: member.shopAccess.shopIds,
      };
  }
}

/** The live team-lead profile bound to this member, if any. */
export function boundTeamLead(structure: Pick<TeamStructure, "teamLeads">, memberUserId: string) {
  return (
    structure.teamLeads.find((lead) => lead.memberUserId === memberUserId && !lead.archivedAt) ??
    null
  );
}

/** The live region-admin profile bound to this member, if any. */
export function boundRegionAdmin(
  structure: Pick<TeamStructure, "regionAdmins">,
  memberUserId: string,
) {
  return (
    structure.regionAdmins.find(
      (admin) => admin.memberUserId === memberUserId && !admin.archivedAt,
    ) ?? null
  );
}

/** How many BDs sit under a lead, directly or through the leads below it. */
function developersUnderLead(
  structure: Pick<TeamStructure, "teamLeads" | "businessDevelopers">,
  leadId: string,
): number {
  const leadIds = descendantLeadIds(structure, leadId);
  leadIds.add(leadId);
  return structure.businessDevelopers.filter(
    (developer) => developer.parentLeadId != null && leadIds.has(developer.parentLeadId),
  ).length;
}

/**
 * Whether the member's range includes this shop (the shop filter). A scope covers a shop by the
 * shop itself or its region, and an unrestricted scope covers every shop. A range that follows
 * other people, or is not set up, names no shop, so it never matches.
 */
export function shopRangeIncludesShop(range: MemberShopRange, shop: ScopeShop): boolean {
  return range.kind === "SCOPE" && shopScopeCoversShop(range, shop);
}
