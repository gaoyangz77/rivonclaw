import { beforeAll, describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import type { ShopSettingDefaults } from "@rivonclaw/core/models";
import type { Shop } from "../../components/rules/rules-types.js";
import i18n from "../../i18n/index.js";
import {
  EMPTY_BAD_REVIEW_FOLLOW_UP,
  badReviewFieldErrors,
  describeBadReviewFollowUp,
  describeEscalationRoute,
  describeLogisticsReminders,
  describeMessageAutoTranslation,
  isCompleteEscalationRoute,
  isValidBadReviewFollowUp,
  type BadReviewFollowUpValue,
} from "./cs-setting-values.js";
import {
  csAiEnabledGroup,
  csBadReviewFollowUpGroup,
  csBusinessPromptGroup,
  csEscalationRouteGroup,
  csLogisticsRemindersGroup,
  csMessageAutoTranslationGroup,
} from "./setting-groups.js";

/** A validation context for groups that do not ask about other groups. */
const NO_CONTEXT = { isAnyBlank: () => false };

beforeAll(async () => {
  await i18n.changeLanguage("en");
});

/** A shop as the descriptors read it: only its Customer Service settings matter. */
function shopWith(customerService: Record<string, unknown> | null): Shop {
  return { services: { customerService } } as unknown as Shop;
}

const stamp = { revision: 4, updatedAt: "2026-12-03T08:00:00.000Z" };

describe("logistics reminders", () => {
  it("reads a shop's two switches, off when it has no Customer Service settings", () => {
    expect(csLogisticsRemindersGroup.readShopValue(shopWith(null))).toEqual({
      pickupReminderEnabled: false,
      deliveryFailureReminderEnabled: false,
    });
    expect(
      csLogisticsRemindersGroup.readShopValue(
        shopWith({ pickupReminderEnabled: true, deliveryFailureReminderEnabled: false }),
      ),
    ).toEqual({ pickupReminderEnabled: true, deliveryFailureReminderEnabled: false });
  });

  it("sends exactly the group's input and reads the account setting back as plain values", () => {
    const value = { pickupReminderEnabled: true, deliveryFailureReminderEnabled: true };
    expect(csLogisticsRemindersGroup.toDefaultInput(value)).toEqual({
      group: GQL.ShopSettingGroup.CsLogisticsReminders,
      logisticsReminders: value,
    });
    const defaults = {
      csLogisticsReminders: { ...stamp, value },
    } as unknown as ShopSettingDefaults;
    expect(csLogisticsRemindersGroup.readAccountSetting(defaults)).toEqual({ ...stamp, value });
    expect(csLogisticsRemindersGroup.readAccountSetting(null)).toBeNull();
    expect(csLogisticsRemindersGroup.modes).toEqual([
      GQL.ShopSettingSourceMode.Inherit,
      GQL.ShopSettingSourceMode.Own,
    ]);
  });

  it("describes both switches", () => {
    expect(describeLogisticsReminders({ pickupReminderEnabled: true, deliveryFailureReminderEnabled: false }, i18n.t)).toBe(
      "Pickup reminder: On · Failed delivery alert: Off",
    );
  });
});

describe("message auto-translation", () => {
  it("reads the level, off by default, and maps it to the input", () => {
    expect(csMessageAutoTranslationGroup.readShopValue(shopWith(null))).toBe("OFF");
    expect(csMessageAutoTranslationGroup.readShopValue(shopWith({ messageAutoTranslation: "ALL" }))).toBe("ALL");
    expect(csMessageAutoTranslationGroup.toDefaultInput(GQL.CustomerServiceMessageAutoTranslation.Escalated)).toEqual({
      group: GQL.ShopSettingGroup.CsMessageAutoTranslation,
      messageAutoTranslation: "ESCALATED",
    });
    expect(describeMessageAutoTranslation(GQL.CustomerServiceMessageAutoTranslation.Escalated, i18n.t)).toBe(
      i18n.t("ecommerce.messageAutoTranslation.escalated"),
    );
  });
});

describe("escalation route", () => {
  it("treats a missing channel as no route and a channel without a recipient as incomplete", () => {
    expect(csEscalationRouteGroup.readShopValue(shopWith({ escalationChannelId: null }))).toEqual({
      escalationChannelId: "",
      escalationRecipientId: "",
    });
    expect(csEscalationRouteGroup.isEmptyValue(csEscalationRouteGroup.emptyValue)).toBe(true);
    const half = { escalationChannelId: "wechat:acc", escalationRecipientId: "" };
    expect(csEscalationRouteGroup.isEmptyValue(half)).toBe(false);
    expect(isCompleteEscalationRoute(half)).toBe(false);
    expect(csEscalationRouteGroup.validate?.(half, i18n.t, NO_CONTEXT)).toBe(
      i18n.t("shopSettings.groups.csEscalationRoute.incomplete"),
    );
    expect(csEscalationRouteGroup.validate?.({ ...half, escalationRecipientId: "u1" }, i18n.t, NO_CONTEXT)).toBeNull();
    expect(
      csEscalationRouteGroup.equal?.(half, { ...half }),
    ).toBe(true);
  });

  it("maps the route to the input and describes it", () => {
    const route = { escalationChannelId: "wechat:acc", escalationRecipientId: "u1" };
    expect(csEscalationRouteGroup.toDefaultInput(route)).toEqual({
      group: GQL.ShopSettingGroup.CsEscalationRoute,
      escalationRoute: route,
    });
    expect(describeEscalationRoute(route, i18n.t)).toBe("Channel: wechat:acc · Recipient: u1");
    expect(describeEscalationRoute(csEscalationRouteGroup.emptyValue, i18n.t)).toBe(i18n.t("common.none"));
  });
});

describe("bad-review follow-up", () => {
  const configured = {
    reviewOptimization: {
      enabled: true,
      badReviewReachout: { enabled: true, mode: "MANUAL", stars: 2, recentDays: 30, maxAttempts: 1 },
    },
  };

  it("reads a shop's settings, and the drawer's starting values for a shop with none", () => {
    expect(csBadReviewFollowUpGroup.readShopValue(shopWith(configured))).toEqual({
      enabled: true,
      badReviewReachout: { enabled: true, mode: "MANUAL", stars: 2, recentDays: 30, maxAttempts: 1 },
    });
    expect(csBadReviewFollowUpGroup.readShopValue(shopWith({ reviewOptimization: null }))).toEqual(
      EMPTY_BAD_REVIEW_FOLLOW_UP,
    );
  });

  it("holds the limits the shop drawer enforces", () => {
    const withReachout = (patch: Partial<BadReviewFollowUpValue["badReviewReachout"]>): BadReviewFollowUpValue => ({
      ...EMPTY_BAD_REVIEW_FOLLOW_UP,
      badReviewReachout: { ...EMPTY_BAD_REVIEW_FOLLOW_UP.badReviewReachout, ...patch },
    });
    expect(isValidBadReviewFollowUp(EMPTY_BAD_REVIEW_FOLLOW_UP)).toBe(true);
    expect(badReviewFieldErrors(withReachout({ stars: 0 })).stars).toBe(true);
    expect(badReviewFieldErrors(withReachout({ stars: 4 })).stars).toBe(true);
    expect(badReviewFieldErrors(withReachout({ stars: 1.5 })).stars).toBe(true);
    expect(badReviewFieldErrors(withReachout({ recentDays: 91 })).recentDays).toBe(true);
    expect(badReviewFieldErrors(withReachout({ recentDays: Number.NaN })).recentDays).toBe(true);
    expect(badReviewFieldErrors(withReachout({ maxAttempts: 4 })).maxAttempts).toBe(true);
    expect(csBadReviewFollowUpGroup.validate?.(withReachout({ recentDays: Number.NaN }), i18n.t, NO_CONTEXT)).toBe(
      i18n.t("ecommerce.shopDrawer.aiCS.reviewOptimizationInvalidRecentDays"),
    );
    expect(
      csBadReviewFollowUpGroup.validate?.(withReachout({ stars: 1, recentDays: 90, maxAttempts: 2 }), i18n.t, NO_CONTEXT),
    ).toBeNull();
    // Editing back to the stored value is "unchanged", though the object is a new one.
    expect(
      csBadReviewFollowUpGroup.equal?.(withReachout({ recentDays: Number.NaN }), withReachout({ recentDays: Number.NaN })),
    ).toBe(true);
    expect(csBadReviewFollowUpGroup.equal?.(withReachout({}), withReachout({ stars: 2 }))).toBe(false);
  });

  it("sends only input fields, even when the stored value carries response-only ones", () => {
    const stored = {
      ...stamp,
      value: {
        __typename: "ReviewOptimizationSettings",
        enabled: true,
        badReviewReachout: {
          __typename: "BadReviewReachoutSettings",
          enabled: false,
          mode: "AI",
          stars: 3,
          recentDays: 7,
          maxAttempts: 2,
        },
      },
    };
    const account = csBadReviewFollowUpGroup.readAccountSetting({
      csBadReviewFollowUp: stored,
    } as unknown as ShopSettingDefaults)!;
    expect(csBadReviewFollowUpGroup.toDefaultInput(account.value)).toEqual({
      group: GQL.ShopSettingGroup.CsBadReviewFollowUp,
      badReviewFollowUp: {
        enabled: true,
        badReviewReachout: { enabled: false, mode: "AI", stars: 3, recentDays: 7, maxAttempts: 2 },
      },
    });
  });

  it("describes it off, by the AI, or by a person", () => {
    expect(describeBadReviewFollowUp(EMPTY_BAD_REVIEW_FOLLOW_UP, i18n.t)).toBe("Low-rating review follow-up is off");
    const on = (mode: GQL.BadReviewFollowUpMode): BadReviewFollowUpValue => ({
      enabled: true,
      badReviewReachout: { enabled: true, mode, stars: 2, recentDays: 14, maxAttempts: 3 },
    });
    expect(describeBadReviewFollowUp(on(GQL.BadReviewFollowUpMode.Ai), i18n.t)).toBe(
      "AI follows up on reviews of 2 stars or fewer from the last 14 days, up to 3 attempts",
    );
    expect(describeBadReviewFollowUp(on(GQL.BadReviewFollowUpMode.Manual), i18n.t)).toBe(
      "Manual follow-up on reviews of 2 stars or fewer from the last 14 days",
    );
  });
});

describe("AI Customer Service switch", () => {
  const row = (enabled: boolean, mode: GQL.ShopSettingSourceMode) =>
    ({ mode, value: { enabled, releaseChatAssignment: false } }) as never;

  it("reads a shop's switch, off when it has no Customer Service settings, and never a release choice", () => {
    expect(csAiEnabledGroup.readShopValue(shopWith({ enabled: true }))).toEqual({
      enabled: true,
      releaseChatAssignment: false,
    });
    expect(csAiEnabledGroup.readShopValue(shopWith(null))).toEqual({
      enabled: false,
      releaseChatAssignment: false,
    });
  });

  it("reads the account setting without the response's type name", () => {
    const defaults = {
      csAiEnabled: { ...stamp, value: { __typename: "ShopSettingCsAiEnabled", enabled: false, releaseChatAssignment: true } },
    } as unknown as ShopSettingDefaults;
    expect(csAiEnabledGroup.readAccountSetting(defaults)).toEqual({
      ...stamp,
      value: { enabled: false, releaseChatAssignment: true },
    });
    expect(csAiEnabledGroup.readAccountSetting(null)).toBeNull();
  });

  it("sends the release choice only together with the switch off", () => {
    expect(csAiEnabledGroup.toDefaultInput({ enabled: true, releaseChatAssignment: true })).toEqual({
      group: GQL.ShopSettingGroup.CsAiEnabled,
      csAiEnabled: { enabled: true, releaseChatAssignment: false },
    });
    expect(csAiEnabledGroup.toDefaultInput({ enabled: false, releaseChatAssignment: true })).toEqual({
      group: GQL.ShopSettingGroup.CsAiEnabled,
      csAiEnabled: { enabled: false, releaseChatAssignment: true },
    });
    expect(csAiEnabledGroup.toDefaultInput({ enabled: false, releaseChatAssignment: false }).csAiEnabled).toEqual({
      enabled: false,
      releaseChatAssignment: false,
    });
  });

  it("treats two values with the same switch as the same setting, whatever the release choice", () => {
    const same = csAiEnabledGroup.equal!;
    expect(same({ enabled: false, releaseChatAssignment: true }, { enabled: false, releaseChatAssignment: false })).toBe(true);
    expect(same({ enabled: true, releaseChatAssignment: false }, { enabled: false, releaseChatAssignment: false })).toBe(false);
  });

  it("asks for confirmation when, and only when, the switch is saved off", () => {
    const required = csAiEnabledGroup.saveConfirmation!.useIsRequired();
    expect(required({ enabled: false, releaseChatAssignment: false }, null)).toBe(true);
    expect(required({ enabled: false, releaseChatAssignment: false }, { enabled: true, releaseChatAssignment: false })).toBe(true);
    expect(required({ enabled: true, releaseChatAssignment: false }, { enabled: false, releaseChatAssignment: false })).toBe(false);
    // Already off: nothing is being turned off.
    expect(required({ enabled: false, releaseChatAssignment: false }, { enabled: false, releaseChatAssignment: false })).toBe(false);
  });

  it("describes the account state with the exceptions that hold the other state", () => {
    const account = { ...stamp, value: { enabled: true, releaseChatAssignment: false } };
    const rows = [
      row(true, GQL.ShopSettingSourceMode.Inherit),
      row(false, GQL.ShopSettingSourceMode.Own),
      row(true, GQL.ShopSettingSourceMode.Own),
    ];
    const describe = csAiEnabledGroup.describeAccountState!;
    expect(describe(account, rows, i18n.t.bind(i18n))).toBe("Account setting: On · Exceptions turned off: 1");
    expect(describe(account, rows.slice(0, 1), i18n.t.bind(i18n))).toBe("Account setting: On");
    expect(
      describe({ ...stamp, value: { enabled: false, releaseChatAssignment: false } }, rows, i18n.t.bind(i18n)),
    ).toBe("Account setting: Off · Exceptions turned on: 1");
    expect(csAiEnabledGroup.describeValue({ enabled: false, releaseChatAssignment: false }, i18n.t.bind(i18n))).toBe(
      "AI Customer Service: Off",
    );
  });
});

describe("writing one shop's own value", () => {
  it("gives every Customer Service group the services part of the shop update", () => {
    expect(csAiEnabledGroup.toShopServicesInput!({ enabled: true, releaseChatAssignment: true })).toEqual({
      customerService: { enabled: true },
    });
    expect(csAiEnabledGroup.toShopServicesInput!({ enabled: false, releaseChatAssignment: false })).toEqual({
      customerService: { enabled: false, releaseChatAssignment: false },
    });
    expect(csAiEnabledGroup.toShopServicesInput!({ enabled: false, releaseChatAssignment: true })).toEqual({
      customerService: { enabled: false, releaseChatAssignment: true },
    });
    expect(csBusinessPromptGroup.toShopServicesInput!("Be kind.")).toEqual({
      customerService: { businessPrompt: "Be kind." },
    });
    expect(
      csLogisticsRemindersGroup.toShopServicesInput!({ pickupReminderEnabled: true, deliveryFailureReminderEnabled: false }),
    ).toEqual({ customerService: { pickupReminderEnabled: true, deliveryFailureReminderEnabled: false } });
    expect(csMessageAutoTranslationGroup.toShopServicesInput!(GQL.CustomerServiceMessageAutoTranslation.All)).toEqual({
      customerService: { messageAutoTranslation: "ALL" },
    });
    expect(
      csEscalationRouteGroup.toShopServicesInput!({ escalationChannelId: "tg:bot", escalationRecipientId: "9" }),
    ).toEqual({ customerService: { escalationChannelId: "tg:bot", escalationRecipientId: "9" } });
    expect(csBadReviewFollowUpGroup.toShopServicesInput!(EMPTY_BAD_REVIEW_FOLLOW_UP)).toEqual({
      customerService: { reviewOptimization: csBadReviewFollowUpGroup.toDefaultInput(EMPTY_BAD_REVIEW_FOLLOW_UP).badReviewFollowUp },
    });
  });
});
