// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import {
  TK_CHART_COLOR,
  TK_CHART_SERIES,
  TK_CHART_STATUS,
  TkChartShareBar,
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
