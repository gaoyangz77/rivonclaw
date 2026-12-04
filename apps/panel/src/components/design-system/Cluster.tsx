import type { HTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkClusterProps extends HTMLAttributes<HTMLDivElement> {
  /** Space between items: 8px (`sm`, default) or 12px (`md`). */
  gap?: "sm" | "md";
  /** Cross-axis alignment of the items. */
  align?: "center" | "start" | "end";
  /** Main-axis distribution. `end` pushes the items to the trailing edge. */
  justify?: "start" | "end" | "between";
}

/**
 * A wrapping horizontal group of inline items: buttons, badges, a badge followed by a hint.
 * It is layout only and carries no surface; use `TkToolbar` for a group of labelled fields and
 * `TkPanelFooter` for the action band of a panel.
 */
export function TkCluster({
  gap = "sm",
  align = "center",
  justify = "start",
  className,
  children,
  ...props
}: TkClusterProps) {
  return (
    <div
      className={cx(
        "tk-v1-cluster",
        `tk-v1-cluster-gap-${gap}`,
        `tk-v1-cluster-align-${align}`,
        `tk-v1-cluster-justify-${justify}`,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
