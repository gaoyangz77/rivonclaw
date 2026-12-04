import {
  checkoutInterval,
  offeredCheckout,
  planRowOffer,
  type CopilotCheckoutKind,
  type CopilotInterval,
  type PlanRowOffer,
} from "../../lib/copilot-plan.js";

/** Plain-value views of the plan table, computed during render from the store (never kept in state). */

interface CatalogEntryLike {
  planId: string;
  featureGroup: string;
  monthlyCredits: number;
  subAccountLimit: number;
  monthlyPriceMinor: number;
  annualPriceMinor: number;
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
  monthlyPriceMinor: number;
  annualPriceMinor: number;
  offer: PlanRowOffer;
  /** The checkout this row offers, in the interval it would be paid in; null when it offers none. */
  checkout: { kind: CopilotCheckoutKind; interval: CopilotInterval } | null;
  /** The stored quote for that checkout, when it has arrived. */
  quote: { kind: string; amountMinor: number } | null;
}

/** The catalog from the cheapest level up, each row with what the account may do with it. */
export function buildPlanRows(
  catalog: readonly CatalogEntryLike[],
  status: PlanStatusLike,
  selectedInterval: CopilotInterval,
  quoteFor: (planId: string, interval: CopilotInterval) => QuoteLike | null,
): PlanRowView[] {
  const sorted = [...catalog].sort((a, b) => a.monthlyPriceMinor - b.monthlyPriceMinor);
  const current = sorted.find((entry) => entry.planId === status.plan.planId) ?? null;
  return sorted.map((entry) => {
    const offer = planRowOffer({
      currentPlanId: status.plan.planId,
      currentMonthlyPriceMinor: current?.monthlyPriceMinor ?? null,
      rowPlanId: entry.planId,
      rowMonthlyPriceMinor: entry.monthlyPriceMinor,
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
      monthlyPriceMinor: entry.monthlyPriceMinor,
      annualPriceMinor: entry.annualPriceMinor,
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
