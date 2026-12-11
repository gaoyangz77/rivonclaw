import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkStatGridProps extends HTMLAttributes<HTMLDivElement> {
  /** `TkMetric` elements, one per number. */
  children: ReactNode;
  /**
   * Narrowest a card may get before the grid wraps: `2xs` 112px (five short numbers in one row of a
   * `lg` dialog; its cards also take a 12px inset), `xs` 150px (six short numbers in one row of a
   * 1280px window), `sm` 180px, `md` 220px (default).
   */
  minItemWidth?: "2xs" | "xs" | "sm" | "md";
}

/**
 * The numbers of a dashboard (README 6.19): `TkMetric` cards of equal height on an auto-fit grid.
 * Each card's label, number, change and note share the grid's row tracks, so the numbers stand on
 * one baseline across a row even when one label wraps onto two lines.
 */
export function TkStatGrid({ children, minItemWidth = "md", className, ...props }: TkStatGridProps) {
  return (
    <div className={cx("tk-v1-stat-grid", `tk-v1-stat-grid-${minItemWidth}`, className)} {...props}>
      {children}
    </div>
  );
}
