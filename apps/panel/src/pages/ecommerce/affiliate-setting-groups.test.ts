import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import type { ShopSettingDefaults } from "@rivonclaw/core/models";
import { ShopModel } from "../../store/models/index.js";
import i18n from "../../i18n/index.js";
import {
  AFFILIATE_AI_ENABLED_REGISTRATION,
  AFFILIATE_SETTING_GROUPS,
  affiliateAiEnabledGroup,
  affiliateBusinessPromptGroup,
  affiliateDailyOutreachLimitGroup,
  affiliateDecisionThresholdsGroup,
  affiliateSamplePerformanceFollowUpGroup,
  affiliateSampleReviewInstructionsGroup,
} from "./affiliate-setting-groups.js";
import { AFFILIATE_SAMPLE_REVIEW_REGISTRATION } from "./affiliate-sample-review-entry.js";

const { Inherit, Append, Own } = GQL.ShopSettingSourceMode;
const STAMP = { revision: 4, updatedAt: "2026-12-03T08:00:00.000Z" };

function defaults(fields: Record<string, unknown>): ShopSettingDefaults {
  return fields as unknown as ShopSettingDefaults;
}

function shopWith(affiliateService: Record<string, unknown> | null) {
  return ShopModel.create({
    id: "s1",
    platform: "TIKTOK_SHOP",
    platformShopId: "P1",
    shopName: "Alpha",
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    services: { affiliateService },
  } as never);
}

describe("registered groups", () => {
  it("lists the groups after Sample review in the order of the page", () => {
    expect(AFFILIATE_SETTING_GROUPS.map((registration) => registration.group)).toEqual([
      GQL.ShopSettingGroup.AffiliateBusinessPrompt,
      GQL.ShopSettingGroup.AffiliateDailyOutreachLimit,
      GQL.ShopSettingGroup.AffiliateSamplePerformanceFollowUp,
    ]);
  });

  it("gives the minimum expected sales no row of its own: it sits in the Sample review pane", () => {
    expect(AFFILIATE_SAMPLE_REVIEW_REGISTRATION.group).toBe(GQL.ShopSettingGroup.AffiliateSampleReviewInstructions);
    expect(AFFILIATE_SETTING_GROUPS.map((registration) => registration.group)).not.toContain(
      GQL.ShopSettingGroup.AffiliateDecisionThresholds,
    );
  });

  it("offers APPEND only to the two text groups", () => {
    expect(affiliateBusinessPromptGroup.modes).toEqual([Inherit, Append, Own]);
    expect(affiliateSampleReviewInstructionsGroup.modes).toEqual([Inherit, Append, Own]);
    for (const group of [
      affiliateDecisionThresholdsGroup,
      affiliateDailyOutreachLimitGroup,
      affiliateSamplePerformanceFollowUpGroup,
    ]) {
      expect(group.modes).toEqual([Inherit, Own]);
    }
  });
});

describe("Creator business prompt", () => {
  const group = affiliateBusinessPromptGroup;

  it("reads the account setting and the shop's prompt as text", () => {
    expect(group.readAccountSetting(null)).toBeNull();
    expect(group.readAccountSetting(defaults({ affiliateBusinessPrompt: null }))).toBeNull();
    expect(
      group.readAccountSetting(defaults({ affiliateBusinessPrompt: { ...STAMP, value: "Be brief." } })),
    ).toEqual({ ...STAMP, value: "Be brief." });
    expect(group.readShopValue(shopWith({ businessPrompt: "Mine" }))).toBe("Mine");
    expect(group.readShopValue(shopWith({ businessPrompt: null }))).toBe("");
    expect(group.readShopValue(shopWith(null))).toBe("");
  });

  it("sets the default through its own input field", () => {
    expect(group.toDefaultInput("Be brief.")).toEqual({
      group: "AFFILIATE_BUSINESS_PROMPT",
      affiliateBusinessPrompt: "Be brief.",
    });
  });

  it("is empty when blank, and describes itself as the text", () => {
    expect(group.emptyValue).toBe("");
    expect(group.isEmptyValue("  \n")).toBe(true);
    expect(group.isEmptyValue("x")).toBe(false);
    expect(group.describeValue("Be brief.", i18n.t)).toBe("Be brief.");
  });
});

describe("Sample review instructions", () => {
  const group = affiliateSampleReviewInstructionsGroup;

  it("reads the account setting and the shop's text, apart from the reply text", () => {
    expect(group.readAccountSetting(null)).toBeNull();
    expect(
      group.readAccountSetting(defaults({ affiliateSampleReviewInstructions: { ...STAMP, value: "Reject under 50 GMV." } })),
    ).toEqual({ ...STAMP, value: "Reject under 50 GMV." });
    // The reply text of the same shop is another field.
    const shop = shopWith({ sampleReviewInstructions: "Reject under 50 GMV.", businessPrompt: "Be kind" });
    expect(group.readShopValue(shop)).toBe("Reject under 50 GMV.");
    expect(affiliateBusinessPromptGroup.readShopValue(shop)).toBe("Be kind");
    expect(group.readShopValue(shopWith({ sampleReviewInstructions: null }))).toBe("");
    expect(group.readShopValue(shopWith(null))).toBe("");
  });

  it("writes through its own input field and its own shop field", () => {
    expect(group.toDefaultInput("Reject under 50 GMV.")).toEqual({
      group: "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS",
      affiliateSampleReviewInstructions: "Reject under 50 GMV.",
    });
    expect(group.toShopServicesInput!("Reject under 50 GMV.")).toEqual({
      affiliateService: { sampleReviewInstructions: "Reject under 50 GMV." },
    });
  });

  it("is empty when blank, and describes itself as the text", () => {
    expect(group.emptyValue).toBe("");
    expect(group.isEmptyValue("  \n")).toBe(true);
    expect(group.isEmptyValue("x")).toBe(false);
    expect(group.describeValue("Reject under 50 GMV.", i18n.t)).toBe("Reject under 50 GMV.");
  });

  it("says where it is used above its editor, and shows what the system understood below it", () => {
    expect(group.Note).toBeDefined();
    expect(group.Outcome).toBeDefined();
    expect(affiliateBusinessPromptGroup.Outcome).toBeUndefined();
  });
});

describe("Sample review standard", () => {
  const group = affiliateDecisionThresholdsGroup;

  it("reads the minimum expected sales as the text of the number", () => {
    expect(
      group.readAccountSetting(
        defaults({ affiliateDecisionThresholds: { ...STAMP, value: { minExpectedSalesUnits: 3.5 } } }),
      ),
    ).toEqual({ ...STAMP, value: "3.5" });
    // A default that holds no threshold is still an account setting, with nothing in it.
    expect(
      group.readAccountSetting(
        defaults({ affiliateDecisionThresholds: { ...STAMP, value: { minExpectedSalesUnits: null } } }),
      ),
    ).toEqual({ ...STAMP, value: "" });
    expect(group.readShopValue(shopWith({ decisionThresholds: { minExpectedSalesUnits: 0 } }))).toBe("0");
    expect(group.readShopValue(shopWith({ decisionThresholds: null }))).toBe("");
  });

  it("sets the default with the number, and refuses text that is not one", () => {
    expect(group.toDefaultInput("3.5")).toEqual({
      group: "AFFILIATE_DECISION_THRESHOLDS",
      decisionThresholds: { minExpectedSalesUnits: 3.5 },
    });
    expect(group.toDefaultInput("0")).toMatchObject({ decisionThresholds: { minExpectedSalesUnits: 0 } });
    expect(() => group.toDefaultInput("-1")).toThrow();
  });

  it("cannot be saved, or adopted, without a valid number; 0 is a valid one", () => {
    expect(group.emptyValue).toBe("");
    expect(group.isEmptyValue("")).toBe(true);
    expect(group.isEmptyValue("-2")).toBe(true);
    expect(group.isEmptyValue("0")).toBe(false);
    expect(group.describeValue("3.5", i18n.t)).toBe("≥ 3.5");
    expect(group.describeValue("", i18n.t)).toBe("");
  });
});

describe("Daily outreach limit", () => {
  const group = affiliateDailyOutreachLimitGroup;

  it("reads the limit as text, and a shop with none as the platform allowance", () => {
    expect(
      group.readAccountSetting(defaults({ affiliateDailyOutreachLimit: { ...STAMP, value: 800 } })),
    ).toEqual({ ...STAMP, value: "800" });
    expect(group.readShopValue(shopWith({ campaignDailyCreatorOutreachLimit: 500 }))).toBe("500");
    expect(group.readShopValue(shopWith({ campaignDailyCreatorOutreachLimit: null }))).toBe("10000");
    expect(group.readShopValue(shopWith(null))).toBe("10000");
  });

  it("sets the default with a whole number from 1 to 20,000 only", () => {
    expect(group.toDefaultInput("800")).toEqual({
      group: "AFFILIATE_DAILY_OUTREACH_LIMIT",
      dailyOutreachLimit: 800,
    });
    for (const text of ["", "0", "20001", "1.5"]) {
      expect(() => group.toDefaultInput(text), text).toThrow();
      expect(group.isEmptyValue(text), text).toBe(true);
    }
    expect(group.isEmptyValue("20000")).toBe(false);
    expect(group.describeValue("800", i18n.t)).toBe("800");
  });
});

describe("Post-fulfillment sales follow-up", () => {
  const group = affiliateSamplePerformanceFollowUpGroup;
  const policy = {
    enabled: true,
    lowOrderThreshold: 2,
    stages: [
      { id: "a", delayDays: 7 },
      { id: "b", delayDays: 14 },
    ],
  };
  const draft = {
    enabled: true,
    lowOrderThreshold: "2",
    stages: [
      { id: "a", delayDays: "7" },
      { id: "b", delayDays: "14" },
    ],
  };

  it("reads the account setting and the shop's policy as an editor draft", () => {
    expect(
      group.readAccountSetting(
        defaults({ affiliateSamplePerformanceFollowUp: { ...STAMP, value: policy } }),
      ),
    ).toEqual({ ...STAMP, value: draft });
    expect(
      group.readShopValue(
        shopWith({
          samplePerformanceFollowUp: { ...policy, revision: 1, updatedAt: "2026-12-01T00:00:00.000Z" },
        }),
      ),
    ).toEqual(draft);
    expect(group.readShopValue(shopWith({ samplePerformanceFollowUp: null }))).toEqual(group.emptyValue);
    expect(group.emptyValue).toEqual({ enabled: false, lowOrderThreshold: "", stages: [] });
  });

  it("sets the default with numbers, and an off policy with nothing else", () => {
    expect(group.toDefaultInput(draft)).toEqual({
      group: "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP",
      samplePerformanceFollowUp: policy,
    });
    expect(group.toDefaultInput({ ...draft, enabled: false })).toEqual({
      group: "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP",
      samplePerformanceFollowUp: { enabled: false },
    });
    expect(() => group.toDefaultInput({ ...draft, lowOrderThreshold: "" })).toThrow();
  });

  it("can be saved when off or fully valid, and not while an enabled policy is incomplete", () => {
    expect(group.isEmptyValue(group.emptyValue)).toBe(false);
    expect(group.isEmptyValue(draft)).toBe(false);
    expect(group.isEmptyValue({ ...draft, stages: [] })).toBe(true);
    expect(group.isEmptyValue({ ...draft, stages: [{ id: "a", delayDays: "7" }, { id: "b", delayDays: "8" }] })).toBe(true);
  });

  it("describes itself in the seller's language", async () => {
    await i18n.changeLanguage("en");
    expect(group.describeValue(draft, i18n.t)).toBe("Under 2 orders · day 7, 14");
    expect(group.describeValue(group.emptyValue, i18n.t)).toBe("Off");
    await i18n.changeLanguage("zh");
    expect(group.describeValue(draft, i18n.t)).toBe("出单少于 2 单 · 第 7, 14 天");
    await i18n.changeLanguage("en");
  });
});

describe("AI Affiliate switch", () => {
  it("is registered apart from the list of detail settings", () => {
    expect(AFFILIATE_AI_ENABLED_REGISTRATION.group).toBe(GQL.ShopSettingGroup.AffiliateAiEnabled);
    expect(AFFILIATE_SETTING_GROUPS.map((registration) => registration.group)).not.toContain(
      GQL.ShopSettingGroup.AffiliateAiEnabled,
    );
    expect(affiliateAiEnabledGroup.modes).toEqual([Inherit, Own]);
  });

  it("reads a shop's switch, off when it has no Affiliate settings", () => {
    expect(affiliateAiEnabledGroup.readShopValue(shopWith({ enabled: true }))).toBe(true);
    expect(affiliateAiEnabledGroup.readShopValue(shopWith({ enabled: false }))).toBe(false);
    expect(affiliateAiEnabledGroup.readShopValue(shopWith(null))).toBe(false);
  });

  it("reads and writes the account setting as a plain boolean", () => {
    expect(affiliateAiEnabledGroup.readAccountSetting(defaults({ affiliateAiEnabled: { ...STAMP, value: false } }))).toEqual({
      ...STAMP,
      value: false,
    });
    expect(affiliateAiEnabledGroup.readAccountSetting(defaults({}))).toBeNull();
    expect(affiliateAiEnabledGroup.toDefaultInput(false)).toEqual({
      group: GQL.ShopSettingGroup.AffiliateAiEnabled,
      affiliateAiEnabled: false,
    });
    expect(affiliateAiEnabledGroup.isEmptyValue(false)).toBe(false);
  });

  it("asks for confirmation only when the switch is saved off", () => {
    const required = affiliateAiEnabledGroup.saveConfirmation!.isRequired;
    expect(required(false, true)).toBe(true);
    expect(required(false, null)).toBe(true);
    expect(required(true, false)).toBe(false);
    // Already off: nothing is being turned off.
    expect(required(false, false)).toBe(false);
  });

  it("is marked as the Affiliate AI switch, on when true", () => {
    expect(affiliateAiEnabledGroup.aiService).toMatchObject({ service: "AFFILIATE" });
    expect(affiliateAiEnabledGroup.aiService!.isOn(true)).toBe(true);
    expect(affiliateAiEnabledGroup.aiService!.isOn(false)).toBe(false);
  });
});

describe("writing one shop's own value", () => {
  it("gives every Affiliate group the services part of the shop update", () => {
    expect(affiliateAiEnabledGroup.toShopServicesInput!(false)).toEqual({ affiliateService: { enabled: false } });
    expect(affiliateBusinessPromptGroup.toShopServicesInput!("Be brief.")).toEqual({
      affiliateService: { businessPrompt: "Be brief." },
    });
    expect(affiliateDecisionThresholdsGroup.toShopServicesInput!("3.5")).toEqual({
      affiliateService: { decisionThresholds: { minExpectedSalesUnits: 3.5 } },
    });
    expect(affiliateDailyOutreachLimitGroup.toShopServicesInput!("800")).toEqual({
      affiliateService: { campaignDailyCreatorOutreachLimit: 800 },
    });
    expect(
      affiliateSamplePerformanceFollowUpGroup.toShopServicesInput!({
        enabled: true,
        lowOrderThreshold: "2",
        stages: [{ id: "a", delayDays: "7" }],
      }),
    ).toEqual({
      affiliateService: {
        samplePerformanceFollowUp: { enabled: true, lowOrderThreshold: 2, stages: [{ id: "a", delayDays: 7 }] },
      },
    });
    expect(() => affiliateDecisionThresholdsGroup.toShopServicesInput!("")).toThrow();
  });
});
