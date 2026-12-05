/**
 * Colours of the Customer Service dashboards' chart marks, read from Design System tokens.
 *
 * Chart lines, swatches and the allocation bar are SVG marks: their colour is an SVG attribute
 * (`stroke` / `fill`), so it needs no feature stylesheet and no inline style. The Design System has
 * no chart palette yet; until it does, every Customer Service chart takes its colours from here.
 */
export const CHART_COLOR = {
  ink: "var(--tk-v1-accent)",
  accent: "var(--tk-v1-signal)",
  good: "var(--tk-v1-success)",
  warn: "var(--tk-v1-warning)",
  danger: "var(--tk-v1-danger)",
  teal: "var(--tk-v1-ai-teal)",
  muted: "var(--tk-v1-fg-muted)",
  grid: "var(--tk-v1-border-default)",
  band: "var(--tk-v1-accent-soft)",
} as const;

/** Series colours in the order a chart assigns them. */
export const CHART_SERIES_COLORS: readonly string[] = [
  CHART_COLOR.ink,
  CHART_COLOR.warn,
  CHART_COLOR.accent,
  CHART_COLOR.danger,
  CHART_COLOR.good,
  CHART_COLOR.teal,
  CHART_COLOR.muted,
];

export function chartSeriesColor(index: number): string {
  return CHART_SERIES_COLORS[index % CHART_SERIES_COLORS.length]!;
}

/** The small colour key beside a series name. */
export function ChartSeriesSwatch({ color, dashed = false }: { color: string; dashed?: boolean }) {
  return (
    <svg className="cs-chart-swatch" width="14" height="8" viewBox="0 0 14 8" aria-hidden="true">
      {dashed ? (
        <line x1="0" y1="4" x2="14" y2="4" stroke={color} strokeWidth="2" strokeDasharray="4 2" />
      ) : (
        <rect x="0" y="1" width="14" height="6" rx="3" fill={color} />
      )}
    </svg>
  );
}

/** Shares of a whole as one bar, each segment in its series colour. */
export function ChartShareBar({
  segments,
}: {
  segments: ReadonlyArray<{ key: string; share: number; color: string; title: string }>;
}) {
  let offset = 0;
  return (
    <svg
      className="cs-chart-share-bar"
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
