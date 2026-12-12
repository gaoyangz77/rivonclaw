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

export interface TkSelectableRowProps {
  /** The current row: it keeps the band and carries `aria-current`. */
  selected: boolean;
  onSelect: () => void;
  /** Controls after the main button (a `TkMenu`): they stay outside it, so the row holds no button in a button. */
  actions?: ReactNode;
  className?: string;
  /**
   * The content of the main button: a `TkText truncate` for the title (it takes the spare width) and
   * small marks after it (a `TkBadge`, a `TkStatusDot`), which keep their size.
   */
  children: ReactNode;
}

/**
 * A row of a plain list that opens something and has its own actions, such as a chat in the chat
 * list (README 6.67). Hover and the current row share one subtle band. Put rows in a
 * `TkSelectableList`. Where the whole row is one button with a title and a status line, use
 * `TkSelectableListItem`.
 */
export function TkSelectableRow({ selected, onSelect, actions, className, children }: TkSelectableRowProps) {
  return (
    <li className={cx("tk-v1-selectable-row", selected && "tk-v1-selectable-row-selected", className)}>
      <button
        type="button"
        className="tk-v1-selectable-row-main"
        aria-current={selected ? "true" : undefined}
        onClick={onSelect}
      >
        {children}
      </button>
      {actions}
    </li>
  );
}
