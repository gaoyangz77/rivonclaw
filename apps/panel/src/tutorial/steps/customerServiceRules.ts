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
    titleKey: `tutorial.customerServiceRules.${key}Title`,
    bodyKey: `tutorial.customerServiceRules.${key}Body`,
    placement,
  };
}

export const customerServiceRulesSteps: TutorialStep[] = [
  step("rules-welcome", "rules-header", "welcome", "bottom"),
  step("rules-account", "rules-account", "account", "bottom"),
  // Absent until the account has a setting; the tutorial skips a step whose target is missing.
  step("rules-exceptions", "rules-exceptions", "exceptions", "top"),
];
