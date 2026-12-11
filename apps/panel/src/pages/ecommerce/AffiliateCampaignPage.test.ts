import { GQL } from "@rivonclaw/core";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { AFFILIATE_CAMPAIGN_TRANSLATIONS } from "../../i18n/affiliate-campaign-translations.js";
import { ONBOARDING_AFFILIATE_TRANSLATIONS } from "../../i18n/onboarding-affiliate-translations.js";
import { affiliateShopPrerequisiteIssues, affiliateCampaignAiTemplateMissingCreatorPlaceholder, buildGuidedStarterDefaults, campaignMessageStepValid, campaignSkipsDirectMessage, campaignMessageProductNameInput, campaignMessageProductNameTooLong, affiliateCampaignCommissionRange, campaignTemplateContentIssue, campaignProductStatusLabelKey, campaignScopeStepIssues, campaignTargetStepIssues, emptyForm, GUIDED_STARTER_DAILY_TARGET, GUIDED_STARTER_END_DAYS, guidedStepCopyKeys, estimateCampaignCadence, isAffiliateCampaignCommissionRateValid, normalizeCampaignExplanationLocale, renderAffiliateCampaignTemplatePreview, unsupportedAffiliateCampaignTemplateVariables } from "./affiliate-campaign-form.js";
import { applySentCreatorStatePreset, campaignCreatorResponseSummary, campaignDecisionReasonLabel, campaignOutreachReasonLabel, campaignRuleMatchLabel, campaignTodayReachoutSupportingText, campaignDeliveryFailureBreakdown, CAMPAIGN_ERROR_MESSAGE_KEYS, campaignErrorMessage, campaignRuleSummary, campaignStrategyLabel, campaignCreatorStatesViewState, campaignSearchGroupRuleSummary, searchPlanTitle, campaignShopDisplayName, DEFAULT_CAMPAIGN_STATUS_FILTERS, eligibilityReasonLabel, isEnglishCampaignSearchPhrase, isSentCreatorStatePreset, normalizeSuggestedDiscoveryRules, SENT_CREATOR_STATE_STATUSES, toggleSentCreatorStatePreset } from "./affiliate-campaign-view.js";
import { campaignFunnelCounterValue } from "./components/AffiliateCampaignFunnel.js";
import {
  guidancePreviewErrorKey,
  guidancePreviewInput,
  guidanceTreatmentPresentation,
  guidanceUsageGroups,
} from "./affiliate-campaign-guidance.js";

describe("Affiliate Campaign presentation contracts", () => {
  it("flags a message product name the backend would reject, including the title fallback", () => {
    const longTitle =
      "Da&Bling Lash Clusters Kit - 3 Pcs Viral Soft & Fluffy Lashes for Natural & Bold Look - Perfect for Home Use";
    // An empty field sends the catalogue title, which is over the 80-character limit.
    expect(campaignMessageProductNameTooLong(emptyForm, longTitle)).toBe(true);
    expect(
      campaignMessageProductNameTooLong(
        { ...emptyForm, messageProductName: "our lash clusters kit" },
        longTitle,
      ),
    ).toBe(false);
    // Counted after the same whitespace normalization as the backend.
    expect(
      campaignMessageProductNameTooLong(
        { ...emptyForm, messageProductName: `  ${"a ".repeat(40)}  ` },
        longTitle,
      ),
    ).toBe(false);
    // Invitation-only campaigns send no message product name at all.
    expect(
      campaignMessageProductNameTooLong(
        { ...emptyForm, firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.CollaborationOnly },
        longTitle,
      ),
    ).toBe(false);
  });

  it("omits the message product name for invitation-only creation, regardless of title length", () => {
    const title = "Long product title ".repeat(10);
    expect(
      campaignMessageProductNameInput(
        {
          ...emptyForm,
          firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.CollaborationOnly,
          messageProductName: title,
        },
        title,
      ),
    ).toBeUndefined();
    expect(
      campaignMessageProductNameInput(
        { ...emptyForm, messageProductName: "  Milano Rope  " },
        title,
      ),
    ).toBe("Milano Rope");
    expect(campaignMessageProductNameInput(emptyForm, title)).toBe(title);
  });

  it.each([
    GQL.AffiliateCampaignOutreachPacingMode.Fast,
    GQL.AffiliateCampaignOutreachPacingMode.Uniform,
  ])(
    "shows the completed daily target before window or legacy next-tick hints in %s mode",
    (mode) => {
      const key = campaignTodayReachoutSupportingText(
        {
          counters: { sent: 100 },
          effectiveTarget: 100,
          nextTickAt: "2026-10-14T15:00:00Z",
          underDeliveryReason: "OUTREACH_WINDOW_CLOSED",
        },
        200,
        mode,
        (value) => value,
      );
      expect(key).toBe("ecommerce.affiliateCampaign.pacing.dailyTargetReached");
    },
  );

  it("does not describe fast outreach as waiting for a sending window", () => {
    const fast = GQL.AffiliateCampaignOutreachPacingMode.Fast;
    const key = "ecommerce.affiliateCampaign.pacing.apiPaced";
    expect(campaignTodayReachoutSupportingText(null, 100, fast, (value) => value)).toBe(key);
    expect(
      campaignTodayReachoutSupportingText(
        { counters: { sent: 50 }, underDeliveryReason: "OUTREACH_WINDOW_CLOSED" },
        100,
        fast,
        (value) => value,
      ),
    ).toBe(key);
    expect(
      campaignTodayReachoutSupportingText(
        { counters: { sent: 50 }, underDeliveryReason: "INSUFFICIENT_QUALIFIED_CREATORS" },
        100,
        fast,
        (value) => value,
      ),
    ).toBe("ecommerce.affiliateCampaign.underDeliveryInsufficientCreators");
    expect(
      campaignTodayReachoutSupportingText(
        null,
        100,
        GQL.AffiliateCampaignOutreachPacingMode.Uniform,
        (value) => value,
      ),
    ).toBe("ecommerce.affiliateCampaign.waitingForWindow");
  });

  it("says sending is failing instead of waiting for a window while deliveries retry", () => {
    const uniform = GQL.AffiliateCampaignOutreachPacingMode.Uniform;
    expect(
      campaignTodayReachoutSupportingText(
        { counters: { sent: 0 }, nextTickAt: "2026-11-26T17:00:00Z" },
        300,
        uniform,
        (value) => value,
        true,
      ),
    ).toBe("ecommerce.affiliateCampaign.deliveryRetryingHint");
    expect(
      campaignTodayReachoutSupportingText(
        { counters: { sent: 300 } },
        300,
        uniform,
        (value) => value,
        true,
      ),
    ).toBe("ecommerce.affiliateCampaign.pacing.dailyTargetReached");
  });

  it("defaults to uniform pacing and offers an explicit immediate fast mode", () => {
    expect(emptyForm.outreachPacingMode).toBe(GQL.AffiliateCampaignOutreachPacingMode.Uniform);
    const save = readFileSync(
      resolve(import.meta.dirname, "hooks/useAffiliateCampaignWizard.ts"),
      "utf8",
    );
    expect(save).toContain("outreachPacingMode: form.outreachPacingMode");
    const step = readFileSync(
      resolve(import.meta.dirname, "components/campaign-wizard/WizardTargetStep.tsx"),
      "utf8",
    );
    expect(step).toContain("value: GQL.AffiliateCampaignOutreachPacingMode.Fast");
    for (const { ecommerce } of Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS)) {
      expect(ecommerce.affiliateCampaign.pacing.fastHint).toBeTruthy();
      expect(ecommerce.affiliateCampaign.pacing.uniformHint).toBeTruthy();
    }
  });
  it("offers authorized shops without requiring Affiliate Agent activation", () => {
    const source = readFileSync(resolve(import.meta.dirname, "AffiliateCampaignPage.tsx"), "utf8");
    const shopFilter = source.match(
      /const shops = \(entityStore\.shops \?\? \[\]\)\.filter\([\s\S]*?\n  \);/,
    )?.[0];
    expect(shopFilter).toContain("GQL.ShopPlatform.TiktokShop");
    expect(shopFilter).toContain("GQL.ShopAuthStatus.Authorized");
    expect(shopFilter).not.toContain("affiliateService");
  });

  it("summarizes commissions without leaking product ids into customer-facing labels", () => {
    expect(affiliateCampaignCommissionRange([14])).toBe("14%");
    expect(affiliateCampaignCommissionRange([14, 8, 14])).toBe("8%–14%");
    expect(affiliateCampaignCommissionRange(["8.5", ""])).toBe("8.5%");
    expect(affiliateCampaignCommissionRange([])).toBe("—");
  });

  it("defaults the campaign directory to active, paused, and draft campaigns", () => {
    expect(DEFAULT_CAMPAIGN_STATUS_FILTERS).toEqual(["ACTIVE", "PAUSED", "DRAFT"]);
  });

  it("reports the average target rate over the twelve-hour paced window", () => {
    expect(estimateCampaignCadence(100, 0)).toBe("8.3");
    expect(estimateCampaignCadence(100, 50)).toBe("4.2");
    expect(estimateCampaignCadence(1, 0)).toBe("0.1");
  });

  it("validates standard and Shop Ads rates against TikTok's 1–80% range", () => {
    expect(isAffiliateCampaignCommissionRateValid("1")).toBe(true);
    expect(isAffiliateCampaignCommissionRateValid("80")).toBe(true);
    expect(isAffiliateCampaignCommissionRateValid("0.5")).toBe(false);
    expect(isAffiliateCampaignCommissionRateValid("80.1")).toBe(false);
    expect(isAffiliateCampaignCommissionRateValid("")).toBe(false);
  });

  it("ships both commission labels and attribution guidance in all eight locales", () => {
    for (const { ecommerce } of Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS)) {
      expect(ecommerce.affiliateCampaign.ordinaryCommissionRate).toBeTruthy();
      expect(ecommerce.affiliateCampaign.shopAdsCommissionRate).toBeTruthy();
      expect(ecommerce.affiliateCampaign.offerHint).toBeTruthy();
    }
  });

  it("never presents a failed CreatorState query as an empty campaign", () => {
    expect(campaignCreatorStatesViewState({ loading: false, hasError: true, itemCount: 0 })).toBe(
      "error",
    );
    expect(campaignCreatorStatesViewState({ loading: false, hasError: false, itemCount: 0 })).toBe(
      "empty",
    );
    expect(campaignCreatorStatesViewState({ loading: false, hasError: false, itemCount: 3 })).toBe(
      "ready",
    );
    // A next-page fetch keeps the rows on screen; the paging spinner is the
    // table's own footer row, never a second frame-level spinner.
    expect(campaignCreatorStatesViewState({ loading: true, hasError: false, itemCount: 3 })).toBe(
      "ready",
    );
    expect(campaignCreatorStatesViewState({ loading: true, hasError: false, itemCount: 0 })).toBe(
      "loading",
    );
  });

  it("does not render an unrecorded legacy funnel metric as zero", () => {
    expect(
      campaignFunnelCounterValue({
        counterSchemaVersion: 1,
        introducedInVersion: 2,
        value: 0,
      }),
    ).toBeNull();
    expect(
      campaignFunnelCounterValue({
        counterSchemaVersion: 2,
        introducedInVersion: 2,
        value: 0,
      }),
    ).toBe(0);
  });

  it("groups Provider delivery failures into stable product-facing reasons", () => {
    expect(
      campaignDeliveryFailureBreakdown(
        [
          { code: "COLLABORATION_CREATOR_PRODUCT_CONFLICT", count: 5 },
          { code: "COLLABORATION_CREATOR_INVALID_OPEN_ID", count: 4 },
          { code: "COLLABORATION_CREATOR_NOT_ACCEPTED", count: 5 },
          { code: "UNCLASSIFIED_PROVIDER_ERROR", count: 6 },
        ],
        20,
      ),
    ).toEqual([
      { category: "duplicateCollaboration", count: 5 },
      { category: "invalidCreator", count: 4 },
      { category: "providerNotAccepted", count: 5 },
      { category: "otherProviderRejection", count: 6 },
    ]);
  });

  it("renders only the supported first-touch template variables", () => {
    expect(
      renderAffiliateCampaignTemplatePreview(
        "Hi {{creator_name}}, feature {{product_name}} from {{shop_name}}.",
        "Summer Bag",
        "Rivon",
      ),
    ).toBe("Hi Alex, feature Summer Bag from Rivon.");
  });

  it("reports unsupported template variables before Campaign submission", () => {
    expect(
      unsupportedAffiliateCampaignTemplateVariables(
        "Hi {{ user_name }}, meet {{product_name}} from {{shop_name}} and {{user_name}}.",
      ),
    ).toEqual(["user_name"]);
    expect(
      unsupportedAffiliateCampaignTemplateVariables(
        "Hi {{creator_name}}, meet {{product_name}} from {{shop_name}}.",
      ),
    ).toEqual([]);
  });

  it("keeps an AI draft missing the canonical placeholder editable but blocks publication", () => {
    for (const value of ["¡Hola, [Nombre]!", "สวัสดี [ชื่อ]!", "Hi creator!"]) {
      expect(affiliateCampaignAiTemplateMissingCreatorPlaceholder(value)).toBe(true);
    }
    expect(
      affiliateCampaignAiTemplateMissingCreatorPlaceholder(
        "¡Hola, {{creator_name}}! 任意语言和 [任意括号文本] 都不影响协议判断。",
      ),
    ).toBe(false);
  });

  it("requires a template only when the Campaign sends a direct message", () => {
    const directMessage = GQL.AffiliateCampaignFirstTouchMode.DirectMessage;
    const collaborationOnly = GQL.AffiliateCampaignFirstTouchMode.CollaborationOnly;
    expect(campaignSkipsDirectMessage(directMessage)).toBe(false);
    expect(campaignSkipsDirectMessage(collaborationOnly)).toBe(true);

    expect(campaignMessageStepValid({ templateText: "", firstTouchMode: directMessage })).toBe(
      false,
    );
    expect(campaignMessageStepValid({ templateText: "   ", firstTouchMode: directMessage })).toBe(
      false,
    );
    expect(
      campaignMessageStepValid({
        templateText: "Hi {{creator_name}}",
        firstTouchMode: directMessage,
      }),
    ).toBe(true);
    // A collaboration-only Campaign keeps whatever template text the seller
    // drafted, but never needs one to advance.
    expect(campaignMessageStepValid({ templateText: "", firstTouchMode: collaborationOnly })).toBe(
      true,
    );
    expect(
      campaignMessageStepValid({
        templateText: "Hi {{creator_name}}",
        firstTouchMode: collaborationOnly,
      }),
    ).toBe(true);
  });

  it("localizes the no-direct-message option in every Campaign locale", () => {
    for (const key of [
      "noDirectMessage",
      "noDirectMessageHint",
      "firstTouchCollaborationOnly",
    ] as const) {
      const messages = Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS).map(
        (translations) => translations.ecommerce.affiliateCampaign[key],
      );
      expect(messages.every(Boolean)).toBe(true);
      expect(new Set(messages).size).toBe(messages.length);
    }
  });

  it("localizes unsupported template-variable guidance in every Campaign locale", () => {
    const messages = Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS).map(
      (translations) => translations.ecommerce.affiliateCampaign.templateUnsupportedVariables,
    );
    expect(messages.every(Boolean)).toBe(true);
    expect(new Set(messages).size).toBe(messages.length);
  });

  it("persists the supported UI language for Backend SearchPlan explanations", () => {
    expect(normalizeCampaignExplanationLocale("zh-CN")).toBe("ZH");
    expect(normalizeCampaignExplanationLocale("th_TH")).toBe("TH");
    expect(normalizeCampaignExplanationLocale("ja-JP")).toBe("EN");
  });

  it("localizes Cloud and Desktop SearchPlan provenance in all eight locales", () => {
    const sources = Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS).map(({ ecommerce }) => [
      ecommerce.affiliateCampaign.searchPlanGeneratedByCloud,
      ecommerce.affiliateCampaign.searchPlanGeneratedByDesktop,
    ]);
    expect(sources.flat().every(Boolean)).toBe(true);
    expect(new Set(sources.map((pair) => pair.join("|"))).size).toBe(8);
  });

  it("presents SearchPlan internals as localized search conditions", () => {
    const campaigns = Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS).map(
      ({ ecommerce }) => ecommerce.affiliateCampaign,
    );
    for (const campaign of campaigns) {
      expect(campaign.searchPlan).toBeTruthy();
      expect(campaign.searchPlan).not.toMatch(/search\s*plan/i);
      expect(campaign.searchPlanPerformance).not.toMatch(/search\s*plan/i);
      expect(campaign.backToSearchConditions).toBeTruthy();
      expect(campaign.browseSearchConditions).toBeTruthy();
      expect(campaign.viewCampaignCreators).toBeTruthy();
      expect(campaign.creatorStatesForAllSearchPlans).toBeTruthy();
      expect(campaign.sentCreatorsPreset).toBeTruthy();
      expect(campaign.sentAt).toBeTruthy();
      expect(campaign.openSentCreators).toBeTruthy();
      expect(campaign.loadingCreatorStates).toBeTruthy();
      expect(campaign.viewFirstMessage).toBeTruthy();
      expect(campaign.hideFirstMessage).toBeTruthy();
      expect(campaign.copyFirstMessage).toBeTruthy();
      expect(campaign.firstMessageCopied).toBeTruthy();
      expect(campaign.firstMessageCopyFailed).toBeTruthy();
      expect(campaign.searchConditionsUsedToday).toContain("{{count}}");
      expect(campaign.viewBreakdown).toBeTruthy();
      expect(campaign.activeShops).toBeTruthy();
      expect(campaign.activeShopsDescription).toBeTruthy();
    }
    expect(new Set(campaigns.map((campaign) => campaign.searchPlan)).size).toBe(8);
    expect(new Set(campaigns.map((campaign) => campaign.viewFirstMessage)).size).toBe(8);
    expect(new Set(campaigns.map((campaign) => campaign.openSentCreators)).size).toBe(8);
    expect(new Set(campaigns.map((campaign) => campaign.sentAt)).size).toBe(8);
  });

  it("treats reached-out and replied creators as the sent-creator preset", () => {
    const { ReachedOut, Replied, Scheduled } = GQL.AffiliateCampaignCreatorStateStatus;

    expect(SENT_CREATOR_STATE_STATUSES).toEqual([ReachedOut, Replied]);
    expect(isSentCreatorStatePreset([ReachedOut, Replied])).toBe(true);
    expect(isSentCreatorStatePreset([Replied, ReachedOut])).toBe(true);
    expect(isSentCreatorStatePreset([ReachedOut])).toBe(false);
    expect(isSentCreatorStatePreset([ReachedOut, Replied, Scheduled])).toBe(false);
    expect(isSentCreatorStatePreset([])).toBe(false);
  });

  it("applies the sent-creator preset idempotently", () => {
    const { ReachedOut, Replied, Scheduled } = GQL.AffiliateCampaignCreatorStateStatus;

    expect(applySentCreatorStatePreset([])).toEqual([ReachedOut, Replied]);
    expect(applySentCreatorStatePreset([Scheduled])).toEqual([ReachedOut, Replied]);
    const alreadyPreset = [Replied, ReachedOut];
    expect(applySentCreatorStatePreset(alreadyPreset)).toBe(alreadyPreset);
    const fresh = applySentCreatorStatePreset([]);
    expect(fresh).not.toBe(SENT_CREATOR_STATE_STATUSES);
  });

  it("toggles the sent-creator preset off when it is already applied", () => {
    const { ReachedOut, Replied, Scheduled } = GQL.AffiliateCampaignCreatorStateStatus;

    expect(toggleSentCreatorStatePreset([])).toEqual([ReachedOut, Replied]);
    expect(toggleSentCreatorStatePreset([Scheduled])).toEqual([ReachedOut, Replied]);
    expect(toggleSentCreatorStatePreset([Replied, ReachedOut])).toEqual([]);
    expect(toggleSentCreatorStatePreset([ReachedOut, Replied, Scheduled])).toEqual([
      ReachedOut,
      Replied,
    ]);
  });

  it("summarizes the Creator response as reply, collaboration, or an open invitation", () => {
    const { ReachedOut, Replied, Scheduled, Discovered } = GQL.AffiliateCampaignCreatorStateStatus;
    const relationship = (collaborations: number, agent = 0, staff = 0) => ({
      activeAffiliateCollaborationIds: Array.from({ length: collaborations }, (_, i) => `c${i}`),
      workSummary: {
        agentRequiredCount: agent,
        staffRequiredCount: staff,
        externalWaitingCount: 9,
      },
    });

    expect(
      campaignCreatorResponseSummary({
        status: Replied,
        repliedAt: "2026-09-01T00:00:00.000Z",
        creatorRelationship: relationship(2, 1, 1),
      }),
    ).toEqual({
      kind: "replied",
      repliedAt: "2026-09-01T00:00:00.000Z",
      activeCollaborationCount: 2,
      pendingWorkCount: 2,
    });
    expect(
      campaignCreatorResponseSummary({
        status: ReachedOut,
        repliedAt: null,
        creatorRelationship: relationship(1),
      }),
    ).toMatchObject({ kind: "collaborating", activeCollaborationCount: 1, pendingWorkCount: 0 });
    expect(
      campaignCreatorResponseSummary({
        status: ReachedOut,
        repliedAt: null,
        creatorRelationship: relationship(0, 0, 3),
      }),
    ).toMatchObject({ kind: "awaiting", pendingWorkCount: 3 });
    expect(
      campaignCreatorResponseSummary({
        status: Scheduled,
        repliedAt: null,
        creatorRelationship: null,
      }),
    ).toMatchObject({ kind: "none", repliedAt: null, activeCollaborationCount: 0 });
    expect(campaignCreatorResponseSummary({ status: Discovered, repliedAt: null })).toMatchObject({
      kind: "none",
    });
  });

  it("explains an unreached Creator with one human reason and stays silent when qualified", () => {
    const t = (key: string, options?: Record<string, unknown>) =>
      options ? `${key}:${JSON.stringify(options)}` : key;
    const { Failed, Scheduled, ReachedOut, Disqualified, IneligibleProtected } =
      GQL.AffiliateCampaignCreatorStateStatus;
    const base = {
      outreachErrorCode: null,
      eligibilityReasonCode: null,
      decisionReason: null,
      decisionReasonCodes: [] as string[],
    };

    expect(
      campaignOutreachReasonLabel(
        { ...base, status: Failed, outreachErrorCode: "COLLABORATION_CREATOR_PRODUCT_CONFLICT" },
        false,
        t,
      ),
    ).toBe("ecommerce.affiliateCampaign.deliveryFailure.duplicateCollaboration");
    expect(campaignOutreachReasonLabel({ ...base, status: Failed }, false, t)).toBe(
      "ecommerce.affiliateCampaign.deliveryFailure.otherProviderRejection",
    );
    expect(
      campaignOutreachReasonLabel(
        { ...base, status: IneligibleProtected, eligibilityReasonCode: "PROTECTION_LIST" },
        false,
        t,
      ),
    ).toBe("ecommerce.affiliateCampaign.eligibilityReason.protection_list");
    expect(campaignOutreachReasonLabel({ ...base, status: Scheduled }, true, t)).toBe(
      "ecommerce.affiliateCampaign.targetCollaborationQuotaScheduled",
    );
    expect(
      campaignOutreachReasonLabel(
        { ...base, status: Disqualified, decisionReasonCodes: ["PRE_APPROVAL_REJECTED"] },
        false,
        t,
      ),
    ).toBe("ecommerce.affiliateCampaign.decisionReason.preApprovalRejected");
    expect(
      campaignOutreachReasonLabel(
        { ...base, status: ReachedOut, decisionReasonCodes: ["PROVIDER_FILTER_MATCH"] },
        false,
        t,
      ),
    ).toBeNull();
    expect(
      campaignOutreachReasonLabel(
        { ...base, status: Scheduled, decisionReasonCodes: ["PRE_APPROVAL_QUALIFIED"] },
        false,
        t,
      ),
    ).toBeNull();
    expect(campaignOutreachReasonLabel({ ...base, status: Scheduled }, false, t)).toBeNull();
  });

  it("labels rule matching without exposing provider enum names", () => {
    const t = (key: string) => key;
    expect(campaignRuleMatchLabel(GQL.AffiliateCampaignRuleFilterResult.Passed, t)).toBe(
      "ecommerce.affiliateCampaign.ruleMatched",
    );
    expect(campaignRuleMatchLabel(GQL.AffiliateCampaignRuleFilterResult.Failed, t)).toBe(
      "ecommerce.affiliateCampaign.ruleNotMatched",
    );
    expect(campaignRuleMatchLabel(null, t)).toBe("ecommerce.affiliateCampaign.ruleNotEvaluated");
  });

  it("ships the Creator-table column copy in every supported locale", () => {
    for (const locale of ["en", "zh", "de", "es", "fr", "id", "it", "th"] as const) {
      const copy = AFFILIATE_CAMPAIGN_TRANSLATIONS[locale].ecommerce.affiliateCampaign;
      for (const key of [
        "followers",
        "outreachStatus",
        "creatorResponse",
        "responseReplied",
        "responseCollaborating",
        "responseAwaiting",
        "responsePendingWork",
        "selectionBasis",
        "ruleMatched",
        "ruleNotMatched",
        "ruleNotEvaluated",
        "providerPagePosition",
        "preApprovalCutoffLine",
      ] as const) {
        expect(copy[key], `${locale}.${key}`).toBeTruthy();
        expect(copy[key], `${locale}.${key}`).not.toBe(
          locale === "en"
            ? ""
            : AFFILIATE_CAMPAIGN_TRANSLATIONS.en.ecommerce.affiliateCampaign[key],
        );
      }
    }
  });

  it("prefers the shop nickname and falls back to the provider shop name", () => {
    expect(
      campaignShopDisplayName(
        { alias: "  Five Shop  ", shopName: "Holylegend & DIYCOM" },
        "shop-id",
      ),
    ).toEqual({ text: "Five Shop", sensitive: false });
    expect(campaignShopDisplayName({ alias: " ", shopName: "Holylegend" }, "shop-id")).toEqual({
      text: "Holylegend",
      sensitive: true,
    });
    expect(campaignShopDisplayName(null, "shop-id")).toEqual({
      text: "shop-id",
      sensitive: false,
    });
  });

  it("requires a 2–8 word English Marketplace phrase", () => {
    expect(isEnglishCampaignSearchPhrase("necklace")).toBe(false);
    expect(isEnglishCampaignSearchPhrase("faith based fashion")).toBe(true);
    expect(isEnglishCampaignSearchPhrase("达人饰品")).toBe(false);
  });

  it("maps AI suggestion failures to specific localized messages", () => {
    const t = (key: string) => key;
    expect(campaignErrorMessage(new Error("CAMPAIGN_AI_SUGGESTION_TIMEOUT: timed out"), t)).toBe(
      "ecommerce.affiliateCampaign.errors.suggestionTimeout",
    );
    expect(campaignErrorMessage(new Error("CAMPAIGN_AI_SUGGESTION_INVALID: incomplete"), t)).toBe(
      "ecommerce.affiliateCampaign.errors.suggestionInvalid",
    );
  });

  it("names the reason for every backend campaign failure the wizard can meet", () => {
    const t = (key: string) => key;
    const cases: Array<[string, string]> = [
      ["messageProductName must contain at most 80 characters", "messageProductNameTooLong"],
      ["Campaign message template cannot contain URLs", "errors.templateContainsUrl"],
      ["Campaign message template cannot contain HTML", "errors.templateContainsHtml"],
      ["Collaboration invitation text exceeds 500 characters", "errors.invitationTextTooLong"],
      [
        "Collaboration invitation text cannot contain {{...}} placeholders",
        "errors.invitationTextContainsPlaceholder",
      ],
      ["Collaboration invitation text cannot contain HTML", "errors.invitationTextContainsHtml"],
      ["Collaboration invitation text cannot contain URLs", "errors.invitationTextContainsUrl"],
      ["CAMPAIGN_PRODUCT_NOT_ACTIVE: Product status is DEACTIVATED", "errors.productNotActive"],
      ["Campaign product has no usable SKU price", "errors.productPriceUnavailable"],
      ["Campaign timezone cannot be resolved for market XX", "errors.shopMarketUnavailable"],
      ["Owned shop not found", "errors.shopUnavailable"],
      ["AffiliateCampaign not found", "errors.campaignNotFound"],
      ["Authentication required", "errors.authRequired"],
      ["commissionRatePercent must be between 1 and 80", "errors.productsInvalid"],
      ["CAMPAIGN_SEARCH_PHRASES_REQUIRED", "invalidSearchPhrases"],
      ["something nobody anticipated", "errors.generic"],
    ];
    for (const [message, key] of cases) {
      expect(campaignErrorMessage(new Error(message), t)).toBe(
        `ecommerce.affiliateCampaign.${key}`,
      );
    }
  });

  it("points every mapped campaign failure at copy that exists in every locale", () => {
    const lookup = (resource: unknown, path: string) =>
      path
        .split(".")
        .reduce<unknown>(
          (node, part) =>
            node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined,
          resource,
        );
    for (const [locale, resource] of Object.entries(AFFILIATE_CAMPAIGN_TRANSLATIONS)) {
      for (const [, key] of [...CAMPAIGN_ERROR_MESSAGE_KEYS, ["", "errors.generic"] as const]) {
        expect(typeof lookup(resource.ecommerce.affiliateCampaign, key), `${locale}: ${key}`).toBe(
          "string",
        );
      }
    }
  });

  it("checks the first message for the content the backend rejects", () => {
    expect(campaignTemplateContentIssue("")).toBeNull();
    expect(campaignTemplateContentIssue("Hi {{creator_name}}, love your videos!")).toBeNull();
    expect(campaignTemplateContentIssue("See https://shop.example.com/item")).toBe(
      "templateContainsUrl",
    );
    expect(campaignTemplateContentIssue("See www.example.com")).toBe("templateContainsUrl");
    expect(campaignTemplateContentIssue("Hello <b>creator</b>")).toBe("templateContainsHtml");
    expect(campaignTemplateContentIssue("x".repeat(2001))).toBe("templateTooLong");
    expect(campaignTemplateContentIssue(`  ${"x".repeat(2000)}  `)).toBeNull();
  });

  it("maps typed eligibility reasons through i18n instead of exposing backend codes", () => {
    const t = (key: string) => `translated:${key}`;
    expect(eligibilityReasonLabel("SHOP_CREATOR_7D_LIMIT", t)).toBe(
      "translated:ecommerce.affiliateCampaign.eligibilityReason.shop_creator_7d_limit",
    );
    expect(eligibilityReasonLabel("PROTECTION_LIST", t)).toBe(
      "translated:ecommerce.affiliateCampaign.eligibilityReason.protection_list",
    );
    expect(eligibilityReasonLabel("NO_CAMPAIGN_DISTURB", t)).toBe(
      "translated:ecommerce.affiliateCampaign.eligibilityReason.no_campaign_disturb",
    );
    expect(eligibilityReasonLabel("PROVIDER_PRODUCT_COLLABORATION_CONFLICT", t)).toBe(
      "translated:ecommerce.affiliateCampaign.eligibilityReason." +
        "provider_product_collaboration_conflict",
    );
  });

  it("has copy for every outreach-policy reason the Backend emits, in every locale", () => {
    const backendReasonCodes = [
      "PROTECTION_LIST",
      "NO_CAMPAIGN_DISTURB",
      "SAME_CAMPAIGN_ALREADY_CONTACTED",
      "SAME_CAMPAIGN_RESERVED_OR_SUBMITTED",
      "SHOP_CREATOR_7D_LIMIT",
      "CAMPAIGN_ALREADY_CONTACTED",
      "SHOP_CREATOR_PENDING_FIRST_TOUCH",
      "PROVIDER_PRODUCT_COLLABORATION_CONFLICT",
      "EXISTING_PRODUCT_COLLABORATION",
    ];
    for (const locale of ["en", "zh", "de", "es", "fr", "id", "it", "th"] as const) {
      const reasons = AFFILIATE_CAMPAIGN_TRANSLATIONS[locale].ecommerce.affiliateCampaign
        .eligibilityReason as Record<string, string>;
      for (const code of backendReasonCodes) {
        expect(reasons[code.toLowerCase()], `${locale} ${code}`).toBeTruthy();
      }
    }
  });

  it("has localized Provider product-conflict copy in every supported Campaign locale", () => {
    for (const translations of Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS)) {
      expect(
        translations.ecommerce.affiliateCampaign.eligibilityReason.no_campaign_disturb,
      ).toBeTruthy();
      expect(
        translations.ecommerce.affiliateCampaign.eligibilityReason
          .provider_product_collaboration_conflict,
      ).toBeTruthy();
    }
  });

  it("localizes Target Collaboration quota waiting copy without exposing Provider codes", () => {
    const localized = Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS).map(
      (translations) => translations.ecommerce.affiliateCampaign,
    );
    for (const campaign of localized) {
      expect(campaign.targetCollaborationQuotaTitle).toBeTruthy();
      expect(campaign.targetCollaborationQuotaDescription).toContain("{{count}}");
      expect(campaign.targetCollaborationQuotaScheduled).toBeTruthy();
      expect(campaign.targetCollaborationQuotaNextRetry).toBeTruthy();
      expect(JSON.stringify(campaign)).not.toContain("16024035");
    }
    expect(new Set(localized.map((campaign) => campaign.targetCollaborationQuotaTitle)).size).toBe(
      localized.length,
    );
  });

  it("localizes the failing-delivery retry banner in every supported Campaign locale", () => {
    const localized = Object.values(AFFILIATE_CAMPAIGN_TRANSLATIONS).map(
      (translations) => translations.ecommerce.affiliateCampaign,
    );
    for (const campaign of localized) {
      expect(campaign.deliveryRetryTitle).toBeTruthy();
      expect(campaign.deliveryRetryDescription).toContain("{{count}}");
      expect(campaign.deliveryRetryReason).toBeTruthy();
      expect(campaign.deliveryRetryingHint).toBeTruthy();
    }
    expect(new Set(localized.map((campaign) => campaign.deliveryRetryTitle)).size).toBe(
      localized.length,
    );
  });

  it("maps selection decision codes through i18n instead of exposing English audit text", () => {
    const t = (key: string) => `translated:${key}`;
    expect(
      campaignDecisionReasonLabel(
        ["PROVIDER_FILTER_MATCH", "PROVIDER_ORDER"],
        "Qualified by TikTok Marketplace filters in provider order",
        t,
      ),
    ).toBe("translated:ecommerce.affiliateCampaign.decisionReason.providerFilterMatch");
    expect(campaignDecisionReasonLabel([], "UNMAPPED_BACKEND_TEXT", t)).toBe(
      "translated:ecommerce.affiliateCampaign.decisionReason.recorded",
    );
  });

  it("keeps TikTok's cross-product 90-day invitation filter off in AI suggestions", () => {
    expect(
      normalizeSuggestedDiscoveryRules({
        affiliatePerformance30d: {
          fastGrowingOnly: true,
          notInvitedLast90Days: true,
        },
      }).affiliatePerformance30d,
    ).toMatchObject({
      fastGrowingOnly: true,
      notInvitedLast90Days: false,
    });
  });

  it("summarizes every supported search-group filter instead of hiding AI rules", () => {
    const labels: Record<string, string> = {
      "ecommerce.affiliateCampaign.audienceGender": "受众性别",
      "ecommerce.affiliateCampaign.categoryPros": "擅长类目",
      "ecommerce.affiliateCampaign.gmv30d": "30 天 GMV 区间",
      "ecommerce.affiliateCampaign.minimumFollowersCompact": "粉丝下限",
    };
    const t = (key: string) => labels[key] ?? key;
    const summary = campaignSearchGroupRuleSummary(
      {
        followerCount: { minimum: 1_000, maximum: null },
        audience: {
          ageRanges: [],
          genderDistribution: { gender: "MALE", minimumPercentage: 60 },
        },
        salesPerformance30d: {
          gmvRanges: ["GMV_RANGE_1000_10000"],
          unitsSoldRanges: [],
        },
        categories: [{ parentCategoryId: "fashion", childCategoryIds: [] }],
        contentPerformance30d: { averageVideoViews: "10000" },
        affiliatePerformance30d: { fastGrowingOnly: true, notInvitedLast90Days: false },
        marketSpecific: {
          languages: [],
          creatorLevels: [],
          categoryPros: ["FASHION_AND_STYLE"],
        },
      },
      t,
    );

    expect(summary).toEqual(
      expect.arrayContaining([
        "粉丝下限",
        "受众性别: Male ≥ 60%",
        "30 天 GMV 区间: 1000–10000",
        "擅长类目: Fashion And Style",
        "ecommerce.affiliateCampaign.categoryConditionCount",
        "ecommerce.affiliateCampaign.contentConditionCount",
        "ecommerce.affiliateCampaign.affiliateConditionCount",
      ]),
    );
  });
});

describe("Affiliate Campaign shop/product step validation", () => {
  const row = (productId: string, commissionRate = "10", shopAdsCommissionRate = "5") => ({
    productId,
    commissionRate,
    shopAdsCommissionRate,
  });
  const valid = { shopId: "shop-1", name: "Plan", products: [row("111")] };

  it("accepts a shop, a fetched first product and a name", () => {
    expect(campaignScopeStepIssues(valid, { leadProductFetched: true })).toEqual([]);
  });

  it("names the empty row by index, which is what an added blank row produces", () => {
    expect(
      campaignScopeStepIssues(
        { ...valid, products: [row("111"), row("  ")] },
        { leadProductFetched: true },
      ),
    ).toEqual([{ field: "productId", code: "productIdRequired", productIndex: 1 }]);
  });

  it("reports the missing shop and an empty lead row without also asking to fetch it", () => {
    expect(
      campaignScopeStepIssues(
        { shopId: "", name: "Plan", products: [row("")] },
        { leadProductFetched: false },
      ),
    ).toEqual([
      { field: "shop", code: "shopRequired" },
      { field: "productId", code: "productIdRequired", productIndex: 0 },
    ]);
  });

  it("flags the later duplicate, not the first occurrence", () => {
    expect(
      campaignScopeStepIssues(
        { ...valid, products: [row("111"), row("222"), row(" 111 ")] },
        { leadProductFetched: true },
      ),
    ).toEqual([{ field: "productId", code: "productIdDuplicate", productIndex: 2 }]);
  });

  it("flags each commission on its own row", () => {
    expect(
      campaignScopeStepIssues(
        { ...valid, products: [row("111", "0", "81"), row("222", "x")] },
        { leadProductFetched: true },
      ),
    ).toEqual([
      { field: "ordinaryCommission", code: "ordinaryCommissionInvalid", productIndex: 0 },
      { field: "shopAdsCommission", code: "shopAdsCommissionInvalid", productIndex: 0 },
      { field: "ordinaryCommission", code: "ordinaryCommissionInvalid", productIndex: 1 },
    ]);
  });

  it("asks to fetch the lead product until it is verified, then checks the name last", () => {
    expect(
      campaignScopeStepIssues({ ...valid, name: " " }, { leadProductFetched: false }),
    ).toEqual([
      { field: "productId", code: "leadProductNotFetched", productIndex: 0 },
      { field: "name", code: "nameInvalid" },
    ]);
  });

  it("maps every known TikTok product status to seller words and hides an unknown one", () => {
    for (const status of Object.values(GQL.EcomProductStatus)) {
      if (status === GQL.EcomProductStatus.All) {
        expect(campaignProductStatusLabelKey(status)).toBeNull();
      } else {
        expect(campaignProductStatusLabelKey(status)).toMatch(
          /^ecommerce\.affiliateCampaign\.productStatus\./u,
        );
      }
    }
    expect(campaignProductStatusLabelKey("SOMETHING_NEW")).toBeNull();
    expect(campaignProductStatusLabelKey(null)).toBeNull();
  });
});

describe("Affiliate Campaign targets step validation", () => {
  it("flags only the blank seller contact email on the default form", () => {
    expect(campaignTargetStepIssues(emptyForm)).toEqual([
      { field: "sellerContactEmail", code: "sellerContactEmailRequired" },
    ]);
    expect(campaignTargetStepIssues({ ...emptyForm, sellerContactEmail: "   " })).toEqual([
      { field: "sellerContactEmail", code: "sellerContactEmailRequired" },
    ]);
  });

  it("accepts the defaults once an email is present", () => {
    expect(
      campaignTargetStepIssues({ ...emptyForm, sellerContactEmail: " ops@shop.example " }),
    ).toEqual([]);
  });

  it("requires a whole daily target of at least one", () => {
    for (const dailyTarget of ["", "0", "-3", "1.5", "abc"]) {
      expect(
        campaignTargetStepIssues({ ...emptyForm, sellerContactEmail: "a@b.co", dailyTarget }),
      ).toEqual([{ field: "dailyTarget", code: "dailyTargetInvalid" }]);
    }
  });

  it("requires a whole collaboration length from 1 to 365 days", () => {
    expect(emptyForm.endDays).toBe("365");
    for (const endDays of ["", "0", "731", "7.5", "x"]) {
      expect(
        campaignTargetStepIssues({ ...emptyForm, sellerContactEmail: "a@b.co", endDays }),
      ).toEqual([{ field: "endDays", code: "endDaysInvalid" }]);
    }
    for (const endDays of ["1", "365", "730"]) {
      expect(
        campaignTargetStepIssues({ ...emptyForm, sellerContactEmail: "a@b.co", endDays }),
      ).toEqual([]);
    }
  });

  it("mirrors the Backend's shallow email rule", () => {
    for (const sellerContactEmail of ["name", "name@", "@host.com", "a@b", "a b@c.d", "a@@b.c"]) {
      expect(campaignTargetStepIssues({ ...emptyForm, sellerContactEmail })).toEqual([
        { field: "sellerContactEmail", code: "sellerContactEmailInvalid" },
      ]);
    }
    expect(
      campaignTargetStepIssues({
        ...emptyForm,
        sellerContactEmail: `${"a".repeat(250)}@b.co`,
      }),
    ).toEqual([{ field: "sellerContactEmail", code: "sellerContactEmailInvalid" }]);
    expect(
      campaignTargetStepIssues({ ...emptyForm, sellerContactEmail: "x+y@sub.shop.io" }),
    ).toEqual([]);
  });

  it("limits search guidance to 500 characters", () => {
    const base = { ...emptyForm, sellerContactEmail: "a@b.co" };
    expect(campaignTargetStepIssues({ ...base, searchPlanGuidance: "g".repeat(500) })).toEqual([]);
    expect(campaignTargetStepIssues({ ...base, searchPlanGuidance: "g".repeat(501) })).toEqual([
      { field: "searchPlanGuidance", code: "searchPlanGuidanceTooLong" },
    ]);
  });

  it("orders issues by field position on the page", () => {
    expect(
      campaignTargetStepIssues({
        ...emptyForm,
        dailyTarget: "0",
        endDays: "0",
        searchPlanGuidance: "g".repeat(501),
      }).map((issue) => issue.field),
    ).toEqual(["dailyTarget", "endDays", "sellerContactEmail", "searchPlanGuidance"]);
  });
});

describe("Campaign guidance interpretation presentation (ADR-097)", () => {
  it("marks each treatment with a glyph, a label and a note policy, never colour alone", () => {
    expect(guidanceTreatmentPresentation(GQL.AffiliateCampaignGuidanceTreatment.Exact)).toEqual({
      marker: "✓",
      labelKey: "treatmentExact",
      tone: "success",
      showsNote: false,
    });
    expect(
      guidanceTreatmentPresentation(GQL.AffiliateCampaignGuidanceTreatment.Approximate),
    ).toMatchObject({ marker: "≈", labelKey: "treatmentApproximate", showsNote: true });
    expect(
      guidanceTreatmentPresentation(GQL.AffiliateCampaignGuidanceTreatment.Unsupported),
    ).toMatchObject({ marker: "✕", labelKey: "treatmentUnsupported", showsNote: true });
  });

  it("maps each backend preview error code to its own message and the rest to generic", () => {
    expect(guidancePreviewErrorKey(new Error("[GraphQL] SEARCH_PLAN_CLOUD_QUOTA_EXHAUSTED"))).toBe(
      "quotaExhausted",
    );
    expect(guidancePreviewErrorKey(new Error("SEARCH_PLAN_BACKEND_GENERATION_DISABLED"))).toBe(
      "generationDisabled",
    );
    expect(guidancePreviewErrorKey(new Error("searchPlanGuidance exceeds 500 characters"))).toBe(
      "tooLong",
    );
    expect(guidancePreviewErrorKey(new Error("socket hang up"))).toBe("generic");
    expect(guidancePreviewErrorKey("boom")).toBe("generic");
  });

  it("requests a preview only for non-blank guidance, trimmed like the save path", () => {
    const base = {
      shopId: "shop-1",
      searchPlanExplanationLocale: GQL.AffiliateCampaignSearchPlanExplanationLocale.Zh,
    };
    expect(guidancePreviewInput({ ...base, searchPlanGuidance: "  \n " })).toBeNull();
    expect(guidancePreviewInput({ ...base, shopId: "", searchPlanGuidance: "x" })).toBeNull();
    expect(guidancePreviewInput({ ...base, searchPlanGuidance: "  粉丝至少 5000 " })).toEqual({
      shopId: "shop-1",
      searchPlanGuidance: "粉丝至少 5000",
      searchPlanExplanationLocale: "ZH",
    });
  });

  it("lists content language as exact only when the shop offers languages", () => {
    const withLanguages = guidanceUsageGroups({
      languages: ["ENGLISH"],
      categoryPros: ["BEAUTY"],
    });
    expect(withLanguages.exact.map((item) => item.key)).toContain("usageExactLanguage");
    expect(withLanguages.unsupported.map((item) => item.key)).not.toContain(
      "usageUnsupportedLanguage",
    );

    const without = guidanceUsageGroups({ languages: [], categoryPros: ["BEAUTY"] });
    expect(without.exact.map((item) => item.key)).not.toContain("usageExactLanguage");
    expect(without.unsupported[0]?.key).toBe("usageUnsupportedLanguage");

    // Capabilities still loading behave like a shop with no languages.
    expect(guidanceUsageGroups(undefined).unsupported[0]?.key).toBe("usageUnsupportedLanguage");
  });

  it("offers category specialty only with the shop's own values", () => {
    const groups = guidanceUsageGroups({ languages: [], categoryPros: ["BEAUTY", "HOME"] });
    expect(groups.exact.map((item) => item.key)).toContain("usageExactCategoryPro");
    expect(groups.categoryPros).toEqual(["BEAUTY", "HOME"]);
    expect(
      guidanceUsageGroups({ languages: [], categoryPros: [] }).exact.map((item) => item.key),
    ).not.toContain("usageExactCategoryPro");
  });

  it("keeps the approximate and unsupported groups fixed", () => {
    const groups = guidanceUsageGroups(undefined);
    expect(groups.approximate).toHaveLength(7);
    expect(groups.unsupported.map((item) => item.key)).toEqual(
      expect.arrayContaining([
        "usageUnsupportedContentStyle",
        "usageUnsupportedCooperationReview",
        "usageUnsupportedSamplePerformance",
        "usageUnsupportedCreatorDemographics",
        "usageUnsupportedBrands",
      ]),
    );
  });

  it("ships every guidance key in every locale and drops the stale ones", () => {
    const zh = AFFILIATE_CAMPAIGN_TRANSLATIONS.zh.ecommerce.affiliateCampaign as Record<
      string,
      unknown
    >;
    expect(zh).not.toHaveProperty("searchPlanGuidanceHint");
    expect(zh).not.toHaveProperty("dynamicDiscoveryDescription");
    expect(zh).not.toHaveProperty("dynamicDiscoveryDesktopRequired");
    expect((zh.guidance as Record<string, unknown>).treatmentApproximate).toBe("近似筛选");
  });
});

describe("Creator-list Campaigns (ADR-106)", () => {
  const t = (key: string, options?: Record<string, unknown>) =>
    options ? `${key}|${JSON.stringify(options)}` : key;

  it("names every selection strategy, and none reads as another", () => {
    const strategies = Object.values(GQL.AffiliateCampaignSelectionStrategy);
    expect(strategies).toContain(GQL.AffiliateCampaignSelectionStrategy.CreatorList);
    const labels = strategies.map((strategy) => campaignStrategyLabel(strategy, t));
    expect(new Set(labels).size).toBe(strategies.length);
    expect(campaignStrategyLabel(GQL.AffiliateCampaignSelectionStrategy.CreatorList, t)).toBe(
      "ecommerce.affiliateCampaign.creatorList.strategyTitle",
    );
    const summaries = strategies.map((strategy) =>
      campaignRuleSummary({ selectionPolicy: { strategy } }, t),
    );
    expect(new Set(summaries).size).toBe(strategies.length);
  });

  it("maps every creator-list backend failure, passing the rejected rows to the seller", () => {
    expect(campaignErrorMessage(new Error("CAMPAIGN_CREATOR_LIST_REQUIRED"), t)).toBe(
      "ecommerce.affiliateCampaign.creatorList.errors.required",
    );
    expect(campaignErrorMessage(new Error("CAMPAIGN_CREATOR_LIST_TOO_LARGE"), t)).toBe(
      "ecommerce.affiliateCampaign.creatorList.errors.tooLarge",
    );
    expect(campaignErrorMessage(new Error("CAMPAIGN_CREATOR_LIST_NOT_ALLOWED"), t)).toBe(
      "ecommerce.affiliateCampaign.creatorList.errors.notAllowed",
    );
    expect(campaignErrorMessage(new Error("CAMPAIGN_CREATOR_SOURCE_IMMUTABLE"), t)).toBe(
      "ecommerce.affiliateCampaign.creatorList.errors.sourceImmutable",
    );
    expect(
      campaignErrorMessage(new Error("CAMPAIGN_CREATOR_LIST_USERNAME_INVALID: rows 3,7,12"), t),
    ).toBe('ecommerce.affiliateCampaign.creatorList.errors.usernameInvalid|{"rows":"3,7,12"}');
    expect(
      campaignErrorMessage(
        new Error("CAMPAIGN_CREATOR_LIST_OVER_BD_LIMIT: 1101 distinct usernames, the limit is 300"),
        t,
      ),
    ).toBe('ecommerce.affiliateCampaign.creatorList.errors.overBdLimit|{"count":"1101","max":"300"}');
  });
});

describe("Affiliate Campaign guided onboarding mode", () => {
  it("applies transparent starter defaults with AiPreApproval when offered and AI is ready", () => {
    const next = buildGuidedStarterDefaults({
      currentForm: { ...emptyForm },
      offeredStrategies: [
        GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
        GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
      ],
      aiReady: true,
      fallbackEmail: "seller@brand.com",
    });

    expect(next.dailyTarget).toBe(GUIDED_STARTER_DAILY_TARGET);
    expect(next.endDays).toBe(GUIDED_STARTER_END_DAYS);
    expect(next.strategy).toBe(GQL.AffiliateCampaignSelectionStrategy.AiPreApproval);
    expect(next.sellerContactEmail).toBe("seller@brand.com");
  });

  it("falls back to MarketplaceRules when AI pre-approval is not ready and preserves existing seller email", () => {
    const next = buildGuidedStarterDefaults({
      currentForm: {
        ...emptyForm,
        sellerContactEmail: "custom@shop.io",
      },
      offeredStrategies: [
        GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
        GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
      ],
      aiReady: false,
      fallbackEmail: "other@shop.io",
    });

    expect(next.dailyTarget).toBe("30");
    expect(next.endDays).toBe("30");
    expect(next.strategy).toBe(GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules);
    expect(next.sellerContactEmail).toBe("custom@shop.io");
  });

  it("detects missing affiliate prerequisites on a real shop", () => {
    expect(affiliateShopPrerequisiteIssues(null)).toEqual({
      affiliateServiceDisabled: false,
      missingDailyOutreachLimit: false,
      blocksCampaign: false,
    });
    expect(
      affiliateShopPrerequisiteIssues({
        services: {
          affiliateService: {
            enabled: false,
            campaignDailyCreatorOutreachLimit: null,
          } as GQL.Shop["services"]["affiliateService"],
        } as GQL.Shop["services"],
      }),
    ).toEqual({
      affiliateServiceDisabled: true,
      missingDailyOutreachLimit: true,
      blocksCampaign: true,
    });
    expect(
      affiliateShopPrerequisiteIssues({
        services: {
          affiliateService: {
            enabled: true,
            campaignDailyCreatorOutreachLimit: 50,
          } as GQL.Shop["services"]["affiliateService"],
        } as GQL.Shop["services"],
      }),
    ).toEqual({
      affiliateServiceDisabled: false,
      missingDailyOutreachLimit: false,
      blocksCampaign: false,
    });
    // AI 达人 off is a fact about the shop, not something that blocks the campaign.
    expect(
      affiliateShopPrerequisiteIssues({
        services: {
          affiliateService: {
            enabled: false,
            campaignDailyCreatorOutreachLimit: 50,
          } as GQL.Shop["services"]["affiliateService"],
        } as GQL.Shop["services"],
      }),
    ).toEqual({
      affiliateServiceDisabled: true,
      missingDailyOutreachLimit: false,
      blocksCampaign: false,
    });
  });

  it("ships guided step copy keys in all eight supported locales", () => {
    const locales = Object.values(ONBOARDING_AFFILIATE_TRANSLATIONS);
    expect(locales).toHaveLength(8);
    for (const step of [1, 2, 3, 4]) {
      const { titleKey, bodyKey } = guidedStepCopyKeys(step);
      const titleField = titleKey.replace("onboardingAffiliate.", "");
      const bodyField = bodyKey.replace("onboardingAffiliate.", "");
      for (const bundle of locales) {
        const dict = bundle.onboardingAffiliate as Record<string, string>;
        expect(dict[titleField]?.trim().length).toBeGreaterThan(0);
        expect(dict[bodyField]?.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
