// Copilot credit plans (ADR-136) for the Panel review mock: status, catalog, quote and checkout,
// in memory, with the backend's pricing and purchase rules (server/backend/src/billing/plans).
//
// Drive it from a browser while `mock-workbench-review.mjs` runs:
//   http://127.0.0.1:3210/__mock/copilot                  show the state
//   http://127.0.0.1:3210/__mock/copilot?enabled=false    credit plans off: the page is today's billing
//   http://127.0.0.1:3210/__mock/copilot?enabled=true&plan=COPILOT_L2&interval=YEAR
//   http://127.0.0.1:3210/__mock/copilot?used=95          credits used this month (low / exhausted states)
//   http://127.0.0.1:3210/__mock/copilot?coupon=70        bind a coupon (pay 70% of list); coupon=0 removes it
// Start with COPILOT_PLANS=off to begin with the switch off.

const OWNER = "review-user";

const GROUP_FEATURES = {
  STARTER: ["AI_CUSTOMER_SERVICE", "KNOWLEDGE_BASE", "AI_AFFILIATE", "REPORTS_ANALYSIS", "WECHAT_CONNECTION"],
  PROFESSIONAL: ["TEAM_PERMISSIONS", "FEISHU_CONNECTION"],
  GROWTH: ["ABANDONED_CART_FOLLOW_UP", "DELIVERY_REMINDER", "WMS_INVENTORY"],
  BUSINESS: ["BAD_REVIEW_FOLLOW_UP", "GMV_MAX_ADS"],
};
const GROUP_ORDER = ["STARTER", "PROFESSIONAL", "GROWTH", "BUSINESS"];
const featuresForGroup = (group) =>
  GROUP_ORDER.slice(0, GROUP_ORDER.indexOf(group) + 1).flatMap((name) => GROUP_FEATURES[name]);

// planId, feature group, credits per month, sub-accounts, CNY per month (yuan), USD per month (dollars)
const LEVELS = [
  ["COPILOT_FREE", "STARTER", 100, 0, 0, 0],
  ["COPILOT_L0", "STARTER", 1000, 0, 239, 33],
  ["COPILOT_L1", "STARTER", 1500, 0, 345, 48],
  ["COPILOT_L2", "PROFESSIONAL", 2500, 3, 575, 80],
  ["COPILOT_L3", "PROFESSIONAL", 4000, 3, 880, 122],
  ["COPILOT_L4", "GROWTH", 7000, 10, 1540, 214],
  ["COPILOT_L5", "GROWTH", 12000, 10, 2520, 350],
  ["COPILOT_L6", "BUSINESS", 20000, 30, 4200, 583],
  ["COPILOT_L7", "BUSINESS", 32000, 30, 6560, 911],
  ["COPILOT_L8", "BUSINESS", 50000, 30, 9999, 1389],
];
// Twelve months for the price of ten.
const ANNUAL_PAID_MONTHS = 10;
const CURRENCIES = ["CNY", "USD"];

const level = (planId) => {
  const row = LEVELS.find(([id]) => id === planId);
  if (!row) return null;
  const [id, featureGroup, monthlyCredits, subAccountLimit, yuan, dollars] = row;
  return {
    planId: id,
    featureGroup,
    monthlyCredits,
    subAccountLimit,
    monthlyMinor: { CNY: yuan * 100, USD: dollars * 100 },
    rank: LEVELS.indexOf(row),
  };
};

const addMonths = (date, months) => {
  const next = new Date(date);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
};

export function createCopilotPlanMock({ broadcastEntityPatch }) {
  const state = {
    enabled: process.env.COPILOT_PLANS !== "off",
    planId: "COPILOT_FREE",
    interval: null, // MONTH | YEAR of the paid plan
    periodStart: null, // credit-month anchor of a paid plan
    periodEnd: null, // paid through
    usedCredits: 42,
    couponPercent: null,
    subAccountsActive: 1,
    provider: "LAKALA", // of the paid plan: LAKALA is CNY, STRIPE is USD
  };
  const payments = [];
  const polls = new Map();
  let nextPayment = 1;

  const paid = () => state.planId !== "COPILOT_FREE" && state.periodEnd && state.periodEnd > new Date();

  /** The credit month containing now: anchored to the paid period start, or the calendar month on Free. */
  function creditMonth(now) {
    if (!paid()) {
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
      return { start, end: addMonths(start, 1) };
    }
    let start = new Date(state.periodStart);
    while (addMonths(start, 1) <= now) start = addMonths(start, 1);
    return { start, end: addMonths(start, 1) };
  }

  function creditMonthsOpen(now) {
    let months = 0;
    let end = creditMonth(now).end;
    months += 1;
    while (end < state.periodEnd) {
      end = addMonths(end, 1);
      months += 1;
    }
    return months;
  }

  function status(now = new Date()) {
    const current = paid() ? level(state.planId) : level("COPILOT_FREE");
    const month = creditMonth(now);
    const used = state.usedCredits;
    const cs = Math.round(used * 0.6);
    const affiliate = Math.round(used * 0.25);
    return {
      __typename: "CopilotPlanStatus",
      enabled: state.enabled,
      plan: {
        __typename: "CopilotPlanSummary",
        planId: current.planId,
        featureGroup: current.featureGroup,
        features: featuresForGroup(current.featureGroup),
        monthlyCredits: current.monthlyCredits,
        subAccountLimit: current.subAccountLimit,
        billingInterval: paid() ? state.interval : null,
        validUntil: paid() ? state.periodEnd.toISOString() : null,
        provider: paid() ? state.provider : null,
      },
      credits: {
        __typename: "CopilotCreditStatus",
        periodStart: month.start.toISOString(),
        periodEnd: month.end.toISOString(),
        allowanceCredits: current.monthlyCredits,
        usedCredits: used,
        remainingCredits: current.monthlyCredits - used,
        usageByCategory: [
          { __typename: "CopilotCreditCategoryUsage", category: "CS_RUN", credits: cs, count: cs },
          { __typename: "CopilotCreditCategoryUsage", category: "AFFILIATE_RUN", credits: affiliate, count: Math.round(affiliate / 4) },
          { __typename: "CopilotCreditCategoryUsage", category: "AGENT_RUN_TOKENS", credits: used - cs - affiliate, count: 3 },
        ],
      },
      subAccounts: { __typename: "CopilotSubAccountStatus", active: state.subAccountsActive, limit: current.subAccountLimit },
      coupon: state.couponPercent
        ? { __typename: "CopilotAccountCoupon", percentOfList: state.couponPercent, validUntil: null, planIds: [] }
        : null,
    };
  }

  function catalog() {
    return LEVELS.map(([planId]) => {
      const entry = level(planId);
      return {
        __typename: "CopilotPlanCatalogEntry",
        planId,
        featureGroup: entry.featureGroup,
        features: featuresForGroup(entry.featureGroup),
        monthlyCredits: entry.monthlyCredits,
        subAccountLimit: entry.subAccountLimit,
        prices: CURRENCIES.map((currency) => ({
          __typename: "CopilotPlanPrice",
          currency,
          monthlyPriceMinor: entry.monthlyMinor[currency],
          annualPriceMinor: entry.monthlyMinor[currency] * ANNUAL_PAID_MONTHS,
        })),
      };
    });
  }

  class Refusal extends Error {}

  function quote(planId, interval, currency, now = new Date()) {
    const target = level(planId);
    if (!target || planId === "COPILOT_FREE") throw new Refusal("The Free plan is not bought: an account without a paid plan is on Free");
    let kind = "START";
    let periodStart = now;
    let periodEnd = addMonths(now, interval === "YEAR" ? 12 : 1);
    const monthly = target.monthlyMinor[currency];
    let listAmountMinor = interval === "YEAR" ? monthly * 12 : monthly;
    let effectiveInterval = interval;
    if (paid()) {
      const covering = level(state.planId);
      if (planId === state.planId) {
        kind = "RENEWAL";
        periodStart = new Date(state.periodStart);
        periodEnd = addMonths(state.periodEnd, interval === "YEAR" ? 12 : 1);
      } else if (target.rank < covering.rank) {
        throw new Refusal("A lower plan can be bought after the current period ends");
      } else {
        if (interval !== state.interval) {
          throw new Refusal("An upgrade keeps the current billing interval; change the billing interval when you renew");
        }
        kind = "UPGRADE";
        effectiveInterval = state.interval;
        periodStart = new Date(state.periodStart);
        periodEnd = new Date(state.periodEnd);
        listAmountMinor = (monthly - covering.monthlyMinor[currency]) * creditMonthsOpen(now);
      }
    }
    // Twelve months for the price of ten; a coupon and the annual rate never stack: the lower price wins.
    const annual = kind !== "UPGRADE" && effectiveInterval === "YEAR" ? Math.round((ANNUAL_PAID_MONTHS / 12) * 100) : 100;
    const coupon = state.couponPercent ?? 100;
    const percentOfList = Math.min(annual, coupon);
    const discount = percentOfList === 100 ? "NONE" : coupon < annual ? "COUPON" : "ANNUAL";
    return {
      __typename: "CopilotPlanQuote",
      kind,
      planId,
      interval: effectiveInterval,
      currency,
      listAmountMinor,
      amountMinor: discount === "ANNUAL" ? monthly * ANNUAL_PAID_MONTHS : Math.round((listAmountMinor * percentOfList) / 100),
      discount,
      couponPercentOfList: discount === "COUPON" ? coupon : null,
      couponId: discount === "COUPON" ? "coupon-review" : null,
      periodStart: periodStart.toISOString(),
      periodEnd: periodEnd.toISOString(),
    };
  }

  function createPayment({ planId, interval, currency, successUrl, cancelUrl }) {
    const priced = quote(planId, interval, currency);
    const card = currency === "USD";
    if (card && (!successUrl || !cancelUrl)) throw new Refusal("successUrl and cancelUrl are required for a USD checkout");
    const id = `pay-review-${nextPayment++}`;
    const stamp = new Date().toISOString();
    const payment = {
      __typename: "Payment",
      id,
      userId: OWNER,
      provider: card ? "STRIPE" : "LAKALA",
      method: card ? "CARD" : "QR_CODE",
      status: "PENDING",
      currency,
      amountMinor: priced.amountMinor,
      billingActivatedAt: null,
      billingPlanId: planId,
      billingProduct: "COPILOT_PLAN",
      billingScopeId: OWNER,
      billingScopeType: "ACCOUNT",
      subject: `TK Copilot ${priced.kind === "UPGRADE" ? "upgrade to" : ""} ${planId.replace("COPILOT_", "")}`.replace("  ", " "),
      description: `Copilot plan ${priced.kind.toLowerCase()}: ${planId}, ${priced.interval}`,
      merchantOrderId: `review-${id}`,
      providerPaymentId: null,
      providerOrderId: null,
      providerSubscriptionId: null,
      checkoutUrl: card ? `https://example.test/checkout/${id}` : null,
      qrCode: card ? null : `https://example.test/pay/${id}`,
      lastError: null,
      createdAt: stamp,
      updatedAt: stamp,
      paidAt: null,
      expiresAt: null,
      lastProviderEventAt: null,
      priced,
    };
    payments.push(payment);
    return payment;
  }

  /** The second status poll settles the payment, as the provider's callback would. */
  function refreshPayment(paymentId) {
    const payment = payments.find((candidate) => candidate.id === paymentId);
    if (!payment) throw new Refusal("Payment not found");
    const count = (polls.get(paymentId) ?? 0) + 1;
    polls.set(paymentId, count);
    if (payment.status === "PENDING" && count >= 2) {
      const { priced } = payment;
      payment.status = "SUCCEEDED";
      payment.paidAt = payment.updatedAt = new Date().toISOString();
      payment.billingActivatedAt = payment.paidAt;
      state.planId = priced.planId;
      state.interval = priced.interval;
      state.provider = payment.provider;
      state.periodStart = priced.kind === "START" ? new Date() : new Date(priced.periodStart);
      state.periodEnd = new Date(priced.periodEnd);
      broadcastEntityPatch([{ op: "add", path: "/payments/-", value: publicPayment(payment) }]);
    }
    return publicPayment(payment);
  }

  const publicPayment = ({ priced: _priced, ...payment }) => {
    const { __typename: _typename, ...fields } = payment;
    return fields;
  };
  const graphqlPayment = ({ priced: _priced, ...payment }) => payment;

  const refusal = (error) => ({ errors: [{ message: error.message }], data: null });

  return {
    /** The response to one of the plan operations, or undefined when the operation is not one of them. */
    graphQl(operationName, variables) {
      try {
        switch (operationName) {
          case "CopilotPlanStatus":
            return { data: { copilotPlanStatus: status() } };
          case "CopilotPlanCatalog":
            return { data: { copilotPlanCatalog: catalog() } };
          case "CopilotPlanQuote":
            return { data: { copilotPlanQuote: quote(variables.planId, variables.interval, variables.currency) } };
          case "StartCopilotPlanCheckout":
            if (!state.enabled) throw new Refusal("Copilot plans are not on sale yet");
            return { data: { startCopilotPlanCheckout: graphqlPayment(createPayment(variables)) } };
          case "RefreshPayment":
            return { data: { refreshPayment: { __typename: "Payment", ...refreshPayment(variables.paymentId) } } };
          case "ReadPayments":
            return { data: { readPayments: payments.map(graphqlPayment) } };
          default:
            return undefined;
        }
      } catch (error) {
        if (error instanceof Refusal) return refusal(error);
        throw error;
      }
    },

    /** `/__mock/copilot?...`: change the mock's account. Returns the state for the response body. */
    control(params) {
      if (params.has("enabled")) state.enabled = params.get("enabled") !== "false";
      if (params.has("plan")) {
        state.planId = params.get("plan");
        if (state.planId === "COPILOT_FREE") {
          state.interval = state.periodStart = state.periodEnd = null;
        } else {
          state.interval = params.get("interval") === "YEAR" ? "YEAR" : "MONTH";
          // A period that began ten days ago, so the credit month is part way through.
          state.periodStart = new Date();
          state.periodStart.setUTCDate(state.periodStart.getUTCDate() - 10);
          state.periodEnd = addMonths(state.periodStart, state.interval === "YEAR" ? 12 : 1);
        }
      }
      if (params.has("used")) state.usedCredits = Number(params.get("used"));
      if (params.has("coupon")) state.couponPercent = Number(params.get("coupon")) || null;
      return { ...state, status: status() };
    },
  };
}
