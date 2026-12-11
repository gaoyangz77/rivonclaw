// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import panelI18n from "../../i18n/index.js";
import { ShopSnapshot } from "./ShopSnapshot.js";

const SNAPSHOT = {
  syncedProductCount: 128,
  unreadInquiryCount: 6,
  pendingSampleCount: 12,
  pendingAfterSaleCount: 3,
  urgentAfterSaleCount: 1,
  badReviewTotalCount: 4,
};

describe("ShopSnapshot", () => {
  beforeEach(async () => {
    await panelI18n.changeLanguage("en");
  });
  afterEach(cleanup);

  it("shows the five numbers with their labels on one narrow stat grid in a dialog", () => {
    const { container } = render(<ShopSnapshot snapshot={SNAPSHOT} variant="compact" />);
    expect(container.querySelector(".tk-v1-stat-grid-2xs")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-metric")).toHaveLength(5);
    expect(container.querySelectorAll(".tk-v1-metric-note")).toHaveLength(0);
    expect(screen.getByText("Synced products")).toBeTruthy();
    expect(screen.getByText("Low-rating reviews")).toBeTruthy();
    const values = [...container.querySelectorAll(".tk-v1-metric > strong")].map((el) => el.textContent);
    expect(values).toEqual(["128", "6", "12", "3", "4"]);
  });

  it("adds a one-line note under each number on the page, including the urgent returns", () => {
    const { container } = render(<ShopSnapshot snapshot={SNAPSHOT} />);
    expect(container.querySelector(".tk-v1-stat-grid-xs")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-metric-note")).toHaveLength(5);
    expect(screen.getByText("3 return & refund requests (1 urgent)")).toBeTruthy();
  });
});
