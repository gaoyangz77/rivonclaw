import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkItemListProps = HTMLAttributes<HTMLUListElement>;

/**
 * A short vertical list of records inside a dialog or panel, each with its own trailing action
 * (pick, open, remove). For a list whose rows are themselves the selection use
 * `TkSelectableList`; for comparable records with several columns use `TkTableFrame`.
 */
export function TkItemList({ className, children, ...props }: TkItemListProps) {
  return (
    <ul className={cx("tk-v1-item-list", className)} {...props}>
      {children}
    </ul>
  );
}

export interface TkItemListRowProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  title: ReactNode;
  /** A secondary line; long text wraps, so excerpt it before passing it in. */
  description?: ReactNode;
  /** The row's trailing control, usually a small `TkButton`. */
  action?: ReactNode;
}

export function TkItemListRow({
  title,
  description,
  action,
  className,
  ...props
}: TkItemListRowProps) {
  return (
    <li className={cx("tk-v1-item-list-row", className)} {...props}>
      <div className="tk-v1-item-list-copy">
        <div className="tk-v1-item-list-title">{title}</div>
        {description ? <div className="tk-v1-item-list-description">{description}</div> : null}
      </div>
      {action ? <div className="tk-v1-item-list-action">{action}</div> : null}
    </li>
  );
}
