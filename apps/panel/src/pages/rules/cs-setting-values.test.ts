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
  describeUnpaidOrderReachout,
  isCompleteEscalationRoute,
  isValidBadReviewFollowUp,
  type BadReviewFollowUpValue,
  type UnpaidOrderReachoutValue,
} from "./cs-setting-values.js";
import {
  csAiEnabledGroup,
  csBadReviewFollowUpGroup,
  csBusinessPromptGroup,
  csEscalationRouteGroup,
  csLogisticsRemindersGroup,
  csMessageAutoTranslationGroup,
  csUnpaidOrderReachoutGroup,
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

// ---------------------------------------------------------------------------------------------
// Unpaid-order reminders (ADR-177)

const DE_REMINDER =
  "Hallo, ich sehe, dass Ihre Bestellung {{order_id}} mit {{product_count}} Artikel(n) noch unbezahlt ist. Wenn es beim Checkout oder Bezahlen ein Problem gab oder Sie noch Fragen zum Produkt haben, helfe ich gern.";
const FR_REMINDER =
  "Bonjour, j’ai remarqué que votre commande {{order_id}} avec {{product_count}} article(s) n’est pas encore payée. Si vous avez eu un souci au paiement, ou si vous avez encore des questions sur le produit, je peux vous aider.";

function unpaidShop(enabled: boolean, stages: Array<{ enabled?: boolean; delayMinutes: number; messageTemplate: string }>) {
  return shopWith({
    unpaidOrderReachoutEnabled: enabled,
    unpaidOrderReachoutStages: stages.map((stage, index) => ({ id: `s${index}`, enabled: true, ...stage })),
  });
}

describe("unpaid-order reminders", () => {
  const group = csUnpaidOrderReachoutGroup;

  it("is a group with an account setting that a shop follows or owns", () => {
    expect(group.group).toBe(GQL.ShopSettingGroup.CsUnpaidOrderReachout);
    expect(group.modes).toEqual([GQL.ShopSettingSourceMode.Inherit, GQL.ShopSettingSourceMode.Own]);
    expect(group.emptyValue).toEqual({ enabled: false, stages: [] });
    expect(group.isEmptyValue(group.emptyValue)).toBe(false);
  });

  it("reads a shop the way the backend does: enabled stages by delay, the system wording of any market as null", () => {
    const custom = group.readShopValue(unpaidShop(true, [{ delayMinutes: 3, messageTemplate: "Bonjour, quelque chose de nouveau" }]));
    expect(custom).toEqual({ enabled: true, stages: [{ delayMinutes: 3, messageTemplate: "Bonjour, quelque chose de nouveau" }] });

    const de = group.readShopValue(
      unpaidShop(true, [
        { delayMinutes: 60, messageTemplate: `  ${DE_REMINDER} ` },
        { delayMinutes: 3, messageTemplate: "" },
        { delayMinutes: 10, enabled: false, messageTemplate: "dormant" },
      ]),
    );
    expect(de).toEqual({
      enabled: true,
      stages: [
        { delayMinutes: 3, messageTemplate: null },
        { delayMinutes: 60, messageTemplate: null },
      ],
    });
    expect(group.readShopValue(unpaidShop(false, [{ delayMinutes: 3, messageTemplate: "x" }]))).toEqual({
      enabled: false,
      stages: [],
    });
    expect(group.readShopValue(shopWith(null))).toEqual({ enabled: false, stages: [] });
  });

  it("treats an FR shop and a DE shop that both use the system wording as the same setting", () => {
    const fr = group.readShopValue(unpaidShop(true, [{ delayMinutes: 3, messageTemplate: FR_REMINDER }]));
    const de = group.readShopValue(unpaidShop(true, [{ delayMinutes: 3, messageTemplate: DE_REMINDER }]));
    expect(fr.stages[0]!.messageTemplate).toBeNull();
    expect(group.equal!(fr, de)).toBe(true);
  });

  it("tells custom wording apart, and ignores the stages of a switch that is off", () => {
    const system = { enabled: true, stages: [{ delayMinutes: 3, messageTemplate: null }] };
    const custom = { enabled: true, stages: [{ delayMinutes: 3, messageTemplate: "Hello there" }] };
    const otherCustom = { enabled: true, stages: [{ delayMinutes: 3, messageTemplate: "Hello you" }] };
    const later = { enabled: true, stages: [{ delayMinutes: 30, messageTemplate: null }] };
    expect(group.equal!(system, custom)).toBe(false);
    expect(group.equal!(custom, { ...custom, stages: [{ delayMinutes: 3, messageTemplate: " Hello there " }] })).toBe(true);
    expect(group.equal!(custom, otherCustom)).toBe(false);
    expect(group.equal!(system, later)).toBe(false);
    expect(group.equal!({ enabled: false, stages: system.stages }, { enabled: false, stages: later.stages })).toBe(true);
    expect(group.equal!({ enabled: false, stages: [] }, system)).toBe(false);
    // The order the seller entered them in does not matter, and custom text left blank is not the system wording yet.
    const two = [
      { delayMinutes: 5, messageTemplate: null },
      { delayMinutes: 50, messageTemplate: "Late" },
    ];
    expect(group.equal!({ enabled: true, stages: two }, { enabled: true, stages: [...two].reverse() })).toBe(true);
    expect(group.equal!(system, { enabled: true, stages: [{ delayMinutes: 3, messageTemplate: "" }] })).toBe(false);
    // The system wording of another market, typed in, is still the system wording.
    expect(group.equal!(system, { enabled: true, stages: [{ delayMinutes: 3, messageTemplate: FR_REMINDER }] })).toBe(true);
  });

  it("sends the account setting as ordered, trimmed stages and none while off", () => {
    const stages = [
      { delayMinutes: 60, messageTemplate: " Custom " },
      { delayMinutes: 3, messageTemplate: null },
    ];
    expect(group.toDefaultInput({ enabled: true, stages })).toEqual({
      group: GQL.ShopSettingGroup.CsUnpaidOrderReachout,
      unpaidOrderReachout: {
        enabled: true,
        stages: [
          { delayMinutes: 3, messageTemplate: null },
          { delayMinutes: 60, messageTemplate: "Custom" },
        ],
      },
    });
    expect(group.toDefaultInput({ enabled: false, stages })).toEqual({
      group: GQL.ShopSettingGroup.CsUnpaidOrderReachout,
      unpaidOrderReachout: { enabled: false, stages: [] },
    });
  });

  it("writes a shop's own value as the switch and stages with blank system wording and no ids; off writes only the switch", () => {
    expect(
      group.toShopServicesInput!({
        enabled: true,
        stages: [
          { delayMinutes: 60, messageTemplate: "Custom" },
          { delayMinutes: 3, messageTemplate: null },
        ],
      }),
    ).toEqual({
      customerService: {
        unpaidOrderReachoutEnabled: true,
        unpaidOrderReachoutStages: [
          { enabled: true, delayMinutes: 3, messageTemplate: "" },
          { enabled: true, delayMinutes: 60, messageTemplate: "Custom" },
        ],
      },
    });
    expect(group.toShopServicesInput!({ enabled: false, stages: [{ delayMinutes: 3, messageTemplate: null }] })).toEqual({
      customerService: { unpaidOrderReachoutEnabled: false },
    });
  });

  it("reads the account setting back as plain values, null wording included", () => {
    const defaults = {
      csUnpaidOrderReachout: {
        ...stamp,
        value: {
          __typename: "ShopSettingUnpaidOrderReachout",
          enabled: true,
          stages: [{ __typename: "ShopSettingUnpaidOrderReachoutStage", delayMinutes: 3, messageTemplate: null }],
        },
      },
    } as unknown as ShopSettingDefaults;
    expect(group.readAccountSetting(defaults)).toEqual({
      ...stamp,
      value: { enabled: true, stages: [{ delayMinutes: 3, messageTemplate: null }] },
    });
    expect(group.readAccountSetting(null)).toBeNull();
  });

  it("explains each limit the backend enforces, and checks nothing while off", () => {
    const t = i18n.t.bind(i18n);
    const on = (stages: UnpaidOrderReachoutValue["stages"]) => group.validate!({ enabled: true, stages }, t, NO_CONTEXT);
    const stage = (delayMinutes: number, messageTemplate: string | null = null) => ({ delayMinutes, messageTemplate });
    expect(on([stage(3)])).toBeNull();
    expect(group.validate!({ enabled: false, stages: [] }, t, NO_CONTEXT)).toBeNull();
    expect(on([])).toBe("Add at least one reminder, or turn reminders off.");
    expect(on([stage(1), stage(2), stage(3), stage(4)])).toBe("Use at most 3 reminders.");
    expect(on([stage(0)])).toBe("Each delay must be a whole number of minutes from 1 to 2879.");
    expect(on([stage(2880)])).toBe("Each delay must be a whole number of minutes from 1 to 2879.");
    expect(on([stage(Number.NaN)])).toBe("Each delay must be a whole number of minutes from 1 to 2879.");
    expect(on([stage(1.5)])).toBe("Each delay must be a whole number of minutes from 1 to 2879.");
    expect(on([stage(5), stage(5)])).toBe("Two reminders can't go out at the same time. Give each a different delay.");
    expect(on([stage(5, "  ")])).toBe("Write the custom wording, or switch back to the system wording.");
  });

  it("describes the value for the list", () => {
    const t = i18n.t.bind(i18n);
    expect(describeUnpaidOrderReachout({ enabled: false, stages: [] }, t)).toBe("Off");
    expect(describeUnpaidOrderReachout({ enabled: true, stages: [{ delayMinutes: 3, messageTemplate: null }, { delayMinutes: 9, messageTemplate: null }] }, t)).toBe(
      "On · 2 reminder(s)",
    );
  });
});
