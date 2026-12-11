import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkTreeListProps extends HTMLAttributes<HTMLUListElement> {
  /** A list inside a node: it hangs off a guide line, so depth reads without a fixed level count. */
  nested?: boolean;
}

/**
 * A level of a hierarchy (README 6.55): the lists of `TkTreeNode`s that a lead's reports, a
 * category's children or a folder's contents form. Nest one inside a node with `nested`; a tree of
 * any depth is the same two parts repeated.
 */
export function TkTreeList({ nested = false, className, children, ...props }: TkTreeListProps) {
  return (
    <ul className={cx("tk-v1-tree-list", nested && "tk-v1-tree-list-nested", className)} {...props}>
      {children}
    </ul>
  );
}

/** One entry of a `TkTreeList`: a `TkTreeRow`, then optionally a nested `TkTreeList`. */
export function TkTreeNode({ className, children, ...props }: HTMLAttributes<HTMLLIElement>) {
  return (
    <li className={cx("tk-v1-tree-node", className)} {...props}>
      {children}
    </li>
  );
}

export interface TkTreeRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Who or what the row is: a role badge, a name with its detail line, status badges. It takes the spare width. */
  identity: ReactNode;
  /** A control that places the row in the tree ("Reports to" and its picker); the last child stretches. */
  controls?: ReactNode;
  /** The row's own actions, at the trailing edge: small ghost `TkButton`s. */
  actions?: ReactNode;
}

/** The framed row of one tree node. Its slots wrap onto a second line instead of squeezing each other. */
export function TkTreeRow({ identity, controls, actions, className, ...props }: TkTreeRowProps) {
  return (
    <div className={cx("tk-v1-tree-row", className)} {...props}>
      <div className="tk-v1-tree-row-identity">{identity}</div>
      {controls ? <div className="tk-v1-tree-row-controls">{controls}</div> : null}
      {actions ? <div className="tk-v1-tree-row-actions">{actions}</div> : null}
    </div>
  );
}

export interface TkTreeGroupProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  /** A quiet phrase after the title: how many are in the group. */
  count?: ReactNode;
}

/** A titled set of nodes beside the tree proper ("Not under any lead"). */
export function TkTreeGroup({ title, count, className, children, ...props }: TkTreeGroupProps) {
  return (
    <section className={cx("tk-v1-tree-group", className)} {...props}>
      <header className="tk-v1-tree-group-header">
        <strong>{title}</strong>
        {count ? <small>{count}</small> : null}
      </header>
      {children}
    </section>
  );
}
