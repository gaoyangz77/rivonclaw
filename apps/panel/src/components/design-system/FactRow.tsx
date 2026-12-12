import type { ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import "./tk-v1.css";
import { useTitleAsTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkFactRowProps {
  /** What the value is ("Order ID"). */
  label: string;
  /** The value. A copyable value is a short string; the row shows it in one line. */
  value: ReactNode;
  /**
   * Makes the whole row a button that copies the value; the caller owns the clipboard call. Give
   * `title` (shown in the shared tooltip, usually with `aria-label`) saying what is copied.
   */
  onCopy?: () => void;
  /** The value was just copied: the icon turns into a check and the row into the success tone. */
  copied?: boolean;
  /** The value is an id or code: set in the code face. */
  mono?: boolean;
  /** A long value (an address) wraps instead of being cut. */
  multiline?: boolean;
  /**
   * `tile` (default) is a quiet filled row; `outline` a bordered row for a value inside a message
   * bubble; `plain` a label and a value with no fill, for facts that are not copied.
   */
  variant?: "tile" | "outline" | "plain";
  title?: string;
  "aria-label"?: string;
  className?: string;
}

/**
 * A label and its value in one row (README 6.70): the order id the seller copies, the recipient's
 * phone, a tracking number. With `onCopy` the row is a button with a copy icon; without it, a plain
 * row. Rows sit in a grid the page lays out (two columns in a popover, one in a message). Not for a
 * list of facts about one record (`TkKeyValueList`).
 */
export function TkFactRow({
  label,
  value,
  onCopy,
  copied = false,
  mono = false,
  multiline = false,
  variant = "tile",
  className,
  ...rest
}: TkFactRowProps) {
  const { props, tooltip } = useTitleAsTooltip(rest);
  const classes = cx(
    "tk-v1-fact-row",
    `tk-v1-fact-row-${variant}`,
    onCopy && "tk-v1-fact-row-copy",
    onCopy && "tk-v1-transition-surface",
    multiline && "tk-v1-fact-row-multiline",
    className,
  );
  const body = (
    <>
      <span className="tk-v1-fact-row-label">{label}</span>
      {mono ? (
        <code className="tk-v1-fact-row-value">{value}</code>
      ) : (
        <strong className="tk-v1-fact-row-value">{value}</strong>
      )}
      {onCopy ? (
        copied ? (
          <Check size={13} aria-hidden="true" />
        ) : (
          <Copy size={13} aria-hidden="true" />
        )
      ) : null}
    </>
  );
  if (onCopy) {
    return (
      <>
        <button type="button" className={classes} data-copied={copied ? "true" : undefined} onClick={onCopy} {...props}>
          {body}
        </button>
        {tooltip}
      </>
    );
  }
  return (
    <>
      <div className={classes} {...props}>
        {body}
      </div>
      {tooltip}
    </>
  );
}
