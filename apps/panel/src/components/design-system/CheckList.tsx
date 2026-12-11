import type { HTMLAttributes, ReactNode } from "react";
import { Check, Circle, TriangleAlert, X } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** `ok` a thing that holds, `pending` not yet known or not yet done, `warning` holds with a caveat, `fail` does not hold. */
export type TkCheckListState = "ok" | "pending" | "warning" | "fail";

const STATE_ICON = {
  ok: Check,
  pending: Circle,
  warning: TriangleAlert,
  fail: X,
} as const;

export type TkCheckListProps = HTMLAttributes<HTMLUListElement>;

/**
 * A short list of one-sentence statements, each with a state icon in front and an optional badge
 * at the end: what the seller can rely on, or the result of a review. For rows with a title, a
 * second line and an action use `TkItemList`.
 */
export function TkCheckList({ className, children, ...props }: TkCheckListProps) {
  return (
    <ul className={cx("tk-v1-check-list", className)} {...props}>
      {children}
    </ul>
  );
}

export interface TkCheckListItemProps extends HTMLAttributes<HTMLLIElement> {
  /** Defaults to `ok`. */
  state?: TkCheckListState;
  /**
   * What a screen reader says for the icon ("Passed", "Needs attention"), worded by the caller.
   * Leave it out when the statement and badge already say it (a list of guarantees).
   */
  stateLabel?: string;
  /** A `TkBadge` at the row's end: the verdict, a count. */
  badge?: ReactNode;
}

export function TkCheckListItem({
  state = "ok",
  stateLabel,
  badge,
  className,
  children,
  ...props
}: TkCheckListItemProps) {
  const StateIcon = STATE_ICON[state];

  return (
    <li className={cx("tk-v1-check-list-item", className)} data-state={state} {...props}>
      <StateIcon className="tk-v1-check-list-icon" size={14} aria-hidden="true" />
      <span className="tk-v1-check-list-text">
        {stateLabel ? <span className="tk-v1-label-hidden">{stateLabel}</span> : null}
        {children}
      </span>
      {badge ? <span className="tk-v1-check-list-badge">{badge}</span> : null}
    </li>
  );
}
