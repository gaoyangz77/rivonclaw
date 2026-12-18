import { types, type Instance } from "mobx-state-tree";
import * as GQL from "../generated/graphql.js";

/**
 * Account-level setting defaults and per-shop setting sources (ADR-139).
 *
 * Held as frozen plain values on purpose. A default is replaced as a whole whenever its
 * revision changes, and a shop's sources (a Panel-only property of the shop, see the Panel's
 * ShopModel) are replaced as a whole whenever the backend re-answers; neither is edited in place. Frozen
 * values keep every patch a single replace of one field, so an event-stream
 * patch (Desktop host) that arrives after the Panel has already applied the
 * same response never addresses a child path that no longer exists, and no
 * React code can end up holding a dead child node.
 */

/** An account default of a prompt group, as the backend reports it. */
export type ShopSettingTextDefaultValue = Omit<GQL.ShopSettingTextDefault, "__typename">;

/** An account default of the logistics reminders group. */
export type ShopSettingLogisticsRemindersDefaultValue = Omit<GQL.ShopSettingLogisticsRemindersDefault, "__typename">;

/** An account default of the close-out review request group (ADR-179). */
export type ShopSettingCloseOutReviewRequestDefaultValue = Omit<GQL.ShopSettingCloseOutReviewRequestDefault, "__typename">;

/** An account default of the unpaid-order reminders group (ADR-177). */
export type ShopSettingUnpaidOrderReachoutDefaultValue = Omit<GQL.ShopSettingUnpaidOrderReachoutDefault, "__typename">;

/** An account default of the message auto-translation group. */
export type ShopSettingMessageAutoTranslationDefaultValue = Omit<GQL.ShopSettingMessageAutoTranslationDefault, "__typename">;

/** An account default of the escalation route group. */
export type ShopSettingEscalationRouteDefaultValue = Omit<GQL.ShopSettingEscalationRouteDefault, "__typename">;

/** An account default of the bad-review follow-up group. */
export type ShopSettingBadReviewFollowUpDefaultValue = Omit<GQL.ShopSettingBadReviewFollowUpDefault, "__typename">;

/** An account default of the AI Customer Service switch (and whether turning it off also releases TikTok's chat assignment). */
export type ShopSettingCsAiEnabledDefaultValue = Omit<GQL.ShopSettingCsAiEnabledDefault, "__typename">;

/** An account default of the refund and return setting: the rules and who decides each kind of request (ADR-167). */
export type ShopSettingCsAfterSaleDefaultValue = Omit<GQL.ShopSettingCsAfterSaleDefault, "__typename">;

/** An account default of the AI Affiliate switch. */
export type ShopSettingAffiliateAiEnabledDefaultValue = Omit<
  GQL.ShopSettingAffiliateAiEnabledDefault,
  "__typename"
>;

/** An account default of the daily outreach limit, as the backend reports it. */
export type ShopSettingDailyOutreachLimitDefaultValue = Omit<
  GQL.ShopSettingDailyOutreachLimitDefault,
  "__typename"
>;

/** An account default of the decision thresholds, as the backend reports it. */
export type ShopSettingDecisionThresholdsDefaultValue = Omit<
  GQL.ShopSettingDecisionThresholdsDefault,
  "__typename"
>;

/** An account default of the Sample performance follow-up policy, as the backend reports it. */
export type ShopSettingSamplePerformanceFollowUpDefaultValue = Omit<
  GQL.ShopSettingSamplePerformanceFollowUpDefault,
  "__typename"
>;

/** One setting group of a shop: where its value comes from. */
export type ShopSettingSource = Omit<GQL.ShopSettingSourceView, "__typename">;

/**
 * The account's default of each setting group; a group without a default is null.
 * Only the groups the Panel can edit are modelled. A group joins this model together
 * with its editor and its query field.
 */
export const ShopSettingDefaultsModel = types.model("ShopSettingDefaults", {
  // `frozen` accepts undefined itself, so the null default is declared on it
  // (`maybeNull(frozen())` would leave an absent group undefined).
  affiliateAiEnabled: types.frozen<ShopSettingAffiliateAiEnabledDefaultValue | null>(null),
  affiliateBusinessPrompt: types.frozen<ShopSettingTextDefaultValue | null>(null),
  affiliateSampleReviewInstructions: types.frozen<ShopSettingTextDefaultValue | null>(null),
  affiliateDecisionThresholds: types.frozen<ShopSettingDecisionThresholdsDefaultValue | null>(null),
  affiliateDailyOutreachLimit: types.frozen<ShopSettingDailyOutreachLimitDefaultValue | null>(null),
  affiliateSamplePerformanceFollowUp:
    types.frozen<ShopSettingSamplePerformanceFollowUpDefaultValue | null>(null),
  csAiEnabled: types.frozen<ShopSettingCsAiEnabledDefaultValue | null>(null),
  csAfterSale: types.frozen<ShopSettingCsAfterSaleDefaultValue | null>(null),
  csBusinessPrompt: types.frozen<ShopSettingTextDefaultValue | null>(null),
  csLogisticsReminders: types.frozen<ShopSettingLogisticsRemindersDefaultValue | null>(null),
  csCloseOutReviewRequest: types.frozen<ShopSettingCloseOutReviewRequestDefaultValue | null>(null),
  csUnpaidOrderReachout: types.frozen<ShopSettingUnpaidOrderReachoutDefaultValue | null>(null),
  csMessageAutoTranslation: types.frozen<ShopSettingMessageAutoTranslationDefaultValue | null>(null),
  csEscalationRoute: types.frozen<ShopSettingEscalationRouteDefaultValue | null>(null),
  csBadReviewFollowUp: types.frozen<ShopSettingBadReviewFollowUpDefaultValue | null>(null),
});

export interface ShopSettingDefaults extends Instance<typeof ShopSettingDefaultsModel> {}

/**
 * A shop's source of a group. A shop with no recorded source is OWN: that is every shop
 * that exists before an account creates a default.
 */
export function shopSettingSourceOf(
  sources: readonly ShopSettingSource[] | null | undefined,
  group: GQL.ShopSettingGroup,
): ShopSettingSource {
  return (
    sources?.find((source) => source.group === group) ?? {
      group,
      mode: GQL.ShopSettingSourceMode.Own,
      appliedRevision: 0,
    }
  );
}
