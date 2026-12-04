import { describe, expect, it } from "vitest";
import { BILLING_NAV_LABEL, resolveNavLabelKey } from "./nav-label.js";

describe("resolveNavLabelKey", () => {
  it("uses the credit-plan label only while credit plans are on", () => {
    expect(resolveNavLabelKey(BILLING_NAV_LABEL, { creditPlans: true })).toBe("copilotPlan.title");
    expect(resolveNavLabelKey(BILLING_NAV_LABEL, { creditPlans: false })).toBe("nav.billing");
  });

  it("keeps the route's own label when it names no credit-plan label, or has no label", () => {
    expect(resolveNavLabelKey({ navLabelKey: "nav.chat" }, { creditPlans: true })).toBe("nav.chat");
    expect(resolveNavLabelKey({}, { creditPlans: true })).toBeUndefined();
  });
});
