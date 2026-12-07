/**
 * What first-run onboarding says about pricing from the backend's credit-plan switch (ADR-136).
 * New accounts start on the Free plan with full core workflows unlocked; while the switch is
 * unknown nothing about pricing tiers is claimed yet.
 */
export type OnboardingPricingWording = "freePlan" | "neutral";

export function onboardingPricingWording(creditPlansEnabled: boolean | null): OnboardingPricingWording {
  if (creditPlansEnabled === null) return "neutral";
  return "freePlan";
}
