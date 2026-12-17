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
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";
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

function open(
  options: StatusOptions = {},
  { isOwner = true, initialView = {} }: { isOwner?: boolean; initialView?: Record<string, string> } = {},
) {
  backend = createBackend(planStatus(options));
  client.current = createFakeClient(backend);
  applyPatch(entityStore, { op: "replace", path: "/currentUser", value: user(isOwner) });
  render(
    <TestWorkspaceTab initialView={initialView}>
      <BillingPage />
    </TestWorkspaceTab>,
  );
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
    render(
      <TestWorkspaceTab>
        <BillingPage />
      </TestWorkspaceTab>,
    );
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
    expect(screen.getByText("Payment history")).toBeTruthy();

    // 100 credits, 20 used: the meter and both numbers.
    const meter = screen.getByRole("meter", { name: "Credits used this month" });
    expect(meter.getAttribute("aria-valuetext")).toBe("20 of 100 credits used");
    expect(screen.getByText("AI Customer Service").parentElement?.textContent).toContain("20");
    expect(screen.getByText("AI Creators")).toBeTruthy();
    expect(screen.getByText("Other")).toBeTruthy();

    // English with no paid subscription starts in USD; the currency switch moves every price to CNY.
    const l0 = await rowOf("L0");
    await waitFor(() => expect(within(l0).getByText("Pay $33")).toBeTruthy());
    expect(within(l0).getByRole("button", { name: "Buy" })).toBeTruthy();
    expect(within(await rowOf("L8")).getByText("Pay $1,389")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "CNY (WeChat Pay / Alipay)" }));
    await waitFor(() => expect(within(l0).getByText("Pay ¥239")).toBeTruthy());
    expect(within(await rowOf("L8")).getByText("Pay ¥9,999")).toBeTruthy();
    // Free is the current plan and offers nothing.
    const free = await rowOf("Free");
    expect(free.getAttribute("aria-current")).toBe("true");
    expect(within(free).queryByRole("button")).toBeNull();
  });

  it("applies the upgrade rules per row on a paid plan", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    const l1 = await rowOf("L1");
    expect(within(l1).getByText("Available after current period ends")).toBeTruthy();
    expect(within(l1).queryByRole("button")).toBeNull();
    expect(within(await rowOf("Free")).getByText("Available after current period ends")).toBeTruthy();

    const l2 = await rowOf("L2");
    expect(l2.getAttribute("aria-current")).toBe("true");
    expect(within(l2).getByText("Current plan")).toBeTruthy();
    expect(within(l2).getByRole("button", { name: "Renew" })).toBeTruthy();

    // The upgrade to L3 costs the monthly difference: 880 - 575 = 305.
    const l3 = await rowOf("L3");
    await waitFor(() => expect(within(l3).getByText("Pay ¥305")).toBeTruthy());
    expect(within(l3).getByRole("button", { name: "Upgrade" })).toBeTruthy();
  });

  it("says that an upgrade keeps the billing interval when the other interval is picked", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    expect(screen.queryByText(/Upgrades keep your current billing interval/)).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Annual" }));
    expect(await screen.findByText(/Upgrades keep your current billing interval \(Monthly\)/)).toBeTruthy();
    expect(screen.getByText(/Annual billing: pay for 10 months, get 12/)).toBeTruthy();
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
    expect(screen.getByText(/AI actions pause until they reset/)).toBeTruthy();
    expect(screen.getByText(/Only 200 of 2,500 credits remain/)).toBeTruthy();
  });

  it("shows credits used up, with no negative remainder", async () => {
    open(paidOnL2({ used: 2504 }));
    expect(await screen.findByText("Credits used up")).toBeTruthy();
    expect(screen.getByText(/AI actions have paused/)).toBeTruthy();
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toBe("2,504 of 2,500 credits used");
    const remaining = screen.getByText("Remaining").parentElement!;
    expect(remaining.textContent).toBe("Remaining0");
  });

  it("offers no purchase on an Enterprise contract", async () => {
    open({ planId: "COPILOT_ENTERPRISE", interval: "YEAR", validUntil: PAID_UNTIL, allowance: 200_000, used: 10 });
    expect(await screen.findByText(/Enterprise contract/)).toBeTruthy();
    await screen.findByText("All plans");
    expect(screen.queryByRole("button", { name: /Buy|Upgrade|Renew/ })).toBeNull();
    expect((await rowOf("L3")).textContent).toContain("Custom contract");
  });

  it("shows a trial with its end date and days left, offers upgrade and every level, never renew", async () => {
    const validUntil = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    open({ planId: "COPILOT_ENTERPRISE_TRIAL", validUntil, provider: "MANUAL", used: 20 });
    const panel = (await screen.findByText("Current plan", { selector: "h3" })).closest("section")!;
    expect(within(panel).getByText("Enterprise trial")).toBeTruthy();
    expect(within(panel).getByText("Free trial")).toBeTruthy();
    expect(within(panel).getByText("5d left")).toBeTruthy();
    expect(within(panel).getByText("Every feature is available during the trial")).toBeTruthy();
    expect(within(panel).queryByRole("button", { name: "Renew" })).toBeNull();
    expect(within(panel).getByRole("button", { name: "Upgrade" })).toBeTruthy();
    expect(within(await rowOf("L0")).getByRole("button", { name: "Buy" })).toBeTruthy();
    expect(within(await rowOf("L8")).getByRole("button", { name: "Buy" })).toBeTruthy();
  });

  it("lets only the account owner buy", async () => {
    open(paidOnL2(), { isOwner: false });
    await screen.findByText("All plans");
    expect(screen.getByText(/Only the account owner can purchase or change the plan/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Buy|Upgrade|Renew/ })).toBeNull();
  });

  it("shows the account's coupon", async () => {
    open(paidOnL2({ coupon: { percentOfList: 70, validUntil: null, planIds: [] } }));
    expect(await screen.findByText("You pay 70% of list price")).toBeTruthy();
  });

  it("confirms an upgrade with today's price and the reason, then pays in the shared payment modal", async () => {
    open(paidOnL2());
    await screen.findByText("All plans");
    const l3 = await rowOf("L3");
    await waitFor(() => within(l3).getByText("Pay ¥305"));
    fireEvent.click(within(l3).getByRole("button", { name: "Upgrade" }));

    const dialog = await screen.findByRole("dialog", { name: "Upgrade to L3" });
    expect(await within(dialog).findByText("¥305")).toBeTruthy();
    expect(within(dialog).getByText(/for every remaining credit month, including this one/)).toBeTruthy();

    await act(async () => {
      fireEvent.click(within(dialog).getByRole("button", { name: "Continue to checkout" }));
    });
    await waitFor(() => expect(entityStore.activeCheckout?.billingPlanId).toBe("COPILOT_L3"));
    expect(client.current!.mutate).toHaveBeenCalledTimes(1);
    expect((client.current!.mutate.mock.calls[0][0] as any).variables).toEqual({
      planId: "COPILOT_L3",
      interval: "MONTH",
      currency: "CNY",
    });
    // The confirmation closes; the shared pending-payment modal takes over.
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Upgrade to L3" })).toBeNull());
    expect(await screen.findByRole("dialog", { name: i18n.t("billing.paymentPending.title") })).toBeTruthy();
  });

  it("starts a subscription paid by card in USD, and keeps quoting in it", async () => {
    open(paidOnL2({ provider: "STRIPE" }));
    await screen.findByText("All plans");
    // The upgrade to L3 costs the monthly difference in dollars: 122 - 80 = 42.
    await waitFor(async () => expect(within(await rowOf("L3")).getByText("Pay $42")).toBeTruthy());
    expect(screen.getByRole("radio", { name: "USD (card)" }).getAttribute("aria-checked")).toBe("true");
  });

  it("buys annually by card: twelve months listed, ten charged, Stripe opened in a new tab", async () => {
    const opened = vi.spyOn(window, "open").mockReturnValue(null);
    open({ planId: "COPILOT_FREE", used: 20 });
    await screen.findByText("All plans");
    fireEvent.click(screen.getByRole("radio", { name: "Annual" }));
    const l0 = await rowOf("L0");
    await waitFor(() => expect(within(l0).getByText("Pay $330")).toBeTruthy());
    expect(within(l0).getByText("$330 / year")).toBeTruthy();
    fireEvent.click(within(l0).getByRole("button", { name: "Buy" }));

    const dialog = await screen.findByRole("dialog", { name: "Buy L0" });
    expect(await within(dialog).findByText("$330")).toBeTruthy();
    expect(within(dialog).getByText(/List price: \$396/)).toBeTruthy();
    expect(within(dialog).getByText(/Annual price applied: pay for 10 months, get 12/)).toBeTruthy();
    await act(async () => {
      fireEvent.click(within(dialog).getByRole("button", { name: "Continue to checkout" }));
    });
    await waitFor(() => expect(opened).toHaveBeenCalled());
    expect((client.current!.mutate.mock.calls[0][0] as any).variables).toEqual({
      planId: "COPILOT_L0",
      interval: "YEAR",
      currency: "USD",
      successUrl: `${window.location.origin}/account/billing?checkout=success`,
      cancelUrl: `${window.location.origin}/account/billing?checkout=cancel`,
    });
    expect(opened).toHaveBeenCalledWith("https://checkout.example.test/pay-1", "_blank", "noopener,noreferrer");
    expect(entityStore.activeCheckout?.provider).toBe("STRIPE");
    opened.mockRestore();
  });

  it("reads the plan again when the card checkout returns, and removes the parameter", async () => {
    let view: Record<string, string> = {};
    backend = createBackend(planStatus(paidOnL2()));
    client.current = createFakeClient(backend);
    applyPatch(entityStore, { op: "replace", path: "/currentUser", value: user() });
    render(
      <TestWorkspaceTab initialView={{ checkout: "success" }} onView={(next) => (view = next)}>
        <BillingPage />
      </TestWorkspaceTab>,
    );
    await screen.findByText("All plans");
    await waitFor(() => expect(backend.calls.filter((name) => name === "CopilotPlanStatus").length).toBeGreaterThan(1));
    expect(view).toEqual({});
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
    await waitFor(() => within(l3).getByText("Pay ¥305"));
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
      fireEvent.click(within(dialog).getByRole("button", { name: "Continue to checkout" }));
    });
    expect(await within(dialog).findByText("Not included in your plan")).toBeTruthy();
    expect(within(dialog).getByText(/Professional doesn't include this feature\. Upgrade to Business or higher to unlock it/)).toBeTruthy();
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
