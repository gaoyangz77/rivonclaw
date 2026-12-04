import type { HTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** Categorical series the meter paints; the legend names each one, so colour never carries it alone. */
export type TkMeterSeries = 1 | 2 | 3;

export interface TkMeterSegment {
  id: string;
  /** Legend text. */
  label: string;
  /** Share of the scale this segment fills. Values below zero count as zero. */
  value: number;
  /** The value as the legend prints it (formatted by the caller, in the product language). */
  valueLabel: string;
  series: TkMeterSeries;
}

export type TkMeterState = "normal" | "warning" | "danger";

export interface TkSegmentedMeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Accessible name of the bar, e.g. "Credits used this month". */
  label: string;
  /** What the whole bar stands for (an allowance). The bar grows past it only if the segments do. */
  total: number;
  segments: readonly TkMeterSegment[];
  /** The bar's meaning in words, read by assistive technology (e.g. "320 of 1,000 credits used"). */
  valueText: string;
  state?: TkMeterState;
}

/**
 * A bar split into labelled segments, with a legend that repeats every value as text. For an
 * allowance spent in categories (credits, quota); one total, a few named parts.
 *
 * Segment widths are SVG attributes, not styles, so the component needs no runtime style and the
 * colours stay in `styles/meter.css`. The bar is a `meter` (its children are presentational to
 * assistive technology), so the legend sits beside it, not inside.
 */
export function TkSegmentedMeter({
  label,
  total,
  segments,
  valueText,
  state = "normal",
  className,
  ...props
}: TkSegmentedMeterProps) {
  const values = segments.map((segment) => Math.max(0, segment.value));
  const filled = values.reduce((sum, value) => sum + value, 0);
  const scale = Math.max(total, filled);
  let offset = 0;

  return (
    <div className={cx("tk-v1-meter", `tk-v1-meter-${state}`, className)} {...props}>
      <div
        className="tk-v1-meter-bar"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={scale}
        aria-valuenow={filled}
        aria-valuetext={valueText}
      >
        <svg
          className="tk-v1-meter-svg"
          viewBox="0 0 100 1"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          {segments.map((segment, index) => {
            const width = scale > 0 ? (values[index] / scale) * 100 : 0;
            const x = offset;
            offset += width;
            return width > 0 ? (
              <rect
                key={segment.id}
                className={cx("tk-v1-meter-segment", `tk-v1-meter-series-${segment.series}`)}
                x={x}
                y={0}
                width={width}
                height={1}
              />
            ) : null;
          })}
        </svg>
      </div>
      <ul className="tk-v1-meter-legend">
        {segments.map((segment) => (
          <li key={segment.id} className="tk-v1-meter-legend-item">
            <span
              className={cx("tk-v1-meter-swatch", `tk-v1-meter-series-${segment.series}`)}
              aria-hidden="true"
            />
            <span className="tk-v1-meter-legend-label">{segment.label}</span>
            <strong className="tk-v1-meter-legend-value">{segment.valueLabel}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
