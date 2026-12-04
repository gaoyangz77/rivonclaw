import type { TutorialStep } from "../types.js";
import { tutorialTarget } from "../targets.js";

function step(
  id: string,
  targetId: string,
  key: string,
  placement: TutorialStep["placement"],
): TutorialStep {
  return {
    id,
    target: tutorialTarget(targetId),
    titleKey: `tutorial.ecommerceAffiliateRules.${key}Title`,
    bodyKey: `tutorial.ecommerceAffiliateRules.${key}Body`,
    placement,
  };
}

export const ecommerceAffiliateRulesSteps: TutorialStep[] = [
  step("affiliate-rules-welcome", "affiliate-rules-header", "welcome", "bottom"),
  step("affiliate-rules-gate", "affiliate-rules-gate", "gate", "bottom"),
  step("affiliate-rules-account", "affiliate-rules-account", "accountRules", "top"),
];
