import { describe, expect, it } from "vitest";
import { RootStoreModel } from "./RootStore.js";

const STAMP = { revision: 2, updatedAt: "2026-12-03T08:00:00.000Z" };

describe("Affiliate setting defaults ingestion", () => {
  it("keeps the five Affiliate defaults as plain values without type names", () => {
    const store = RootStoreModel.create({});
    store.ingestGraphQLResponse({
      shopSettingDefaults: {
        __typename: "ShopSettingDefaults",
        affiliateBusinessPrompt: { __typename: "ShopSettingTextDefault", ...STAMP, value: "Be brief." },
        affiliateSampleReviewInstructions: {
          __typename: "ShopSettingTextDefault",
          ...STAMP,
          value: "Reject below 50 GMV.",
        },
        affiliateDecisionThresholds: {
          __typename: "ShopSettingDecisionThresholdsDefault",
          ...STAMP,
          value: { __typename: "AffiliateDecisionThresholds", minExpectedSalesUnits: 3.5 },
        },
        affiliateDailyOutreachLimit: {
          __typename: "ShopSettingDailyOutreachLimitDefault",
          ...STAMP,
          value: 800,
        },
        affiliateSamplePerformanceFollowUp: {
          __typename: "ShopSettingSamplePerformanceFollowUpDefault",
          ...STAMP,
          value: {
            __typename: "ShopSettingSamplePerformanceFollowUp",
            enabled: true,
            lowOrderThreshold: 2,
            stages: [{ __typename: "AffiliateSamplePerformanceFollowUpStageSettings", id: "a", delayDays: 7 }],
          },
        },
      },
    });

    const defaults = store.shopSettingDefaults!;
    expect(defaults.affiliateBusinessPrompt).toEqual({ ...STAMP, value: "Be brief." });
    expect(defaults.affiliateSampleReviewInstructions).toEqual({ ...STAMP, value: "Reject below 50 GMV." });
    expect(defaults.affiliateDecisionThresholds).toEqual({ ...STAMP, value: { minExpectedSalesUnits: 3.5 } });
    expect(defaults.affiliateDailyOutreachLimit).toEqual({ ...STAMP, value: 800 });
    expect(defaults.affiliateSamplePerformanceFollowUp).toEqual({
      ...STAMP,
      value: { enabled: true, lowOrderThreshold: 2, stages: [{ id: "a", delayDays: 7 }] },
    });
    // A group the backend reports as absent is null, not undefined.
    expect(defaults.csBusinessPrompt).toBeNull();
  });
});

describe("AI switch defaults ingestion", () => {
  it("keeps AI Customer Service and AI Affiliate defaults as plain values, and null when absent", () => {
    const store = RootStoreModel.create({});
    store.ingestGraphQLResponse({
      shopSettingDefaults: {
        __typename: "ShopSettingDefaults",
        csAiEnabled: {
          __typename: "ShopSettingCsAiEnabledDefault",
          ...STAMP,
          value: { __typename: "ShopSettingCsAiEnabled", enabled: false, releaseChatAssignment: true },
        },
        affiliateAiEnabled: { __typename: "ShopSettingAffiliateAiEnabledDefault", ...STAMP, value: false },
      },
    });
    const defaults = store.shopSettingDefaults!;
    expect(defaults.csAiEnabled).toEqual({ ...STAMP, value: { enabled: false, releaseChatAssignment: true } });
    expect(defaults.affiliateAiEnabled).toEqual({ ...STAMP, value: false });

    const empty = RootStoreModel.create({});
    empty.ingestGraphQLResponse({ shopSettingDefaults: { __typename: "ShopSettingDefaults" } });
    expect(empty.shopSettingDefaults!.csAiEnabled).toBeNull();
    expect(empty.shopSettingDefaults!.affiliateAiEnabled).toBeNull();
  });
});
