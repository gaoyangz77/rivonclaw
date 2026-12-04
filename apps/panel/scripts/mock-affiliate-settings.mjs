// Affiliate account settings and shop exceptions (ADR-139) for the Panel review mock, in memory.
//
// The Affiliate groups behave like the backend's: an account default per group with a revision
// (a group the account never saved answers its product default, revision 0, as the backend does),
// a shop that follows it holds the default's value in its own field, and a shop that is in OWN
// keeps what it has. `mock-workbench-review.mjs` owns the shops and the Customer Service
// group; this module adds the Affiliate groups on top of the same shops:
//   - `defaultsFields()`      the Affiliate fields of the `ShopSettingDefaults` answer
//   - `sourceViews(shop)`     the shop's `settingSources` entries of these groups
//   - `serviceDocument(shop)` the shop's `services.affiliateService`
//   - `graphQl(name, vars)`   the setting operations for these groups and the sample review rule set
//                             of a shop (ADR-143), null for any other group or operation
//
// Seeds (so every state of the page can be seen): Lumen, Harbor and Meadow share every value and
// follow the saved sample review text (the reply text is the product default: "Follow" makes them follow); Ember differs everywhere and fails with
// PLAN_FEATURE_REQUIRED whenever it follows; Cedar has its own values; the 40 Bulk shops share the
// first 30 and differ in the last 10.

const PROMPT_MAX_LENGTH = 10_000;
const LIMIT_MIN = 1;
const LIMIT_MAX = 20_000;
const FOLLOW_UP_MAX_STAGES = 3;
const FOLLOW_UP_MAX_DELAY_DAYS = 88;
const FOLLOW_UP_MIN_GAP_DAYS = 3;

const PROMPT_SHARED =
  "Be friendly and brief. Offer a free sample to creators with at least 10k followers; never promise commission above 15%.";
const SAMPLE_REVIEW_SHARED =
  "Reject when two of these hold: 30-day GMV below 50 (or empty), fewer than 2000 followers, 90-day fulfillment rate below 40%. For the rest, check that the creator appears on camera and sounds natural. Reject creators with no returns in the last 30 days.";
const SAMPLE_REVIEW_EMBER = "Only creators with at least 5000 followers.";
const SAMPLE_REVIEW_CEDAR = "Outdoor gear: reject creators who never published outdoor content.";
/** A saved text is read again by the compiler this long after it changed (the backend takes about a minute). */
const COMPILE_DELAY_MS = 8_000;
const PROMPT_EMBER = "Fragile glassware: always ask the creator for their shipping address twice before sending.";
const PROMPT_CEDAR = "Outdoor gear. Creators must have published at least three outdoor videos before we send samples.";

const FOLLOW_UP_SHARED = {
  enabled: true,
  lowOrderThreshold: 2,
  stages: [
    { id: "stage-7", delayDays: 7 },
    { id: "stage-14", delayDays: 14 },
  ],
};

function whole(value) {
  return Number.isInteger(value);
}

/** The groups: wire name, defaults field, input field, shop field, validation and the shop's seed. */
const GROUPS = {
  // AI Affiliate (ADR-141): the switch is the shop's own `affiliateService.enabled`.
  AFFILIATE_AI_ENABLED: {
    field: "affiliateAiEnabled",
    typename: "ShopSettingAffiliateAiEnabledDefault",
    input: "affiliateAiEnabled",
    appendable: false,
    valid: (value) => typeof value === "boolean",
    productDefault: true,
    // Cedar and the last three Bulk shops have the AI off, so the exception list has both states.
    seed: (shop) => !(shop.id === "shop-cedar" || bulkIndex(shop) >= 38),
  },
  AFFILIATE_BUSINESS_PROMPT: {
    field: "affiliateBusinessPrompt",
    typename: "ShopSettingTextDefault",
    input: "affiliateBusinessPrompt",
    appendable: true,
    valid: (value) => typeof value === "string" && value.trim() !== "" && value.length <= PROMPT_MAX_LENGTH,
    productDefault: "",
    seed: (shop) =>
      ["shop-lumen", "shop-harbor", "shop-meadow"].includes(shop.id) || bulkIndex(shop) <= 30
        ? PROMPT_SHARED
        : shop.id === "shop-ember"
          ? PROMPT_EMBER
          : shop.id === "shop-cedar"
            ? PROMPT_CEDAR
            : `${PROMPT_SHARED} Store ${bulkIndex(shop)} ships on Fridays.`,
  },
  // 样品审核 (ADR-143): its own text, and the rule set the backend compiles from it.
  AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS: {
    field: "affiliateSampleReviewInstructions",
    typename: "ShopSettingTextDefault",
    input: "affiliateSampleReviewInstructions",
    appendable: true,
    valid: (value) => typeof value === "string" && value.trim() !== "" && value.length <= PROMPT_MAX_LENGTH,
    productDefault: "",
    seed: (shop) =>
      ["shop-lumen", "shop-harbor", "shop-meadow"].includes(shop.id) || bulkIndex(shop) <= 30
        ? SAMPLE_REVIEW_SHARED
        : shop.id === "shop-ember"
          ? SAMPLE_REVIEW_EMBER
          : shop.id === "shop-cedar"
            ? SAMPLE_REVIEW_CEDAR
            : "",
  },
  AFFILIATE_DECISION_THRESHOLDS: {
    field: "affiliateDecisionThresholds",
    typename: "ShopSettingDecisionThresholdsDefault",
    input: "decisionThresholds",
    appendable: false,
    valid: (value) =>
      value && typeof value === "object" &&
      (value.minExpectedSalesUnits === null || value.minExpectedSalesUnits === undefined ||
        (Number.isFinite(value.minExpectedSalesUnits) && value.minExpectedSalesUnits >= 0)),
    productDefault: { minExpectedSalesUnits: null },
    seed: (shop) =>
      shop.id === "shop-ember"
        ? { minExpectedSalesUnits: 2 }
        : shop.id === "shop-cedar"
          ? { minExpectedSalesUnits: 10 }
          : bulkIndex(shop) > 30
            ? { minExpectedSalesUnits: 8 }
            : { minExpectedSalesUnits: 5 },
  },
  AFFILIATE_DAILY_OUTREACH_LIMIT: {
    field: "affiliateDailyOutreachLimit",
    typename: "ShopSettingDailyOutreachLimitDefault",
    input: "dailyOutreachLimit",
    appendable: false,
    valid: (value) => whole(value) && value >= LIMIT_MIN && value <= LIMIT_MAX,
    productDefault: 10_000,
    // A shop that never set one has no stored value; the Panel shows the platform allowance.
    seed: (shop) => (shop.id === "shop-cedar" ? 500 : bulkIndex(shop) > 30 ? 2000 : null),
  },
  AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP: {
    field: "affiliateSamplePerformanceFollowUp",
    typename: "ShopSettingSamplePerformanceFollowUpDefault",
    input: "samplePerformanceFollowUp",
    appendable: false,
    valid: (value) => {
      if (!value || typeof value.enabled !== "boolean") return false;
      if (!value.enabled) return true;
      const stages = value.stages ?? [];
      return (
        whole(value.lowOrderThreshold) && value.lowOrderThreshold >= 1 &&
        stages.length >= 1 && stages.length <= FOLLOW_UP_MAX_STAGES &&
        stages.every((stage, index) =>
          whole(stage.delayDays) && stage.delayDays >= 1 && stage.delayDays <= FOLLOW_UP_MAX_DELAY_DAYS &&
          (index === 0 || stage.delayDays - stages[index - 1].delayDays >= FOLLOW_UP_MIN_GAP_DAYS))
      );
    },
    productDefault: { enabled: false, lowOrderThreshold: null, stages: [] },
    seed: (shop) =>
      ["shop-lumen", "shop-harbor", "shop-meadow"].includes(shop.id) || (bulkIndex(shop) >= 1 && bulkIndex(shop) <= 30)
        ? FOLLOW_UP_SHARED
        : shop.id === "shop-cedar"
          ? { enabled: true, lowOrderThreshold: 4, stages: [{ id: "stage-10", delayDays: 10 }] }
          : null,
  },
};

function bulkIndex(shop) {
  const match = /^shop-bulk-(\d+)$/.exec(shop.id);
  return match ? Number(match[1]) : 0;
}

const EMPTY_SOURCE = { mode: "OWN", addition: null, appliedRevision: 0, failedAt: null, failureCode: null, failureMessage: null };

export function createAffiliateSettingMock({ shops }) {
  /** group -> { revision, updatedAt, value }; every group has one, as on the backend (revision 0 is the product default). */
  const defaults = new Map(
    Object.entries(GROUPS).map(([group, spec]) => [
      group,
      { revision: 0, updatedAt: new Date().toISOString(), value: spec.productDefault },
    ]),
  );
  const revisions = new Map();
  /** shop id -> when its sample review source text last changed; the compiler reads it COMPILE_DELAY_MS later. */
  const textChangedAt = new Map();
  /** shop id -> { values: Map<group, wire value>, sources: Map<group, source> } */
  const states = new Map();

  function stateOf(shop) {
    let state = states.get(shop.id);
    if (!state) {
      state = {
        values: new Map(Object.entries(GROUPS).map(([group, spec]) => [group, spec.seed(shop)])),
        sources: new Map(),
      };
      states.set(shop.id, state);
    }
    return state;
  }

  const sourceOf = (shop, group) => stateOf(shop).sources.get(group) ?? EMPTY_SOURCE;
  const valueOf = (shop, group) => stateOf(shop).values.get(group);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  function error(code, message) {
    return { errors: [{ message, extensions: { code } }], data: null };
  }

  function followed(group, source) {
    const { value } = defaults.get(group);
    return source.mode === "APPEND" ? `${value}\n\n${source.addition ?? ""}` : value;
  }

  /** Write the default into a following shop, as the backend does; Ember's plan lacks the feature. */
  function apply(shop, group) {
    const source = sourceOf(shop, group);
    const current = defaults.get(group);
    if (!current || source.mode === "OWN") return;
    const sources = stateOf(shop).sources;
    if (shop.id === "shop-ember") {
      sources.set(group, {
        ...source,
        failedAt: new Date().toISOString(),
        failureCode: "PLAN_FEATURE_REQUIRED",
        failureMessage: "Plan does not include the feature",
      });
      return;
    }
    stateOf(shop).values.set(group, followed(group, source));
    noteTextChange(shop, group);
    sources.set(group, {
      ...source,
      appliedRevision: current.revision,
      failedAt: null,
      failureCode: null,
      failureMessage: null,
    });
  }

  function noteTextChange(shop, group) {
    if (group === "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS" || group === "AFFILIATE_BUSINESS_PROMPT") {
      textChangedAt.set(shop.id, Date.now());
    }
  }

  function groupOf(name) {
    return GROUPS[name] ? name : null;
  }

  function bump(group, value) {
    const revision = (revisions.get(group) ?? 0) + 1;
    revisions.set(group, revision);
    defaults.set(group, { revision, updatedAt: new Date().toISOString(), value });
  }

  function defaultsFields() {
    return Object.fromEntries(
      Object.entries(GROUPS).map(([group, spec]) => {
        const current = defaults.get(group);
        return [
          spec.field,
          current
            ? { __typename: spec.typename, revision: current.revision, updatedAt: current.updatedAt, value: wireOut(group, current.value) }
            : null,
        ];
      }),
    );
  }

  /** The value as the schema returns it: nested objects carry their type names. */
  function wireOut(group, value) {
    switch (group) {
      case "AFFILIATE_DECISION_THRESHOLDS":
        return { __typename: "AffiliateDecisionThresholds", minExpectedSalesUnits: value.minExpectedSalesUnits ?? null };
      case "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP":
        return {
          __typename: "ShopSettingSamplePerformanceFollowUp",
          enabled: value.enabled,
          lowOrderThreshold: value.lowOrderThreshold ?? null,
          stages: (value.stages ?? []).map((stage) => ({ __typename: "AffiliateSamplePerformanceFollowUpStageSettings", ...stage })),
        };
      default:
        return value;
    }
  }

  function sourceViews(shop) {
    const sources = stateOf(shop).sources;
    return Object.keys(GROUPS)
      .filter((group) => sources.has(group))
      .map((group) => {
        const source = sources.get(group);
        return {
          __typename: "ShopSettingSourceView",
          group,
          mode: source.mode,
          addition: source.addition ?? null,
          appliedRevision: source.appliedRevision,
          failedAt: source.failedAt ?? null,
          failureCode: source.failureCode ?? null,
          failureMessage: source.failureMessage ?? null,
        };
      });
  }

  /** The Affiliate part of a shop update; as on the backend, a changed value takes a following shop out of its group. */
  function applyServices(shop, input) {
    const read = {
      AFFILIATE_AI_ENABLED: () => (typeof input.enabled === "boolean" ? input.enabled : undefined),
      AFFILIATE_BUSINESS_PROMPT: () => input.businessPrompt ?? undefined,
      AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS: () => input.sampleReviewInstructions ?? undefined,
      AFFILIATE_DECISION_THRESHOLDS: () => input.decisionThresholds ?? undefined,
      AFFILIATE_DAILY_OUTREACH_LIMIT: () => input.campaignDailyCreatorOutreachLimit ?? undefined,
      AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP: () => input.samplePerformanceFollowUp ?? undefined,
    };
    for (const [group, reader] of Object.entries(read)) {
      const next = reader();
      if (next === undefined || same(next, valueOf(shop, group))) continue;
      stateOf(shop).values.set(group, next);
      noteTextChange(shop, group);
      if (sourceOf(shop, group).mode !== "OWN") stateOf(shop).sources.set(group, EMPTY_SOURCE);
    }
  }

  function serviceDocument(shop, runner = { deviceId: null, executor: "NONE" }) {
    const followUp = valueOf(shop, "AFFILIATE_SAMPLE_PERFORMANCE_FOLLOW_UP");
    const thresholds = valueOf(shop, "AFFILIATE_DECISION_THRESHOLDS");
    return {
      __typename: "AffiliateServiceSettings",
      enabled: valueOf(shop, "AFFILIATE_AI_ENABLED"),
      deviceId: runner.deviceId,
      executor: runner.executor,
      runProfileId: null,
      businessPrompt: valueOf(shop, "AFFILIATE_BUSINESS_PROMPT"),
      sampleReviewInstructions: valueOf(shop, "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS"),
      campaignDailyCreatorOutreachLimit: valueOf(shop, "AFFILIATE_DAILY_OUTREACH_LIMIT"),
      campaignDailyCreatorOutreachLimitRevision: 1,
      campaignDailyCreatorOutreachLimitUpdatedAt: null,
      decisionThresholds: thresholds ? wireOut("AFFILIATE_DECISION_THRESHOLDS", thresholds) : null,
      samplePerformanceFollowUp: followUp
        ? {
            __typename: "AffiliateSamplePerformanceFollowUpSettings",
            enabled: followUp.enabled,
            lowOrderThreshold: followUp.lowOrderThreshold ?? null,
            stages: (followUp.stages ?? []).map((stage) => ({
              __typename: "AffiliateSamplePerformanceFollowUpStageSettings",
              ...stage,
            })),
            revision: 1,
            updatedAt: "2026-12-01T00:00:00.000Z",
          }
        : null,
    };
  }

  /** The five setting operations, for the Affiliate groups only; any other group returns null. */
  function graphQl(operationName, variables, shopDocument) {
    switch (operationName) {
      case "SetShopSettingDefault": {
        const group = groupOf(variables.input?.group);
        if (!group) return null;
        const spec = GROUPS[group];
        const value = variables.input?.[spec.input];
        if (!spec.valid(value)) return error("SHOP_SETTING_VALUE_INVALID", `Invalid ${spec.input}`);
        bump(group, value);
        for (const shop of shops) apply(shop, group);
        return { data: { setShopSettingDefault: { __typename: "ShopSettingDefaults", ...defaultsFields() } } };
      }
      case "FollowShopSettingDefault": {
        const group = groupOf(variables.group);
        if (!group) return null;
        const targets = variables.shopIds ? shops.filter((shop) => variables.shopIds.includes(shop.id)) : shops;
        if (variables.shopIds && targets.length !== variables.shopIds.length) {
          return error("SHOP_SETTING_SHOP_NOT_FOUND", "Unknown shop");
        }
        for (const shop of targets) {
          stateOf(shop).sources.set(group, { ...EMPTY_SOURCE, mode: "INHERIT" });
          apply(shop, group);
        }
        return { data: { followShopSettingDefault: { __typename: "ShopSettingDefaults", ...defaultsFields() } } };
      }
      case "AlignShopSettingSources": {
        const group = groupOf(variables.group);
        if (!group) return null;
        const { value, revision } = defaults.get(group);
        for (const shop of shops) {
          const own = valueOf(shop, group) ?? (group === "AFFILIATE_DAILY_OUTREACH_LIMIT" ? 10_000 : null);
          if (sourceOf(shop, group).mode === "OWN" && same(own, value)) {
            stateOf(shop).sources.set(group, { ...EMPTY_SOURCE, mode: "INHERIT", appliedRevision: revision });
          }
        }
        return { data: { alignShopSettingSources: { __typename: "ShopSettingDefaults", ...defaultsFields() } } };
      }
      case "SetShopSettingSource": {
        const group = groupOf(variables.group);
        if (!group) return null;
        const shop = shops.find((candidate) => candidate.id === variables.shopId);
        if (!shop) return error("SHOP_SETTING_VALUE_INVALID", "Unknown shop");
        if (variables.mode === "APPEND" && !GROUPS[group].appendable) {
          return error("SHOP_SETTING_APPEND_NOT_SUPPORTED", "This setting cannot be added to");
        }
        stateOf(shop).sources.set(group, {
          ...EMPTY_SOURCE,
          mode: variables.mode,
          addition: variables.mode === "APPEND" ? variables.addition ?? "" : null,
          appliedRevision: variables.mode === "OWN" ? 0 : defaults.get(group).revision - 1,
        });
        apply(shop, group);
        return { data: { setShopSettingSource: shopDocument(shop) } };
      }
      case "AffiliateSampleReviewRuleSet": {
        const shop = shops.find((candidate) => candidate.id === variables.shopId);
        if (!shop) return error("SHOP_SETTING_SHOP_NOT_FOUND", "Unknown shop");
        return { data: { affiliateSampleReviewRuleSet: ruleSetView(shop) } };
      }
      default:
        return null;
    }
  }

  const numeric = (field, operator, value, emptyMatches = false) => ({
    __typename: "AffiliateSampleReviewRuleNodeView",
    kind: "NUMERIC", field, operator, value, currency: null, emptyMatches, label: null, count: null, children: null,
  });

  /**
   * What the compiler understood from a shop's text (ADR-143): the same one rule (two of three
   * numeric conditions reject), one condition the platform cannot check and one piece of advice for
   * any shop that has a text; nothing for a shop without one. A changed text is "not up to date"
   * for COMPILE_DELAY_MS, then current, so the page's updating state can be seen after a save.
   */
  function ruleSetView(shop) {
    const own = (valueOf(shop, "AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS") ?? "").trim();
    // While a shop has no sample review text, its rules come from the reply text (ADR-143).
    const source = own || (valueOf(shop, "AFFILIATE_BUSINESS_PROMPT") ?? "").trim();
    // A text nobody changed in this session was compiled an hour ago.
    const changedAt = textChangedAt.get(shop.id) ?? Date.now() - 3_600_000;
    const compiledAt = changedAt + COMPILE_DELAY_MS;
    const upToDate = Date.now() >= compiledAt;
    const hasRules = source !== "";
    return {
      __typename: "AffiliateSampleReviewRuleSetView",
      shopId: shop.id,
      status: hasRules ? "COMPILED" : "EMPTY",
      version: hasRules ? 3 : 1,
      upToDate,
      compiledAt: new Date(Math.min(Date.now(), compiledAt)).toISOString(),
      failedAt: null,
      failureCode: null,
      rules: hasRules
        ? [
            {
              __typename: "AffiliateSampleReviewRuleView",
              id: "rule-1",
              outcome: "REJECT",
              providerRejectReason: null,
              when: {
                __typename: "AffiliateSampleReviewRuleNodeView",
                kind: "AT_LEAST", field: null, operator: null, value: null, currency: null, emptyMatches: null, label: null, count: 2,
                children: [
                  numeric("GMV_30D", "LT", 50, true),
                  numeric("FOLLOWER_COUNT", "LT", 2000),
                  numeric("FULFILLMENT_RATE_90D", "LT", 0.4),
                ],
              },
            },
          ]
        : [],
      unsupportedConstraints: hasRules ? ["no returns in the last 30 days"] : [],
      softDirections: hasRules ? ["Check that the creator appears on camera and sounds natural."] : [],
      automaticExecution: true,
    };
  }

  // The seeded account setting of 样品审核: Lumen, Harbor and Meadow follow it, so the page has shops to read.
  bump("AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS", SAMPLE_REVIEW_SHARED);
  for (const shop of shops) {
    if (["shop-lumen", "shop-harbor", "shop-meadow"].includes(shop.id)) {
      stateOf(shop).sources.set("AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS", {
        ...EMPTY_SOURCE,
        mode: "INHERIT",
        appliedRevision: defaults.get("AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS").revision,
      });
    }
  }

  return { defaultsFields, sourceViews, serviceDocument, applyServices, graphQl };
}
