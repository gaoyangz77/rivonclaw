import { describe, expect, it } from "vitest";
import { onboardingPricingWording } from "./onboarding-pricing-wording.js";

describe("onboardingPricingWording", () => {
  it("uses Free plan promotional wording whenever the switch is known (true or false)", () => {
    expect(onboardingPricingWording(false)).toBe("freePlan");
    expect(onboardingPricingWording(true)).toBe("freePlan");
  });

  it("claims nothing about price while the switch is unknown", () => {
    expect(onboardingPricingWording(null)).toBe("neutral");
  });
});
