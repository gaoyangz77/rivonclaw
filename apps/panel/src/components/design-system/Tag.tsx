import type { ReactNode } from "react";
import { Pencil, X } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkTagTone = "neutral" | "accent" | "warning";

export interface TkTagProps {
  /** `accent` a tag the seller or the AI put on a record, `warning` a system flag, `neutral` an empty or quiet state. */
  tone?: TkTagTone;
  /** A dashed outline: the tag stands for the ones that did not fit ("+3"). */
  dashed?: boolean;
  /** Adds a remove button after the text. Give `removeLabel` with it. */
  onRemove?: () => void;
  /** The remove button's accessible name and tooltip, worded by the caller ("Remove tag Summer"). */
  removeLabel?: string;
  /** Adds an edit (pencil) button before the remove button. Give `editLabel` with it. */
  onEdit?: () => void;
  editLabel?: string;
  /** Disables the buttons. */
  disabled?: boolean;
  title?: string;
  /** For a page's placement of the tag (a width cap in a column); never for its look. */
  className?: string;
  children: ReactNode;
}

/**
 * A short label stuck on a record (README 6.59): a creator's tags, the shops it works with, the
 * tier it holds. Static by default; with `onRemove` / `onEdit` the tag carries its own buttons, so a
 * tag list can be edited in place. For a status use `TkBadge`; for a toggle among options use
 * `TkChipSelect`; for picking from a long list use `TkTagPicker`.
 */
export function TkTag({
  tone = "accent",
  dashed = false,
  onRemove,
  removeLabel,
  onEdit,
  editLabel,
  disabled = false,
  title,
  className,
  children,
}: TkTagProps) {
  const editable = Boolean(onEdit || onRemove);
  return (
    <span
      className={cx(
        "tk-v1-tag",
        `tk-v1-tag-${tone}`,
        dashed && "tk-v1-tag-dashed",
        editable && "tk-v1-tag-editable",
        className,
      )}
      title={title}
    >
      <span className="tk-v1-tag-text">{children}</span>
      {onEdit ? (
        <button
          type="button"
          className="tk-v1-tag-action"
          aria-label={editLabel}
          title={editLabel}
          disabled={disabled}
          onClick={onEdit}
        >
          <Pencil size={11} aria-hidden="true" />
        </button>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          className="tk-v1-tag-action"
          aria-label={removeLabel}
          title={removeLabel}
          disabled={disabled}
          onClick={onRemove}
        >
          <X size={12} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}
