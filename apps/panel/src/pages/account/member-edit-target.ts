import { GQL } from "@rivonclaw/core";
import {
  boundRegionAdmin,
  boundTeamLead,
  type MemberShopRangeSources,
} from "./member-shop-range.js";

/**
 * What "Edit" opens for a member: the dialog that belongs to the member's role, so a record is
 * changed in one place whichever page it is opened from.
 *
 * - a BD: the BD detail dialog of Creators › Team (channels, work settings, login);
 * - a team lead / region admin: the profile's editor, or the editor in create mode when the
 *   member has no profile yet;
 * - everyone else: the member form (sign-in, role, shop range).
 */
export type MemberEditTarget =
  | { kind: "MEMBER_FORM" }
  | { kind: "DEVELOPER"; developerId: string }
  | { kind: "TEAM_LEAD"; leadId: string | null }
  | { kind: "REGION_ADMIN"; adminId: string | null }
  /** Nothing to open: the BD record is missing, or the records are still loading. */
  | { kind: "UNAVAILABLE"; reason: "DEVELOPER_RECORD_MISSING" | "LOADING" };

export function memberEditTarget(
  member: { id: string; roleSystemKey?: GQL.AccountSystemRoleKey | null },
  sources: MemberShopRangeSources,
): MemberEditTarget {
  switch (member.roleSystemKey) {
    case GQL.AccountSystemRoleKey.BusinessDeveloper: {
      if (!sources.developersByLoginUserId) return { kind: "UNAVAILABLE", reason: "LOADING" };
      const developer = sources.developersByLoginUserId.get(member.id);
      return developer
        ? { kind: "DEVELOPER", developerId: developer.developerId }
        : { kind: "UNAVAILABLE", reason: "DEVELOPER_RECORD_MISSING" };
    }
    case GQL.AccountSystemRoleKey.AffiliateTeamLead: {
      if (!sources.structure) return { kind: "UNAVAILABLE", reason: "LOADING" };
      return { kind: "TEAM_LEAD", leadId: boundTeamLead(sources.structure, member.id)?.id ?? null };
    }
    case GQL.AccountSystemRoleKey.AffiliateRegionAdmin: {
      if (!sources.structure) return { kind: "UNAVAILABLE", reason: "LOADING" };
      return {
        kind: "REGION_ADMIN",
        adminId: boundRegionAdmin(sources.structure, member.id)?.id ?? null,
      };
    }
    default:
      return { kind: "MEMBER_FORM" };
  }
}
