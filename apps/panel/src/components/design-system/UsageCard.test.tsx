// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkUsageCard, type TkUsageCardProps } from "./UsageCard.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(cleanup);

const props: TkUsageCardProps = {
  href: "/account/billing",
  title: "Credits this month",
  value: "L3",
  detail: "Used 2,640 / 4,000",
  meterLabel: "Credits used this month",
  total: 4000,
  used: 2640,
  meterValueText: "2,640 of 4,000 credits used",
  compactLabel: "Credits this month, L3, Used 2,640 / 4,000",
};

describe("TkUsageCard", () => {
  it("is a link that prints the title, the fact and the measure, with a meter that says it in words", () => {
    render(<TkUsageCard {...props} />);
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe("/account/billing");
    expect(link.textContent).toContain("Credits this month");
    expect(link.textContent).toContain("L3");
    expect(link.textContent).toContain("Used 2,640 / 4,000");
    const meter = screen.getByRole("meter", { name: "Credits used this month" });
    expect(meter.getAttribute("aria-valuemax")).toBe("4000");
    expect(meter.getAttribute("aria-valuenow")).toBe("2640");
    expect(meter.getAttribute("aria-valuetext")).toBe("2,640 of 4,000 credits used");
  });

  it("hands a plain click to onSelect and leaves a modified click to the browser", () => {
    const onSelect = vi.fn();
    render(<TkUsageCard {...props} onSelect={onSelect} />);
    const link = screen.getByRole("link");
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(onSelect).not.toHaveBeenCalled();
    // A handled click is cancelled, so the browser does not also follow the href.
    expect(fireEvent.click(link)).toBe(false);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("tints the card by state without dropping the numbers", () => {
    const { container, rerender } = render(<TkUsageCard {...props} state="warning" />);
    expect(container.querySelector(".tk-v1-usage-card-warning")).toBeTruthy();
    expect(container.querySelector(".tk-v1-meter-warning")).toBeTruthy();
    rerender(<TkUsageCard {...props} state="danger" />);
    expect(container.querySelector(".tk-v1-usage-card-danger")).toBeTruthy();
    expect(container.querySelector(".tk-v1-meter-danger")).toBeTruthy();
    expect(screen.getByRole("link").textContent).toContain("Used 2,640 / 4,000");
  });

  it("compact keeps the meter alone and names the link by the same numbers", () => {
    const { container } = render(<TkUsageCard {...props} compact />);
    const link = screen.getByRole("link", { name: props.compactLabel });
    expect(tooltipTextOf(link)).toBe(props.compactLabel);
    expect(container.querySelector(".tk-v1-usage-card-head")).toBeNull();
    expect(container.querySelector(".tk-v1-usage-card-detail")).toBeNull();
    expect(container.querySelector('[role="meter"]')).toBeTruthy();
  });
});
