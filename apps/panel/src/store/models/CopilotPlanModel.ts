import { applySnapshot, flow, getEnv, getRoot, types } from "mobx-state-tree";
import {
  CopilotPlanCatalogEntryModel,
  CopilotPlanQuoteModel,
  CopilotPlanStatusModel,
  sanitizeForMst,
} from "@rivonclaw/core/models";
import {
  COPILOT_PLAN_CATALOG_QUERY,
  COPILOT_PLAN_QUOTE_QUERY,
  COPILOT_PLAN_STATUS_QUERY,
} from "../../api/copilot-plan-queries.js";
import {
  checkoutInterval,
  offeredCheckout,
  planRowOffer,
  type CopilotCurrency,
  type CopilotInterval,
} from "../../lib/copilot-plan.js";
import type { PanelStoreEnv } from "../types.js";

interface PanelRootForPlans {
  currentUser: { userId: string } | null;
  categorySession: number;
}

/**
 * The account's Copilot credit plan (ADR-136): status with this month's credits, the plan
 * catalog, and the checkout quotes the plan table shows.
 *
 * Panel-only state. Neither host's GraphQL ingestion knows these documents, so every action
 * writes its result here itself, in the same action that fetched it; the Desktop host's SSE
 * stream carries nothing of this model, and a snapshot from it resets the model to empty until
 * the next refresh.
 *
 * Checkout (a payment) lives on the root with the other billing payments: see
 * `startCopilotPlanCheckout` in entity-store.ts.
 */
export const CopilotPlanModel = types
  .model("CopilotPlan", {
    /** The signed-in account the loaded data belongs to; data of another account is never shown. */
    accountId: types.maybeNull(types.string),
    status: types.maybeNull(CopilotPlanStatusModel),
    catalog: types.optional(types.array(CopilotPlanCatalogEntryModel), []),
    quotes: types.optional(types.array(CopilotPlanQuoteModel), []),
  })
  .views((self) => ({
    /** The status of the signed-in account, or null while it is not loaded. */
    get accountStatus() {
      const userId = (getRoot(self) as unknown as PanelRootForPlans).currentUser?.userId;
      return userId && self.accountId === userId ? self.status : null;
    },
  }))
  .views((self) => ({
    /** `null` until the status is known; then whether credit plans are on sale. */
    get enabled(): boolean | null {
      return self.accountStatus?.enabled ?? null;
    },
    /** The list price of a level in one currency, or null when the catalog has none. */
    priceFor(planId: string, currency: CopilotCurrency) {
      const entry = self.catalog.find((candidate) => candidate.planId === planId);
      return entry?.prices.find((price) => price.currency === currency) ?? null;
    },
    quoteFor(planId: string, interval: CopilotInterval, currency: CopilotCurrency) {
      return (
        self.quotes.find(
          (quote) =>
            quote.planId === planId && quote.interval === interval && quote.currency === currency,
        ) ?? null
      );
    },
  }))
  .actions((self) => {
    const client = () => getEnv<PanelStoreEnv>(self).apolloClient;
    const root = () => getRoot(self) as unknown as PanelRootForPlans;
    // Only the newest quote request may write: a slower, older one belongs to a choice already left.
    let quoteRequest = 0;

    /** The signed-in account and session a request starts in, to drop its answer if either changes. */
    function requestScope() {
      const { currentUser, categorySession } = root();
      return currentUser ? { userId: currentUser.userId, session: categorySession } : null;
    }
    function isCurrent(scope: { userId: string; session: number }): boolean {
      const { currentUser, categorySession } = root();
      return categorySession === scope.session && currentUser?.userId === scope.userId;
    }

    return {
      clear() {
        quoteRequest += 1;
        self.accountId = null;
        self.status = null;
        applySnapshot(self.catalog, []);
        applySnapshot(self.quotes, []);
      },

      refreshStatus: flow(function* () {
        const scope = requestScope();
        if (!scope) return;
        const result = yield client().query({
          query: COPILOT_PLAN_STATUS_QUERY,
          fetchPolicy: "network-only",
        });
        if (!isCurrent(scope)) return;
        const status = result.data?.copilotPlanStatus;
        if (!status) throw new Error("copilotPlanStatus query returned no status");
        const previous = self.accountId === scope.userId ? self.status : null;
        const next = sanitizeForMst(status) as typeof self.status;
        // A paid plan that moved (bought, upgraded, renewed, lapsed) makes the quotes stale.
        if (
          !previous ||
          previous.plan.planId !== next!.plan.planId ||
          (previous.plan.validUntil ?? null) !== (next!.plan.validUntil ?? null)
        ) {
          quoteRequest += 1;
          applySnapshot(self.quotes, []);
        }
        self.accountId = scope.userId;
        self.status = next as never;
      }),

      refreshCatalog: flow(function* () {
        const scope = requestScope();
        if (!scope) return;
        const result = yield client().query({
          query: COPILOT_PLAN_CATALOG_QUERY,
          fetchPolicy: "network-only",
        });
        if (!isCurrent(scope)) return;
        const catalog = result.data?.copilotPlanCatalog;
        if (!catalog) throw new Error("copilotPlanCatalog query returned no catalog");
        applySnapshot(self.catalog, sanitizeForMst(catalog) as never);
      }),

      /**
       * Quote every row that offers a checkout, in the interval it would be paid in, and replace
       * the stored quotes with the answers. `selected` is the interval the seller picked and
       * `currency` the currency the table shows.
       */
      refreshQuotes: flow(function* (selected: CopilotInterval, currency: CopilotCurrency) {
        const scope = requestScope();
        const status = self.accountStatus;
        if (!scope || !status?.enabled || self.catalog.length === 0) return;
        const currentMonthly = self.priceFor(status.plan.planId, currency)?.monthlyPriceMinor ?? null;
        const requests: Array<{ planId: string; interval: CopilotInterval; currency: CopilotCurrency }> =
          [];
        for (const entry of self.catalog) {
          const price = self.priceFor(entry.planId, currency);
          if (!price) throw new Error(`Plan ${entry.planId} has no ${currency} price`);
          const kind = offeredCheckout(
            planRowOffer({
              currentPlanId: status.plan.planId,
              currentMonthlyPriceMinor: currentMonthly,
              rowPlanId: entry.planId,
              rowMonthlyPriceMinor: price.monthlyPriceMinor,
            }),
          );
          if (kind) {
            requests.push({
              planId: entry.planId,
              interval: checkoutInterval(kind, selected, status.plan.billingInterval),
              currency,
            });
          }
        }
        const mine = ++quoteRequest;
        const results: Array<{ data?: { copilotPlanQuote?: unknown } }> = yield Promise.all(
          requests.map((variables) =>
            client().query({ query: COPILOT_PLAN_QUOTE_QUERY, variables, fetchPolicy: "network-only" }),
          ),
        );
        if (mine !== quoteRequest || !isCurrent(scope)) return;
        const quotes = results.map((result) => {
          if (!result.data?.copilotPlanQuote) throw new Error("copilotPlanQuote query returned no quote");
          return sanitizeForMst(result.data.copilotPlanQuote);
        });
        applySnapshot(self.quotes, quotes as never);
      }),

      /** Re-quote one purchase right before it is confirmed, so the seller confirms today's price. */
      refreshQuote: flow(function* (
        planId: string,
        interval: CopilotInterval,
        currency: CopilotCurrency,
      ) {
        const scope = requestScope();
        if (!scope) return;
        const result = yield client().query({
          query: COPILOT_PLAN_QUOTE_QUERY,
          variables: { planId, interval, currency },
          fetchPolicy: "network-only",
        });
        if (!isCurrent(scope)) return;
        const quote = result.data?.copilotPlanQuote;
        if (!quote) throw new Error("copilotPlanQuote query returned no quote");
        const existing = self.quotes.find(
          (candidate) =>
            candidate.planId === planId &&
            candidate.interval === interval &&
            candidate.currency === currency,
        );
        if (existing) applySnapshot(existing, sanitizeForMst(quote) as never);
        else self.quotes.push(sanitizeForMst(quote) as never);
      }),
    };
  });
