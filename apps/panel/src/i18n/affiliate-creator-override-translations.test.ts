import { describe, expect, it } from "vitest";
import { AFFILIATE_TEAM_TRANSLATIONS } from "./affiliate-team-translations.js";

describe("Creator Excel override copy", () => {
  it("explains clearing and target sets in every locale, including exported template instructions", () => {
    expect(Object.keys(AFFILIATE_TEAM_TRANSLATIONS).sort()).toEqual([
      "de",
      "en",
      "es",
      "fr",
      "id",
      "it",
      "th",
      "zh",
    ]);
    for (const locale of Object.values(AFFILIATE_TEAM_TRANSLATIONS)) {
      const copy = locale.ecommerce.affiliateTeam;
      expect(copy.creatorOverrideHint.length).toBeGreaterThan(50);
      expect(copy.protectionTemplateHint).toBe(copy.creatorOverrideHint);
      expect(copy.templateProtectionActionHint).toContain("UNPROTECT");
      expect(copy.aiTeam).toBe(locale.ecommerce.affiliateWorkspace.publicCreatorsFilter);
      expect(copy.templateDeveloperHint).toContain(copy.aiTeam);
      expect(copy.creatorOverrideClearBd).toContain(copy.aiTeam);
      expect(copy.creatorUpdateBdOnlyHint).toContain(copy.aiTeam);
      expect(copy.creatorUpdateUnknownManualTags).toContain("{{names}}");
      // Blank UID note and seller note cells clear the saved values on overwrite
      // rows; the summary must say so by column name, not leave it implied.
      expect(copy.creatorOverrideHint).toContain("creator_uid_note");
      expect(copy.creatorOverrideHint).toContain("creator_note");
      expect(copy.creatorOverrideClearSellerUid).toBeTruthy();
      expect(copy.creatorOverrideClearSellerNote).toBeTruthy();
      expect(
        locale.ecommerce.affiliateWorkspace.lifecycleEvents.RELATIONSHIP_BD_UNASSIGNED,
      ).toBeTruthy();
    }
    const en = AFFILIATE_TEAM_TRANSLATIONS.en.ecommerce.affiliateTeam;
    expect(en.templateManualTagHint).toContain("replace");
    expect(en.templateManualTagHint).toContain("rejected");
    expect(en.templateManualTagHint).not.toContain("created as non-sensitive");
    expect(en.templateDeveloperHint).not.toContain("no BD change");
    expect(en.templateCreatorUidHint).toContain("Leave blank to clear");
    expect(en.templateCreatorNoteHint).toContain("Leave blank to clear");
  });
});
