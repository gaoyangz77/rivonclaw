import {
  checkoutInterval,
  offeredCheckout,
  planRowOffer,
  type CopilotCheckoutKind,
  type CopilotCurrency,
  type CopilotInterval,
  type PlanRowOffer,
} from "../../lib/copilot-plan.js";

/** Plain-value views of the plan table, computed during render from the store (never kept in state). */

interface CatalogEntryLike {
  planId: string;
  featureGroup: string;
  monthlyCredits: number;
  subAccountLimit: number;
  prices: ReadonlyArray<{ currency: string; monthlyPriceMinor: number; annualPriceMinor: number }>;
}

interface PlanStatusLike {
  plan: { planId: string; billingInterval?: string | null };
}

interface QuoteLike {
  kind: string;
  amountMinor: number;
}

export interface PlanRowView {
  planId: string;
  featureGroup: string;
  monthlyCredits: number;
  subAccountLimit: number;
  /** The list prices in the currency the table shows. */
  monthlyPriceMinor: number;
  annualPriceMinor: number;
  offer: PlanRowOffer;
  /** The checkout this row offers, in the interval it would be paid in; null when it offers none. */
  checkout: { kind: CopilotCheckoutKind; interval: CopilotInterval } | null;
  /** The stored quote for that checkout, when it has arrived. */
  quote: { kind: string; amountMinor: number } | null;
}

function priceIn(entry: CatalogEntryLike, currency: CopilotCurrency) {
  const price = entry.prices.find((candidate) => candidate.currency === currency);
  if (!price) throw new Error(`Plan ${entry.planId} has no ${currency} price`);
  return price;
}

/** The catalog from the cheapest level up, each row priced in `currency` with what the account may do with it. */
export function buildPlanRows(
  catalog: readonly CatalogEntryLike[],
  status: PlanStatusLike,
  selectedInterval: CopilotInterval,
  currency: CopilotCurrency,
  quoteFor: (planId: string, interval: CopilotInterval) => QuoteLike | null,
): PlanRowView[] {
  const sorted = [...catalog]
    .map((entry) => ({ entry, price: priceIn(entry, currency) }))
    .sort((a, b) => a.price.monthlyPriceMinor - b.price.monthlyPriceMinor);
  const current = sorted.find(({ entry }) => entry.planId === status.plan.planId) ?? null;
  return sorted.map(({ entry, price }) => {
    const offer = planRowOffer({
      currentPlanId: status.plan.planId,
      currentMonthlyPriceMinor: current?.price.monthlyPriceMinor ?? null,
      rowPlanId: entry.planId,
      rowMonthlyPriceMinor: price.monthlyPriceMinor,
    });
    const kind = offeredCheckout(offer);
    const interval = kind
      ? checkoutInterval(kind, selectedInterval, status.plan.billingInterval)
      : null;
    const quote = interval ? quoteFor(entry.planId, interval) : null;
    return {
      planId: entry.planId,
      featureGroup: entry.featureGroup,
      monthlyCredits: entry.monthlyCredits,
      subAccountLimit: entry.subAccountLimit,
      monthlyPriceMinor: price.monthlyPriceMinor,
      annualPriceMinor: price.annualPriceMinor,
      offer,
      checkout: kind && interval ? { kind, interval } : null,
      quote: quote ? { kind: quote.kind, amountMinor: quote.amountMinor } : null,
    };
  });
}

/** Whether any row of the table can be bought now (an account on the top level cannot upgrade). */
export function canUpgrade(rows: readonly PlanRowView[]): boolean {
  return rows.some((row) => row.offer.state === "purchasable");
}

/** A purchase picked in the plan table: only the plan and the kind, so the dialog reads everything else live. */
export interface CheckoutTarget {
  planId: string;
  kind: CopilotCheckoutKind;
}
