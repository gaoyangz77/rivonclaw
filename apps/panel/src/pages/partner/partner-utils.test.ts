import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  currentPrice,
  customerLabel,
  customerSubline,
  customerTotal,
  formatPartnerMoney,
  formatRate,
  planEnd,
  reachedCounts,
} from "./partner-utils.js";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2026-12-10T08:00:00Z");
const inDays = (days: number) => new Date(NOW + days * DAY).toISOString();

describe("customers per step", () => {
  const counts = { signedUp: 2, shopConnected: 3, aiOn: 1, paid: 4, endingWithin30Days: 2 };

  it("counts a customer at every step they have reached", () => {
    expect(reachedCounts(counts)).toEqual({
      SIGNED_UP: 10,
      SHOP_CONNECTED: 8,
      AI_ON: 5,
      PAID: 4,
    });
  });

  it("totals the customers once each", () => {
    expect(customerTotal(counts)).toBe(10);
    expect(customerTotal({ ...counts, signedUp: 0, shopConnected: 0, aiOn: 0, paid: 0 })).toBe(0);
  });
});

describe("where a plan stands", () => {
  it("has no end for a customer who never bought a plan", () => {
    expect(planEnd({ planActive: false, currentPeriodEnd: null }, NOW)).toEqual({ kind: "none" });
  });

  it("calls an inactive plan with an end date in the past ended", () => {
    expect(planEnd({ planActive: false, currentPeriodEnd: inDays(-3) }, NOW)).toEqual({ kind: "ended" });
  });

  it("warns on a running plan that ends within 30 days, counting a started day as a day", () => {
    expect(planEnd({ planActive: true, currentPeriodEnd: inDays(12) }, NOW)).toEqual({ kind: "soon", days: 12 });
    expect(planEnd({ planActive: true, currentPeriodEnd: inDays(30) }, NOW)).toEqual({ kind: "soon", days: 30 });
    expect(planEnd({ planActive: true, currentPeriodEnd: new Date(NOW + 2 * 60 * 60 * 1000).toISOString() }, NOW)).toEqual({
      kind: "soon",
      days: 1,
    });
  });

  it("leaves a plan with more than 30 days left alone", () => {
    expect(planEnd({ planActive: true, currentPeriodEnd: inDays(31) }, NOW)).toEqual({ kind: "later" });
  });
});

describe("what the customer pays", () => {
  const base = {
    planActive: true,
    billingInterval: GQL.BillingInterval.Year,
    lastPaidAmountMinor: 575000,
    lastListAmountMinor: 690000,
    lastPaymentCurrency: GQL.Currency.Cny,
  };

  it("shows the paid amount with the list price when a discount lowered it", () => {
    expect(currentPrice(base)).toEqual({ paidMinor: 575000, listMinor: 690000, currency: "CNY", interval: "YEAR" });
  });

  it("leaves the list price out when it equals what was paid", () => {
    expect(currentPrice({ ...base, lastListAmountMinor: 575000 })?.listMinor).toBeNull();
  });

  it("shows no price after the plan has ended or on Free", () => {
    expect(currentPrice({ ...base, planActive: false })).toBeNull();
    expect(currentPrice({ ...base, lastPaidAmountMinor: null })).toBeNull();
  });
});

describe("money and rates", () => {
  it("always shows the cents and uses a true minus for a refund", () => {
    expect(formatPartnerMoney(345000, "CNY", "en")).toBe("¥3,450.00");
    expect(formatPartnerMoney(-11500, "CNY", "en")).toBe("−¥115.00");
    expect(formatPartnerMoney(9600, "USD", "en")).toBe("$96.00");
    expect(formatPartnerMoney(0, "USD", "en")).toBe("$0.00");
  });

  it("reads basis points as a percentage", () => {
    expect(formatRate(2000, "en")).toBe("20%");
    expect(formatRate(1250, "en")).toBe("12.5%");
  });
});

describe("how a customer is named", () => {
  const row = { alias: "敏敏母婴", accountName: "赵敏", maskedContact: "186****9031" };

  it("goes by the agent's own name, then the account's", () => {
    expect(customerLabel(row)).toBe("敏敏母婴");
    expect(customerLabel({ ...row, alias: null })).toBe("赵敏");
    expect(customerLabel({ alias: null, accountName: null, maskedContact: "ng***@gmail.com" })).toBe(
      "ng***@gmail.com",
    );
  });

  it("puts the account name under an alias and only the contact under an account name", () => {
    expect(customerSubline(row)).toBe("赵敏 · 186****9031");
    expect(customerSubline({ ...row, alias: null })).toBe("186****9031");
  });
});
