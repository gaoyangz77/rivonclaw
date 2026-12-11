import { GQL } from "@rivonclaw/core";
import type { SettingGroupDescriptor } from "../../components/rules/rules-types.js";
import {
  registerSettingGroup,
  registerSettingGroupBundle,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import { blankness, describeSwitchAccountState } from "../../components/rules/rules-utils.js";
import { CUSTOMER_SERVICE_PER_SHOP_ENTRIES } from "./per-shop-entries.js";
import { AfterSaleRulesEditor } from "./components/AfterSaleRulesEditor.js";
import { BadReviewFollowUpEditor } from "./components/BadReviewFollowUpEditor.js";
import {
  BusinessPromptEditor,
  BusinessPromptTemplateBuilder,
} from "./components/BusinessPromptEditor.js";
import { CsPlatformNote } from "./components/CsPlatformNote.js";
import { CsAiAfterSaleDecisionsEditor } from "./components/CsAiAfterSaleDecisionsEditor.js";
import { CsAiEnabledEditor } from "./components/CsAiEnabledEditor.js";
import { CsAiTurnOffDialog } from "./components/CsAiTurnOffDialog.js";
import { EscalationRouteEditor } from "./components/EscalationRouteEditor.js";
import { LogisticsRemindersEditor } from "./components/LogisticsRemindersEditor.js";
import { MessageAutoTranslationEditor } from "./components/MessageAutoTranslationEditor.js";
import {
  EMPTY_AFTER_SALE_DECISION_MODES,
  EMPTY_CS_AI_ENABLED,
  EMPTY_BAD_REVIEW_FOLLOW_UP,
  EMPTY_ESCALATION_ROUTE,
  EMPTY_LOGISTICS_REMINDERS,
  afterSaleDecisionModesOf,
  anyAfterSaleAiDecides,
  badReviewFollowUpFromDefault,
  badReviewFollowUpInput,
  csAiEnabledFromDefault,
  csAiEnabledInput,
  csAiEnabledShopInput,
  describeAfterSaleDecisionModes,
  describeBadReviewFollowUp,
  describeCsAiEnabled,
  describeEscalationRoute,
  describeLogisticsReminders,
  describeMessageAutoTranslation,
  isEmptyEscalationRoute,
  readShopAfterSaleDecisionModes,
  readShopBadReviewFollowUp,
  readShopCsAiEnabled,
  sameCsAiEnabled,
  readShopEscalationRoute,
  readShopLogisticsReminders,
  sameAfterSaleDecisionModes,
  sameBadReviewFollowUp,
  sameEscalationRoute,
  sameLogisticsReminders,
  validateBadReviewFollowUp,
  validateEscalationRoute,
  readShopMessageAutoTranslation,
  type AfterSaleDecisionModesValue,
  type BadReviewFollowUpValue,
  type CsAiEnabledValue,
  type EscalationRouteValue,
  type LogisticsRemindersValue,
  type MessageAutoTranslationValue,
} from "./cs-setting-values.js";

/** Only a save that turns the switch off from on (or from nothing saved) asks. */
const csTurnOffRequired = (value: CsAiEnabledValue, saved: CsAiEnabledValue | null) =>
  !value.enabled && saved?.enabled !== false;

/**
 * AI 客服 (ADR-141): whether the AI handles the shop's buyer conversations. The shop's own value is
 * `services.customerService.enabled`. Turning it off asks first, and the question can also release
 * TikTok's chat assignment, which is why the value carries `releaseChatAssignment`.
 */
export const csAiEnabledGroup: SettingGroupDescriptor<CsAiEnabledValue> = {
  group: GQL.ShopSettingGroup.CsAiEnabled,
  id: "csAiEnabled",
  modes: [GQL.ShopSettingSourceMode.Inherit, GQL.ShopSettingSourceMode.Own],
  emptyValue: EMPTY_CS_AI_ENABLED,
  Editor: CsAiEnabledEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csAiEnabled;
    return current
      ? { revision: current.revision, updatedAt: current.updatedAt, value: csAiEnabledFromDefault(current.value) }
      : null;
  },
  readShopValue: readShopCsAiEnabled,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsAiEnabled,
    csAiEnabled: csAiEnabledInput(value),
  }),
  // Off is a setting like any other.
  isEmptyValue: () => false,
  equal: sameCsAiEnabled,
  toShopServicesInput: (value) => ({ customerService: csAiEnabledShopInput(value) }),
  aiService: { service: "CUSTOMER_SERVICE", isOn: (value) => value.enabled },
  saveConfirmation: {
    useIsRequired: () => csTurnOffRequired,
    Dialog: CsAiTurnOffDialog,
  },
  describeAccountState: (account, rows, t) =>
    describeSwitchAccountState((value) => value.enabled, account, rows, t),
  describeValue: describeCsAiEnabled,
};

export const csBusinessPromptGroup: SettingGroupDescriptor<string> = {
  group: GQL.ShopSettingGroup.CsBusinessPrompt,
  id: "csBusinessPrompt",
  modes: [
    GQL.ShopSettingSourceMode.Inherit,
    GQL.ShopSettingSourceMode.Append,
    GQL.ShopSettingSourceMode.Own,
  ],
  emptyValue: "",
  Editor: BusinessPromptEditor,
  Note: CsPlatformNote,
  TemplateBuilder: BusinessPromptTemplateBuilder,
  readAccountSetting: (defaults) => defaults?.csBusinessPrompt ?? null,
  readShopValue: (shop) => shop.services?.customerService?.businessPrompt ?? "",
  readPlatformText: (shop) => shop.services?.customerService?.platformSystemPrompt ?? "",
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsBusinessPrompt,
    csBusinessPrompt: value,
  }),
  toShopServicesInput: (value) => ({ customerService: { businessPrompt: value } }),
  isEmptyValue: (value) => value.trim() === "",
  describeValue: (value) => value,
};

/**
 * 退款和退货规则 (ADR-146 amendment 2): the seller's rules for refund, return, replacement and
 * cancellation requests. The AI always reads them; whether it may decide on its own is the decision
 * modes above them in the same list item. A text group like the business prompt, without a platform note or a template builder.
 */
export const csAfterSaleRulesGroup: SettingGroupDescriptor<string> = {
  group: GQL.ShopSettingGroup.CsAfterSaleRules,
  id: "csAfterSaleRules",
  modes: [
    GQL.ShopSettingSourceMode.Inherit,
    GQL.ShopSettingSourceMode.Append,
    GQL.ShopSettingSourceMode.Own,
  ],
  emptyValue: "",
  Editor: AfterSaleRulesEditor,
  readAccountSetting: (defaults) => defaults?.csAfterSaleRules ?? null,
  readShopValue: (shop) => shop.services?.customerService?.afterSaleRules ?? "",
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsAfterSaleRules,
    csAfterSaleRules: value,
  }),
  toShopServicesInput: (value) => ({ customerService: { afterSaleRules: value } }),
  isEmptyValue: (value) => value.trim() === "",
  describeValue: (value) => value,
};

const OWN_OR_FOLLOW = [GQL.ShopSettingSourceMode.Inherit, GQL.ShopSettingSourceMode.Own] as const;

/**
 * Who decides each kind of after-sale request (ADR-167): per kind, the AI decides by the rules or a
 * person approves first. The shop's own value is `services.customerService.afterSaleDecisionModes`
 * and the account default's is `modes`; the old boolean is not read or written here.
 */
export const csAiAfterSaleDecisionsGroup: SettingGroupDescriptor<AfterSaleDecisionModesValue> = {
  group: GQL.ShopSettingGroup.CsAiAfterSaleDecisions,
  id: "csAiAfterSaleDecisions",
  modes: OWN_OR_FOLLOW,
  emptyValue: EMPTY_AFTER_SALE_DECISION_MODES,
  Editor: CsAiAfterSaleDecisionsEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csAiAfterSaleDecisions;
    return current
      ? {
          revision: current.revision,
          updatedAt: current.updatedAt,
          value: afterSaleDecisionModesOf(current.modes),
        }
      : null;
  },
  readShopValue: readShopAfterSaleDecisionModes,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsAiAfterSaleDecisions,
    afterSaleDecisionModes: afterSaleDecisionModesOf(value),
  }),
  toShopServicesInput: (value) => ({
    customerService: { afterSaleDecisionModes: afterSaleDecisionModesOf(value) },
  }),
  // Every mode is a setting like any other.
  isEmptyValue: () => false,
  // The AI decides only within the rules, so no kind can be on AI_DECIDES where they are blank.
  validate: (value, t, context) =>
    anyAfterSaleAiDecides(value) && context.isAnyBlank(GQL.ShopSettingGroup.CsAfterSaleRules)
      ? t("shopSettings.groups.csAiAfterSaleDecisions.needsRules")
      : null,
  validationReads: [blankness(csAfterSaleRulesGroup)],
  equal: sameAfterSaleDecisionModes,
  describeValue: describeAfterSaleDecisionModes,
};

export const csLogisticsRemindersGroup: SettingGroupDescriptor<LogisticsRemindersValue> = {
  group: GQL.ShopSettingGroup.CsLogisticsReminders,
  id: "csLogisticsReminders",
  modes: OWN_OR_FOLLOW,
  emptyValue: EMPTY_LOGISTICS_REMINDERS,
  Editor: LogisticsRemindersEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csLogisticsReminders;
    return current
      ? {
          revision: current.revision,
          updatedAt: current.updatedAt,
          value: {
            pickupReminderEnabled: current.value.pickupReminderEnabled,
            deliveryFailureReminderEnabled: current.value.deliveryFailureReminderEnabled,
          },
        }
      : null;
  },
  readShopValue: readShopLogisticsReminders,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsLogisticsReminders,
    logisticsReminders: {
      pickupReminderEnabled: value.pickupReminderEnabled,
      deliveryFailureReminderEnabled: value.deliveryFailureReminderEnabled,
    },
  }),
  toShopServicesInput: (value) => ({
    customerService: {
      pickupReminderEnabled: value.pickupReminderEnabled,
      deliveryFailureReminderEnabled: value.deliveryFailureReminderEnabled,
    },
  }),
  // Both switches off is a setting like any other.
  isEmptyValue: () => false,
  equal: sameLogisticsReminders,
  describeValue: describeLogisticsReminders,
};

export const csMessageAutoTranslationGroup: SettingGroupDescriptor<MessageAutoTranslationValue> = {
  group: GQL.ShopSettingGroup.CsMessageAutoTranslation,
  id: "csMessageAutoTranslation",
  modes: OWN_OR_FOLLOW,
  emptyValue: GQL.CustomerServiceMessageAutoTranslation.Off,
  Editor: MessageAutoTranslationEditor,
  readAccountSetting: (defaults) => defaults?.csMessageAutoTranslation ?? null,
  readShopValue: readShopMessageAutoTranslation,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsMessageAutoTranslation,
    messageAutoTranslation: value,
  }),
  toShopServicesInput: (value) => ({ customerService: { messageAutoTranslation: value } }),
  isEmptyValue: () => false,
  describeValue: describeMessageAutoTranslation,
};

export const csEscalationRouteGroup: SettingGroupDescriptor<EscalationRouteValue> = {
  group: GQL.ShopSettingGroup.CsEscalationRoute,
  id: "csEscalationRoute",
  modes: OWN_OR_FOLLOW,
  emptyValue: EMPTY_ESCALATION_ROUTE,
  Editor: EscalationRouteEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csEscalationRoute;
    return current
      ? {
          revision: current.revision,
          updatedAt: current.updatedAt,
          value: {
            escalationChannelId: current.value.escalationChannelId,
            escalationRecipientId: current.value.escalationRecipientId,
          },
        }
      : null;
  },
  readShopValue: readShopEscalationRoute,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsEscalationRoute,
    escalationRoute: {
      escalationChannelId: value.escalationChannelId,
      escalationRecipientId: value.escalationRecipientId,
    },
  }),
  toShopServicesInput: (value) => ({
    customerService: {
      escalationChannelId: value.escalationChannelId,
      escalationRecipientId: value.escalationRecipientId,
    },
  }),
  isEmptyValue: isEmptyEscalationRoute,
  validate: validateEscalationRoute,
  equal: sameEscalationRoute,
  describeValue: describeEscalationRoute,
};

export const csBadReviewFollowUpGroup: SettingGroupDescriptor<BadReviewFollowUpValue> = {
  group: GQL.ShopSettingGroup.CsBadReviewFollowUp,
  id: "csBadReviewFollowUp",
  modes: OWN_OR_FOLLOW,
  emptyValue: EMPTY_BAD_REVIEW_FOLLOW_UP,
  Editor: BadReviewFollowUpEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csBadReviewFollowUp;
    return current
      ? {
          revision: current.revision,
          updatedAt: current.updatedAt,
          value: badReviewFollowUpFromDefault(current.value),
        }
      : null;
  },
  readShopValue: readShopBadReviewFollowUp,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsBadReviewFollowUp,
    badReviewFollowUp: badReviewFollowUpInput(value),
  }),
  toShopServicesInput: (value) => ({ customerService: { reviewOptimization: badReviewFollowUpInput(value) } }),
  isEmptyValue: () => false,
  validate: validateBadReviewFollowUp,
  equal: sameBadReviewFollowUp,
  describeValue: describeBadReviewFollowUp,
};

/**
 * The Customer Service setting groups, in order. Adding a group is: its field in the defaults
 * document and model, a descriptor and an editor like the one above, its translations, and a
 * line here. The page shell, the list and the section do not change. The approved order is AI Customer
 * Service, business prompt, logistics reminders, escalation route, bad-review follow-up, message auto-translation, refund and return (the decision modes, then the rules, as one item); the per-shop entry (unpaid-order reminders)
 * comes last, under their own label.
 */
export const CUSTOMER_SERVICE_SETTING_GROUPS: readonly SettingGroupRegistration[] = [
  registerSettingGroup(csAiEnabledGroup),
  registerSettingGroup(csBusinessPromptGroup),
  registerSettingGroup(csLogisticsRemindersGroup),
  registerSettingGroup(csEscalationRouteGroup),
  registerSettingGroup(csBadReviewFollowUpGroup),
  registerSettingGroup(csMessageAutoTranslationGroup),
  registerSettingGroupBundle("csAfterSale", [csAiAfterSaleDecisionsGroup, csAfterSaleRulesGroup]),
  ...CUSTOMER_SERVICE_PER_SHOP_ENTRIES,
];
