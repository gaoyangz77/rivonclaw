import type { ReactNode } from "react";
import "./tk-v1.css";
import { TkHoverTip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

interface InboxRowSummaryProps {
  /** The quiet first line, left: where it came from (a shop). */
  meta: ReactNode;
  /** The quiet first line, right: when. */
  time: ReactNode;
  /** The machine-readable time for the `time` element. */
  dateTime?: string;
  /** The line the seller reads first (a buyer, an order). */
  title: string;
  /** Badges on the title line (a draft row keeps them beside the title). */
  titleBadges?: ReactNode;
  /** One line of what was said last. */
  preview: ReactNode;
}

function Summary({ meta, time, dateTime, title, titleBadges, preview }: InboxRowSummaryProps) {
  return (
    <>
      <span className="tk-v1-inbox-row-meta">
        <span>{meta}</span>
        <time className="tk-v1-inbox-row-time" dateTime={dateTime}>
          {time}
        </time>
      </span>
      <span className="tk-v1-inbox-row-head">
        <TkHoverTip as="strong" label={title} onlyWhenClipped>
          {title}
        </TkHoverTip>
        {titleBadges ? <span className="tk-v1-inbox-row-badges">{titleBadges}</span> : null}
      </span>
      <span className="tk-v1-inbox-row-preview">{preview}</span>
    </>
  );
}

export interface TkInboxRowProps extends InboxRowSummaryProps {
  /** The row whose record is open on the right. */
  active?: boolean;
  onSelect: () => void;
  /** Interactive badges under the summary; they sit outside the select button so none nests in it. */
  badges?: ReactNode;
  className?: string;
}

/**
 * One row of a workspace inbox (README 6.70): where and when, who, the last thing said, and a strip
 * of badges. The select button holds the summary; the badges are siblings of it, because a badge
 * that opens something cannot sit inside a button.
 */
export function TkInboxRow({
  active = false,
  onSelect,
  badges,
  className,
  ...summary
}: TkInboxRowProps) {
  return (
    <div className={cx("tk-v1-inbox-row", className)} data-active={active ? "true" : undefined}>
      <button
        className="tk-v1-inbox-row-select"
        type="button"
        aria-pressed={active}
        onClick={onSelect}
      >
        <Summary {...summary} />
      </button>
      <span className="tk-v1-inbox-row-badges">{badges}</span>
    </div>
  );
}

export interface TkInboxRowButtonProps extends InboxRowSummaryProps {
  active?: boolean;
  onSelect: () => void;
  /** The row is opening its record: it says so to assistive technology. */
  busy?: boolean;
  /** Why it could not open, shown under the summary. */
  error?: ReactNode;
  className?: string;
}

/**
 * A row with no record yet (an order the seller found by search): the whole row is the button, and
 * opening it makes the record. Reads like a `TkInboxRow`.
 */
export function TkInboxRowButton({
  active = false,
  onSelect,
  busy = false,
  error,
  className,
  ...summary
}: TkInboxRowButtonProps) {
  return (
    <button
      className={cx("tk-v1-inbox-row", "tk-v1-inbox-row-whole", className)}
      data-active={active ? "true" : undefined}
      type="button"
      aria-busy={busy}
      onClick={onSelect}
    >
      <Summary {...summary} />
      {error ? (
        <span className="tk-v1-inbox-row-error" role="alert">
          {error}
        </span>
      ) : null}
    </button>
  );
}
