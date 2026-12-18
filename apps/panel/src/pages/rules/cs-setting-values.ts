import { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";
import type { Shop } from "../../components/rules/rules-types.js";
import { UNPAID_ORDER_SYSTEM_WORDING } from "./unpaid-system-wording.js";

/**
 * The values of the Customer Service setting groups that are not text, as plain data, and the
 * rules each one keeps. Each shape is what the backend stores for the group, and each read of a
 * shop's value falls back the way the shop drawer's own editor does, so a group's account setting
 * and the shop's own value are compared like for like. Nothing here holds a store node.
 */

// ---------------------------------------------------------------------------------------------
// AI Customer Service (ADR-141): whether the AI handles this shop's buyer conversations

export interface CsAiEnabledValue {
  enabled: boolean;
  /**
   * Only meaningful when `enabled` is false: also tell TikTok to stop assigning chats to the owner
   * account. Never a setting of its own; the turn-off confirmation sets it, and it is sent as false
   * whenever the AI is on.
   */
  releaseChatAssignment: boolean;
}

/** An account setting being written for the first time starts as "on": the AI the seller is setting up. */
export const EMPTY_CS_AI_ENABLED: CsAiEnabledValue = { enabled: true, releaseChatAssignment: false };

export function csAiEnabledFromDefault(value: CsAiEnabledValue): CsAiEnabledValue {
  return { enabled: value.enabled, releaseChatAssignment: value.releaseChatAssignment };
}

/** A shop stores only the switch; what it was last turned off with is not kept (the backend does not store it). */
export function readShopCsAiEnabled(shop: Shop): CsAiEnabledValue {
  return {
    enabled: shop.services?.customerService?.enabled ?? false,
    releaseChatAssignment: false,
  };
}

/** The switch is the setting; the release choice never makes two values different. */
export function sameCsAiEnabled(a: CsAiEnabledValue, b: CsAiEnabledValue): boolean {
  return a.enabled === b.enabled;
}

export function csAiEnabledInput(value: CsAiEnabledValue): GQL.ShopSettingCsAiEnabledInput {
  return {
    enabled: value.enabled,
    releaseChatAssignment: value.enabled ? false : value.releaseChatAssignment,
  };
}

/** The Customer Service part of a shop update that writes this switch as the shop's own. */
export function csAiEnabledShopInput(value: CsAiEnabledValue): GQL.CustomerServiceSettingsInput {
  return value.enabled
    ? { enabled: true }
    : { enabled: false, releaseChatAssignment: value.releaseChatAssignment };
}

export function describeCsAiEnabled(value: CsAiEnabledValue, t: TFunction): string {
  return t("shopSettings.groups.csAiEnabled.describe", {
    state: t(value.enabled ? "shopSettings.values.on" : "shopSettings.values.off"),
  });
}

// ---------------------------------------------------------------------------------------------
// Logistics reminders (the shop drawer's pickup and delivery-failure switches)

export interface LogisticsRemindersValue {
  pickupReminderEnabled: boolean;
  deliveryFailureReminderEnabled: boolean;
}

export const EMPTY_LOGISTICS_REMINDERS: LogisticsRemindersValue = {
  pickupReminderEnabled: false,
  deliveryFailureReminderEnabled: false,
};

export function readShopLogisticsReminders(shop: Shop): LogisticsRemindersValue {
  const cs = shop.services?.customerService;
  return {
    pickupReminderEnabled: cs?.pickupReminderEnabled ?? false,
    deliveryFailureReminderEnabled: cs?.deliveryFailureReminderEnabled ?? false,
  };
}

export function sameLogisticsReminders(a: LogisticsRemindersValue, b: LogisticsRemindersValue): boolean {
  return (
    a.pickupReminderEnabled === b.pickupReminderEnabled &&
    a.deliveryFailureReminderEnabled === b.deliveryFailureReminderEnabled
  );
}

export function describeLogisticsReminders(value: LogisticsRemindersValue, t: TFunction): string {
  const onOff = (on: boolean) => t(on ? "shopSettings.values.on" : "shopSettings.values.off");
  return t("shopSettings.groups.csLogisticsReminders.describe", {
    pickup: onOff(value.pickupReminderEnabled),
    failure: onOff(value.deliveryFailureReminderEnabled),
  });
}

// ---------------------------------------------------------------------------------------------
// Close-out review request (ADR-179): the one line asking the buyer to rate the chat

/** A shop with no recorded value asks (the backend reads an absent field as on). */
export const EMPTY_CLOSE_OUT_REVIEW_REQUEST = true;

export function readShopCloseOutReviewRequest(shop: Shop): boolean {
  return shop.services?.customerService?.closeOutReviewRequestEnabled ?? EMPTY_CLOSE_OUT_REVIEW_REQUEST;
}

export function describeCloseOutReviewRequest(value: boolean, t: TFunction): string {
  return t(value ? "shopSettings.values.on" : "shopSettings.values.off");
}

// ---------------------------------------------------------------------------------------------
// Message auto-translation (ADR-109)

export type MessageAutoTranslationValue = GQL.CustomerServiceMessageAutoTranslation;

export const MESSAGE_AUTO_TRANSLATION_LEVELS = [
  { value: GQL.CustomerServiceMessageAutoTranslation.Off, labelKey: "off" },
  { value: GQL.CustomerServiceMessageAutoTranslation.Escalated, labelKey: "escalated" },
  { value: GQL.CustomerServiceMessageAutoTranslation.All, labelKey: "all" },
] as const;

export function readShopMessageAutoTranslation(shop: Shop): MessageAutoTranslationValue {
  return (
    shop.services?.customerService?.messageAutoTranslation ??
    GQL.CustomerServiceMessageAutoTranslation.Off
  );
}

export function describeMessageAutoTranslation(value: MessageAutoTranslationValue, t: TFunction): string {
  const level = MESSAGE_AUTO_TRANSLATION_LEVELS.find((entry) => entry.value === value);
  return level ? t(`ecommerce.messageAutoTranslation.${level.labelKey}`) : value;
}

// ---------------------------------------------------------------------------------------------
// Escalation route: a channel account ("<channelId>:<accountId>") and a recipient on it

export interface EscalationRouteValue {
  escalationChannelId: string;
  escalationRecipientId: string;
}

export const EMPTY_ESCALATION_ROUTE: EscalationRouteValue = {
  escalationChannelId: "",
  escalationRecipientId: "",
};

export function readShopEscalationRoute(shop: Shop): EscalationRouteValue {
  const cs = shop.services?.customerService;
  return {
    escalationChannelId: cs?.escalationChannelId ?? "",
    escalationRecipientId: cs?.escalationRecipientId ?? "",
  };
}

/** No channel means no route. */
export function isEmptyEscalationRoute(value: EscalationRouteValue): boolean {
  return value.escalationChannelId === "";
}

/** A route is complete when it names both the channel account and who receives on it. */
export function isCompleteEscalationRoute(value: EscalationRouteValue): boolean {
  return value.escalationChannelId !== "" && value.escalationRecipientId !== "";
}

export function sameEscalationRoute(a: EscalationRouteValue, b: EscalationRouteValue): boolean {
  return a.escalationChannelId === b.escalationChannelId && a.escalationRecipientId === b.escalationRecipientId;
}

/** Why a route cannot be saved: it names a channel account but nobody to receive on it. */
export function validateEscalationRoute(value: EscalationRouteValue, t: TFunction): string | null {
  return value.escalationChannelId !== "" && value.escalationRecipientId === ""
    ? t("shopSettings.groups.csEscalationRoute.incomplete")
    : null;
}

export function describeEscalationRoute(value: EscalationRouteValue, t: TFunction): string {
  if (isEmptyEscalationRoute(value)) return t("common.none");
  return t("shopSettings.groups.csEscalationRoute.describe", {
    channel: value.escalationChannelId,
    recipient: value.escalationRecipientId || t("common.none"),
  });
}

// ---------------------------------------------------------------------------------------------
// Bad-review follow-up (ADR-102): review management on, and the bad-review reachout rules

export interface BadReviewFollowUpValue {
  enabled: boolean;
  badReviewReachout: {
    enabled: boolean;
    mode: GQL.BadReviewFollowUpMode;
    /** A star count of 1-3; NaN while the field holds something that is not a whole number. */
    stars: number;
    /** A number of days of 1-90; NaN while the field holds something that is not a whole number. */
    recentDays: number;
    maxAttempts: number;
  };
}

/** What a shop that never configured the group holds: the values its drawer starts from. */
export const EMPTY_BAD_REVIEW_FOLLOW_UP: BadReviewFollowUpValue = {
  enabled: false,
  badReviewReachout: {
    enabled: false,
    mode: GQL.BadReviewFollowUpMode.Ai,
    stars: 3,
    recentDays: 7,
    maxAttempts: 3,
  },
};

export const BAD_REVIEW_STARS_RANGE = { min: 1, max: 3 } as const;
export const BAD_REVIEW_RECENT_DAYS_RANGE = { min: 1, max: 90 } as const;
export const BAD_REVIEW_MAX_ATTEMPTS_OPTIONS = [1, 2, 3] as const;

export function readShopBadReviewFollowUp(shop: Shop): BadReviewFollowUpValue {
  const review = shop.services?.customerService?.reviewOptimization;
  const reachout = review?.badReviewReachout;
  const empty = EMPTY_BAD_REVIEW_FOLLOW_UP.badReviewReachout;
  return {
    enabled: review?.enabled ?? false,
    badReviewReachout: {
      enabled: reachout?.enabled ?? empty.enabled,
      mode: reachout?.mode ?? empty.mode,
      stars: reachout?.stars ?? empty.stars,
      recentDays: reachout?.recentDays ?? empty.recentDays,
      maxAttempts: reachout?.maxAttempts ?? empty.maxAttempts,
    },
  };
}

function inRange(value: number, range: { min: number; max: number }): boolean {
  return Number.isInteger(value) && value >= range.min && value <= range.max;
}

/** The same limits the shop drawer enforces before it saves: stars 1-3, days 1-90, contacts 1-3. */
export function badReviewFieldErrors(value: BadReviewFollowUpValue): {
  stars: boolean;
  recentDays: boolean;
  maxAttempts: boolean;
} {
  const reachout = value.badReviewReachout;
  return {
    stars: !inRange(reachout.stars, BAD_REVIEW_STARS_RANGE),
    recentDays: !inRange(reachout.recentDays, BAD_REVIEW_RECENT_DAYS_RANGE),
    maxAttempts: !BAD_REVIEW_MAX_ATTEMPTS_OPTIONS.some((count) => count === reachout.maxAttempts),
  };
}

export function isValidBadReviewFollowUp(value: BadReviewFollowUpValue): boolean {
  const errors = badReviewFieldErrors(value);
  return !errors.stars && !errors.recentDays && !errors.maxAttempts;
}

/** The first limit a draft breaks, in the shop drawer's own words; null when it keeps them all. */
export function validateBadReviewFollowUp(value: BadReviewFollowUpValue, t: TFunction): string | null {
  const errors = badReviewFieldErrors(value);
  if (errors.stars) return t("ecommerce.shopDrawer.aiCS.reviewOptimizationInvalidStars");
  if (errors.recentDays) return t("ecommerce.shopDrawer.aiCS.reviewOptimizationInvalidRecentDays");
  if (errors.maxAttempts) return t("ecommerce.shopDrawer.aiCS.reviewOptimizationInvalidMaxAttempts");
  return null;
}

/** Whole-number fields compare as numbers, so a half-typed NaN equals only another NaN. */
export function sameBadReviewFollowUp(a: BadReviewFollowUpValue, b: BadReviewFollowUpValue): boolean {
  const x = a.badReviewReachout;
  const y = b.badReviewReachout;
  return (
    a.enabled === b.enabled &&
    x.enabled === y.enabled &&
    x.mode === y.mode &&
    Object.is(x.stars, y.stars) &&
    Object.is(x.recentDays, y.recentDays) &&
    Object.is(x.maxAttempts, y.maxAttempts)
  );
}

export function describeBadReviewFollowUp(value: BadReviewFollowUpValue, t: TFunction): string {
  const reachout = value.badReviewReachout;
  if (!value.enabled || !reachout.enabled) return t("shopSettings.groups.csBadReviewFollowUp.describeOff");
  return t(
    reachout.mode === GQL.BadReviewFollowUpMode.Manual
      ? "shopSettings.groups.csBadReviewFollowUp.describeManual"
      : "shopSettings.groups.csBadReviewFollowUp.describeAi",
    {
      stars: reachout.stars,
      days: reachout.recentDays,
      attempts: reachout.maxAttempts,
    },
  );
}

/** The mutation input; every field is spelled out so no response-only field reaches the input type. */
export function badReviewFollowUpInput(value: BadReviewFollowUpValue): GQL.ReviewOptimizationSettingsInput {
  const reachout = value.badReviewReachout;
  return {
    enabled: value.enabled,
    badReviewReachout: {
      enabled: reachout.enabled,
      mode: reachout.mode,
      stars: reachout.stars,
      recentDays: reachout.recentDays,
      maxAttempts: reachout.maxAttempts,
    },
  };
}

/** The account default as the page's plain value, with no response-only fields. */
export function badReviewFollowUpFromDefault(value: GQL.ReviewOptimizationSettings): BadReviewFollowUpValue {
  return {
    enabled: value.enabled,
    badReviewReachout: {
      enabled: value.badReviewReachout.enabled,
      mode: value.badReviewReachout.mode,
      stars: value.badReviewReachout.stars,
      recentDays: value.badReviewReachout.recentDays,
      maxAttempts: value.badReviewReachout.maxAttempts,
    },
  };
}

// ---------------------------------------------------------------------------------------------
// After-sale decision modes (ADR-167): who decides each kind of after-sale request

/** The three kinds of after-sale request, in the order the editor lists them. */
export const AFTER_SALE_REQUEST_KINDS = ["cancellation", "returnOrReplacement", "refundOnly"] as const;
export type AfterSaleRequestKind = (typeof AFTER_SALE_REQUEST_KINDS)[number];

/** One mode per kind of request, as plain data. */
export type AfterSaleDecisionModesValue = Record<AfterSaleRequestKind, GQL.CsAfterSaleDecisionMode>;

/** An account setting written for the first time starts as the new-account default: a person approves every kind. */
export const EMPTY_AFTER_SALE_DECISION_MODES: AfterSaleDecisionModesValue = {
  cancellation: GQL.CsAfterSaleDecisionMode.HumanApproval,
  returnOrReplacement: GQL.CsAfterSaleDecisionMode.HumanApproval,
  refundOnly: GQL.CsAfterSaleDecisionMode.HumanApproval,
};

/** Copy the three modes out of a GraphQL object or store node, dropping `__typename` and anything else. */
export function afterSaleDecisionModesOf(modes: AfterSaleDecisionModesValue): AfterSaleDecisionModesValue {
  return {
    cancellation: modes.cancellation,
    returnOrReplacement: modes.returnOrReplacement,
    refundOnly: modes.refundOnly,
  };
}

/** A shop's effective modes; the backend reports them on every shop. */
export function readShopAfterSaleDecisionModes(shop: Shop): AfterSaleDecisionModesValue {
  const modes = shop.services?.customerService?.afterSaleDecisionModes;
  return modes ? afterSaleDecisionModesOf(modes) : EMPTY_AFTER_SALE_DECISION_MODES;
}

export function sameAfterSaleDecisionModes(a: AfterSaleDecisionModesValue, b: AfterSaleDecisionModesValue): boolean {
  return AFTER_SALE_REQUEST_KINDS.every((kind) => a[kind] === b[kind]);
}

export function anyAfterSaleAiDecides(value: AfterSaleDecisionModesValue): boolean {
  return AFTER_SALE_REQUEST_KINDS.some((kind) => value[kind] === GQL.CsAfterSaleDecisionMode.AiDecides);
}

export function describeAfterSaleDecisionModes(value: AfterSaleDecisionModesValue, t: TFunction): string {
  return AFTER_SALE_REQUEST_KINDS.map((kind) =>
    t("shopSettings.groups.csAfterSale.describeKind", {
      kind: t(`shopSettings.groups.csAfterSale.kinds.${kind}.label`),
      mode: t(`shopSettings.groups.csAfterSale.modes.${value[kind]}.title`),
    }),
  ).join(" · ");
}

// ---------------------------------------------------------------------------------------------
// Refund and return (CS_AFTER_SALE): the rules and the decision modes as one value

/** The seller's refund and return rules and who decides each kind of request. */
export interface CsAfterSaleValue {
  rules: string;
  modes: AfterSaleDecisionModesValue;
}

/** An account setting written for the first time: no rules, and a person approves every kind. */
export const EMPTY_CS_AFTER_SALE: CsAfterSaleValue = {
  rules: "",
  modes: EMPTY_AFTER_SALE_DECISION_MODES,
};

/** Copy an account default (a GraphQL object or store node) into plain data. */
export function csAfterSaleFromDefault(value: { rules: string; modes: AfterSaleDecisionModesValue }): CsAfterSaleValue {
  return { rules: value.rules, modes: afterSaleDecisionModesOf(value.modes) };
}

/** The mutation input of one value, for the account default. */
export function csAfterSaleInput(value: CsAfterSaleValue): GQL.CsAfterSaleSettingInput {
  return { rules: value.rules, modes: afterSaleDecisionModesOf(value.modes) };
}

/** A shop's effective rules and modes; the backend reports both on every shop. */
export function readShopCsAfterSale(shop: Shop): CsAfterSaleValue {
  return {
    rules: shop.services?.customerService?.afterSaleRules ?? "",
    modes: readShopAfterSaleDecisionModes(shop),
  };
}

export function sameCsAfterSale(a: CsAfterSaleValue, b: CsAfterSaleValue): boolean {
  return a.rules === b.rules && sameAfterSaleDecisionModes(a.modes, b.modes);
}

/** The AI decides only within the rules, so no kind can be on AI_DECIDES while they are blank. */
export function validateCsAfterSale(value: CsAfterSaleValue, t: TFunction): string | null {
  return anyAfterSaleAiDecides(value.modes) && value.rules.trim() === ""
    ? t("shopSettings.groups.csAfterSale.needsRules")
    : null;
}

export function describeCsAfterSale(value: CsAfterSaleValue, t: TFunction): string {
  return describeAfterSaleDecisionModes(value.modes, t);
}

// ---------------------------------------------------------------------------------------------
// Unpaid-order reminders (ADR-177): the switch and the reminders sent while an order stays unpaid

/** One reminder: how long after the order it is sent, and its wording. */
export interface UnpaidOrderReachoutStageValue {
  /** Minutes after the order is created; NaN while the field holds something that is not a whole number. */
  delayMinutes: number;
  /**
   * Null is the system wording, written in each shop's market language. Any text is custom wording,
   * sent as written to every shop that gets the value; "" is custom wording not written yet.
   */
  messageTemplate: string | null;
}

export interface UnpaidOrderReachoutValue {
  enabled: boolean;
  stages: UnpaidOrderReachoutStageValue[];
}

export const EMPTY_UNPAID_ORDER_REACHOUT: UnpaidOrderReachoutValue = { enabled: false, stages: [] };

/** The reminder a switch that is turned on with none set up starts from: the system wording, 3 minutes after the order. */
export const FIRST_UNPAID_ORDER_REACHOUT_STAGE: UnpaidOrderReachoutStageValue = {
  delayMinutes: 3,
  messageTemplate: null,
};

/** The limits the backend enforces (`CUSTOMER_SERVICE_UNPAID_REACHOUT_*`). */
export const UNPAID_REACHOUT_DELAY_RANGE = { min: 1, max: 2879 } as const;
export const UNPAID_REACHOUT_MAX_STAGES = 3;

/** A text the way the backend reads a stored wording: blank or any language's system wording is "the system wording" (null). */
function storedWording(template: string | null | undefined): string | null {
  const trimmed = (template ?? "").trim();
  return trimmed === "" || UNPAID_ORDER_SYSTEM_WORDING.has(trimmed) ? null : trimmed;
}

/** Copy an account default (a GraphQL object or store node) into plain data. */
export function unpaidOrderReachoutFromDefault(value: GQL.ShopSettingUnpaidOrderReachout): UnpaidOrderReachoutValue {
  return {
    enabled: value.enabled,
    stages: value.stages.map((stage) => ({
      delayMinutes: stage.delayMinutes,
      messageTemplate: stage.messageTemplate ?? null,
    })),
  };
}

/**
 * What a shop holds, read the way the backend does: the switch and its enabled reminders ordered
 * by delay (a disabled reminder is dormant, not part of the setting); none while the switch is off.
 * A stored text that is any language's system wording reads as the system wording.
 */
export function readShopUnpaidOrderReachout(shop: Shop): UnpaidOrderReachoutValue {
  const cs = shop.services?.customerService;
  if (!cs?.unpaidOrderReachoutEnabled) return EMPTY_UNPAID_ORDER_REACHOUT;
  return {
    enabled: true,
    stages: (cs.unpaidOrderReachoutStages ?? [])
      .filter((stage) => stage.enabled)
      .map((stage) => ({ delayMinutes: stage.delayMinutes, messageTemplate: storedWording(stage.messageTemplate) }))
      .sort((a, b) => a.delayMinutes - b.delayMinutes),
  };
}

/** The wording as compared: the system wording (or text equal to it) is null, custom text is trimmed, an unwritten custom text stays "". */
function comparableWording(template: string | null): string | null {
  if (template === null) return null;
  const trimmed = template.trim();
  return trimmed === "" ? "" : storedWording(trimmed);
}

/** The same setting: a switch that is off has no reminders; otherwise the reminders match in order of delay. */
export function sameUnpaidOrderReachout(a: UnpaidOrderReachoutValue, b: UnpaidOrderReachoutValue): boolean {
  if (a.enabled !== b.enabled) return false;
  if (!a.enabled) return true;
  if (a.stages.length !== b.stages.length) return false;
  const byDelay = (stages: UnpaidOrderReachoutStageValue[]) =>
    [...stages].sort((x, y) => x.delayMinutes - y.delayMinutes);
  const left = byDelay(a.stages);
  const right = byDelay(b.stages);
  return left.every(
    (stage, index) =>
      Object.is(stage.delayMinutes, right[index]!.delayMinutes) &&
      comparableWording(stage.messageTemplate) === comparableWording(right[index]!.messageTemplate),
  );
}

/** Why the draft cannot be saved, in the seller's words; null when it keeps every limit. A switch that is off has nothing to check. */
export function validateUnpaidOrderReachout(value: UnpaidOrderReachoutValue, t: TFunction): string | null {
  if (!value.enabled) return null;
  if (value.stages.length === 0) return t("shopSettings.groups.csUnpaidOrderReachout.needsStage");
  if (value.stages.length > UNPAID_REACHOUT_MAX_STAGES) {
    return t("shopSettings.groups.csUnpaidOrderReachout.tooMany", { count: UNPAID_REACHOUT_MAX_STAGES });
  }
  const delays = value.stages.map((stage) => stage.delayMinutes);
  if (
    delays.some(
      (delay) =>
        !Number.isInteger(delay) || delay < UNPAID_REACHOUT_DELAY_RANGE.min || delay > UNPAID_REACHOUT_DELAY_RANGE.max,
    )
  ) {
    return t("shopSettings.groups.csUnpaidOrderReachout.invalidDelay", {
      min: UNPAID_REACHOUT_DELAY_RANGE.min,
      max: UNPAID_REACHOUT_DELAY_RANGE.max,
    });
  }
  if (new Set(delays).size !== delays.length) return t("shopSettings.groups.csUnpaidOrderReachout.duplicateDelay");
  if (value.stages.some((stage) => stage.messageTemplate !== null && stage.messageTemplate.trim() === "")) {
    return t("shopSettings.groups.csUnpaidOrderReachout.customBlank");
  }
  return null;
}

/** The mutation input of one value, for the account default: reminders ordered by delay, none while off. */
export function unpaidOrderReachoutInput(value: UnpaidOrderReachoutValue): GQL.ShopSettingUnpaidOrderReachoutInput {
  if (!value.enabled) return { enabled: false, stages: [] };
  return {
    enabled: true,
    stages: [...value.stages]
      .sort((a, b) => a.delayMinutes - b.delayMinutes)
      .map((stage) => ({
        delayMinutes: stage.delayMinutes,
        messageTemplate: stage.messageTemplate === null ? null : stage.messageTemplate.trim(),
      })),
  };
}

/**
 * The Customer Service part of a shop update that writes this value as the shop's own. Off writes
 * only the switch and leaves the shop's reminders in place; on writes the reminders, with a blank
 * text for the system wording (the shop then stores its own market's wording) and no ids (the
 * backend keeps the id of a reminder whose delay the shop already has).
 */
export function unpaidOrderReachoutShopInput(value: UnpaidOrderReachoutValue): GQL.CustomerServiceSettingsInput {
  if (!value.enabled) return { unpaidOrderReachoutEnabled: false };
  return {
    unpaidOrderReachoutEnabled: true,
    unpaidOrderReachoutStages: unpaidOrderReachoutInput(value).stages.map((stage) => ({
      enabled: true,
      delayMinutes: stage.delayMinutes,
      messageTemplate: stage.messageTemplate ?? "",
    })),
  };
}

export function describeUnpaidOrderReachout(value: UnpaidOrderReachoutValue, t: TFunction): string {
  return value.enabled
    ? t("shopSettings.groups.csUnpaidOrderReachout.describeOn", { count: value.stages.length })
    : t("shopSettings.groups.csUnpaidOrderReachout.describeOff");
}
