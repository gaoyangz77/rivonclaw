import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** `attention` (red) is work waiting for a person; `warning` (amber) is something that needs a look. */
export type TkCountPillTone = "attention" | "warning";

/** The most a pill spells out; a larger count reads "99+". */
export const TK_COUNT_PILL_MAX = 99;

/** What a pill shows for a count: the number, or "99+" once it no longer fits. */
export function formatCountPill(count: number): string {
  return count > TK_COUNT_PILL_MAX ? `${TK_COUNT_PILL_MAX}+` : String(count);
}

export interface TkCountPillProps {
  /** A pill with nothing to count renders nothing. */
  count: number;
  tone?: TkCountPillTone;
  className?: string;
}

/**
 * A small count beside a name: how many things wait there. It is decoration for the eye only
 * (`aria-hidden`); the row that holds it must say the count in its own accessible name, since the
 * number alone ("3") names nothing.
 */
export function TkCountPill({ count, tone = "attention", className }: TkCountPillProps) {
  if (!(count > 0)) return null;
  return (
    <span
      className={cx("tk-v1-count-pill", tone === "warning" && "tk-v1-count-pill-warning", className)}
      aria-hidden="true"
    >
      {formatCountPill(count)}
    </span>
  );
}
