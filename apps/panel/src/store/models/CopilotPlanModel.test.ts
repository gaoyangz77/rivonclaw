import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { applyPatch } from "mobx-state-tree";
import { entityStore } from "../entity-store.js";
import {
  CATALOG,
  createBackend,
  createFakeClient,
  planStatus,
  type FakeBackend,
} from "../../../test/copilot-plan-fixtures.js";

const client = vi.hoisted(() => ({ current: null as ReturnType<typeof createFakeClient> | null }));
vi.mock("../../api/apollo-client.js", () => ({
  getClient: () => client.current,
}));

const user = (userId: string) => ({
  userId,
  email: `${userId}@test.com`,
  name: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  defaultRunProfileId: null,
  roleName: null,
});
const setUser = (userId: string | null) =>
  applyPatch(entityStore, { op: "replace", path: "/currentUser", value: userId ? user(userId) : null });

let backend: FakeBackend;
const plans = () => entityStore.copilotPlan;

function useBackend(status: ReturnType<typeof planStatus>) {
  backend = createBackend(status);
  client.current = createFakeClient(backend);
}

beforeEach(() => {
  setUser("user-a");
  useBackend(planStatus());
});
afterEach(() => {
  plans().clear();
  entityStore.clearActiveCheckout();
  setUser(null);
});

describe("CopilotPlanModel status", () => {
  it("writes the status it fetched, for the signed-in account, in the same action", async () => {
    expect(plans().enabled).toBeNull();
    await plans().refreshStatus();
    expect(plans().enabled).toBe(true);
    expect(plans().accountStatus?.plan.planId).toBe("COPILOT_FREE");
    expect(plans().accountStatus?.credits.remainingCredits).toBe(80);
    expect(plans().accountStatus?.coupon).toBeNull();
  });

  it("reports credit plans off when the backend's switch is off", async () => {
    useBackend(planStatus({ enabled: false }));
    await plans().refreshStatus();
    expect(plans().enabled).toBe(false);
  });

  it("never shows one account's status to another", async () => {
    await plans().refreshStatus();
    setUser("user-b");
    expect(plans().accountStatus).toBeNull();
    expect(plans().enabled).toBeNull();
  });

  it("drops an answer that arrives after the account changed", async () => {
    let release!: (value: any) => void;
    client.current!.query.mockImplementationOnce(
      () =>
        new Promise<any>((resolve) => {
          release = resolve;
        }),
    );
    const pending = plans().refreshStatus();
    setUser("user-b");
    release({ data: { copilotPlanStatus: planStatus({ planId: "COPILOT_L3" }) } });
    await pending;
    expect(plans().status).toBeNull();
  });

  it("surfaces a failed query instead of keeping quiet", async () => {
    backend.failWith.CopilotPlanStatus = new Error("backend down");
    await expect(plans().refreshStatus()).rejects.toThrow("backend down");
  });

  it("does nothing without a signed-in account", async () => {
    setUser(null);
    await plans().refreshStatus();
    expect(backend.calls).toEqual([]);
  });

  it("is emptied by clearAuth", async () => {
    await plans().refreshStatus();
    await plans().refreshCatalog();
    entityStore.clearAuth();
    expect(plans().status).toBeNull();
    expect(plans().catalog).toHaveLength(0);
  });
});

describe("CopilotPlanModel quotes", () => {
  it("quotes only the rows that offer a checkout, in the interval each is paid in", async () => {
    // L2, paid monthly: L2 renews, L3..L8 are upgrades (kept monthly even when annual is picked); lower levels offer none.
    useBackend(planStatus({ planId: "COPILOT_L2", interval: "MONTH", validUntil: "2027-01-01T00:00:00.000Z" }));
    await plans().refreshStatus();
    await plans().refreshCatalog();
    expect(plans().catalog).toHaveLength(CATALOG.length);
    backend.calls.length = 0;
    await plans().refreshQuotes("YEAR", "CNY");

    const requested = client.current!.query.mock.calls
      .filter(([options]) => (options as any).variables?.planId)
      .map(([options]) => [(options as any).variables.planId, (options as any).variables.interval]);
    expect(requested).toEqual([
      ["COPILOT_L2", "YEAR"],
      ["COPILOT_L3", "MONTH"],
      ["COPILOT_L4", "MONTH"],
      ["COPILOT_L5", "MONTH"],
      ["COPILOT_L6", "MONTH"],
      ["COPILOT_L7", "MONTH"],
      ["COPILOT_L8", "MONTH"],
    ]);
    expect(plans().quoteFor("COPILOT_L3", "MONTH", "CNY")?.kind).toBe("UPGRADE");
    expect(plans().quoteFor("COPILOT_L3", "MONTH", "CNY")?.amountMinor).toBe(88_000 - 57_500);
    expect(plans().quoteFor("COPILOT_L2", "YEAR", "CNY")?.kind).toBe("RENEWAL");
    expect(plans().quoteFor("COPILOT_L1", "MONTH", "CNY")).toBeNull();
  });

  it("quotes every paid level to a Free account, in the picked interval", async () => {
    await plans().refreshStatus();
    await plans().refreshCatalog();
    await plans().refreshQuotes("YEAR", "CNY");
    expect(plans().quotes).toHaveLength(9);
    expect(plans().quoteFor("COPILOT_L0", "YEAR", "CNY")).toMatchObject({ kind: "START", amountMinor: 239_000 });
  });

  it("quotes in the picked currency, each from its own price column", async () => {
    await plans().refreshStatus();
    await plans().refreshCatalog();
    await plans().refreshQuotes("YEAR", "USD");
    // Annual is twelve months listed and ten charged: $33 a month is $330 for the year.
    expect(plans().quoteFor("COPILOT_L0", "YEAR", "USD")).toMatchObject({
      kind: "START",
      currency: "USD",
      listAmountMinor: 39_600,
      amountMinor: 33_000,
      discount: "ANNUAL",
    });
    expect(plans().quoteFor("COPILOT_L0", "YEAR", "CNY")).toBeNull();
    expect(plans().priceFor("COPILOT_L2", "USD")?.monthlyPriceMinor).toBe(8_000);
  });

  it("keeps only the newest request's quotes", async () => {
    await plans().refreshStatus();
    await plans().refreshCatalog();
    const first = plans().refreshQuotes("MONTH", "CNY");
    const second = plans().refreshQuotes("YEAR", "CNY");
    await Promise.all([first, second]);
    expect(plans().quotes.every((quote) => quote.interval === "YEAR")).toBe(true);
  });

  it("re-quotes one purchase in place before it is confirmed", async () => {
    await plans().refreshStatus();
    await plans().refreshQuote("COPILOT_L1", "MONTH", "CNY");
    await plans().refreshQuote("COPILOT_L1", "MONTH", "CNY");
    expect(plans().quotes).toHaveLength(1);
    expect(plans().quoteFor("COPILOT_L1", "MONTH", "CNY")?.amountMinor).toBe(34_500);
  });

  it("forgets the quotes when the plan changes", async () => {
    await plans().refreshStatus();
    await plans().refreshQuote("COPILOT_L1", "MONTH", "CNY");
    backend.status = planStatus({ planId: "COPILOT_L1", interval: "MONTH", validUntil: "2027-01-01T00:00:00.000Z" });
    await plans().refreshStatus();
    expect(plans().quotes).toHaveLength(0);
  });
});

describe("startCopilotPlanCheckout", () => {
  it("stores the payment as the active checkout for the shared pending-payment modal", async () => {
    await plans().refreshStatus();
    await entityStore.startCopilotPlanCheckout({ planId: "COPILOT_L2", interval: "MONTH", currency: "CNY" });
    expect(entityStore.activeCheckout?.billingPlanId).toBe("COPILOT_L2");
    expect(entityStore.activeCheckout?.qrCode).toBe("https://pay.example.test/qr");
    expect(entityStore.checkoutScopeId).toBe("user-a");
    expect(entityStore.paymentInFlight).toBe(false);
    expect(entityStore.checkoutError).toBeNull();
    const [call] = client.current!.mutate.mock.calls;
    expect((call[0] as any).variables).toEqual({ planId: "COPILOT_L2", interval: "MONTH", currency: "CNY" });
  });

  it("sends the card checkout its return pages and stores the card payment", async () => {
    await plans().refreshStatus();
    const started = await entityStore.startCopilotPlanCheckout({
      planId: "COPILOT_L2",
      interval: "YEAR",
      currency: "USD",
      successUrl: "https://app.test/account/billing?checkout=success",
      cancelUrl: "https://app.test/account/billing?checkout=cancel",
    });
    expect(started.checkoutUrl).toBe("https://checkout.example.test/pay-1");
    expect(entityStore.activeCheckout?.provider).toBe("STRIPE");
    const [call] = client.current!.mutate.mock.calls;
    expect((call[0] as any).variables).toMatchObject({
      currency: "USD",
      successUrl: "https://app.test/account/billing?checkout=success",
      cancelUrl: "https://app.test/account/billing?checkout=cancel",
    });
  });

  it("records the failure and rethrows it", async () => {
    backend.failWith.StartCopilotPlanCheckout = new Error("A lower plan can be bought after the current period ends");
    await expect(entityStore.startCopilotPlanCheckout({ planId: "COPILOT_L1", interval: "MONTH", currency: "CNY" })).rejects.toThrow("lower plan");
    expect(entityStore.checkoutError).toContain("lower plan");
    expect(entityStore.activeCheckout).toBeNull();
    expect(entityStore.paymentInFlight).toBe(false);
  });

  it("refreshes the plan status after a payment when credit plans are on", async () => {
    await plans().refreshStatus();
    backend.calls.length = 0;
    await entityStore.refreshBillingAfterPayment();
    expect(backend.calls).toContain("CopilotPlanStatus");
    expect(backend.calls).toContain("ReadPayments");
  });

  it("leaves the plan status alone after a payment when credit plans are off", async () => {
    useBackend(planStatus({ enabled: false }));
    await plans().refreshStatus();
    backend.calls.length = 0;
    await entityStore.refreshBillingAfterPayment();
    expect(backend.calls).not.toContain("CopilotPlanStatus");
  });
});
