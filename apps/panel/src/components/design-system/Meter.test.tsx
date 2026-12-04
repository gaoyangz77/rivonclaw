// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkSegmentedMeter, type TkMeterSegment } from "./Meter.js";

afterEach(cleanup);

const segments: TkMeterSegment[] = [
  { id: "cs", label: "AI customer service", value: 300, valueLabel: "300", series: 1 },
  { id: "affiliate", label: "AI creators", value: 100, valueLabel: "100", series: 2 },
  { id: "other", label: "Other", value: 0, valueLabel: "0", series: 3 },
];

function rects(container: HTMLElement) {
  return [...container.querySelectorAll("rect")].map((rect) => ({
    x: Number(rect.getAttribute("x")),
    width: Number(rect.getAttribute("width")),
    series: rect.getAttribute("class"),
  }));
}

describe("TkSegmentedMeter", () => {
  it("exposes the bar as a meter with a text value and repeats every value in the legend", () => {
    render(
      <TkSegmentedMeter
        label="Credits used"
        total={1000}
        segments={segments}
        valueText="400 of 1,000 credits used"
      />,
    );
    const meter = screen.getByRole("meter", { name: "Credits used" });
    expect(meter.getAttribute("aria-valuemax")).toBe("1000");
    expect(meter.getAttribute("aria-valuenow")).toBe("400");
    expect(meter.getAttribute("aria-valuetext")).toBe("400 of 1,000 credits used");
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "AI customer service300",
      "AI creators100",
      "Other0",
    ]);
  });

  it("sizes segments by attribute against the total, skipping empty ones", () => {
    const { container } = render(
      <TkSegmentedMeter label="Credits" total={1000} segments={segments} valueText="" />,
    );
    expect(rects(container)).toEqual([
      { x: 0, width: 30, series: "tk-v1-meter-segment tk-v1-meter-series-1" },
      { x: 30, width: 10, series: "tk-v1-meter-segment tk-v1-meter-series-2" },
    ]);
    expect(container.querySelector("[style]")).toBeNull();
  });

  it("scales to the segments when they exceed the total, so the bar never overflows", () => {
    const { container } = render(
      <TkSegmentedMeter label="Credits" total={200} segments={segments} valueText="" />,
    );
    expect(rects(container).map((rect) => rect.width)).toEqual([75, 25]);
    expect(screen.getByRole("meter").getAttribute("aria-valuemax")).toBe("400");
  });

  it("marks a warning or danger state and tolerates a zero total", () => {
    const { container, rerender } = render(
      <TkSegmentedMeter label="Credits" total={0} segments={[]} valueText="" state="danger" />,
    );
    expect(container.firstElementChild?.classList.contains("tk-v1-meter-danger")).toBe(true);
    expect(container.querySelectorAll("rect")).toHaveLength(0);
    rerender(<TkSegmentedMeter label="Credits" total={0} segments={[]} valueText="" state="warning" />);
    expect(container.firstElementChild?.classList.contains("tk-v1-meter-warning")).toBe(true);
  });
});
