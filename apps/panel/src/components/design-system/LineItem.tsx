import { createElement, type HTMLAttributes, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** The rows of a list of lines (README 6.70): the products of an order, the lines of a request. */
export function TkLineItemList({
  as = "ul",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { as?: "ul" | "ol" | "div" }) {
  return createElement(as, { className: cx("tk-v1-line-list", className), ...props }, children);
}

export type TkLineThumbSize = "sm" | "md" | "lg";

export interface TkLineThumbProps extends HTMLAttributes<HTMLSpanElement> {
  /** `sm` 32px, `md` 42px, `lg` 48px. */
  size?: TkLineThumbSize;
  /** A picture (it fills the tile) or an icon for a product with no picture. */
  children: ReactNode;
}

/** The small square that holds a product picture, or an icon when there is none. */
export function TkLineThumb({ size = "md", className, children, ...props }: TkLineThumbProps) {
  return (
    <span className={cx("tk-v1-line-thumb", `tk-v1-line-thumb-${size}`, className)} {...props}>
      {children}
    </span>
  );
}

export interface TkLineItemProps extends HTMLAttributes<HTMLElement> {
  as?: "li" | "div";
  /** A `TkLineThumb`. */
  thumb?: ReactNode;
  /** The right-hand column: a price, and a quantity under it. */
  trailing?: ReactNode;
  /**
   * The text of the line. A `strong` is its name (two lines, then an ellipsis); `small` and `span`
   * children are quiet lines under it (a SKU, a variant).
   */
  children: ReactNode;
}

/** One line: a thumbnail, the name and quiet lines, and a price at the end. */
export function TkLineItem({
  as = "li",
  thumb,
  trailing,
  className,
  children,
  ...props
}: TkLineItemProps) {
  return createElement(
    as,
    { className: cx("tk-v1-line-item", className), ...props },
    thumb,
    <div className="tk-v1-line-item-body">{children}</div>,
    trailing ? <div className="tk-v1-line-item-trailing">{trailing}</div> : null,
  );
}
