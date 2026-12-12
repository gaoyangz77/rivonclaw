import { useId, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { TkCollapsible } from "./Collapsible.js";
import { TkBadge } from "./Primitives.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkDisclosureProps {
  /** The trigger's text, worded by the caller; it may change with the state ("Show more" / "Show less"). */
  label: string;
  /** A quiet phrase after the label: what is inside ("5 rules"). */
  hint?: string;
  /** A number or short value shown as a badge inside the trigger ("3", "-"). Part of the one button. */
  count?: ReactNode;
  /** Controlled state. Give `onOpenChange` with it. */
  open?: boolean;
  /** Initial state when `open` is not given (default closed). */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children: ReactNode;
}

/**
 * "Show more" in place (README 6.33): one button that opens and closes a `TkCollapsible`, with the
 * `aria-expanded` / `aria-controls` pair and the chevron looked after. Replaces a native
 * `<details>`. For content the seller may skip (an explanation, detail rows, rarely used
 * settings); not for a choice between views (`TkTabs`) and not for a floating panel (`TkPopover`).
 * The content is indented under the label.
 */
export function TkDisclosure({
  label,
  hint,
  count,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
}: TkDisclosureProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const regionId = useId();

  function toggle() {
    if (controlledOpen === undefined) setUncontrolledOpen(!open);
    onOpenChange?.(!open);
  }

  return (
    <div className={cx("tk-v1-disclosure", className)}>
      <button
        type="button"
        className="tk-v1-disclosure-trigger"
        aria-expanded={open}
        aria-controls={regionId}
        onClick={toggle}
      >
        <ChevronRight size={14} className="tk-v1-disclosure-chevron" aria-hidden="true" />
        <span>{label}</span>
        {count !== undefined && count !== null ? <TkBadge tone="neutral">{count}</TkBadge> : null}
        {hint ? <span className="tk-v1-disclosure-hint">{hint}</span> : null}
      </button>
      <TkCollapsible id={regionId} open={open}>
        <div className="tk-v1-disclosure-body">{children}</div>
      </TkCollapsible>
    </div>
  );
}

export interface TkDisclosureTriggerProps {
  expanded: boolean;
  onToggle: () => void;
  /** The trigger's text, worded by the caller. */
  label: string;
  /** The id of the region the trigger opens, when it has one. */
  controls?: string;
  className?: string;
}

/**
 * Only the button of `TkDisclosure` (README 6.33): a chevron that turns and a label. For a place
 * where the content it opens is laid out somewhere else (a section whose head holds the trigger and
 * whose body holds what opens).
 */
export function TkDisclosureTrigger({
  expanded,
  onToggle,
  label,
  controls,
  className,
}: TkDisclosureTriggerProps) {
  return (
    <button
      type="button"
      className={cx("tk-v1-disclosure-trigger", className)}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      <ChevronRight size={14} className="tk-v1-disclosure-chevron" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export interface TkDisclosureCardProps {
  expanded: boolean;
  onToggle: () => void;
  /** What the card is about, one line. */
  title: ReactNode;
  /** A status badge after the title. */
  badge?: ReactNode;
  /** A figure that matters at a glance (a refund amount). */
  figure?: ReactNode;
  /** The quiet text at the end of the summary: a time, a count. */
  meta?: ReactNode;
  className?: string;
  /** The details; shown while expanded. */
  children: ReactNode;
}

/**
 * A bordered card whose one-line summary opens its details (README 6.33): a return or a
 * cancellation in a list of them. The whole summary is the button; open one or several.
 */
export function TkDisclosureCard({
  expanded,
  onToggle,
  title,
  badge,
  figure,
  meta,
  className,
  children,
}: TkDisclosureCardProps) {
  return (
    <article className={cx("tk-v1-disclosure-card", className)}>
      <button
        type="button"
        className="tk-v1-disclosure-card-summary"
        aria-expanded={expanded}
        onClick={onToggle}
      >
        <ChevronRight size={12} className="tk-v1-disclosure-chevron" aria-hidden="true" />
        <strong>{title}</strong>
        {badge}
        {figure ? <span className="tk-v1-disclosure-card-figure">{figure}</span> : null}
        {meta ? <time className="tk-v1-disclosure-card-meta">{meta}</time> : null}
      </button>
      {expanded ? <div className="tk-v1-disclosure-card-body">{children}</div> : null}
    </article>
  );
}
