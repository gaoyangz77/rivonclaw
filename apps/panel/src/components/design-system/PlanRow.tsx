import { forwardRef, type HTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * How a pricing row stands for the signed-in account:
 * `current` is the plan it is on; `unavailable` is a level it cannot buy now; `default` is open.
 */
export type TkPlanRowState = "default" | "current" | "unavailable";

export interface TkPlanRowProps extends HTMLAttributes<HTMLTableRowElement> {
  state?: TkPlanRowState;
}

/**
 * A row of a plan or pricing table (inside `TkTableFrame`). The state is told by an accent edge
 * and a tinted row (`current`, which also sets `aria-current`) or by quieter text (`unavailable`),
 * and the row must still say it in words (a badge or a note in a cell), never by paint alone.
 */
export const TkPlanRow = forwardRef<HTMLTableRowElement, TkPlanRowProps>(function TkPlanRow(
  { state = "default", className, ...props },
  ref,
) {
  return (
    <tr
      ref={ref}
      className={cx("tk-v1-plan-row", `tk-v1-plan-row-${state}`, className)}
      aria-current={state === "current" ? "true" : undefined}
      {...props}
    />
  );
});
