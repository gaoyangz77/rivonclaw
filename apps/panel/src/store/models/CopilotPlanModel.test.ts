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
    await plans().refreshQuotes("YEAR");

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
    expect(plans().quoteFor("COPILOT_L3", "MONTH")?.kind).toBe("UPGRADE");
    expect(plans().quoteFor("COPILOT_L3", "MONTH")?.amountMinor).toBe(88_000 - 57_500);
    expect(plans().quoteFor("COPILOT_L2", "YEAR")?.kind).toBe("RENEWAL");
    expect(plans().quoteFor("COPILOT_L1", "MONTH")).toBeNull();
  });

  it("quotes every paid level to a Free account, in the picked interval", async () => {
    await plans().refreshStatus();
    await plans().refreshCatalog();
    await plans().refreshQuotes("YEAR");
    expect(plans().quotes).toHaveLength(9);
    expect(plans().quoteFor("COPILOT_L0", "YEAR")).toMatchObject({ kind: "START", amountMinor: 229_440 });
  });

  it("keeps only the newest request's quotes", async () => {
    await plans().refreshStatus();
    await plans().refreshCatalog();
    const first = plans().refreshQuotes("MONTH");
    const second = plans().refreshQuotes("YEAR");
    await Promise.all([first, second]);
    expect(plans().quotes.every((quote) => quote.interval === "YEAR")).toBe(true);
  });

  it("re-quotes one purchase in place before it is confirmed", async () => {
    await plans().refreshStatus();
    await plans().refreshQuote("COPILOT_L1", "MONTH");
    await plans().refreshQuote("COPILOT_L1", "MONTH");
    expect(plans().quotes).toHaveLength(1);
    expect(plans().quoteFor("COPILOT_L1", "MONTH")?.amountMinor).toBe(34_500);
  });

  it("forgets the quotes when the plan changes", async () => {
    await plans().refreshStatus();
    await plans().refreshQuote("COPILOT_L1", "MONTH");
    backend.status = planStatus({ planId: "COPILOT_L1", interval: "MONTH", validUntil: "2027-01-01T00:00:00.000Z" });
    await plans().refreshStatus();
    expect(plans().quotes).toHaveLength(0);
  });
});

describe("startCopilotPlanCheckout", () => {
  it("stores the payment as the active checkout for the shared pending-payment modal", async () => {
    await plans().refreshStatus();
    await entityStore.startCopilotPlanCheckout("COPILOT_L2", "MONTH");
    expect(entityStore.activeCheckout?.billingPlanId).toBe("COPILOT_L2");
    expect(entityStore.activeCheckout?.qrCode).toBe("https://pay.example.test/qr");
    expect(entityStore.checkoutScopeId).toBe("user-a");
    expect(entityStore.paymentInFlight).toBe(false);
    expect(entityStore.checkoutError).toBeNull();
    const [call] = client.current!.mutate.mock.calls;
    expect((call[0] as any).variables).toEqual({ planId: "COPILOT_L2", interval: "MONTH" });
  });

  it("records the failure and rethrows it", async () => {
    backend.failWith.StartCopilotPlanCheckout = new Error("A lower plan can be bought after the current period ends");
    await expect(entityStore.startCopilotPlanCheckout("COPILOT_L1", "MONTH")).rejects.toThrow("lower plan");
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
