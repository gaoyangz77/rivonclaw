import { vi } from "vitest";

/** Copilot credit plan fixtures (ADR-136) and a fake Apollo client that answers the plan operations. */

// planId, feature group, credits, sub-accounts, CNY per month (yuan)
const LEVELS = [
  ["COPILOT_FREE", "STARTER", 100, 0, 0],
  ["COPILOT_L0", "STARTER", 1000, 0, 239],
  ["COPILOT_L1", "STARTER", 1500, 0, 345],
  ["COPILOT_L2", "PROFESSIONAL", 2500, 3, 575],
  ["COPILOT_L3", "PROFESSIONAL", 4000, 3, 880],
  ["COPILOT_L4", "GROWTH", 7000, 10, 1540],
  ["COPILOT_L5", "GROWTH", 12000, 10, 2520],
  ["COPILOT_L6", "BUSINESS", 20000, 30, 4200],
  ["COPILOT_L7", "BUSINESS", 32000, 30, 6560],
  ["COPILOT_L8", "BUSINESS", 50000, 30, 9999],
] as const;

const features = (group: string) => ["AI_CUSTOMER_SERVICE", `FEATURE_OF_${group}`];

export const CATALOG = LEVELS.map(([planId, featureGroup, monthlyCredits, subAccountLimit, yuan]) => ({
  __typename: "CopilotPlanCatalogEntry",
  planId,
  featureGroup,
  features: features(featureGroup),
  monthlyCredits,
  subAccountLimit,
  monthlyPriceMinor: yuan * 100,
  annualPriceMinor: Math.round(yuan * 100 * 12 * 0.8),
}));

export interface StatusOptions {
  enabled?: boolean;
  planId?: string;
  interval?: "MONTH" | "YEAR" | null;
  validUntil?: string | null;
  used?: number;
  allowance?: number;
  usageByCategory?: Array<{ category: string; credits: number; count: number }>;
  coupon?: { percentOfList: number; validUntil: string | null; planIds: string[] } | null;
  subAccounts?: { active: number; limit: number };
}

export function planStatus(options: StatusOptions = {}) {
  const planId = options.planId ?? "COPILOT_FREE";
  const level = CATALOG.find((entry) => entry.planId === planId);
  const allowance = options.allowance ?? level?.monthlyCredits ?? 100;
  const used = options.used ?? 20;
  return {
    __typename: "CopilotPlanStatus",
    enabled: options.enabled ?? true,
    plan: {
      __typename: "CopilotPlanSummary",
      planId,
      featureGroup: level?.featureGroup ?? "BUSINESS",
      features: level?.features ?? [],
      monthlyCredits: allowance,
      subAccountLimit: level?.subAccountLimit ?? 30,
      billingInterval: options.interval ?? null,
      validUntil: options.validUntil ?? null,
      provider: options.validUntil ? "LAKALA" : null,
    },
    credits: {
      __typename: "CopilotCreditStatus",
      periodStart: "2026-12-01T00:00:00.000Z",
      periodEnd: "2027-01-01T00:00:00.000Z",
      allowanceCredits: allowance,
      usedCredits: used,
      remainingCredits: allowance - used,
      usageByCategory: options.usageByCategory ?? [
        { __typename: "CopilotCreditCategoryUsage", category: "CS_RUN", credits: used, count: used },
      ],
    },
    subAccounts: { __typename: "CopilotSubAccountStatus", ...(options.subAccounts ?? { active: 1, limit: level?.subAccountLimit ?? 30 }) },
    coupon: options.coupon ? { __typename: "CopilotAccountCoupon", ...options.coupon } : null,
  };
}

export function payment(id: string, overrides: Record<string, unknown> = {}) {
  return {
    __typename: "Payment",
    id,
    userId: "user-a",
    provider: "LAKALA",
    method: "QR_CODE",
    status: "PENDING",
    currency: "CNY",
    amountMinor: 57500,
    billingActivatedAt: null,
    billingPlanId: "COPILOT_L2",
    billingProduct: "COPILOT_PLAN",
    billingScopeId: "user-a",
    billingScopeType: "ACCOUNT",
    subject: "TK Copilot L2, 1 month",
    description: null,
    merchantOrderId: `order-${id}`,
    providerPaymentId: null,
    providerOrderId: null,
    providerSubscriptionId: null,
    checkoutUrl: null,
    qrCode: "https://pay.example.test/qr",
    lastError: null,
    createdAt: "2026-12-03T00:00:00.000Z",
    updatedAt: "2026-12-03T00:00:00.000Z",
    paidAt: null,
    expiresAt: null,
    lastProviderEventAt: null,
    ...overrides,
  };
}

/**
 * The quote the fake backend answers: START and RENEWAL cost the period's list price; an UPGRADE
 * costs the monthly difference for one credit month (a monthly subscription). Refusals are thrown
 * the way Apollo rejects a failed operation.
 */
export function quoteFor(
  status: ReturnType<typeof planStatus>,
  planId: string,
  interval: "MONTH" | "YEAR",
) {
  const target = CATALOG.find((entry) => entry.planId === planId)!;
  const current = CATALOG.find((entry) => entry.planId === status.plan.planId)!;
  const paid = status.plan.planId !== "COPILOT_FREE";
  const periodPrice = interval === "YEAR" ? target.annualPriceMinor : target.monthlyPriceMinor;
  let kind = "START";
  let amountMinor = periodPrice;
  if (paid && planId === current.planId) kind = "RENEWAL";
  else if (paid) {
    if (target.monthlyPriceMinor < current.monthlyPriceMinor) {
      throw new Error("A lower plan can be bought after the current period ends");
    }
    kind = "UPGRADE";
    amountMinor = target.monthlyPriceMinor - current.monthlyPriceMinor;
  }
  return {
    __typename: "CopilotPlanQuote",
    kind,
    planId,
    interval,
    listAmountMinor: amountMinor,
    amountMinor,
    percentOfList: 100,
    couponId: null,
    periodStart: "2026-12-01T00:00:00.000Z",
    periodEnd: "2027-01-01T00:00:00.000Z",
  };
}

/** The operation name of a document an Apollo call carries. */
export function operationName(options: { query?: unknown; mutation?: unknown }): string {
  const document = (options.query ?? options.mutation) as {
    definitions: Array<{ kind: string; name?: { value: string } }>;
  };
  return document.definitions.find((definition) => definition.kind === "OperationDefinition")!.name!.value;
}

export interface FakeBackend {
  status: ReturnType<typeof planStatus>;
  /** Operation names in call order. */
  calls: string[];
  /** Operation name to a function that decides the answer; defaults cover the plan operations. */
  failWith: Record<string, Error>;
  payments: ReturnType<typeof payment>[];
}

/** A fake Apollo client over `backend`: the plan operations, ReadPayments, RefreshPayment, the billing overview. */
export function createFakeClient(backend: FakeBackend) {
  function answer(name: string, variables: Record<string, any> = {}) {
    backend.calls.push(name);
    const failure = backend.failWith[name];
    if (failure) throw failure;
    switch (name) {
      case "CopilotPlanStatus":
        return { data: { copilotPlanStatus: backend.status } };
      case "CopilotPlanCatalog":
        return { data: { copilotPlanCatalog: CATALOG } };
      case "CopilotPlanQuote":
        return { data: { copilotPlanQuote: quoteFor(backend.status, variables.planId, variables.interval) } };
      case "StartCopilotPlanCheckout": {
        const created = payment(`pay-${backend.payments.length + 1}`, {
          billingPlanId: variables.planId,
        });
        backend.payments.push(created);
        return { data: { startCopilotPlanCheckout: created } };
      }
      case "ReadPayments":
        return { data: { readPayments: backend.payments } };
      case "RefreshPayment":
        return { data: { refreshPayment: backend.payments.find((item) => item.id === variables.paymentId) } };
      default:
        return { data: {} };
    }
  }
  return {
    query: vi.fn(async (options: { query: unknown; variables?: Record<string, unknown> }) =>
      answer(operationName(options), options.variables),
    ),
    mutate: vi.fn(async (options: { mutation: unknown; variables?: Record<string, unknown> }) =>
      answer(operationName(options), options.variables),
    ),
  };
}

export function createBackend(status: ReturnType<typeof planStatus>): FakeBackend {
  return { status, calls: [], failWith: {}, payments: [] };
}
