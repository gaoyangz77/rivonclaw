import type { HTMLAttributes } from "react";
import "./tk-v1.css";
import { useTitleAsTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkImageSlotStatus = "empty" | "loading" | "loaded" | "failed";

export interface TkImageSlotProps extends HTMLAttributes<HTMLDivElement> {
  /** Where the picture is: none yet, on its way, shown, or could not be loaded. */
  status: TkImageSlotStatus;
  /**
   * `fill` takes the size of its parent (a product tile) and `thumb` is a 48px square (a table
   * row's picture); both show a quiet outline until the picture is there. `lg` is a framed 96px
   * preview that also shows the status as a word.
   */
  size?: "fill" | "thumb" | "lg";
}

/**
 * The place a seller's own picture appears, with its empty, loading and failed states (README
 * 6.73): an upload preview, the thumbnail of a catalog row. Children are the `img` and, for
 * `empty` and `failed`, the label. The product code decides the status from the picture's events.
 */
export function TkImageSlot({ status, size = "fill", className, children, ...rest }: TkImageSlotProps) {
  const { props, tooltip } = useTitleAsTooltip<HTMLDivElement, typeof rest>(rest);
  return (
    <div
      {...props}
      className={cx("tk-v1-image-slot", `tk-v1-image-slot-${size}`, className)}
      data-status={status}
    >
      {children}
      {tooltip}
    </div>
  );
}
