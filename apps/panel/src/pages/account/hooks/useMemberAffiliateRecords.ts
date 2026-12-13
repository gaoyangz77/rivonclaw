import type { GQL } from "@rivonclaw/core";
import { useAffiliateBusinessDevelopers } from "../../../components/affiliate-team/hooks/useAffiliateBusinessDevelopers.js";
import { useAffiliateTeamStructure } from "../../../components/affiliate-team/hooks/useAffiliateTeamStructure.js";
import type { DeveloperShopScope, MemberShopRangeSources } from "../member-shop-range.js";

export interface MemberAffiliateRecords {
  sources: MemberShopRangeSources;
  /** The team structure and its writes (a lead's or region admin's profile). */
  team: ReturnType<typeof useAffiliateTeamStructure>;
  /** Every BD record, archived ones too; null until loaded. */
  developers: GQL.AffiliateBusinessDeveloper[] | null;
}

/**
 * The Affiliate records that decide a member's shop range and what "Edit" opens (ADR-112, ADR-173):
 * the BD records (each with the user id of its login) and the team structure (team-lead and
 * region-admin profiles with the BDs under each lead).
 *
 * Both are read through Apollo straight from the backend and used as plain data. The BD roster
 * also feeds the entity store, where the BD detail dialog reads its record; the team structure's
 * writes (`team`) refetch the same query, so the table follows every edit made in a dialog.
 */
export function useMemberAffiliateRecords(): MemberAffiliateRecords {
  const developersQuery = useAffiliateBusinessDevelopers();
  const team = useAffiliateTeamStructure();

  const developers = developersQuery.data?.affiliateBusinessDevelopers ?? null;
  const developersByLoginUserId = developers
    ? new Map<string, DeveloperShopScope>(
        developers.flatMap((developer) =>
          developer.login
            ? [
                [
                  developer.login.userId,
                  {
                    developerId: developer.id,
                    regions: developer.regions,
                    shopIds: developer.shopIds,
                  },
                ] as const,
              ]
            : [],
        ),
      )
    : null;

  const sources: MemberShopRangeSources = {
    developersByLoginUserId,
    structure: team.structure,
  };
  return { sources, team, developers };
}
