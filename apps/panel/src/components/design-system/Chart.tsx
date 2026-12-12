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

/**
 * A series' key in a chart's legend: the swatch and the series name (README 6.30). The name is cut
 * with an ellipsis when it is long; give its full text as `title` on the element you pass.
 */
export function TkChartKey({
  color,
  dashed = false,
  children,
}: {
  color: string;
  dashed?: boolean;
  children: ReactNode;
}) {
  return (
    <span className="tk-v1-chart-key">
      <TkChartSwatch color={color} dashed={dashed} />
      {children}
    </span>
  );
}

export interface TkChartTooltipRow {
  key: string;
  /** The series name; cut with an ellipsis when long. */
  label: ReactNode;
  value: ReactNode;
}

/**
 * The card a chart shows while the pointer is on a point (README 6.30): the point's title, then one
 * line per series with its value. Pass it as the chart library's tooltip content.
 */
export function TkChartTooltip({
  title,
  rows,
}: {
  title?: ReactNode;
  rows: readonly TkChartTooltipRow[];
}) {
  return (
    <div className="tk-v1-chart-tooltip">
      {title != null ? <strong className="tk-v1-chart-tooltip-title">{title}</strong> : null}
      {rows.map((row) => (
        <div className="tk-v1-chart-tooltip-row" key={row.key}>
          <span className="tk-v1-chart-tooltip-label">{row.label}</span>
          <b className="tk-v1-chart-tooltip-value">{row.value}</b>
        </div>
      ))}
    </div>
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

/** Colours of marks that mean a role in a comparison, not a position in a series (README 6.30). */
export const TK_CHART_TONE = {
  accent: "var(--tk-v1-accent)",
  success: "var(--tk-v1-success)",
  muted: "var(--tk-v1-fg-muted)",
  faint: "var(--tk-v1-border-strong)",
} as const;

export type TkChartTone = keyof typeof TK_CHART_TONE;

export interface TkChartLegendItem {
  key: string;
  label: string;
  tone: TkChartTone;
  /** The series' sample size or total, quiet after the name. */
  count?: ReactNode;
}

/** The key of a chart with a few series: a swatch, the name and a quiet count for each. */
export function TkChartLegend({ items }: { items: readonly TkChartLegendItem[] }) {
  return (
    <div className="tk-v1-chart-legend">
      {items.map((item) => (
        <span key={item.key}>
          <TkChartSwatch color={TK_CHART_TONE[item.tone]} />
          <strong>{item.label}</strong>
          {item.count != null ? <small>{item.count}</small> : null}
        </span>
      ))}
    </div>
  );
}

export interface TkChartHistogramSeries {
  key: string;
  tone: TkChartTone;
  /** One share (0..1) per group, in the order of `groups`. */
  values: readonly number[];
  /** The tooltip of each bar, one per group. */
  titles: readonly string[];
}

export interface TkChartHistogramProps {
  /** The buckets along the axis, left to right. */
  groups: ReadonlyArray<{ key: string; label: string }>;
  series: readonly TkChartHistogramSeries[];
  /** Names the chart for a screen reader. */
  label: string;
}

const HISTOGRAM_WIDTH = 720;
const HISTOGRAM_HEIGHT = 210;
const HISTOGRAM_PLOT_TOP = 12;
const HISTOGRAM_PLOT_HEIGHT = 150;

/**
 * Grouped bars of shares, one group per bucket and one bar per series (README 6.30). The tallest bar
 * fills the plot; three grid lines mark 0, half and the top. It scrolls sideways inside its own
 * frame when narrower than the plot.
 */
export function TkChartHistogram({ groups, series, label }: TkChartHistogramProps) {
  const maxShare = Math.max(0.01, ...series.flatMap((item) => item.values));
  const groupWidth = HISTOGRAM_WIDTH / Math.max(groups.length, 1);
  const barWidth = Math.min(22, Math.max(8, (groupWidth - 20) / Math.max(series.length, 1)));
  const barsWidth = barWidth * series.length;
  return (
    <div className="tk-v1-chart-histogram">
      <svg
        className="tk-v1-chart-histogram-svg"
        role="img"
        viewBox={`0 0 ${HISTOGRAM_WIDTH} ${HISTOGRAM_HEIGHT}`}
        aria-label={label}
      >
        {[0, 0.5, 1].map((step) => {
          const y = HISTOGRAM_PLOT_TOP + HISTOGRAM_PLOT_HEIGHT - step * HISTOGRAM_PLOT_HEIGHT;
          return (
            <line
              key={step}
              x1="0"
              x2={HISTOGRAM_WIDTH}
              y1={y}
              y2={y}
              stroke={TK_CHART_COLOR.grid}
              strokeWidth="1"
            />
          );
        })}
        {groups.map((group, groupIndex) => {
          const groupX = groupIndex * groupWidth + (groupWidth - barsWidth) / 2;
          return (
            <g key={group.key}>
              {series.map((item, seriesIndex) => {
                const share = item.values[groupIndex] ?? 0;
                const height = Math.max(2, (share / maxShare) * HISTOGRAM_PLOT_HEIGHT);
                return (
                  <rect
                    key={item.key}
                    x={groupX + seriesIndex * barWidth}
                    y={HISTOGRAM_PLOT_TOP + HISTOGRAM_PLOT_HEIGHT - height}
                    width={Math.max(4, barWidth - 3)}
                    height={height}
                    rx="3"
                    fill={TK_CHART_TONE[item.tone]}
                  >
                    <title>{item.titles[groupIndex]}</title>
                  </rect>
                );
              })}
              <text
                x={groupIndex * groupWidth + groupWidth / 2}
                y={HISTOGRAM_HEIGHT - 18}
                textAnchor="middle"
                fill="var(--tk-v1-fg-secondary)"
                fontSize="13"
                fontWeight="600"
              >
                {group.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export interface TkChartShareSegment {
  key: string;
  /** Share of the whole, 0..1. */
  share: number;
  /** Text of the row: the name. */
  label: ReactNode;
  /** The share as the seller reads it ("38%"). */
  valueText: string;
}

/**
 * A donut of shares (README 6.30). The ring starts at twelve o'clock; segments take series colours
 * in order. A neutral track stays visible for a share the platform did not report: the segments
 * never stretch to fill 100%. Pair it with `TkChartShareList`, which names each segment.
 */
export function TkChartDonut({
  segments,
  label,
  summary,
}: {
  segments: readonly TkChartShareSegment[];
  /** Names the chart for a screen reader. */
  label: string;
  /** The values in words, for the chart's tooltip. */
  summary: string;
}) {
  let offset = 0;
  const arcs = segments.map((segment, index) => {
    const start = offset;
    const size = Math.min(segment.share * 100, Math.max(0, 100 - start));
    offset += size;
    return { key: segment.key, start, size, color: tkChartSeriesColor(index % 5) };
  });
  return (
    <svg className="tk-v1-chart-donut" viewBox="0 0 120 120" role="img" aria-label={label}>
      <title>{summary}</title>
      <circle cx="60" cy="60" r="46" fill="none" stroke="var(--tk-v1-bg-subtle)" strokeWidth="14" />
      {arcs.map((arc) => (
        <circle
          key={arc.key}
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke={arc.color}
          strokeWidth="14"
          pathLength="100"
          strokeDasharray={`${arc.size} ${100 - arc.size}`}
          strokeDashoffset={-arc.start}
          transform="rotate(-90 60 60)"
        />
      ))}
    </svg>
  );
}

/**
 * The names beside a donut, or alone as bars (README 6.30): a swatch in the segment's series colour,
 * the label, the share, and with `bars` a thin bar of the share under each row.
 */
export function TkChartShareList({
  segments,
  bars = false,
}: {
  segments: readonly TkChartShareSegment[];
  bars?: boolean;
}) {
  return (
    <ul className="tk-v1-chart-share-list">
      {segments.map((segment, index) => {
        const color = tkChartSeriesColor(index % 5);
        return (
          <li key={segment.key}>
            <div className="tk-v1-chart-share-row">
              <span className="tk-v1-chart-share-dot" aria-hidden="true">
                <svg width="8" height="8" viewBox="0 0 8 8">
                  <rect width="8" height="8" rx="1" fill={color} />
                </svg>
              </span>
              <span className="tk-v1-chart-share-label">{segment.label}</span>
              <strong>{segment.valueText}</strong>
            </div>
            {bars ? (
              <svg
                className="tk-v1-chart-share-track"
                viewBox="0 0 100 5"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <rect width="100" height="5" rx="2" fill="var(--tk-v1-bg-subtle)" />
                <rect width={segment.share * 100} height="5" rx="2" fill={color} />
              </svg>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
