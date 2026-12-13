import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import { memberEditTarget } from "./member-edit-target.js";
import {
  memberShopRange,
  shopRangeIncludesShop,
  type MemberShopRangeSources,
} from "./member-shop-range.js";

const K = GQL.AccountSystemRoleKey;
const NO_SCOPE: { regions: GQL.ShopRegion[]; shopIds: string[] } = { regions: [], shopIds: [] };

const structure: NonNullable<MemberShopRangeSources["structure"]> = {
  teamLeads: [
    {
      id: "lead-1",
      memberUserId: "u-lead",
      displayName: "Lead",
      parentLeadId: null,
      permissions: [],
      archivedAt: null,
    },
    {
      id: "lead-2",
      memberUserId: "u-sub",
      displayName: "Sub",
      parentLeadId: "lead-1",
      permissions: [],
      archivedAt: null,
    },
    {
      id: "lead-old",
      memberUserId: "u-old",
      displayName: "Old",
      parentLeadId: null,
      permissions: [],
      archivedAt: "2026-01-01T00:00:00.000Z",
    },
  ],
  regionAdmins: [
    {
      id: "admin-1",
      memberUserId: "u-admin",
      displayName: "Admin",
      regions: [GQL.ShopRegion.Us],
      shopIds: ["shop-gb"],
      permissions: [],
      archivedAt: null,
    },
  ],
  businessDevelopers: [
    { id: "bd-a", displayName: "A", parentLeadId: "lead-1" },
    { id: "bd-b", displayName: "B", parentLeadId: "lead-2" },
    { id: "bd-c", displayName: "C", parentLeadId: null },
    { id: "bd-d", displayName: "D", parentLeadId: "lead-old" },
  ],
};

const sources: MemberShopRangeSources = {
  developersByLoginUserId: new Map([
    ["u-bd", { developerId: "bd-a", regions: [GQL.ShopRegion.Th], shopIds: [] }],
    ["u-bd-all", { developerId: "bd-c", regions: [], shopIds: [] }],
  ]),
  structure,
};

const member = (
  id: string,
  roleSystemKey: GQL.AccountSystemRoleKey | null,
  shopAccess = NO_SCOPE,
) => ({
  id,
  roleSystemKey,
  shopAccess,
});

describe("memberShopRange", () => {
  it("reads a shop operator, customer service, inventory specialist and a leftover custom role from the member's own scope", () => {
    const scope = { regions: [GQL.ShopRegion.Gb], shopIds: ["shop-us"] };
    for (const key of [K.ShopOperator, K.CustomerService, K.InventorySpecialist, null]) {
      expect(memberShopRange(member("m", key, scope), sources)).toEqual({
        kind: "SCOPE",
        regions: scope.regions,
        shopIds: scope.shopIds,
      });
    }
    expect(memberShopRange(member("m", K.CustomerService), sources)).toEqual({
      kind: "SCOPE",
      regions: [],
      shopIds: [],
    });
  });

  it("reads a BD from the BD record of its login, and says so when there is none", () => {
    expect(memberShopRange(member("u-bd", K.BusinessDeveloper), sources)).toEqual({
      kind: "SCOPE",
      regions: [GQL.ShopRegion.Th],
      shopIds: [],
    });
    expect(memberShopRange(member("u-nobody", K.BusinessDeveloper), sources)).toEqual({
      kind: "NOT_SET_UP",
    });
  });

  it("reads a region admin from the bound profile, never an archived one", () => {
    expect(memberShopRange(member("u-admin", K.AffiliateRegionAdmin), sources)).toEqual({
      kind: "SCOPE",
      regions: [GQL.ShopRegion.Us],
      shopIds: ["shop-gb"],
    });
    expect(memberShopRange(member("u-unbound", K.AffiliateRegionAdmin), sources)).toEqual({
      kind: "NOT_SET_UP",
    });
  });

  it("counts the BDs under a team lead, through the leads below it", () => {
    expect(memberShopRange(member("u-lead", K.AffiliateTeamLead), sources)).toEqual({
      kind: "FOLLOWS_BDS",
      developerCount: 2,
    });
    expect(memberShopRange(member("u-sub", K.AffiliateTeamLead), sources)).toEqual({
      kind: "FOLLOWS_BDS",
      developerCount: 1,
    });
    // A lead with a profile but no BDs follows none; one without a live profile is not set up.
    expect(memberShopRange(member("u-old", K.AffiliateTeamLead), sources)).toEqual({
      kind: "NOT_SET_UP",
    });
    expect(memberShopRange(member("u-none", K.AffiliateTeamLead), sources)).toEqual({
      kind: "NOT_SET_UP",
    });
  });

  it("gives a supervisor every shop", () => {
    expect(
      memberShopRange(
        member("u-sup", K.AffiliateSupervisor, { regions: [GQL.ShopRegion.Us], shopIds: [] }),
        sources,
      ),
    ).toEqual({
      kind: "SCOPE",
      regions: [],
      shopIds: [],
    });
  });

  it("is pending while the records a role depends on are loading", () => {
    const loading: MemberShopRangeSources = { developersByLoginUserId: null, structure: null };
    for (const key of [K.BusinessDeveloper, K.AffiliateRegionAdmin, K.AffiliateTeamLead]) {
      expect(memberShopRange(member("x", key), loading)).toEqual({ kind: "PENDING" });
    }
    // Roles that do not depend on them are unaffected.
    expect(memberShopRange(member("x", K.ShopOperator), loading).kind).toBe("SCOPE");
  });
});

describe("shopRangeIncludesShop", () => {
  const shop = { id: "shop-us", region: "US" };
  it("matches a shop by itself, by its region, and for an unrestricted scope", () => {
    expect(shopRangeIncludesShop({ kind: "SCOPE", regions: [], shopIds: [] }, shop)).toBe(true);
    expect(shopRangeIncludesShop({ kind: "SCOPE", regions: ["US"], shopIds: [] }, shop)).toBe(true);
    expect(shopRangeIncludesShop({ kind: "SCOPE", regions: [], shopIds: ["shop-us"] }, shop)).toBe(
      true,
    );
    expect(
      shopRangeIncludesShop({ kind: "SCOPE", regions: ["GB"], shopIds: ["shop-gb"] }, shop),
    ).toBe(false);
  });
  it("never matches a range that follows other people or is not set up", () => {
    expect(shopRangeIncludesShop({ kind: "FOLLOWS_BDS", developerCount: 3 }, shop)).toBe(false);
    expect(shopRangeIncludesShop({ kind: "NOT_SET_UP" }, shop)).toBe(false);
    expect(shopRangeIncludesShop({ kind: "PENDING" }, shop)).toBe(false);
  });
});

describe("memberEditTarget", () => {
  it("opens the dialog of the member's role", () => {
    expect(memberEditTarget(member("m", K.CustomerService), sources)).toEqual({
      kind: "MEMBER_FORM",
    });
    expect(memberEditTarget(member("m", null), sources)).toEqual({ kind: "MEMBER_FORM" });
    expect(memberEditTarget(member("u-bd", K.BusinessDeveloper), sources)).toEqual({
      kind: "DEVELOPER",
      developerId: "bd-a",
    });
    expect(memberEditTarget(member("u-lead", K.AffiliateTeamLead), sources)).toEqual({
      kind: "TEAM_LEAD",
      leadId: "lead-1",
    });
    expect(memberEditTarget(member("u-admin", K.AffiliateRegionAdmin), sources)).toEqual({
      kind: "REGION_ADMIN",
      adminId: "admin-1",
    });
  });

  it("opens a lead or region admin without a profile in create mode", () => {
    expect(memberEditTarget(member("u-none", K.AffiliateTeamLead), sources)).toEqual({
      kind: "TEAM_LEAD",
      leadId: null,
    });
    expect(memberEditTarget(member("u-none", K.AffiliateRegionAdmin), sources)).toEqual({
      kind: "REGION_ADMIN",
      adminId: null,
    });
  });

  it("opens nothing for a BD without a record, or while the records load", () => {
    expect(memberEditTarget(member("u-nobody", K.BusinessDeveloper), sources)).toEqual({
      kind: "UNAVAILABLE",
      reason: "DEVELOPER_RECORD_MISSING",
    });
    expect(
      memberEditTarget(member("u-bd", K.BusinessDeveloper), {
        developersByLoginUserId: null,
        structure: null,
      }),
    ).toEqual({ kind: "UNAVAILABLE", reason: "LOADING" });
    expect(
      memberEditTarget(member("u-lead", K.AffiliateTeamLead), {
        developersByLoginUserId: null,
        structure: null,
      }),
    ).toEqual({ kind: "UNAVAILABLE", reason: "LOADING" });
  });
});
