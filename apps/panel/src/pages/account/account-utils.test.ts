import { describe, expect, it } from "vitest";
import { groupRoles } from "./account-utils.js";

describe("groupRoles", () => {
  it("puts each role in exactly one group, a custom role under retired whatever key it carries", () => {
    const roles = [
      { id: "custom", isSystem: false, systemKey: "BUSINESS_DEVELOPER" as const },
      { id: "cs", isSystem: true, systemKey: "CUSTOMER_SERVICE" as const },
      { id: "bd", isSystem: true, systemKey: "BUSINESS_DEVELOPER" as const },
      { id: "lead", isSystem: true, systemKey: "AFFILIATE_TEAM_LEAD" as const },
    ];
    const groups = groupRoles(roles).map((group) => ({
      id: group.id,
      roles: group.roles.map((role) => role.id),
    }));
    expect(groups).toEqual([
      { id: "SHOPS_AND_SERVICE", roles: ["cs"] },
      { id: "CREATORS", roles: ["bd", "lead"] },
      { id: "RETIRED", roles: ["custom"] },
    ]);
  });

  it("drops a group that has no role", () => {
    expect(
      groupRoles([{ id: "cs", isSystem: true, systemKey: "CUSTOMER_SERVICE" as const }]),
    ).toEqual([
      {
        id: "SHOPS_AND_SERVICE",
        roles: [{ id: "cs", isSystem: true, systemKey: "CUSTOMER_SERVICE" }],
      },
    ]);
  });
});
