// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { applyPatch } from "mobx-state-tree";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { entityStore } from "../../store/entity-store.js";
import {
  createBackend,
  createFakeClient,
  payment,
  planStatus,
  type FakeBackend,
  type StatusOptions,
} from "../../../test/copilot-plan-fixtures.js";
import { BillingPage } from "./BillingPage.js";

const client = vi.hoisted(() => ({ current: null as ReturnType<typeof createFakeClient> | null }));
vi.mock("../../api/apollo-client.js", () => ({ getClient: () => client.current }));

const PAID_UNTIL = "2027-01-01T00:00:00.000Z";
let backend: FakeBackend;

function user(isOwner = true) {
  return {
    userId: "user-a",
    email: "a@test.com",
    name: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    defaultRunProfileId: null,
    roleName: null,
    isOwner,
  };
}

function open(options: StatusOptions = {}, { isOwner = true }: { isOwner?: boolean } = {}) {
  backend = createBackend(planStatus(options));
  client.current = createFakeClient(backend);
  applyPatch(entityStore, { op: "replace", path: "/currentUser", value: user(isOwner) });
  render(<BillingPage />);
}

const paidOnL2 = (extra: StatusOptions = {}): StatusOptions => ({
  planId: "COPILOT_L2",
  interval: "MONTH",
  validUntil: PAID_UNTIL,
  used: 100,
  ...extra,
});

/** The table row of a plan, by the plan name in its first cell (the current plan's badge sits beside it). */
async function rowOf(plan: string) {
  const rows = await screen.findAllByRole("row");
  const row = rows.find(
    (candidate) =>
      within(candidate).queryAllByRole("cell")[0]?.querySelector("strong")?.textContent === plan,
  );
  if (!row) throw new Error(`No table row for ${plan}`);
  return row;
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  entityStore.copilotPlan.clear();
  entityStore.clearActiveCheckout();
  applyPatch(entityStore, { op: "replace", path: "/currentUser", value: null });
});

describe("BillingPage with credit plans off", () => {
  it("keeps today's billing section and none of the plan page", async () => {
    open({ enabled: false });
    await waitFor(() => expect(document.querySelector("[data-tutorial-id='billing-overview']")).toBeTruthy());
    expect(screen.queryByText("Current plan")).toBeNull();
    expect(screen.queryByText("All plans")).toBeNull();
    expect(backend.calls).toContain("CopilotPlanStatus");
    expect(backend.calls).not.toContain("CopilotPlanCatalog");
  });

  it("falls back to today's billing, and says so, when the plan status cannot be read", async () => {
    backend = createBackend(planStatus());
    backend.failWith.CopilotPlanStatus = new Error("status unavailable");
    client.current = createFakeClient(backend);
    applyPatch(entityStore, { op: "replace", path: "/currentUser", value: user() });
    render(<BillingPage />);
    expect(await screen.findByText(/status unavailable/)).toBeTruthy();
    expect(document.querySelector("[data-tutorial-id='billing-overview']")).toBeTruthy();
  });
});

describe("BillingPage with credit plans on", () => {
  it("shows a Free account its plan, credits, and every paid level as a purchase", async () => {
    open({ planId: "COPILOT_FREE", used: 20 });
    expect(await screen.findByText("Current plan", { selector: "h3" })).toBeTruthy();
    expect(screen.getByText("Credits this month")).toBeTruthy();
    expect(screen.getByText("All plans")).toBeTruthy();
    expect(screen.getByText("Payment records")).toBeTruthy();

    // 100 credits, 20 used: the meter and both numbers.
    const meter = screen.getByRole("meter", { name: "Credits used this month" });
    expect(meter.getAttribute("aria-valuetext")).toBe("20 of 100 credits used");
    expect(screen.getByText("AI customer service").parentElement?.textContent).toContain("20");
    expect(screen.getByText("AI creators")).toBeTruthy();
    expect(screen.getByText("Other")).toBeTruthy();

    const l0 = await rowOf("L0");
    await waitFor(() => expect(within(l0).getByText("Pay now ¥239")).toBeTruthy());
    expect(within(l0).getByRole("button", { name: "Buy" })).toBeTruthy();
    const l8 = await rowOf("L8");
    expect(within(l8).getByText("Pay now ¥9,999")).toBeTruthy();
    // Free is the current plan and offers nothing.
    const free = await rowOf("Free");
    expect(free.getAttribute("aria-current")).toBe("true");
    expect(within(free).queryByRole("button")).toBeNull();
  });

  it("applies the upgrade rules per row on a paid plan", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    const l1 = await rowOf("L1");
    expect(within(l1).getByText("Available after the period ends")).toBeTruthy();
    expect(within(l1).queryByRole("button")).toBeNull();
    expect(within(await rowOf("Free")).getByText("Available after the period ends")).toBeTruthy();

    const l2 = await rowOf("L2");
    expect(l2.getAttribute("aria-current")).toBe("true");
    expect(within(l2).getByText("Current plan")).toBeTruthy();
    expect(within(l2).getByRole("button", { name: "Renew" })).toBeTruthy();

    // The upgrade to L3 costs the monthly difference: 880 - 575 = 305.
    const l3 = await rowOf("L3");
    await waitFor(() => expect(within(l3).getByText("Pay now ¥305")).toBeTruthy());
    expect(within(l3).getByRole("button", { name: "Upgrade" })).toBeTruthy();
  });

  it("says that an upgrade keeps the billing interval when the other interval is picked", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    expect(screen.queryByText(/An upgrade keeps your current billing interval/)).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Annual" }));
    expect(await screen.findByText(/An upgrade keeps your current billing interval \(Monthly\)/)).toBeTruthy();
    expect(screen.getByText(/twelve months paid up front at 80%/)).toBeTruthy();
    // The upgrade is still quoted monthly; the renewal follows the picked interval.
    await waitFor(() => {
      const quoted = client.current!.query.mock.calls
        .map(([options]) => (options as any).variables)
        .filter((variables) => variables?.planId);
      expect(quoted.filter((variables) => variables.planId === "COPILOT_L3").at(-1).interval).toBe("MONTH");
      expect(quoted.filter((variables) => variables.planId === "COPILOT_L2").at(-1).interval).toBe("YEAR");
    });
  });

  it("warns before credits run out and says AI work stops at zero", async () => {
    open(paidOnL2({ used: 2300 })); // 200 of 2,500 left: under a tenth
    const alert = await screen.findByText("Credits are running low");
    expect(alert).toBeTruthy();
    expect(screen.getByText(/AI work stops until the credits reset/)).toBeTruthy();
    expect(screen.getByText(/Only 200 of 2,500 credits are left/)).toBeTruthy();
  });

  it("shows credits used up, with no negative remainder", async () => {
    open(paidOnL2({ used: 2504 }));
    expect(await screen.findByText("Credits are used up")).toBeTruthy();
    expect(screen.getByText(/AI work has stopped/)).toBeTruthy();
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("2,504 of 2,500 credits used");
    const remaining = screen.getByText("Remaining").parentElement!;
    expect(remaining.textContent).toBe("Remaining0");
  });

  it("offers no purchase on an Enterprise contract", async () => {
    open({ planId: "COPILOT_ENTERPRISE", interval: "YEAR", validUntil: PAID_UNTIL, allowance: 200_000, used: 10 });
    expect(await screen.findByText(/Enterprise contract/)).toBeTruthy();
    await screen.findByText("All plans");
    expect(screen.queryByRole("button", { name: /Buy|Upgrade|Renew/ })).toBeNull();
    expect((await rowOf("L3")).textContent).toContain("Set by contract");
  });

  it("lets only the account owner buy", async () => {
    open(paidOnL2(), { isOwner: false });
    await screen.findByText("All plans");
    expect(screen.getByText(/Only the account owner can buy or change the plan/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Buy|Upgrade|Renew/ })).toBeNull();
  });

  it("shows the account's coupon", async () => {
    open(paidOnL2({ coupon: { percentOfList: 70, validUntil: null, planIds: [] } }));
    expect(await screen.findByText("You pay 70% of the list price")).toBeTruthy();
  });

  it("confirms an upgrade with today's price and the reason, then pays in the shared payment modal", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    const l3 = await rowOf("L3");
    await waitFor(() => within(l3).getByText("Pay now ¥305"));
    fireEvent.click(within(l3).getByRole("button", { name: "Upgrade" }));

    const dialog = await screen.findByRole("dialog", { name: "Upgrade to L3" });
    expect(await within(dialog).findByText("¥305")).toBeTruthy();
    expect(within(dialog).getByText(/for every credit month that has not ended, this one included/)).toBeTruthy();

    await act(async () => {
      fireEvent.click(within(dialog).getByRole("button", { name: "Continue to payment" }));
    });
    await waitFor(() => expect(entityStore.activeCheckout?.billingPlanId).toBe("COPILOT_L3"));
    expect(client.current!.mutate).toHaveBeenCalledTimes(1);
    expect((client.current!.mutate.mock.calls[0][0] as any).variables).toEqual({
      planId: "COPILOT_L3",
      interval: "MONTH",
    });
    // The confirmation closes; the shared pending-payment modal takes over.
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Upgrade to L3" })).toBeNull());
    expect(await screen.findByRole("dialog", { name: i18n.t("billing.paymentPending.title") })).toBeTruthy();
  });

  it("renews from the current plan panel", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    const panel = screen.getByText("Current plan", { selector: "h3" }).closest("section")!;
    fireEvent.click(within(panel).getByRole("button", { name: "Renew" }));
    expect(await screen.findByRole("dialog", { name: "Renew L2" })).toBeTruthy();
  });

  it("scrolls to the plan table from the upgrade action", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    const panel = screen.getByText("Current plan", { selector: "h3" }).closest("section")!;
    fireEvent.click(within(panel).getByRole("button", { name: "Upgrade" }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("presents a plan refusal with its words when starting the payment is refused by the plan", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    const l3 = await rowOf("L3");
    await waitFor(() => within(l3).getByText("Pay now ¥305"));
    fireEvent.click(within(l3).getByRole("button", { name: "Upgrade" }));
    const dialog = await screen.findByRole("dialog", { name: "Upgrade to L3" });
    await within(dialog).findByText("¥305");
    backend.failWith.StartCopilotPlanCheckout = Object.assign(new Error("Upgrade required"), {
      errors: [
        {
          extensions: {
            exception: {
              upgradeRequired: true,
              resource: "GMV_MAX_ADS",
              resourceType: "planFeature",
              currentFeatureGroup: "PROFESSIONAL",
              requiredFeatureGroup: "BUSINESS",
            },
          },
        },
      ],
    });
    await act(async () => {
      fireEvent.click(within(dialog).getByRole("button", { name: "Continue to payment" }));
    });
    expect(await within(dialog).findByText("Your plan does not include this")).toBeTruthy();
    expect(within(dialog).getByText(/Professional does not include this feature. It needs Business or above/)).toBeTruthy();
  });

  it("lists finished payments in the payment records", async () => {
    open(paidOnL2());
    backend.payments.push(
      payment("pay-old", { status: "SUCCEEDED", subject: "TK Copilot L2, 1 month", paidAt: "2026-12-01T00:00:00.000Z" }),
    );
    await act(async () => {
      applyPatch(entityStore, { op: "add", path: "/payments/-", value: backend.payments[0] as any });
    });
    expect(await screen.findByText("TK Copilot L2, 1 month")).toBeTruthy();
  });
});
