import { describe, expect, it } from "vitest";
import { campaignWizardUiCopy } from "./affiliate-campaign-wizard-translations.js";

describe("Campaign wizard translations", () => {
  it("provides the same nonempty keys, with the same placeholders, in all eight languages", () => {
    expect(Object.keys(campaignWizardUiCopy)).toHaveLength(8);
    const placeholders = (text: string) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
    for (const translations of Object.values(campaignWizardUiCopy)) {
      expect(Object.keys(translations).sort()).toEqual(
        Object.keys(campaignWizardUiCopy.en).sort(),
      );
      for (const [key, value] of Object.entries(translations)) {
        expect(value.trim().length).toBeGreaterThan(0);
        expect(placeholders(value)).toEqual(
          placeholders(campaignWizardUiCopy.en[key as keyof typeof campaignWizardUiCopy.en]),
        );
      }
    }
  });
});
