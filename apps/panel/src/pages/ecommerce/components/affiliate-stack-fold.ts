import type { AffiliateStackedChartData } from "../affiliate-analytics.js";

/** The key of the series that collects every stack beyond the colours a chart has. */
export const AFFILIATE_OTHER_SERIES_KEY = "series_other";

/**
 * Keeps the largest `maxSeries` stacks of a stacked chart and sums the rest into one
 * "other" series, so no two stacks ever share a colour. The kept stacks stay in their
 * original order; the result is unchanged when everything fits.
 */
export function foldStackedChartSeries(
  chart: AffiliateStackedChartData,
  maxSeries: number,
  otherLabel: string,
): AffiliateStackedChartData & { otherKey: string | null } {
  if (chart.series.length <= maxSeries) return { ...chart, otherKey: null };

  const total = (key: string) => chart.rows.reduce((sum, row) => sum + (Number(row[key]) || 0), 0);
  const largest = new Set(
    [...chart.series]
      .sort((a, b) => total(b.key) - total(a.key))
      .slice(0, maxSeries)
      .map((series) => series.key),
  );
  const kept = chart.series.filter((series) => largest.has(series.key));
  const folded = chart.series.filter((series) => !largest.has(series.key));

  const rows = chart.rows.map((row) => {
    const next: Record<string, unknown> = { ...row };
    let other = 0;
    for (const series of folded) {
      other += Number(row[series.key]) || 0;
      delete next[series.key];
    }
    next[AFFILIATE_OTHER_SERIES_KEY] = other;
    return next;
  });
  return {
    ...chart,
    rows,
    series: [...kept, { key: AFFILIATE_OTHER_SERIES_KEY, label: otherLabel }],
    otherKey: AFFILIATE_OTHER_SERIES_KEY,
  };
}
