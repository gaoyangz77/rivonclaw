import type { HTMLAttributes, ReactNode } from "react";
import { TkIconTile } from "./IconTile.js";
import { TkProgress, type TkProgressTone } from "./Progress.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkBarRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The mark in front of the row: a decorative `svg`. */
  icon: ReactNode;
  /** What the bar stands for. Also the bar's accessible name. */
  label: string;
  /** The figure at the trailing end ("4,071.0"). */
  value: ReactNode;
  /** Bar length as a share of the longest bar in the group, 0 to 100. */
  share: number;
  /** `success` the row the card is about, `neutral` the baseline it is compared with. */
  tone?: Extract<TkProgressTone, "success" | "neutral">;
}

/**
 * One row of a head-to-head comparison (README 6.60): icon tile, label, bar, figure. Stack two
 * or three in a `TkStack` and scale every `share` against the longest. A single quota or fill level
 * is `TkProgress`; a split of a whole is `TkSegmentedMeter`.
 */
export function TkBarRow({
  icon,
  label,
  value,
  share,
  tone = "success",
  className,
  ...props
}: TkBarRowProps) {
  return (
    <div className={cx("tk-v1-bar-row", className)} {...props}>
      <TkIconTile tone={tone === "success" ? "success" : "neutral"}>{icon}</TkIconTile>
      <span className="tk-v1-bar-row-label">{label}</span>
      <TkProgress
        label={label}
        hideLabel
        value={Math.min(100, Math.max(0, share))}
        max={100}
        tone={tone}
      />
      <strong className="tk-v1-bar-row-value">{value}</strong>
    </div>
  );
}
