import type { ReactNode } from "react";
import "./tk-v1.css";

/**
 * The colours of chart marks (README 6.30). Lines, bars and swatches are SVG marks: their colour
 * is an SVG attribute (`stroke` / `fill`), so these helpers hand out `var(--tk-v1-*)` strings and
 * a chart needs no stylesheet colour and no inline style.
 *
 * Series colours say WHICH series. A state (good, late, failed) uses the status tokens with a
 * label (`TK_CHART_STATUS`), never a series slot. Text is never drawn in a series colour.
 */

/** The eight categorical series colours, in the fixed order a chart assigns them. */
export const TK_CHART_SERIES = [
  "var(--tk-v1-chart-1)",
  "var(--tk-v1-chart-2)",
  "var(--tk-v1-chart-3)",
  "var(--tk-v1-chart-4)",
  "var(--tk-v1-chart-5)",
  "var(--tk-v1-chart-6)",
  "var(--tk-v1-chart-7)",
  "var(--tk-v1-chart-8)",
] as const;

/**
 * Colour of the series at `index` (0-based). A ninth series throws: the caller folds the rest
 * into one "other" series, because a recycled colour would name two series the same.
 */
export function tkChartSeriesColor(index: number): string {
  const color = TK_CHART_SERIES[index];
  if (!Number.isInteger(index) || color === undefined) {
    throw new RangeError(
      `A chart has ${TK_CHART_SERIES.length} series colours; series ${index} must be folded into "other" by the caller.`,
    );
  }
  return color;
}

/** Non-series marks: the grid, the axis, a dashed comparison series, a highlighted band. */
export const TK_CHART_COLOR = {
  grid: "var(--tk-v1-chart-grid)",
  axis: "var(--tk-v1-chart-axis)",
  reference: "var(--tk-v1-chart-reference)",
  band: "var(--tk-v1-chart-band)",
} as const;

/** What a mark that means a state is drawn in; always with a label saying the state. */
export const TK_CHART_STATUS = {
  success: "var(--tk-v1-success)",
  warning: "var(--tk-v1-warning)",
  danger: "var(--tk-v1-danger)",
  info: "var(--tk-v1-info)",
} as const;

/**
 * The name of a series in a chart library's own legend. A library paints the entry's text in its
 * series colour; text never wears a series colour, so the swatch carries the colour and the name
 * keeps the text colour. Pass it as the legend's formatter.
 */
export function tkChartLegendText(value: ReactNode): ReactNode {
  return <span className="tk-v1-chart-legend-text">{value}</span>;
}

/** The small colour key beside a series name. A dashed swatch keys a reference series. */
export function TkChartSwatch({ color, dashed = false }: { color: string; dashed?: boolean }) {
  return (
    <svg className="tk-v1-chart-swatch" width="14" height="8" viewBox="0 0 14 8" aria-hidden="true">
      {dashed ? (
        <line x1="0" y1="4" x2="14" y2="4" stroke={color} strokeWidth="2" strokeDasharray="4 2" />
      ) : (
        <rect x="0" y="1" width="14" height="6" rx="3" fill={color} />
      )}
    </svg>
  );
}

/** Shares of a whole as one bar, each segment in its series colour. */
export function TkChartShareBar({
  segments,
}: {
  segments: ReadonlyArray<{ key: string; share: number; color: string; title: string }>;
}) {
  let offset = 0;
  return (
    <svg
      className="tk-v1-chart-share-bar"
      width="100%"
      height="6"
      viewBox="0 0 100 6"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {segments.map((segment) => {
        const x = offset;
        offset += segment.share;
        return (
          <rect key={segment.key} x={x} y="0" width={segment.share} height="6" fill={segment.color}>
            <title>{segment.title}</title>
          </rect>
        );
      })}
    </svg>
  );
}
