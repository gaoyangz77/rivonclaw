import { useId } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkProgressTone = "accent" | "success" | "warning" | "danger" | "neutral";

export interface TkProgressProps {
  /** Name of the bar; visible above it unless `hideLabel`. */
  label: string;
  hideLabel?: boolean;
  value: number;
  /** The value that means done; default 1, so a fraction works without a `max`. */
  max?: number;
  /** The figure in words, at the trailing end of the label row ("32 / 80"). */
  valueText?: string;
  /** `neutral` is the baseline a toned bar is compared with, not a state. */
  tone?: TkProgressTone;
  size?: "sm" | "md";
}

/**
 * One determinate bar (README 6.29): how far something has got toward a known total, such as a
 * quota used or a batch sent. It is a native `<progress>`, so it is named by its label and read
 * as a percentage. A bar whose end is unknown is a `TkLoadingState`, not this part; a split of a
 * whole into several shares is `TkSegmentedMeter`.
 */
export function TkProgress({
  label,
  hideLabel = false,
  value,
  max = 1,
  valueText,
  tone = "accent",
  size = "md",
}: TkProgressProps) {
  const id = useId();
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) {
    throw new RangeError(
      `TkProgress needs a finite value and a max above 0 (got ${value} / ${max}).`,
    );
  }
  const clamped = Math.min(Math.max(value, 0), max);

  return (
    <div className={cx("tk-v1-progress", `tk-v1-progress-${size}`, `tk-v1-progress-${tone}`)}>
      {!hideLabel || valueText ? (
        <div className="tk-v1-progress-head">
          <label
            htmlFor={id}
            className={cx("tk-v1-progress-label", hideLabel && "tk-v1-label-hidden")}
          >
            {label}
          </label>
          {valueText ? <span className="tk-v1-progress-value">{valueText}</span> : null}
        </div>
      ) : (
        <label htmlFor={id} className="tk-v1-label-hidden">
          {label}
        </label>
      )}
      <progress
        id={id}
        className="tk-v1-progress-bar"
        value={clamped}
        max={max}
        aria-valuetext={valueText}
      />
    </div>
  );
}
