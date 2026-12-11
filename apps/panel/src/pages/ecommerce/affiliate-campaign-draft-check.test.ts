import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  adoptSuggestion,
  describeDraftFieldValue,
  describeDraftLimits,
  describeDraftQuota,
  draftCheckHeadline,
  draftCheckInput,
  draftCheckKey,
  draftSellerKindLabel,
  fieldsBeforeAdoptions,
  parseDraftSuggestions,
  standingAdoptions,
  suggestionPatch,
  usableTimeZone,
  type DraftCheckContext,
  type DraftCheckFields,
} from "./affiliate-campaign-draft-check.js";

const { Weekly, OneOffAllowance, None } = GQL.AffiliateOutreachQuotaKind;
const Field = GQL.AffiliateCampaignDraftSuggestionField;

// A translator that shows the key and its options, so a test reads what the Panel asked for.
const t = (key: string, options?: Record<string, unknown>) =>
  options ? `${key} ${JSON.stringify(options)}` : key;

const fields: DraftCheckFields = {
  dailyTarget: "400",
  endDays: "365",
  strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
  verticalCreatorsOnly: false,
  outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
};
const context: DraftCheckContext = {
  shopId: "shop-1",
  campaignId: null,
  guidanceInterpretationId: "gi-1",
  creatorListSize: null,
  uiLocale: GQL.AffiliateCampaignSearchPlanExplanationLocale.Zh,
};

function suggestion(field: GQL.AffiliateCampaignDraftSuggestionField, value: string) {
  return { field, value, reason: "because" };
}

describe("the check request", () => {
  it("carries every draft field the check reads", () => {
    expect(draftCheckInput(fields, context)).toEqual({
      shopId: "shop-1",
      strategy: "MARKETPLACE_RULES",
      verticalCreatorsOnly: false,
      dailyOutreachTarget: 400,
      outreachPacingMode: "UNIFORM",
      endDays: 365,
      guidanceInterpretationId: "gi-1",
      uiLocale: "ZH",
    });
  });

  it("names the stored Campaign on an edit and the list size for a creator list, which has no vertical option", () => {
    const list = draftCheckInput(
      { ...fields, strategy: GQL.AffiliateCampaignSelectionStrategy.CreatorList },
      { ...context, campaignId: "c-1", guidanceInterpretationId: null, creatorListSize: 1200 },
    );
    expect(list).toEqual({
      shopId: "shop-1",
      campaignId: "c-1",
      strategy: "CREATOR_LIST",
      dailyOutreachTarget: 400,
      outreachPacingMode: "UNIFORM",
      endDays: 365,
      creatorListSize: 1200,
      uiLocale: "ZH",
    });
  });

  it("asks nothing while the target or the end days are not whole numbers", () => {
    expect(draftCheckInput({ ...fields, dailyTarget: "" }, context)).toBeNull();
    expect(draftCheckInput({ ...fields, dailyTarget: "1.5" }, context)).toBeNull();
    expect(draftCheckInput({ ...fields, dailyTarget: "0" }, context)).toBeNull();
    expect(draftCheckInput({ ...fields, endDays: "abc" }, context)).toBeNull();
    expect(draftCheckInput(fields, { ...context, shopId: "" })).toBeNull();
  });

  it("keys the request by every field, so any change makes an answer stale", () => {
    const base = draftCheckKey(draftCheckInput(fields, context)!);
    const changed = [
      draftCheckInput({ ...fields, dailyTarget: "401" }, context),
      draftCheckInput({ ...fields, endDays: "30" }, context),
      draftCheckInput({ ...fields, verticalCreatorsOnly: true }, context),
      draftCheckInput(
        { ...fields, outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Fast },
        context,
      ),
      draftCheckInput(
        { ...fields, strategy: GQL.AffiliateCampaignSelectionStrategy.AiPreApproval },
        context,
      ),
      draftCheckInput(fields, { ...context, guidanceInterpretationId: "gi-2" }),
      draftCheckInput(fields, { ...context, guidanceInterpretationId: null }),
      draftCheckInput(fields, { ...context, campaignId: "c-1" }),
      draftCheckInput(fields, { ...context, shopId: "shop-2" }),
      draftCheckInput(fields, {
        ...context,
        uiLocale: GQL.AffiliateCampaignSearchPlanExplanationLocale.En,
      }),
    ].map((input) => draftCheckKey(input!));
    expect(new Set([base, ...changed]).size).toBe(changed.length + 1);
  });

  it("reads the same draft as the same key", () => {
    expect(draftCheckKey(draftCheckInput(fields, context)!)).toBe(
      draftCheckKey(draftCheckInput({ ...fields }, { ...context })!),
    );
  });
});

describe("suggestions the form can represent", () => {
  const draft = { editing: false, creatorList: false };

  it("reads each field's value into the form's own type", () => {
    expect(
      parseDraftSuggestions(
        [
          suggestion(Field.DailyOutreachTarget, "150"),
          suggestion(Field.VerticalCreatorsOnly, "true"),
          suggestion(Field.OutreachPacingMode, "FAST"),
          suggestion(Field.SelectionStrategy, "AI_PRE_APPROVAL"),
        ],
        draft,
      ).map((parsed) => [parsed.field, parsed.value]),
    ).toEqual([
      ["DAILY_OUTREACH_TARGET", 150],
      ["VERTICAL_CREATORS_ONLY", true],
      ["OUTREACH_PACING_MODE", "FAST"],
      ["SELECTION_STRATEGY", "AI_PRE_APPROVAL"],
    ]);
  });

  it("leaves out a value the form cannot hold instead of rewriting it", () => {
    expect(
      parseDraftSuggestions(
        [
          suggestion(Field.DailyOutreachTarget, "about 150"),
          suggestion(Field.DailyOutreachTarget, "0"),
          suggestion(Field.VerticalCreatorsOnly, "yes"),
          suggestion(Field.OutreachPacingMode, "SLOW"),
          suggestion(Field.SelectionStrategy, "CREATOR_LIST"),
        ],
        draft,
      ),
    ).toEqual([]);
  });

  it("never offers a strategy on an edit, and no vertical option or strategy for a creator list", () => {
    const all = [
      suggestion(Field.SelectionStrategy, "AI_PRE_APPROVAL"),
      suggestion(Field.VerticalCreatorsOnly, "true"),
      suggestion(Field.DailyOutreachTarget, "100"),
    ];
    expect(
      parseDraftSuggestions(all, { editing: true, creatorList: false }).map((s) => s.field),
    ).toEqual(["VERTICAL_CREATORS_ONLY", "DAILY_OUTREACH_TARGET"]);
    expect(
      parseDraftSuggestions(all, { editing: true, creatorList: true }).map((s) => s.field),
    ).toEqual(["DAILY_OUTREACH_TARGET"]);
  });

  it("keeps the first suggestion for a field", () => {
    expect(
      parseDraftSuggestions(
        [
          suggestion(Field.DailyOutreachTarget, "100"),
          suggestion(Field.DailyOutreachTarget, "200"),
        ],
        draft,
      ).map((parsed) => parsed.value),
    ).toEqual([100]);
  });
});

describe("adopting and undoing", () => {
  const parsed = parseDraftSuggestions([suggestion(Field.DailyOutreachTarget, "150")], {
    editing: false,
    creatorList: false,
  })[0]!;

  it("turns a suggestion into the form change and remembers what it replaced", () => {
    expect(suggestionPatch(parsed)).toEqual({ dailyTarget: "150" });
    expect(adoptSuggestion(parsed, fields)).toEqual({
      field: "DAILY_OUTREACH_TARGET",
      previous: { dailyTarget: "400" },
      applied: { dailyTarget: "150" },
    });
  });

  it("puts adopted values back to find the draft the answer saw", () => {
    const adoption = adoptSuggestion(parsed, fields);
    const adopted = { ...fields, dailyTarget: "150" };
    expect(standingAdoptions([adoption], adopted)).toEqual([adoption]);
    expect(fieldsBeforeAdoptions(adopted, [adoption])).toEqual(fields);
  });

  it("drops an adoption the seller edited by hand afterwards, which makes the draft differ", () => {
    const adoption = adoptSuggestion(parsed, fields);
    const edited = { ...fields, dailyTarget: "200" };
    expect(standingAdoptions([adoption], edited)).toEqual([]);
    expect(fieldsBeforeAdoptions(edited, [])).toEqual(edited);
    expect(draftCheckKey(draftCheckInput(edited, context)!)).not.toBe(
      draftCheckKey(draftCheckInput(fields, context)!),
    );
  });
});

describe("the seller's words", () => {
  it("reads a form value as the wizard labels it", () => {
    expect(describeDraftFieldValue({ dailyTarget: "1500" }, t, "en")).toBe(
      'ecommerce.affiliateCampaign.quota.draftCheck.value.perDay {"count":"1,500"}',
    );
    expect(describeDraftFieldValue({ verticalCreatorsOnly: true }, t, "en")).toBe(
      "ecommerce.affiliateCampaign.quota.draftCheck.value.on",
    );
    expect(
      describeDraftFieldValue(
        { outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Fast },
        t,
        "en",
      ),
    ).toBe("ecommerce.affiliateCampaign.pacing.fast");
    expect(
      describeDraftFieldValue(
        { strategy: GQL.AffiliateCampaignSelectionStrategy.AiPreApproval },
        t,
        "en",
      ),
    ).toBe("ecommerce.affiliateCampaign.strategyMlTitle");
  });

  it("headlines the findings count, or says it is for reference, or that nothing needs changing", () => {
    const finding = { title: "a", detail: "b", factIds: [] };
    expect(
      draftCheckHeadline(
        { verdict: GQL.AffiliateCampaignDraftAnalysisVerdict.Ok, findings: [] },
        t,
      ),
    ).toEqual({ tone: "success", text: "ecommerce.affiliateCampaign.quota.draftCheck.verdictOk" });
    expect(
      draftCheckHeadline(
        { verdict: GQL.AffiliateCampaignDraftAnalysisVerdict.Attention, findings: [] },
        t,
      ).tone,
    ).toBe("info");
    expect(
      draftCheckHeadline(
        {
          verdict: GQL.AffiliateCampaignDraftAnalysisVerdict.Attention,
          findings: [finding, finding],
        },
        t,
      ),
    ).toEqual({
      tone: "warning",
      text: 'ecommerce.affiliateCampaign.quota.draftCheck.verdictAttention {"count":2}',
    });
  });

  it("labels the three seller kinds and leaves an unclear one without a label", () => {
    expect(draftSellerKindLabel(GQL.AffiliateCampaignSellerKind.Small, t)).toContain("kind.small");
    expect(draftSellerKindLabel(GQL.AffiliateCampaignSellerKind.MidSize, t)).toContain(
      "kind.midSize",
    );
    expect(draftSellerKindLabel(GQL.AffiliateCampaignSellerKind.Brand, t)).toContain("kind.brand");
    expect(draftSellerKindLabel(GQL.AffiliateCampaignSellerKind.Unclear, t)).toBeNull();
  });

  it("states the shop's daily limit and what the other running campaigns use", () => {
    expect(
      describeDraftLimits(
        { shopDailyLimit: 500, otherActiveCampaignCount: 2, otherActiveDailyTargetSum: 350 },
        { t, locale: "en" },
      ),
    ).toEqual([
      'ecommerce.affiliateCampaign.quota.draftCheck.limits.dailyLimit {"limit":"500"}',
      'ecommerce.affiliateCampaign.quota.draftCheck.limits.otherCampaigns {"count":2,"sum":"350"}',
    ]);
    expect(
      describeDraftLimits(
        { shopDailyLimit: null, otherActiveCampaignCount: 0, otherActiveDailyTargetSum: 0 },
        { t, locale: "en" },
      ),
    ).toEqual(["ecommerce.affiliateCampaign.quota.draftCheck.limits.noOtherCampaigns"]);
  });

  it("accepts only a time zone Intl knows", () => {
    expect(usableTimeZone("America/Los_Angeles")).toBe("America/Los_Angeles");
    expect(usableTimeZone("Not/AZone")).toBeNull();
    expect(usableTimeZone(null)).toBeNull();
  });
});

describe("the quota block", () => {
  const group = {
    levels: [3],
    periodLimit: 750,
    periodUsed: 750,
    bonusLimit: 0,
    bonusUsed: 0,
    limit: 750,
    used: 750,
    remaining: 0,
    targetedByCampaign: true,
  };
  const weekly = {
    kind: Weekly,
    gmvTier: 6,
    periodEnd: "2026-12-13T19:00:00.000Z",
    totalLimit: null,
    totalUsed: null,
    groups: [group],
  };

  it("has a weekly summary with a bar per level group and the reset moment in the shop's zone", () => {
    const summary = describeDraftQuota(weekly, {
      t,
      locale: "en",
      timeZone: "America/Los_Angeles",
    })!;
    expect(summary.title).toBe("ecommerce.affiliateCampaign.quota.draftCheck.quota.title");
    expect(summary.subtitle).toContain("quota.subtitle");
    expect(summary.subtitle).toContain("Sun");
    expect(summary.subtitle).toContain("11:00");
    expect(summary.groups).toHaveLength(1);
    expect(summary.groups[0]).toMatchObject({ label: "Lv.3", exhausted: true, targeted: true });
  });

  it("leaves the clock time out when the shop's zone is not known", () => {
    const summary = describeDraftQuota(weekly, { t, locale: "en", timeZone: null })!;
    expect(summary.subtitle).toContain("subtitleTier");
    expect(summary.subtitle).not.toContain("11:00");
  });

  it("shows a one-off allowance as one bar, and nothing for a shop without a quota", () => {
    const oneOff = describeDraftQuota(
      { ...weekly, kind: OneOffAllowance, groups: [], totalLimit: 3000, totalUsed: 120 },
      { t, locale: "en", timeZone: null },
    )!;
    expect(oneOff.groups).toEqual([]);
    expect(oneOff.oneOff).toMatchObject({ used: 120, limit: 3000 });
    expect(
      describeDraftQuota({ ...weekly, kind: None }, { t, locale: "en", timeZone: null }),
    ).toBeNull();
    expect(
      describeDraftQuota(
        { ...weekly, kind: GQL.AffiliateOutreachQuotaKind.Unavailable },
        { t, locale: "en", timeZone: null },
      ),
    ).toBeNull();
  });
});
