import { useEffect, useState } from "react";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { CopilotCurrency, CopilotInterval } from "../../../lib/copilot-plan.js";

interface PlanTableKey {
  planId: string;
  validUntil: string | null;
  billingInterval: string | null;
}

/**
 * Loads what the plan table needs once credit plans are on: the catalog, and a quote for every
 * row that offers a checkout, requested again when the interval picked, the currency shown or the account's plan
 * changes. `error` is the message of the last failed load, or null.
 */
export function useCopilotPlanTable(
  selectedInterval: CopilotInterval,
  currency: CopilotCurrency,
  key: PlanTableKey,
  catalogSize: number,
): { error: string | null } {
  const entityStore = useEntityStore();
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [quotesError, setQuotesError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    entityStore.copilotPlan.refreshCatalog().then(
      () => {
        if (!cancelled) setCatalogError(null);
      },
      (err: unknown) => {
        if (!cancelled) setCatalogError(err instanceof Error ? err.message : String(err));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [entityStore]);

  const { planId, validUntil, billingInterval } = key;
  useEffect(() => {
    if (catalogSize === 0) return;
    let cancelled = false;
    entityStore.copilotPlan.refreshQuotes(selectedInterval, currency).then(
      () => {
        if (!cancelled) setQuotesError(null);
      },
      (err: unknown) => {
        if (!cancelled) setQuotesError(err instanceof Error ? err.message : String(err));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [entityStore, selectedInterval, currency, catalogSize, planId, validUntil, billingInterval]);

  return { error: catalogError ?? quotesError };
}
