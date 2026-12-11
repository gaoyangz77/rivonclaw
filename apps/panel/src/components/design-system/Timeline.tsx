import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** A vertical list of events on a rail (README 6.65): a creator's history, an AI's earlier work. */
export function TkTimeline({ className, children, ...props }: HTMLAttributes<HTMLOListElement>) {
  return (
    <ol className={cx("tk-v1-timeline", className)} {...props}>
      {children}
    </ol>
  );
}

export interface TkTimelineItemProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  /** The quiet line above the event: a time, a kind, who did it. */
  meta?: ReactNode;
  /** The event itself, usually a `TkInset` or a card; plain text also works. */
  children: ReactNode;
  /** The event this view is about (the current version): its dot is filled with the accent. */
  current?: boolean;
}

/** One event: a dot on the rail, `meta` above, the event under it. The last item ends the rail. */
export function TkTimelineItem({
  meta,
  current = false,
  className,
  children,
  ...props
}: TkTimelineItemProps) {
  return (
    <li
      className={cx("tk-v1-timeline-item", current && "tk-v1-timeline-item-current", className)}
      {...props}
    >
      <TkTimelineDot />
      <div className="tk-v1-timeline-content">
        {meta ? <div className="tk-v1-timeline-meta">{meta}</div> : null}
        {children}
      </div>
    </li>
  );
}

/**
 * The dot of one event on the rail. `TkTimelineItem` draws it; a view that lays out its own rows
 * (events on two sides of a centre rail) places it itself.
 */
export function TkTimelineDot({ className }: { className?: string }) {
  return <span className={cx("tk-v1-timeline-dot", className)} aria-hidden="true" />;
}

/** A divider that says how much time passed between two events ("3 days later"). */
export function TkTimelineGap({
  as = "li",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { as?: "li" | "div" }) {
  const Element = as;
  return (
    <Element className={cx("tk-v1-timeline-gap", className)} {...props}>
      <span className="tk-v1-timeline-gap-line" aria-hidden="true" />
      <span className="tk-v1-timeline-gap-label">{children}</span>
      <span className="tk-v1-timeline-gap-line" aria-hidden="true" />
    </Element>
  );
}
