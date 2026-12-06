import { describe, expect, it } from "vitest";
import { TK_CHART_COLOR, TK_CHART_SERIES } from "../../components/design-system/index.js";
import { experimentSeriesColor } from "./experiment-chart-colors.js";

describe("experimentSeriesColor", () => {
  it("hands out the eight series colours in order", () => {
    expect(TK_CHART_SERIES.map((_, index) => experimentSeriesColor(index))).toEqual([
      ...TK_CHART_SERIES,
    ]);
  });

  it("gives every variant past the eighth the neutral colour instead of throwing or recycling", () => {
    for (let index = TK_CHART_SERIES.length; index < 20; index += 1) {
      expect(experimentSeriesColor(index)).toBe(TK_CHART_COLOR.reference);
    }
  });
});
