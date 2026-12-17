/**
 * Copilot credit plan rules the Panel shows (ADR-136), as pure functions over plain values so the
 * billing page, the quota banner and the tests share one reading of the rules. The backend stays
 * the authority: every price comes from its quote, and a purchase the rules below would not offer
 * is refused there too.
 */

export type CopilotInterval = "MONTH" | "YEAR";

/** The currencies a plan is sold in: CNY (fen) paid by scanning a code, USD (cents) paid by card. */
export type CopilotCurrency = "CNY" | "USD";

export const COPILOT_CURRENCIES: readonly CopilotCurrency[] = ["CNY", "USD"];

/** What starting a plan checkout needs; the card checkout (USD) also needs the pages it returns to. */
export interface CopilotPlanCheckoutInput {
  planId: string;
  interval: CopilotInterval;
  currency: CopilotCurrency;
  successUrl?: string;
  cancelUrl?: string;
}

/** The currency a subscription was paid in, from the provider that took the payment; null when it carries none (assigned, Free). */
export function subscriptionCurrency(provider: string | null | undefined): CopilotCurrency | null {
  if (provider === "LAKALA") return "CNY";
  if (provider === "STRIPE") return "USD";
  return null;
}

/** The currency the plan table starts in: the paid subscription's own, else the language's (Chinese sells in CNY). */
export function defaultCopilotCurrency(
  provider: string | null | undefined,
  locale: string,
): CopilotCurrency {
  return subscriptionCurrency(provider) ?? (locale.toLowerCase().startsWith("zh") ? "CNY" : "USD");
}

export const COPILOT_FREE_PLAN_ID = "COPILOT_FREE";
export const COPILOT_ENTERPRISE_PLAN_ID = "COPILOT_ENTERPRISE";
/** The 14-day trial of every feature an operator starts (ADR-178); it is bought over like Free, never renewed. */
export const COPILOT_ENTERPRISE_TRIAL_PLAN_ID = "COPILOT_ENTERPRISE_TRIAL";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days left until `validUntil` (an ISO time), counting a started day; never below 1 while the period still runs. */
export function trialDaysLeft(validUntil: string, now: number): number {
  return Math.max(1, Math.ceil((Date.parse(validUntil) - now) / DAY_MS));
}

/** Remaining credits at or below this share of the allowance raise the low-credits warning. */
export const LOW_CREDITS_REMAINING_FRACTION = 0.1;

// ── Plan rows ───────────────────────────────────────────────────────────────────────────────────

export type CopilotCheckoutKind = "START" | "RENEWAL" | "UPGRADE";

/**
 * What a catalog row offers the account:
 * - `current`: the account's plan; `checkout` is RENEWAL while a paid period runs, absent on Free and on a trial.
 * - `purchasable`: a level the account can pay for now (START from Free, UPGRADE inside a paid period).
 * - `later`: a lower level than the paid plan; buyable only after the period ends (the account is then on Free).
 * - `contract`: the account is on an Enterprise contract; its plan changes through our team.
 */
export type PlanRowOffer =
  | { state: "current"; checkout: "RENEWAL" | null }
  | { state: "purchasable"; checkout: "START" | "UPGRADE" }
  | { state: "later" }
  | { state: "contract" };

export interface PlanRowFacts {
  currentPlanId: string;
  /** The current plan's catalog price; null for a plan the catalog does not list (Enterprise). */
  currentMonthlyPriceMinor: number | null;
  rowPlanId: string;
  rowMonthlyPriceMinor: number;
}

export function planRowOffer(facts: PlanRowFacts): PlanRowOffer {
  if (facts.currentPlanId === COPILOT_ENTERPRISE_PLAN_ID) return { state: "contract" };
  // A trial offers every level exactly as Free does (ADR-178 §3): the purchase replaces it.
  const onFree =
    facts.currentPlanId === COPILOT_FREE_PLAN_ID ||
    facts.currentPlanId === COPILOT_ENTERPRISE_TRIAL_PLAN_ID;
  if (facts.rowPlanId === facts.currentPlanId) {
    return { state: "current", checkout: onFree ? null : "RENEWAL" };
  }
  // Free is the state of an account without a paid period; it is never bought.
  if (facts.rowPlanId === COPILOT_FREE_PLAN_ID) return { state: "later" };
  if (onFree) return { state: "purchasable", checkout: "START" };
  if (facts.currentMonthlyPriceMinor === null) {
    throw new Error(`Plan ${facts.currentPlanId} is not in the plan catalog`);
  }
  return facts.rowMonthlyPriceMinor > facts.currentMonthlyPriceMinor
    ? { state: "purchasable", checkout: "UPGRADE" }
    : { state: "later" };
}

/** The checkout kind a row offers, or null when it offers none. */
export function offeredCheckout(offer: PlanRowOffer): CopilotCheckoutKind | null {
  if (offer.state === "purchasable") return offer.checkout;
  if (offer.state === "current") return offer.checkout;
  return null;
}

/**
 * The interval a checkout is quoted and paid in. An upgrade keeps the subscription's interval (the
 * backend refuses another); a first purchase or a renewal uses the interval the seller picked. An
 * assigned plan without an interval is priced as monthly.
 */
export function checkoutInterval(
  kind: CopilotCheckoutKind,
  selected: CopilotInterval,
  currentInterval: string | null | undefined,
): CopilotInterval {
  if (kind !== "UPGRADE") return selected;
  return currentInterval === "YEAR" ? "YEAR" : "MONTH";
}

// ── Credits ─────────────────────────────────────────────────────────────────────────────────────

export type CreditLevel = "ok" | "low" | "exhausted";

export interface CreditAmounts {
  allowanceCredits: number;
  remainingCredits: number;
}

/** Remaining at zero (or below, after a run that finished past it) is exhausted; a tenth left is low. */
export function creditLevel(credits: CreditAmounts): CreditLevel {
  if (credits.remainingCredits <= 0) return "exhausted";
  if (
    credits.allowanceCredits > 0 &&
    credits.remainingCredits / credits.allowanceCredits <= LOW_CREDITS_REMAINING_FRACTION
  ) {
    return "low";
  }
  return "ok";
}

export type CreditBucket = "customerService" | "affiliate" | "other";

export const CREDIT_BUCKETS: readonly CreditBucket[] = ["customerService", "affiliate", "other"];

/** The three groups the page shows: Customer Service runs, Affiliate runs, and everything else. */
export function creditBucket(category: string): CreditBucket {
  if (category === "CS_RUN") return "customerService";
  if (category === "AFFILIATE_RUN") return "affiliate";
  return "other";
}

export function creditsByBucket(
  usageByCategory: ReadonlyArray<{ category: string; credits: number }>,
): Record<CreditBucket, number> {
  const totals: Record<CreditBucket, number> = { customerService: 0, affiliate: 0, other: 0 };
  for (const row of usageByCategory) totals[creditBucket(row.category)] += row.credits;
  return totals;
}

// ── Formatting ──────────────────────────────────────────────────────────────────────────────────

export function formatCredits(credits: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(credits);
}

/**
 * An amount in minor units (fen, cents) in its currency; whole amounts show without decimals,
 * unless `alwaysDecimals` keeps the cents so a column of amounts lines up.
 */
export function formatMoneyMinor(
  amountMinor: number,
  currency: string,
  locale: string,
  options: { alwaysDecimals?: boolean } = {},
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: amountMinor % 100 === 0 && !options.alwaysDecimals ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountMinor / 100);
}
