import { types, type Instance } from "mobx-state-tree";

/**
 * Copilot credit plans (ADR-136): the account's plan, the credits of the current credit month,
 * the plan catalog and checkout quotes. Pure data props; the Panel's `CopilotPlanModel` adds the
 * actions. Enumerated values (plan ids, feature groups, categories) stay strings, as in the other
 * billing models, so a new backend value never breaks a snapshot.
 */

export const CopilotPlanSummaryModel = types.model("CopilotPlanSummary", {
  planId: types.string,
  featureGroup: types.string,
  features: types.array(types.string),
  monthlyCredits: types.number,
  subAccountLimit: types.integer,
  billingInterval: types.maybeNull(types.string),
  validUntil: types.maybeNull(types.string),
  provider: types.maybeNull(types.string),
});

export const CopilotCreditCategoryUsageModel = types.model("CopilotCreditCategoryUsage", {
  category: types.string,
  credits: types.number,
  count: types.integer,
});

export const CopilotCreditStatusModel = types.model("CopilotCreditStatus", {
  periodStart: types.string,
  periodEnd: types.string,
  allowanceCredits: types.number,
  usedCredits: types.number,
  remainingCredits: types.number,
  usageByCategory: types.array(CopilotCreditCategoryUsageModel),
});

export const CopilotSubAccountStatusModel = types.model("CopilotSubAccountStatus", {
  active: types.integer,
  limit: types.integer,
});

export const CopilotAccountCouponModel = types.model("CopilotAccountCoupon", {
  percentOfList: types.integer,
  validUntil: types.maybeNull(types.string),
  planIds: types.array(types.string),
});

export const CopilotPlanStatusModel = types.model("CopilotPlanStatus", {
  enabled: types.boolean,
  plan: CopilotPlanSummaryModel,
  credits: CopilotCreditStatusModel,
  subAccounts: CopilotSubAccountStatusModel,
  coupon: types.maybeNull(CopilotAccountCouponModel),
  /** Plan features switched on that the current plan does not include; the system does not run them. */
  pausedFeatures: types.optional(types.array(types.string), []),
  /** The plan that last covered the account when it no longer does (expired); null otherwise. */
  lapsedPlanId: types.maybeNull(types.string),
});

/** The list price of one level in one currency, in minor units (fen for CNY, cents for USD). */
export const CopilotPlanPriceModel = types.model("CopilotPlanPrice", {
  currency: types.string,
  monthlyPriceMinor: types.integer,
  annualPriceMinor: types.integer,
});

export const CopilotPlanCatalogEntryModel = types.model("CopilotPlanCatalogEntry", {
  planId: types.identifier,
  featureGroup: types.string,
  features: types.array(types.string),
  monthlyCredits: types.integer,
  subAccountLimit: types.integer,
  prices: types.array(CopilotPlanPriceModel),
});

export const CopilotPlanQuoteModel = types.model("CopilotPlanQuote", {
  kind: types.string,
  planId: types.string,
  interval: types.string,
  currency: types.string,
  listAmountMinor: types.integer,
  amountMinor: types.integer,
  /** Which discount set the price: NONE, ANNUAL (12 months for the price of 10) or COUPON. */
  discount: types.string,
  /** The coupon's percentage of list; present when `discount` is COUPON. */
  couponPercentOfList: types.maybeNull(types.integer),
  couponId: types.maybeNull(types.string),
  periodStart: types.string,
  periodEnd: types.string,
});

export interface CopilotPlanStatus extends Instance<typeof CopilotPlanStatusModel> {}
export interface CopilotPlanCatalogEntry extends Instance<typeof CopilotPlanCatalogEntryModel> {}
export interface CopilotPlanQuote extends Instance<typeof CopilotPlanQuoteModel> {}
