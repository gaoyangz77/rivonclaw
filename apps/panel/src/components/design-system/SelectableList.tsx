import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkSelectableListProps = HTMLAttributes<HTMLUListElement>;

/**
 * The list of a master-detail pair: rows of which exactly one is current and drives the detail
 * beside it. Place it inside a navigation landmark with its own label (for example
 * `TkPanel role="navigation" aria-label`), so the landmark names what the rows select.
 */
export function TkSelectableList({ className, children, ...props }: TkSelectableListProps) {
  return (
    <ul className={cx("tk-v1-selectable-list", className)} {...props}>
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
}: TkSelectableListItemProps) {
  return (
    <li>
      <button
        type="button"
        className={cx("tk-v1-selectable-list-item", selected && "tk-v1-selectable-list-item-selected")}
        aria-current={selected ? "true" : undefined}
        disabled={disabled}
        onClick={onSelect}
      >
        <strong className="tk-v1-selectable-list-title">{title}</strong>
        {description ? (
          <span className="tk-v1-selectable-list-description">{description}</span>
        ) : null}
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
