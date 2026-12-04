import { describe, expect, it } from "vitest";
import { onboardingPricingWording } from "./onboarding-pricing-wording.js";

describe("onboardingPricingWording", () => {
  it("promises a trial only while the backend says credit plans are off", () => {
    expect(onboardingPricingWording(false)).toBe("trial");
    expect(onboardingPricingWording(true)).toBe("creditPlans");
  });

  it("claims nothing about price while the switch is unknown", () => {
    expect(onboardingPricingWording(null)).toBe("neutral");
  });
});
