import type { TFunction } from "i18next";
import { GQL } from "@rivonclaw/core";
import type { TkBadgeTone } from "../../components/design-system/index.js";
import { formatMoneyMinor } from "../../lib/copilot-plan.js";

/** How far ahead "ending soon" looks (ADR-153; the backend counts the same window). */
export const ENDING_SOON_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

/** The customer's current step, from first to last. */
export const PROGRESS_STEPS = [
  GQL.AgentCustomerProgress.SignedUp,
  GQL.AgentCustomerProgress.ShopConnected,
  GQL.AgentCustomerProgress.AiOn,
  GQL.AgentCustomerProgress.Paid,
] as const;

export const PROGRESS_TONE: Record<GQL.AgentCustomerProgress, TkBadgeTone> = {
  SIGNED_UP: "neutral",
  SHOP_CONNECTED: "info",
  AI_ON: "accent",
  PAID: "success",
};

export const PROGRESS_KEY: Record<GQL.AgentCustomerProgress, string> = {
  SIGNED_UP: "signedUp",
  SHOP_CONNECTED: "shopConnected",
  AI_ON: "aiOn",
  PAID: "paid",
};

/**
 * The stat row counts customers who reached a step, so each step includes the steps after it: the
 * backend counts every customer once, at the step they are on now.
 */
export function reachedCounts(counts: GQL.AgentCustomerCounts): Record<GQL.AgentCustomerProgress, number> {
  return {
    PAID: counts.paid,
    AI_ON: counts.aiOn + counts.paid,
    SHOP_CONNECTED: counts.shopConnected + counts.aiOn + counts.paid,
    SIGNED_UP: counts.signedUp + counts.shopConnected + counts.aiOn + counts.paid,
  };
}

/** How many customers the agent has invited, whatever filter the list is showing. */
export function customerTotal(counts: GQL.AgentCustomerCounts): number {
  return counts.signedUp + counts.shopConnected + counts.aiOn + counts.paid;
}

export type PlanEnd =
  /** The customer never bought a plan, or the plan has no end. */
  | { kind: "none" }
  | { kind: "later" }
  | { kind: "soon"; days: number }
  | { kind: "ended" };

/**
 * Where a customer's subscription stands. The plan fields stay set after a plan ends
 * (`planActive` false), so an end date in the past on an inactive plan is "ended".
 */
export function planEnd(
  row: Pick<GQL.AgentCustomerRow, "planActive" | "currentPeriodEnd">,
  now: number,
): PlanEnd {
  if (!row.currentPeriodEnd) return { kind: "none" };
  if (!row.planActive) return { kind: "ended" };
  const days = Math.ceil((Date.parse(row.currentPeriodEnd) - now) / DAY_MS);
  return days <= ENDING_SOON_DAYS ? { kind: "soon", days: Math.max(days, 0) } : { kind: "later" };
}

/** What the customer pays now: the latest plan payment, while the plan still covers the account. */
export function currentPrice(
  row: Pick<
    GQL.AgentCustomerRow,
    | "planActive"
    | "billingInterval"
    | "lastPaidAmountMinor"
    | "lastListAmountMinor"
    | "lastPaymentCurrency"
  >,
): { paidMinor: number; listMinor: number | null; currency: GQL.Currency; interval: GQL.BillingInterval } | null {
  if (
    !row.planActive ||
    row.lastPaidAmountMinor == null ||
    !row.lastPaymentCurrency ||
    !row.billingInterval
  ) {
    return null;
  }
  return {
    paidMinor: row.lastPaidAmountMinor,
    // Shown as a second line only when it differs from what was paid (a coupon, the yearly rate).
    listMinor:
      row.lastListAmountMinor != null && row.lastListAmountMinor !== row.lastPaidAmountMinor
        ? row.lastListAmountMinor
        : null,
    currency: row.lastPaymentCurrency,
    interval: row.billingInterval,
  };
}

/** Money with the cents always shown, so a column of amounts lines up; a negative uses a true minus. */
export function formatPartnerMoney(amountMinor: number, currency: string, locale: string): string {
  const text = formatMoneyMinor(Math.abs(amountMinor), currency, locale, { alwaysDecimals: true });
  return amountMinor < 0 ? `−${text}` : text;
}

/** 2000 basis points read as "20%". */
export function formatRate(rateBps: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(
    rateBps / 10000,
  );
}

/** The label a customer goes by: the agent's own name for them, else the account's. */
export function customerLabel(
  row: Pick<GQL.AgentCustomerRow, "alias" | "accountName" | "maskedContact">,
): string {
  return row.alias || row.accountName || row.maskedContact || "";
}

/** The second line under a customer's name: the account name, when an alias hides it, and the masked contact. */
export function customerSubline(
  row: Pick<GQL.AgentCustomerRow, "alias" | "accountName" | "maskedContact">,
): string {
  const parts = row.alias ? [row.accountName, row.maskedContact] : [row.maskedContact];
  return parts.filter(Boolean).join(" · ");
}

/** The longest name the backend keeps for a customer (its own limit; a longer one is refused). */
export const ALIAS_MAX_LENGTH = 60;

/** "L2 · Yearly": the plan's catalog name and how it is billed. */
export function planLabel(
  t: TFunction,
  planId: GQL.BillingPlanId | null | undefined,
  interval: GQL.BillingInterval | null | undefined,
): string {
  const name = planId ? t(`copilotPlan.plans.${planId}`) : t("partner.plan.free");
  if (!planId || !interval) return name;
  const billed = interval === GQL.BillingInterval.Year ? t("partner.plan.yearly") : t("partner.plan.monthly");
  return `${name} · ${billed}`;
}
