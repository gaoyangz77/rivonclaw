import { describe, expect, it } from "vitest";
import { AFFILIATE_OTHER_SERIES_KEY, foldStackedChartSeries } from "./affiliate-stack-fold.js";

const chart = {
  categoryDimension: "SHOP_NAME",
  rows: [
    { category: "A", series_0: 1, series_1: 10, series_2: 2 },
    { category: "B", series_0: 1, series_1: 20, series_2: 3 },
  ],
  series: [
    { key: "series_0", label: "x" },
    { key: "series_1", label: "y" },
    { key: "series_2", label: "z" },
  ],
};

describe("foldStackedChartSeries", () => {
  it("leaves a chart that fits untouched", () => {
    const folded = foldStackedChartSeries(chart, 3, "Other");
    expect(folded.series).toEqual(chart.series);
    expect(folded.rows).toEqual(chart.rows);
    expect(folded.otherKey).toBeNull();
  });

  it("keeps the largest stacks in order and sums the rest into one other series", () => {
    const folded = foldStackedChartSeries(chart, 2, "Other");
    expect(folded.series.map((series) => series.key)).toEqual([
      "series_1",
      "series_2",
      AFFILIATE_OTHER_SERIES_KEY,
    ]);
    expect(folded.series.at(-1)?.label).toBe("Other");
    expect(folded.rows[0]).toEqual({
      category: "A",
      series_1: 10,
      series_2: 2,
      [AFFILIATE_OTHER_SERIES_KEY]: 1,
    });
    expect(folded.otherKey).toBe(AFFILIATE_OTHER_SERIES_KEY);
  });
});
