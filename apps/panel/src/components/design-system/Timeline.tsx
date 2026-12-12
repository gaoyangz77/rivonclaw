import type { HTMLAttributes, ReactNode } from "react";
import { TkInset } from "./Inset.js";
import "./tk-v1.css";
import { useTitleAsTooltip } from "./HoverTip.js";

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
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "li" | "div" }) {
  const Element = as;
  const { props, tooltip } = useTitleAsTooltip(rest);
  return (
    <Element className={cx("tk-v1-timeline-gap", className)} {...props}>
      <span className="tk-v1-timeline-gap-line" aria-hidden="true" />
      <span className="tk-v1-timeline-gap-label">{children}</span>
      <span className="tk-v1-timeline-gap-line" aria-hidden="true" />
      {tooltip}
    </Element>
  );
}

export type TkTimelineLane = "creator" | "operator" | "system";

/**
 * A history with three lanes (README 6.74): what the creator did on the left, what staff or the AI
 * did on the right, and what the platform or the system recorded in the centre, all hung on one
 * spine. It lays out its own rows (`TkLaneRow`), the "time passed" dividers (`TkTimelineGap`) and
 * the sticky `TkLaneLegend`; the page only supplies the events. For a single-sided list of events
 * use `TkTimeline`.
 */
export function TkLaneTimeline({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-lane-timeline", className)} {...props}>
      {children}
    </div>
  );
}

export interface TkLaneLegendProps {
  /** The names of the three lanes, worded by the caller. */
  creator: ReactNode;
  system: ReactNode;
  operator: ReactNode;
}

/** The lane names pinned above the history. Decorative: every event says who did it itself. */
export function TkLaneLegend({ creator, system, operator }: TkLaneLegendProps) {
  return (
    <div className="tk-v1-lane-legend" aria-hidden="true">
      <span className="tk-v1-lane-legend-creator">{creator}</span>
      <span className="tk-v1-lane-legend-system">{system}</span>
      <span className="tk-v1-lane-legend-operator">{operator}</span>
    </div>
  );
}

export interface TkLaneRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  lane: TkTimelineLane;
  /** The quiet line above the event: who did it and when. */
  meta: ReactNode;
  /** The event itself; it sits in a card tinted by its lane. */
  children: ReactNode;
}

/** One event of a `TkLaneTimeline`: a dot on the spine, `meta` above and the event in a lane card. */
export function TkLaneRow({ lane, meta, className, children, ...props }: TkLaneRowProps) {
  return (
    <div className={cx("tk-v1-lane-row", `tk-v1-lane-row-${lane}`, className)} {...props}>
      <TkTimelineDot />
      <div className="tk-v1-lane-entry">
        <div className="tk-v1-timeline-meta tk-v1-lane-meta">{meta}</div>
        <TkInset
          tone={lane === "creator" ? "success" : lane === "operator" ? "accent" : "surface"}
          dashed={lane === "system"}
          padding="sm"
          className="tk-v1-lane-card"
        >
          {children}
        </TkInset>
      </div>
    </div>
  );
}
