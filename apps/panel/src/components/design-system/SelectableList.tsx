import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkSelectableListProps extends HTMLAttributes<HTMLUListElement> {
  /**
   * `rail` lays the rows out as a wrapping grid of cards, as many per line as fit, for a short list
   * of subjects to switch between (accounts, shops). Default is one row per line.
   */
  layout?: "list" | "rail";
}

/**
 * The list of a master-detail pair: rows of which exactly one is current and drives the detail
 * beside it. Place it inside a navigation landmark with its own label (for example
 * `TkPanel role="navigation" aria-label`), so the landmark names what the rows select.
 */
export function TkSelectableList({
  layout = "list",
  className,
  children,
  ...props
}: TkSelectableListProps) {
  return (
    <ul
      className={cx("tk-v1-selectable-list", layout === "rail" && "tk-v1-selectable-list-rail", className)}
      {...props}
    >
      {children}
    </ul>
  );
}

export interface TkSelectableListItemProps {
  title: ReactNode;
  /** The row's status line: where this item stands. */
  description?: ReactNode;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  /** A `TkIconTile` before the text: what kind of subject this row is. */
  icon?: ReactNode;
  /** A mark at the end of the row (a check for ready, an info icon for not yet). */
  trailing?: ReactNode;
  /** The subject has nothing to show yet: the title reads as quiet text. It can still be chosen. */
  muted?: boolean;
}

/**
 * One row of a `TkSelectableList`. It is a real button, so Tab, Enter and Space work natively, and
 * the current row carries `aria-current="true"`: the rows swap a detail region rather than set a
 * form value, which is the navigation-list pattern, not a listbox.
 */
export function TkSelectableListItem({
  title,
  description,
  selected,
  onSelect,
  disabled,
  icon,
  trailing,
  muted = false,
}: TkSelectableListItemProps) {
  return (
    <li>
      <button
        type="button"
        className={cx(
          "tk-v1-selectable-list-item",
          selected && "tk-v1-selectable-list-item-selected",
          muted && "tk-v1-selectable-list-item-muted",
          Boolean(icon || trailing) && "tk-v1-selectable-list-item-rich",
        )}
        aria-current={selected ? "true" : undefined}
        disabled={disabled}
        onClick={onSelect}
      >
        {icon}
        {icon || trailing ? (
          <span className="tk-v1-selectable-list-copy">
            <strong className="tk-v1-selectable-list-title">{title}</strong>
            {description ? (
              <span className="tk-v1-selectable-list-description">{description}</span>
            ) : null}
          </span>
        ) : (
          <>
            <strong className="tk-v1-selectable-list-title">{title}</strong>
            {description ? (
              <span className="tk-v1-selectable-list-description">{description}</span>
            ) : null}
          </>
        )}
        {trailing}
      </button>
    </li>
  );
}

/**
 * A small label between two `TkSelectableList`s of one master list, naming the kind of entry the
 * list below it holds.
 */
export function TkSelectableListLabel({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-selectable-list-label", className)} {...props}>
      {children}
    </div>
  );
}
