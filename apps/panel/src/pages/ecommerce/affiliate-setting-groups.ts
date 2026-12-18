import { GQL } from "@rivonclaw/core";
import type { ShopSettingDefaults } from "@rivonclaw/core/models";
import type { AccountSetting, SettingGroupDescriptor, Shop } from "../../components/rules/rules-types.js";
import {
  registerSettingGroup,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import { describeSwitchAccountState } from "../../components/rules/rules-utils.js";
import { AffiliateAiEnabledEditor } from "./components/affiliate-settings/AffiliateAiEnabledEditor.js";
import { AffiliateAiSaveDialog } from "./components/affiliate-settings/AffiliateAiSaveDialog.js";
import { AffiliateBusinessPromptEditor } from "./components/affiliate-settings/AffiliateBusinessPromptEditor.js";
import { AffiliateBusinessPromptNote } from "./components/affiliate-settings/AffiliateBusinessPromptNote.js";
import { AffiliateDailyOutreachLimitEditor } from "./components/affiliate-settings/AffiliateDailyOutreachLimitEditor.js";
import { AffiliateDecisionThresholdsEditor } from "./components/affiliate-settings/AffiliateDecisionThresholdsEditor.js";
import { AffiliateSamplePerformanceFollowUpEditor } from "./components/affiliate-settings/AffiliateSamplePerformanceFollowUpEditor.js";
import { AffiliateSampleReviewInstructionsEditor } from "./components/affiliate-settings/AffiliateSampleReviewInstructionsEditor.js";
import { AffiliateSampleReviewNote } from "./components/affiliate-settings/AffiliateSampleReviewNote.js";
import { AffiliateSampleReviewUnderstood } from "./components/affiliate-settings/AffiliateSampleReviewUnderstood.js";
import {
  EMPTY_AFFILIATE_AI,
  affiliateAiValue,
  describeAffiliateAi,
  newlyDirectSend,
  newlyDisabledScopes,
  normalizeDisabledScopes,
  sameAffiliateAi,
  validateAffiliateAi,
  type AffiliateAiValue,
} from "./affiliate-ai-values.js";
import { resolveDailyCreatorOutreachLimit } from "./ecommerce-utils.js";
import { useAffiliateProtectedListConfirmation } from "./hooks/useAffiliateProtectedListConfirmation.js";
import {
  EMPTY_PERFORMANCE_FOLLOW_UP_DRAFT,
  isPerformanceFollowUpValid,
  numberDraft,
  parseDailyOutreachLimit,
  parseMinExpectedSalesUnits,
  performanceFollowUpDraftOf,
  performanceFollowUpInputOf,
  type PerformanceFollowUpDraft,
} from "./affiliate-setting-values.js";

const { Inherit, Append, Own } = GQL.ShopSettingSourceMode;

/** The account's default of one group as plain values: a stored default mapped to the editor's value. */
function accountSetting<TStored extends { revision: number; updatedAt: string; value: unknown }, TValue>(
  stored: TStored | null | undefined,
  toValue: (value: TStored["value"]) => TValue,
): AccountSetting<TValue> | null {
  return stored
    ? { revision: stored.revision, updatedAt: stored.updatedAt, value: toValue(stored.value) }
    : null;
}

function affiliateServiceOf(shop: Shop) {
  return shop.services?.affiliateService ?? null;
}

/**
 * AI 达人 (ADR-141): whether the AI handles the shop's creator business. The shop's own value is
 * `services.affiliateService.enabled`, beside the kinds of work it does not cover (ADR-175). It is registered apart from `AFFILIATE_SETTING_GROUPS`: the
 * Creator rules page shows it as its own section at the top, not in the list of detail settings.
 */
export const affiliateAiEnabledGroup: SettingGroupDescriptor<AffiliateAiValue> = {
  group: GQL.ShopSettingGroup.AffiliateAiEnabled,
  id: "affiliateAiEnabled",
  modes: [Inherit, Own],
  emptyValue: EMPTY_AFFILIATE_AI,
  Editor: AffiliateAiEnabledEditor,
  // An account saved before ADR-175 has no list: every scope on.
  readAccountSetting: (defaults) => {
    const stored = defaults?.affiliateAiEnabled;
    return stored
      ? {
          revision: stored.revision,
          updatedAt: stored.updatedAt,
          value: affiliateAiValue(stored.value, stored.disabledScopes, stored.contentFollowUpDirectSend),
        }
      : null;
  },
  readShopValue: (shop) => {
    const service = affiliateServiceOf(shop);
    return affiliateAiValue(service?.enabled ?? false, service?.disabledScopes, service?.contentFollowUpDirectSend);
  },
  // The whole list is sent with the switch, so a save never leaves the backend guessing which one changed.
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.AffiliateAiEnabled,
    affiliateAiEnabled: value.enabled,
    affiliateAiDisabledScopes: normalizeDisabledScopes(value.disabledScopes),
    affiliateContentFollowUpDirectSend: value.contentFollowUpDirectSend,
  }),
  // Off is a setting like any other.
  isEmptyValue: () => false,
  toShopServicesInput: (value) => ({
    affiliateService: {
      enabled: value.enabled,
      disabledScopes: normalizeDisabledScopes(value.disabledScopes),
      contentFollowUpDirectSend: value.contentFollowUpDirectSend,
    },
  }),
  aiService: { service: "AFFILIATE", isOn: (value) => value.enabled },
  validate: validateAffiliateAi,
  equal: sameAffiliateAi,
  // A save asks when it turns the AI off from on (or from nothing saved), when it turns a scope
  // off while the AI stays on, and when it turns the AI on before the account has confirmed its
  // protected list (turning it on is that confirmation), and when it makes follow-up messages go
  // out without review (ADR-181).
  saveConfirmation: {
    useIsRequired: () => {
      const { confirmation } = useAffiliateProtectedListConfirmation();
      return (value, saved) =>
        value.enabled
          ? confirmation !== "confirmed" || newlyDisabledScopes(value, saved).length > 0 || newlyDirectSend(value, saved)
          : saved?.enabled !== false;
    },
    Dialog: AffiliateAiSaveDialog,
  },
  describeAccountState: (account, rows, t) =>
    describeSwitchAccountState((value) => value.enabled, account, rows, t),
  describeValue: describeAffiliateAi,
};

/**
 * 回复达人 (ADR-143; formerly 达人业务提示词): the tone and stock answers the AI replies to creators
 * with. Text, so a shop may add to it. Its storage, group and API did not change when the sample
 * review text was split off, so builds that only know this field keep working.
 */
export const affiliateBusinessPromptGroup: SettingGroupDescriptor<string> = {
  group: GQL.ShopSettingGroup.AffiliateBusinessPrompt,
  id: "affiliateBusinessPrompt",
  modes: [Inherit, Append, Own],
  emptyValue: "",
  Editor: AffiliateBusinessPromptEditor,
  Note: AffiliateBusinessPromptNote,
  readAccountSetting: (defaults: ShopSettingDefaults | null) =>
    accountSetting(defaults?.affiliateBusinessPrompt, (value) => value),
  readShopValue: (shop) => affiliateServiceOf(shop)?.businessPrompt ?? "",
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.AffiliateBusinessPrompt,
    affiliateBusinessPrompt: value,
  }),
  toShopServicesInput: (value) => ({ affiliateService: { businessPrompt: value } }),
  isEmptyValue: (value) => value.trim() === "",
  describeValue: (value) => value,
};

/**
 * 样品审核 (ADR-143): what the shop requires of a sample application. The sample review rules are
 * compiled from this text, and `Outcome` shows what the system made of it. Text, so a shop may add
 * to it.
 */
export const affiliateSampleReviewInstructionsGroup: SettingGroupDescriptor<string> = {
  group: GQL.ShopSettingGroup.AffiliateSampleReviewInstructions,
  id: "affiliateSampleReviewInstructions",
  modes: [Inherit, Append, Own],
  emptyValue: "",
  Editor: AffiliateSampleReviewInstructionsEditor,
  Note: AffiliateSampleReviewNote,
  Outcome: AffiliateSampleReviewUnderstood,
  readAccountSetting: (defaults: ShopSettingDefaults | null) =>
    accountSetting(defaults?.affiliateSampleReviewInstructions, (value) => value),
  readShopValue: (shop) => affiliateServiceOf(shop)?.sampleReviewInstructions ?? "",
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.AffiliateSampleReviewInstructions,
    affiliateSampleReviewInstructions: value,
  }),
  toShopServicesInput: (value) => ({ affiliateService: { sampleReviewInstructions: value } }),
  isEmptyValue: (value) => value.trim() === "",
  describeValue: (value) => value,
};

/**
 * 寄样审核标准: the minimum expected sales a Sample should reach. Held as the text of the number
 * field; "" is no threshold, and a text that is not a number of 0 or more cannot be saved. It has
 * no row of its own in the list: the page shows it below 样品审核 (ADR-143).
 */
export const affiliateDecisionThresholdsGroup: SettingGroupDescriptor<string> = {
  group: GQL.ShopSettingGroup.AffiliateDecisionThresholds,
  id: "affiliateDecisionThresholds",
  modes: [Inherit, Own],
  emptyValue: "",
  Editor: AffiliateDecisionThresholdsEditor,
  readAccountSetting: (defaults) =>
    accountSetting(defaults?.affiliateDecisionThresholds, (value) =>
      numberDraft(value.minExpectedSalesUnits),
    ),
  readShopValue: (shop) => numberDraft(affiliateServiceOf(shop)?.decisionThresholds?.minExpectedSalesUnits),
  toDefaultInput: (value) => {
    const minExpectedSalesUnits = parseMinExpectedSalesUnits(value);
    if (minExpectedSalesUnits === null) {
      throw new Error(`"${value}" is not a minimum expected sales and cannot be saved`);
    }
    return {
      group: GQL.ShopSettingGroup.AffiliateDecisionThresholds,
      decisionThresholds: { minExpectedSalesUnits },
    };
  },
  toShopServicesInput: (value) => {
    const minExpectedSalesUnits = parseMinExpectedSalesUnits(value);
    if (minExpectedSalesUnits === null) {
      throw new Error(`"${value}" is not a minimum expected sales and cannot be saved`);
    }
    return { affiliateService: { decisionThresholds: { minExpectedSalesUnits } } };
  },
  isEmptyValue: (value) => parseMinExpectedSalesUnits(value) === null,
  describeValue: (value) => (parseMinExpectedSalesUnits(value) === null ? "" : `≥ ${value.trim()}`),
};

/**
 * 每日建联上限: how many creators a shop may contact on its own per day. A shop that never set
 * one is held to the platform's standard allowance, which is what the shop's value shows.
 */
export const affiliateDailyOutreachLimitGroup: SettingGroupDescriptor<string> = {
  group: GQL.ShopSettingGroup.AffiliateDailyOutreachLimit,
  id: "affiliateDailyOutreachLimit",
  modes: [Inherit, Own],
  emptyValue: "",
  Editor: AffiliateDailyOutreachLimitEditor,
  readAccountSetting: (defaults) =>
    accountSetting(defaults?.affiliateDailyOutreachLimit, (value) => String(value)),
  readShopValue: (shop) =>
    String(resolveDailyCreatorOutreachLimit(affiliateServiceOf(shop)?.campaignDailyCreatorOutreachLimit)),
  toDefaultInput: (value) => {
    const dailyOutreachLimit = parseDailyOutreachLimit(value);
    if (dailyOutreachLimit === null) {
      throw new Error(`"${value}" is not a daily outreach limit and cannot be saved`);
    }
    return { group: GQL.ShopSettingGroup.AffiliateDailyOutreachLimit, dailyOutreachLimit };
  },
  toShopServicesInput: (value) => {
    const limit = parseDailyOutreachLimit(value);
    if (limit === null) {
      throw new Error(`"${value}" is not a daily outreach limit and cannot be saved`);
    }
    return { affiliateService: { campaignDailyCreatorOutreachLimit: limit } };
  },
  isEmptyValue: (value) => parseDailyOutreachLimit(value) === null,
  describeValue: (value) => value,
};

/**
 * 履约后销量跟进: whether low-sales Samples are followed up, below how many orders counts as low,
 * and when. A policy that is switched off is a complete value; an enabled one is empty (cannot be
 * saved) until its threshold and checkpoints are valid.
 */
export const affiliateSamplePerformanceFollowUpGroup: SettingGroupDescriptor<PerformanceFollowUpDraft> = {
  group: GQL.ShopSettingGroup.AffiliateSamplePerformanceFollowUp,
  id: "affiliateSamplePerformanceFollowUp",
  modes: [Inherit, Own],
  emptyValue: EMPTY_PERFORMANCE_FOLLOW_UP_DRAFT,
  Editor: AffiliateSamplePerformanceFollowUpEditor,
  readAccountSetting: (defaults) =>
    accountSetting(defaults?.affiliateSamplePerformanceFollowUp, performanceFollowUpDraftOf),
  readShopValue: (shop) => performanceFollowUpDraftOf(affiliateServiceOf(shop)?.samplePerformanceFollowUp),
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.AffiliateSamplePerformanceFollowUp,
    samplePerformanceFollowUp: performanceFollowUpInputOf(value),
  }),
  toShopServicesInput: (value) => ({
    affiliateService: { samplePerformanceFollowUp: performanceFollowUpInputOf(value) },
  }),
  isEmptyValue: (value) => !isPerformanceFollowUpValid(value),
  // The draft is a fresh object on every edit; compare what it says, so editing back re-disables Save.
  equal: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  describeValue: (value, t) => {
    const stem = "shopSettings.groups.affiliateSamplePerformanceFollowUp.describe";
    if (!value.enabled) return t(`${stem}.off`);
    return t(`${stem}.on`, {
      threshold: value.lowOrderThreshold.trim(),
      days: value.stages.map((stage) => stage.delayDays.trim()).join(", "),
    });
  },
};

/** The AI 达人 switch, bound to the shared section; the Creator rules page renders it at its top. */
export const AFFILIATE_AI_ENABLED_REGISTRATION: SettingGroupRegistration =
  registerSettingGroup(affiliateAiEnabledGroup);

/**
 * The Affiliate setting groups that a shop may except from the account's default, in the order the
 * page lists them after 样品审核 (which is registered in `affiliate-sample-review-entry.tsx`: its
 * pane also holds 寄样审核标准). Adding one is: its field in the defaults document and model, a
 * `SettingGroupDescriptor` with its editor and translations (`shopSettings.groups.<id>`), and a
 * `registerSettingGroup(...)` line here, as Customer Service does in `pages/rules/setting-groups.tsx`.
 * The page, its section and the shared shell do not change.
 */
export const AFFILIATE_SETTING_GROUPS: readonly SettingGroupRegistration[] = [
  registerSettingGroup(affiliateBusinessPromptGroup),
  registerSettingGroup(affiliateDailyOutreachLimitGroup),
  registerSettingGroup(affiliateSamplePerformanceFollowUpGroup),
];
