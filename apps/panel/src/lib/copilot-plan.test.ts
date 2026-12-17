import { describe, expect, it } from "vitest";
import {
  checkoutInterval,
  creditBucket,
  creditLevel,
  creditsByBucket,
  defaultCopilotCurrency,
  formatMoneyMinor,
  subscriptionCurrency,
  formatCredits,
  offeredCheckout,
  planRowOffer,
  trialDaysLeft,
} from "./copilot-plan.js";

const price = { L0: 23_900, L1: 34_500, L2: 57_500, L3: 88_000 };

function offer(currentPlanId: string, rowPlanId: string) {
  const prices: Record<string, number> = {
    COPILOT_FREE: 0,
    COPILOT_ENTERPRISE_TRIAL: 0,
    COPILOT_L0: price.L0,
    COPILOT_L1: price.L1,
    COPILOT_L2: price.L2,
    COPILOT_L3: price.L3,
  };
  return planRowOffer({
    currentPlanId,
    currentMonthlyPriceMinor: prices[currentPlanId] ?? null,
    rowPlanId,
    rowMonthlyPriceMinor: prices[rowPlanId],
  });
}

describe("planRowOffer", () => {
  it("offers a trial account every paid level as a first purchase, and never a renewal", () => {
    expect(offer("COPILOT_ENTERPRISE_TRIAL", "COPILOT_L0")).toEqual({ state: "purchasable", checkout: "START" });
    expect(offer("COPILOT_ENTERPRISE_TRIAL", "COPILOT_L3")).toEqual({ state: "purchasable", checkout: "START" });
    expect(offer("COPILOT_ENTERPRISE_TRIAL", "COPILOT_FREE")).toEqual({ state: "later" });
  });

  it("offers every paid level to a Free account as a first purchase, and none for Free itself", () => {
    expect(offer("COPILOT_FREE", "COPILOT_FREE")).toEqual({ state: "current", checkout: null });
    expect(offer("COPILOT_FREE", "COPILOT_L0")).toEqual({ state: "purchasable", checkout: "START" });
    expect(offer("COPILOT_FREE", "COPILOT_L3")).toEqual({ state: "purchasable", checkout: "START" });
  });

  it("marks the paid plan current and renewable, higher levels as upgrades, lower ones as later", () => {
    expect(offer("COPILOT_L2", "COPILOT_L2")).toEqual({ state: "current", checkout: "RENEWAL" });
    expect(offer("COPILOT_L2", "COPILOT_L3")).toEqual({ state: "purchasable", checkout: "UPGRADE" });
    expect(offer("COPILOT_L2", "COPILOT_L1")).toEqual({ state: "later" });
    expect(offer("COPILOT_L2", "COPILOT_FREE")).toEqual({ state: "later" });
  });

  it("leaves every row to the contract on an Enterprise account", () => {
    expect(
      planRowOffer({
        currentPlanId: "COPILOT_ENTERPRISE",
        currentMonthlyPriceMinor: null,
        rowPlanId: "COPILOT_L3",
        rowMonthlyPriceMinor: price.L3,
      }),
    ).toEqual({ state: "contract" });
  });

  it("fails on a paid plan the catalog does not list instead of guessing its rank", () => {
    expect(() =>
      planRowOffer({
        currentPlanId: "COPILOT_L9",
        currentMonthlyPriceMinor: null,
        rowPlanId: "COPILOT_L3",
        rowMonthlyPriceMinor: price.L3,
      }),
    ).toThrow("COPILOT_L9");
  });

  it("names the checkout a row offers", () => {
    expect(offeredCheckout(offer("COPILOT_L2", "COPILOT_L3"))).toBe("UPGRADE");
    expect(offeredCheckout(offer("COPILOT_L2", "COPILOT_L2"))).toBe("RENEWAL");
    expect(offeredCheckout(offer("COPILOT_FREE", "COPILOT_FREE"))).toBeNull();
    expect(offeredCheckout(offer("COPILOT_L2", "COPILOT_L1"))).toBeNull();
  });
});

describe("checkoutInterval", () => {
  it("uses the picked interval for a first purchase and a renewal", () => {
    expect(checkoutInterval("START", "YEAR", null)).toBe("YEAR");
    expect(checkoutInterval("RENEWAL", "YEAR", "MONTH")).toBe("YEAR");
  });

  it("keeps the subscription's interval for an upgrade, monthly when none is recorded", () => {
    expect(checkoutInterval("UPGRADE", "MONTH", "YEAR")).toBe("YEAR");
    expect(checkoutInterval("UPGRADE", "YEAR", "MONTH")).toBe("MONTH");
    expect(checkoutInterval("UPGRADE", "YEAR", null)).toBe("MONTH");
  });
});

describe("creditLevel", () => {
  it("is exhausted at zero and below, low at a tenth left, ok above", () => {
    expect(creditLevel({ allowanceCredits: 1000, remainingCredits: 0 })).toBe("exhausted");
    expect(creditLevel({ allowanceCredits: 1000, remainingCredits: -4 })).toBe("exhausted");
    expect(creditLevel({ allowanceCredits: 1000, remainingCredits: 100 })).toBe("low");
    expect(creditLevel({ allowanceCredits: 1000, remainingCredits: 101 })).toBe("ok");
  });
});

describe("credit categories", () => {
  it("groups Customer Service, Affiliate and everything else", () => {
    expect(creditBucket("CS_RUN")).toBe("customerService");
    expect(creditBucket("AFFILIATE_RUN")).toBe("affiliate");
    expect(creditBucket("DESKTOP_TOKENS")).toBe("other");
    expect(
      creditsByBucket([
        { category: "CS_RUN", credits: 10 },
        { category: "AFFILIATE_RUN", credits: 8 },
        { category: "AGENT_RUN_TOKENS", credits: 1.5 },
        { category: "IMAGE_UNITS", credits: 0.5 },
      ]),
    ).toEqual({ customerService: 10, affiliate: 8, other: 2 });
  });
});

describe("formatting", () => {
  it("prints whole amounts without decimals, in the currency given", () => {
    expect(formatMoneyMinor(23_900, "CNY", "en")).toBe("¥239");
    expect(formatMoneyMinor(23_950, "CNY", "en")).toBe("¥239.50");
    expect(formatMoneyMinor(3_300, "USD", "en")).toBe("$33");
    expect(formatMoneyMinor(3_350, "USD", "zh")).toBe("$33.50");
    expect(formatCredits(1234.56, "en")).toBe("1,234.6");
  });
});

describe("currency", () => {
  it("reads a subscription's currency from the provider that took the payment", () => {
    expect(subscriptionCurrency("LAKALA")).toBe("CNY");
    expect(subscriptionCurrency("STRIPE")).toBe("USD");
    expect(subscriptionCurrency("MANUAL")).toBeNull();
    expect(subscriptionCurrency(null)).toBeNull();
  });

  it("starts in the subscription's currency, else Chinese in CNY and every other language in USD", () => {
    expect(defaultCopilotCurrency("STRIPE", "zh")).toBe("USD");
    expect(defaultCopilotCurrency("LAKALA", "en")).toBe("CNY");
    expect(defaultCopilotCurrency(null, "zh")).toBe("CNY");
    expect(defaultCopilotCurrency(null, "zh-CN")).toBe("CNY");
    expect(defaultCopilotCurrency("MANUAL", "de")).toBe("USD");
  });
});

describe("trialDaysLeft", () => {
  const now = Date.parse("2026-12-17T10:00:00.000Z");
  it("counts a started day and reads exactly 14 days as 14", () => {
    expect(trialDaysLeft("2026-12-31T10:00:00.000Z", now)).toBe(14);
    expect(trialDaysLeft("2026-12-18T09:00:00.000Z", now)).toBe(1);
  });
  it("never goes below 1 while the period runs", () => {
    expect(trialDaysLeft("2026-12-17T10:00:00.001Z", now)).toBe(1);
  });
});
