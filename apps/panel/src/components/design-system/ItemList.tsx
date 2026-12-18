import { useId, type HTMLAttributes, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkItemListProps extends HTMLAttributes<HTMLUListElement> {
  /**
   * Separate the rows with a line and give each its own block inset. For records of several lines
   * (a member with a meta line and chips); short one-line rows stay undivided.
   */
  divided?: boolean;
  /** Cap each row's line at a readable width, for rows that are prose (README 6.85). */
  measure?: boolean;
}

/**
 * A short vertical list of records inside a dialog or panel, each with its own trailing action
 * (pick, open, remove). For a list whose rows are themselves the selection use
 * `TkSelectableList`; for comparable records with several columns use `TkTableFrame`.
 */
export function TkItemList({
  divided = false,
  measure = false,
  className,
  children,
  ...props
}: TkItemListProps) {
  return (
    <ul
      className={cx(
        "tk-v1-item-list",
        divided && "tk-v1-item-list-divided",
        measure && "tk-v1-item-list-measure",
        className,
      )}
      {...props}
    >
      {children}
    </ul>
  );
}

export interface TkItemListRowProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  title: ReactNode;
  /** Status badges beside the title, on the title's line. */
  badges?: ReactNode;
  /** A secondary line; long text wraps, so excerpt it before passing it in. */
  description?: ReactNode;
  /** A last line under the description: a chip list (`TkCluster` of `TkBadge`). */
  footer?: ReactNode;
  /** The row's trailing control, usually a small `TkButton`. */
  action?: ReactNode;
}

export function TkItemListRow({
  title,
  badges,
  description,
  footer,
  action,
  className,
  ...props
}: TkItemListRowProps) {
  return (
    <li className={cx("tk-v1-item-list-row", className)} {...props}>
      <div className="tk-v1-item-list-copy">
        {badges ? (
          <div className="tk-v1-item-list-heading">
            <div className="tk-v1-item-list-title">{title}</div>
            {badges}
          </div>
        ) : (
          <div className="tk-v1-item-list-title">{title}</div>
        )}
        {description ? <div className="tk-v1-item-list-description">{description}</div> : null}
        {footer ? <div className="tk-v1-item-list-footer">{footer}</div> : null}
      </div>
      {action ? <div className="tk-v1-item-list-action">{action}</div> : null}
    </li>
  );
}

export interface TkItemListGroupProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The heading text (a release day). */
  title: ReactNode;
  /** A quiet word after the title (the weekday). */
  aside?: ReactNode;
  /** A short run after the aside, such as a `TkCountPill` and its words. */
  trailing?: ReactNode;
}

/**
 * One heading and the `TkItemList` under it (README 6.85): records grouped by day, owner or kind.
 * The section is named by its own heading.
 */
export function TkItemListGroup({
  title,
  aside,
  trailing,
  className,
  children,
  ...props
}: TkItemListGroupProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cx("tk-v1-item-list-group", className)}
      {...props}
    >
      <h4 id={headingId} className="tk-v1-item-list-group-title">
        <span>{title}</span>
        {aside ? <span className="tk-v1-item-list-group-aside">{aside}</span> : null}
        {trailing}
      </h4>
      {children}
    </section>
  );
}
