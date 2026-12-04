/**
 * What first-run onboarding may say about price, from the backend's credit-plan switch (ADR-136).
 * A trial is granted on shop connection only while credit plans are off; with them on a new account
 * is on the Free plan. While the switch is unknown nothing about price is claimed, so a new account
 * never sees a trial promise flash up after the switch turns on.
 */
export type OnboardingPricingWording = "trial" | "creditPlans" | "neutral";

export function onboardingPricingWording(creditPlansEnabled: boolean | null): OnboardingPricingWording {
  if (creditPlansEnabled === null) return "neutral";
  return creditPlansEnabled ? "creditPlans" : "trial";
}
