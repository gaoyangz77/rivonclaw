import { createElement, type HTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * A list of records laid out as rows of columns under one header band (README 6.74): the creators a
 * seller works with, where each row is a card-sized record that opens when it is clicked. The part
 * owns the look (surface, header band, row divider, hover and focus); the page places the columns
 * with a `grid-template-columns` on the header and on every row, so both share the same tracks.
 * For a table the seller sorts or exports use `TkTableFrame`; for a stack of bordered cards use
 * `TkRecordCard`.
 */
export function TkRowList({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-row-list", className)} {...props}>
      {children}
    </div>
  );
}

/**
 * The column names above the rows. Give it one child per column, in the order of the page's
 * `grid-template-columns`. The names repeat on each row, so the band is hidden from assistive
 * technology (`aria-hidden`) when the rows label their own cells.
 */
export function TkRowListHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-row-list-header", className)} {...props}>
      {children}
    </div>
  );
}

export interface TkRowListRowProps extends HTMLAttributes<HTMLElement> {
  as?: "article" | "div" | "li";
  /** The whole row opens its record: pointer cursor, a hover fill and a focus ring. */
  interactive?: boolean;
}

/** One record of the list. Padding of its cells and the column tracks belong to the page. */
export function TkRowListRow({
  as = "article",
  interactive = false,
  className,
  children,
  ...props
}: TkRowListRowProps) {
  return createElement(
    as,
    {
      className: cx(
        "tk-v1-row-list-row",
        interactive && "tk-v1-row-list-row-interactive",
        className,
      ),
      ...props,
    },
    children,
  );
}
