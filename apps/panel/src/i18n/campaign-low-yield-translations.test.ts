import { describe, expect, it } from "vitest";
import { campaignLowYieldCopy } from "./campaign-low-yield-translations.js";

describe("Campaign low-yield translations", () => {
  it("provides the same nonempty keys in all eight languages", () => {
    expect(Object.keys(campaignLowYieldCopy)).toHaveLength(8);
    for (const translations of Object.values(campaignLowYieldCopy)) {
      expect(Object.keys(translations).sort()).toEqual(Object.keys(campaignLowYieldCopy.en).sort());
      for (const value of Object.values(translations)) expect(value.trim().length).toBeGreaterThan(0);
      for (const placeholder of ["{{count}}", "{{scanned}}"]) {
        expect(translations.summary).toContain(placeholder);
      }
    }
  });
});
