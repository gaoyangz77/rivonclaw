import { describe, expect, it } from "vitest";
import { planFeatureAccess, planSubAccountAccess, type PlanAccessInput } from "./plan-access.js";

const catalog = [
  { featureGroup: "BUSINESS", features: ["A", "B", "C"] },
  { featureGroup: "STARTER", features: ["A"] },
  { featureGroup: "GROWTH", features: ["A", "B"] },
];

const plan = (overrides: Partial<PlanAccessInput> = {}): PlanAccessInput => ({
  enabled: true,
  currentFeatureGroup: "STARTER",
  features: ["A"],
  subAccountsActive: 0,
  subAccountsLimit: 3,
  catalog,
  ...overrides,
});

describe("planFeatureAccess", () => {
  it("includes everything while credit plans are off", () => {
    expect(planFeatureAccess(plan({ enabled: false }), "C")).toEqual({ state: "included" });
  });

  it("is unknown until the switch is known", () => {
    expect(planFeatureAccess(plan({ enabled: null, currentFeatureGroup: null, features: [] }), "C")).toEqual({
      state: "unknown",
    });
  });

  it("includes a feature of the plan", () => {
    expect(planFeatureAccess(plan(), "A")).toEqual({ state: "included" });
  });

  it("names the smallest group of the catalog that has a missing feature", () => {
    expect(planFeatureAccess(plan(), "B")).toEqual({
      state: "missing",
      currentFeatureGroup: "STARTER",
      requiredFeatureGroup: "GROWTH",
    });
    expect(planFeatureAccess(plan(), "C")).toMatchObject({ requiredFeatureGroup: "BUSINESS" });
  });

  it("leaves the required group open until the catalog is loaded, or when no group has the feature", () => {
    expect(planFeatureAccess(plan({ catalog: [] }), "B")).toMatchObject({ state: "missing", requiredFeatureGroup: null });
    expect(planFeatureAccess(plan(), "Z")).toMatchObject({ state: "missing", requiredFeatureGroup: null });
  });
});

describe("planSubAccountAccess", () => {
  it("does not apply while credit plans are off or unknown", () => {
    for (const enabled of [false, null]) {
      expect(planSubAccountAccess(plan({ enabled, subAccountsActive: 9 }))).toEqual({
        applies: false,
        active: 0,
        limit: 0,
        reached: false,
      });
    }
  });

  it("counts the slots used and says when the limit is reached", () => {
    expect(planSubAccountAccess(plan({ subAccountsActive: 2 }))).toEqual({ applies: true, active: 2, limit: 3, reached: false });
    expect(planSubAccountAccess(plan({ subAccountsActive: 3 })).reached).toBe(true);
  });

  it("is reached from the start with a limit of 0", () => {
    expect(planSubAccountAccess(plan({ subAccountsLimit: 0 }))).toMatchObject({ applies: true, reached: true });
  });
});
