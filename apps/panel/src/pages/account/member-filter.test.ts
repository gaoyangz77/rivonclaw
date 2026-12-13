import { describe, expect, it } from "vitest";
import {
  NO_MEMBER_FILTERS,
  filterMembers,
  hasMemberFilters,
  pageCountOf,
  pageOf,
  type MemberFilters,
} from "./member-filter.js";
import type { MemberShopRange } from "./member-shop-range.js";

const SHOPS: Record<string, { id: string; region: string }> = {
  "shop-us": { id: "shop-us", region: "US" },
  "shop-gb": { id: "shop-gb", region: "GB" },
};

interface TestMember {
  id: string;
  name: string | null;
  email: string;
  roleId: string;
  disabled: boolean;
  range: MemberShopRange;
}
const m = (id: string, over: Partial<TestMember> = {}): TestMember => ({
  id,
  name: id,
  email: `${id}@example.com`,
  roleId: "role-cs",
  disabled: false,
  range: { kind: "SCOPE", regions: [], shopIds: [] },
  ...over,
});

const run = (members: TestMember[], filters: Partial<MemberFilters>) =>
  filterMembers(
    members,
    { ...NO_MEMBER_FILTERS, ...filters },
    (member) => member.range,
    (shopId) => SHOPS[shopId] ?? null,
  ).map((member) => member.id);

const MEMBERS = [
  m("maria", {
    name: "Maria Santos",
    roleId: "role-bd",
    range: { kind: "SCOPE", regions: ["US"], shopIds: [] },
  }),
  m("leo", {
    name: null,
    email: "leo.tan@example.com",
    roleId: "role-bd",
    disabled: true,
    range: { kind: "SCOPE", regions: [], shopIds: ["shop-gb"] },
  }),
  m("chen", { roleId: "role-cs" }),
  m("liu", { roleId: "role-lead", range: { kind: "FOLLOWS_BDS", developerCount: 4 } }),
];

describe("filterMembers", () => {
  it("returns everyone without filters", () => {
    expect(run(MEMBERS, {})).toEqual(["maria", "leo", "chen", "liu"]);
    expect(hasMemberFilters(NO_MEMBER_FILTERS)).toBe(false);
  });

  it("searches the name and the email, ignoring case, width and surrounding spaces", () => {
    expect(run(MEMBERS, { search: "  SANTOS " })).toEqual(["maria"]);
    expect(run(MEMBERS, { search: "ｍａｒｉａ" })).toEqual(["maria"]);
    expect(run(MEMBERS, { search: "leo.tan@" })).toEqual(["leo"]);
    expect(run(MEMBERS, { search: "no-such-member" })).toEqual([]);
  });

  it("filters by role id", () => {
    expect(run(MEMBERS, { roleId: "role-bd" })).toEqual(["maria", "leo"]);
  });

  it("filters by whether the member can sign in", () => {
    expect(run(MEMBERS, { status: "DISABLED" })).toEqual(["leo"]);
    expect(run(MEMBERS, { status: "ACTIVE" })).toEqual(["maria", "chen", "liu"]);
  });

  it("filters by shop: the member's shop, its region, and every unrestricted member", () => {
    // US: Maria by region, Chen and unrestricted; Leo is limited to a GB shop; Liu follows BDs.
    expect(run(MEMBERS, { shopId: "shop-us" })).toEqual(["maria", "chen"]);
    expect(run(MEMBERS, { shopId: "shop-gb" })).toEqual(["leo", "chen"]);
    expect(run(MEMBERS, { shopId: "shop-deleted" })).toEqual([]);
  });

  it("combines every filter", () => {
    expect(
      run(MEMBERS, { roleId: "role-bd", status: "ACTIVE", shopId: "shop-us", search: "mar" }),
    ).toEqual(["maria"]);
    expect(run(MEMBERS, { roleId: "role-bd", status: "ACTIVE", shopId: "shop-gb" })).toEqual([]);
    expect(hasMemberFilters({ ...NO_MEMBER_FILTERS, status: "ACTIVE" })).toBe(true);
  });
});

describe("paging", () => {
  const items = Array.from({ length: 25 }, (_, index) => index);
  it("splits 25 members into two pages of 20", () => {
    expect(pageCountOf(25, 20)).toBe(2);
    expect(pageOf(items, 1, 20)).toHaveLength(20);
    expect(pageOf(items, 2, 20)).toEqual([20, 21, 22, 23, 24]);
  });
  it("keeps one page for an empty list", () => {
    expect(pageCountOf(0, 20)).toBe(1);
  });
});
