import type { HTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkOptionGridMinWidth = "xs" | "md";

export interface TkOptionGridProps extends HTMLAttributes<HTMLElement> {
  /**
   * The narrowest an option gets before the grid drops to fewer columns: `xs` (96px) a short code
   * such as a region, `md` (180px) a name such as a shop.
   */
  minWidth?: TkOptionGridMinWidth;
  /** `ul` when the options are list items; `div` (default) when they are bare controls. */
  as?: "ul" | "div";
}

/**
 * A responsive grid of short options, mostly checkboxes (README 6.57): the shops of a region, the
 * regions of a site. As many columns as fit, never a control wider than its column. Not for a
 * choice between a few explained alternatives (`TkChoiceCards`) or for chips (`TkChipSelect`).
 */
export function TkOptionGrid({
  minWidth = "md",
  as: Element = "div",
  className,
  children,
  ...props
}: TkOptionGridProps) {
  return (
    <Element
      className={cx("tk-v1-option-grid", `tk-v1-option-grid-${minWidth}`, className)}
      {...props}
    >
      {children}
    </Element>
  );
}
