// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import {
  TK_CHART_COLOR,
  TK_CHART_SERIES,
  TK_CHART_STATUS,
  TkChartDonut,
  TkChartHistogram,
  TkChartLegend,
  TkChartShareBar,
  TkChartShareList,
  TkChartSwatch,
  tkChartLegendText,
  tkChartSeriesColor,
} from "./Chart.js";

afterEach(cleanup);

describe("chart palette", () => {
  it("hands out the eight series tokens in their fixed order", () => {
    expect(TK_CHART_SERIES).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `var(--tk-v1-chart-${n})`));
    expect(tkChartSeriesColor(0)).toBe("var(--tk-v1-chart-1)");
    expect(tkChartSeriesColor(7)).toBe("var(--tk-v1-chart-8)");
  });

  it("throws past the eighth series instead of recycling a colour", () => {
    expect(() => tkChartSeriesColor(8)).toThrow(RangeError);
    expect(() => tkChartSeriesColor(-1)).toThrow(RangeError);
    expect(() => tkChartSeriesColor(1.5)).toThrow(RangeError);
  });

  it("names the non-series marks and the state colours by token", () => {
    expect(TK_CHART_COLOR).toEqual({
      grid: "var(--tk-v1-chart-grid)",
      axis: "var(--tk-v1-chart-axis)",
      reference: "var(--tk-v1-chart-reference)",
      band: "var(--tk-v1-chart-band)",
    });
    expect(TK_CHART_STATUS.danger).toBe("var(--tk-v1-danger)");
    expect(TK_CHART_STATUS.info).toBe("var(--tk-v1-info)");
  });

  it("keeps a legend entry's name in the text colour", () => {
    const { container } = render(<>{tkChartLegendText("Orders")}</>);
    const name = container.querySelector(".tk-v1-chart-legend-text");
    expect(name?.textContent).toBe("Orders");
    expect(name?.getAttribute("style")).toBeNull();
  });

  it("draws a solid or a dashed swatch in the given colour", () => {
    const { container } = render(
      <>
        <TkChartSwatch color="var(--tk-v1-chart-2)" />
        <TkChartSwatch color="var(--tk-v1-chart-reference)" dashed />
      </>,
    );
    const [solid, dashed] = Array.from(container.querySelectorAll("svg.tk-v1-chart-swatch"));
    expect(solid?.querySelector("rect")?.getAttribute("fill")).toBe("var(--tk-v1-chart-2)");
    expect(dashed?.querySelector("line")?.getAttribute("stroke-dasharray")).toBe("4 2");
  });

  it("lays shares of a whole end to end, each with its title", () => {
    const { container } = render(
      <TkChartShareBar
        segments={[
          { key: "a", share: 30, color: "var(--tk-v1-chart-1)", title: "A: 30%" },
          { key: "b", share: 70, color: "var(--tk-v1-chart-2)", title: "B: 70%" },
        ]}
      />,
    );
    const rects = Array.from(container.querySelectorAll("rect"));
    expect(rects.map((rect) => rect.getAttribute("x"))).toEqual(["0", "30"]);
    expect(rects[1]?.querySelector("title")?.textContent).toBe("B: 70%");
  });
});

describe("share and distribution charts", () => {
  const segments = [
    { key: "a", share: 0.6, label: "Video", valueText: "60%" },
    { key: "b", share: 0.9, label: "Live", valueText: "90%" },
  ];

  it("draws a donut whose segments never run past 100% and keep a neutral track", () => {
    const { container } = render(<TkChartDonut segments={segments} label="Channel share" summary="Video: 60%" />);
    const circles = Array.from(container.querySelectorAll("circle"));
    expect(circles).toHaveLength(3);
    expect(circles[1]?.getAttribute("stroke")).toBe("var(--tk-v1-chart-1)");
    expect(circles[2]?.getAttribute("stroke-dasharray")).toBe("40 60");
    expect(circles[2]?.getAttribute("stroke-dashoffset")).toBe("-60");
    expect(container.querySelector("title")?.textContent).toBe("Video: 60%");
  });

  it("lists each share with its value, and adds a bar per row on request", () => {
    const { container, rerender } = render(<TkChartShareList segments={segments} />);
    expect(container.querySelectorAll("li")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-chart-share-track")).toBeNull();
    rerender(<TkChartShareList segments={segments} bars />);
    expect(container.querySelectorAll(".tk-v1-chart-share-track")).toHaveLength(2);
  });

  it("names every legend entry with its count", () => {
    const { container } = render(
      <TkChartLegend
        items={[
          { key: "actual", label: "Past approvals", tone: "accent", count: "1,204" },
          { key: "model", label: "AI picks", tone: "success", count: "980" },
        ]}
      />,
    );
    expect(container.textContent).toContain("Past approvals");
    expect(container.textContent).toContain("980");
  });

  it("draws one bar per series and group, each with its title", () => {
    const { container } = render(
      <TkChartHistogram
        label="Sales buckets"
        groups={[
          { key: "low", label: "0-10" },
          { key: "high", label: "10+" },
        ]}
        series={[
          { key: "actual", tone: "accent", values: [0.5, 0.25], titles: ["A low", "A high"] },
          { key: "model", tone: "success", values: [0.1, 0.9], titles: ["M low", "M high"] },
        ]}
      />,
    );
    expect(container.querySelectorAll("rect")).toHaveLength(4);
    expect(container.querySelector("svg")?.getAttribute("aria-label")).toBe("Sales buckets");
    expect(container.textContent).toContain("M high");
  });
});
