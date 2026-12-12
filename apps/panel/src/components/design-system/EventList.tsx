import { createElement, type HTMLAttributes, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** Events as rows of a time and what happened (README 6.70): carrier updates, a return's history. */
export function TkEventList({
  as = "ol",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { as?: "ol" | "ul" | "div" }) {
  return createElement(as, { className: cx("tk-v1-event-list", className), ...props }, children);
}

export interface TkEventItemProps extends HTMLAttributes<HTMLElement> {
  as?: "li" | "div";
  /** When it happened, already formatted. */
  time: ReactNode;
  /** The event is cut to one line with an ellipsis (a single latest event); otherwise it wraps. */
  truncate?: boolean;
  /** What happened. A `TkEventLine` under it is a quieter second line. */
  children: ReactNode;
}

/** One event: the time at the start, the event beside it. */
export function TkEventItem({
  as = "li",
  time,
  truncate = false,
  className,
  children,
  ...props
}: TkEventItemProps) {
  return createElement(
    as,
    { className: cx("tk-v1-event-item", truncate && "tk-v1-event-item-truncate", className), ...props },
    <time className="tk-v1-event-time">{time}</time>,
    <span className="tk-v1-event-body">{children}</span>,
  );
}

/** A quieter line under an event's headline. */
export function TkEventLine({ className, children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cx("tk-v1-event-line", className)} {...props}>
      {children}
    </span>
  );
}
