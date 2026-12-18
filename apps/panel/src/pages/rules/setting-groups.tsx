import { GQL } from "@rivonclaw/core";
import type { SettingGroupDescriptor } from "../../components/rules/rules-types.js";
import {
  registerSettingGroup,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import { describeSwitchAccountState } from "../../components/rules/rules-utils.js";
import { CUSTOMER_SERVICE_PER_SHOP_ENTRIES } from "./per-shop-entries.js";
import { BadReviewFollowUpEditor } from "./components/BadReviewFollowUpEditor.js";
import {
  BusinessPromptEditor,
  BusinessPromptTemplateBuilder,
} from "./components/BusinessPromptEditor.js";
import { CsPlatformNote } from "./components/CsPlatformNote.js";
import { CsAfterSaleEditor } from "./components/CsAfterSaleEditor.js";
import { CsAiEnabledEditor } from "./components/CsAiEnabledEditor.js";
import { CsAiTurnOffDialog } from "./components/CsAiTurnOffDialog.js";
import { CloseOutReviewRequestEditor } from "./components/CloseOutReviewRequestEditor.js";
import { EscalationRouteEditor } from "./components/EscalationRouteEditor.js";
import { LogisticsRemindersEditor } from "./components/LogisticsRemindersEditor.js";
import { MessageAutoTranslationEditor } from "./components/MessageAutoTranslationEditor.js";
import { UnpaidOrderReachoutEditor } from "./components/UnpaidOrderReachoutEditor.js";
import {
  EMPTY_CLOSE_OUT_REVIEW_REQUEST,
  EMPTY_CS_AFTER_SALE,
  EMPTY_CS_AI_ENABLED,
  EMPTY_BAD_REVIEW_FOLLOW_UP,
  EMPTY_ESCALATION_ROUTE,
  EMPTY_LOGISTICS_REMINDERS,
  EMPTY_UNPAID_ORDER_REACHOUT,
  afterSaleDecisionModesOf,
  badReviewFollowUpFromDefault,
  csAfterSaleFromDefault,
  csAfterSaleInput,
  describeCsAfterSale,
  readShopCsAfterSale,
  sameCsAfterSale,
  validateCsAfterSale,
  badReviewFollowUpInput,
  csAiEnabledFromDefault,
  csAiEnabledInput,
  csAiEnabledShopInput,
  describeBadReviewFollowUp,
  describeCsAiEnabled,
  describeCloseOutReviewRequest,
  describeEscalationRoute,
  describeLogisticsReminders,
  describeMessageAutoTranslation,
  describeUnpaidOrderReachout,
  isEmptyEscalationRoute,
  readShopBadReviewFollowUp,
  readShopCsAiEnabled,
  sameCsAiEnabled,
  readShopCloseOutReviewRequest,
  readShopEscalationRoute,
  readShopLogisticsReminders,
  sameBadReviewFollowUp,
  sameEscalationRoute,
  sameLogisticsReminders,
  validateBadReviewFollowUp,
  validateEscalationRoute,
  readShopMessageAutoTranslation,
  readShopUnpaidOrderReachout,
  sameUnpaidOrderReachout,
  unpaidOrderReachoutFromDefault,
  unpaidOrderReachoutInput,
  unpaidOrderReachoutShopInput,
  validateUnpaidOrderReachout,
  type BadReviewFollowUpValue,
  type CsAfterSaleValue,
  type CsAiEnabledValue,
  type EscalationRouteValue,
  type LogisticsRemindersValue,
  type MessageAutoTranslationValue,
  type UnpaidOrderReachoutValue,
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

const OWN_OR_FOLLOW = [GQL.ShopSettingSourceMode.Inherit, GQL.ShopSettingSourceMode.Own] as const;

/**
 * 退款和退货 (ADR-167 amendment): the seller's refund, return, replacement and cancellation rules and
 * who decides each kind of request, saved as one value. The shop's own value is its
 * `afterSaleRules` and `afterSaleDecisionModes`; a shop follows or owns both together (no APPEND).
 */
export const csAfterSaleGroup: SettingGroupDescriptor<CsAfterSaleValue> = {
  group: GQL.ShopSettingGroup.CsAfterSale,
  id: "csAfterSale",
  modes: OWN_OR_FOLLOW,
  emptyValue: EMPTY_CS_AFTER_SALE,
  Editor: CsAfterSaleEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csAfterSale;
    return current
      ? { revision: current.revision, updatedAt: current.updatedAt, value: csAfterSaleFromDefault(current.value) }
      : null;
  },
  readShopValue: readShopCsAfterSale,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsAfterSale,
    csAfterSale: csAfterSaleInput(value),
  }),
  toShopServicesInput: (value) => ({
    customerService: {
      afterSaleRules: value.rules,
      afterSaleDecisionModes: afterSaleDecisionModesOf(value.modes),
    },
  }),
  // Blank rules with every kind on a person's approval is a setting like any other.
  isEmptyValue: () => false,
  validate: validateCsAfterSale,
  equal: sameCsAfterSale,
  describeValue: describeCsAfterSale,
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

/**
 * 催付 (ADR-177): the switch and the reminders sent while an order stays unpaid. A shop's own value is
 * its `unpaidOrderReachoutEnabled` and enabled `unpaidOrderReachoutStages`; the experiments on top of
 * them stay per shop (see `per-shop-entries.tsx`).
 */
export const csUnpaidOrderReachoutGroup: SettingGroupDescriptor<UnpaidOrderReachoutValue> = {
  group: GQL.ShopSettingGroup.CsUnpaidOrderReachout,
  id: "csUnpaidOrderReachout",
  modes: OWN_OR_FOLLOW,
  emptyValue: EMPTY_UNPAID_ORDER_REACHOUT,
  Editor: UnpaidOrderReachoutEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csUnpaidOrderReachout;
    return current
      ? {
          revision: current.revision,
          updatedAt: current.updatedAt,
          value: unpaidOrderReachoutFromDefault(current.value),
        }
      : null;
  },
  readShopValue: readShopUnpaidOrderReachout,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsUnpaidOrderReachout,
    unpaidOrderReachout: unpaidOrderReachoutInput(value),
  }),
  toShopServicesInput: (value) => ({ customerService: unpaidOrderReachoutShopInput(value) }),
  // Off is a setting like any other.
  isEmptyValue: () => false,
  validate: validateUnpaidOrderReachout,
  equal: sameUnpaidOrderReachout,
  describeValue: describeUnpaidOrderReachout,
};

/**
 * 收尾时邀请好评 (ADR-179): whether the AI sends the review request line before ending a chat. The
 * shop's own value is `closeOutReviewRequestEnabled`; off skips only that line.
 */
export const csCloseOutReviewRequestGroup: SettingGroupDescriptor<boolean> = {
  group: GQL.ShopSettingGroup.CsCloseOutReviewRequest,
  id: "csCloseOutReviewRequest",
  modes: OWN_OR_FOLLOW,
  emptyValue: EMPTY_CLOSE_OUT_REVIEW_REQUEST,
  Editor: CloseOutReviewRequestEditor,
  readAccountSetting: (defaults) => {
    const current = defaults?.csCloseOutReviewRequest;
    return current
      ? { revision: current.revision, updatedAt: current.updatedAt, value: current.value.enabled }
      : null;
  },
  readShopValue: readShopCloseOutReviewRequest,
  toDefaultInput: (value) => ({
    group: GQL.ShopSettingGroup.CsCloseOutReviewRequest,
    closeOutReviewRequest: { enabled: value },
  }),
  toShopServicesInput: (value) => ({ customerService: { closeOutReviewRequestEnabled: value } }),
  // Off is a setting like any other.
  isEmptyValue: () => false,
  describeValue: describeCloseOutReviewRequest,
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
 * Service, business prompt, logistics reminders, close-out review request, escalation route, bad-review follow-up, message auto-translation, refund and return (the rules and the decision modes, as one setting); the per-shop entry (unpaid-order reminders)
 * comes last, under their own label.
 */
export const CUSTOMER_SERVICE_SETTING_GROUPS: readonly SettingGroupRegistration[] = [
  registerSettingGroup(csAiEnabledGroup),
  registerSettingGroup(csBusinessPromptGroup),
  registerSettingGroup(csLogisticsRemindersGroup),
  registerSettingGroup(csUnpaidOrderReachoutGroup),
  registerSettingGroup(csCloseOutReviewRequestGroup),
  registerSettingGroup(csEscalationRouteGroup),
  registerSettingGroup(csBadReviewFollowUpGroup),
  registerSettingGroup(csMessageAutoTranslationGroup),
  registerSettingGroup(csAfterSaleGroup),
  ...CUSTOMER_SERVICE_PER_SHOP_ENTRIES,
];
