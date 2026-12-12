import { ChevronRight } from "lucide-react";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode, TdHTMLAttributes } from "react";
import "./tk-v1.css";
import { useTitleAsTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * A chevron that points right when closed and down when open, turning between them (README 6.73):
 * the mark of a toggle that opens something under or beside it. `TkTableToggle` and a filter
 * button that opens more filters use it.
 */
export function TkTurnChevron({ expanded, size = 16 }: { expanded: boolean; size?: number }) {
  return (
    <ChevronRight
      className="tk-v1-turn-chevron"
      data-expanded={expanded || undefined}
      size={size}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  );
}

export interface TkTableToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The rows under this one are shown. Exposed as `aria-expanded`; the chevron turns down. */
  expanded: boolean;
  /** The row's identity: a name, an icon and a name, a name with a count. */
  children: ReactNode;
}

/**
 * The button that opens and closes the rows under a table row (README 6.73): a turning chevron
 * and the row's identity. It fills the cell and aligns to the start. For a heading row that spans
 * the table use `TkTableGroupRow`.
 */
export function TkTableToggle({
  expanded,
  children,
  className,
  type = "button",
  ...rest
}: TkTableToggleProps) {
  const { props, tooltip } = useTitleAsTooltip<HTMLButtonElement, typeof rest>(rest);
  return (
    <>
      <button
        {...props}
        type={type}
        className={cx("tk-v1-table-toggle", className)}
        aria-expanded={expanded}
      >
        <TkTurnChevron expanded={expanded} />
        {children}
      </button>
      {tooltip}
    </>
  );
}

export interface TkTableGroupRowProps extends Omit<HTMLAttributes<HTMLTableRowElement>, "onToggle"> {
  /** How many columns the heading spans. */
  colSpan: number;
  expanded: boolean;
  onToggle: () => void;
  /** The group's name and, usually, a count badge. */
  children: ReactNode;
}

/** A heading row that spans the table and folds the rows of its group (README 6.73). */
export function TkTableGroupRow({
  colSpan,
  expanded,
  onToggle,
  className,
  children,
  ...props
}: TkTableGroupRowProps) {
  return (
    <tr {...props} className={cx("tk-v1-table-group-row", className)}>
      <td colSpan={colSpan}>
        <TkTableToggle expanded={expanded} onClick={onToggle} className="tk-v1-table-toggle-block">
          {children}
        </TkTableToggle>
      </td>
    </tr>
  );
}

/**
 * A row that belongs to the row above it (README 6.73): a guide line runs down the first cell and
 * turns toward the row's content, so a shop under its group reads as a child. Pass the cells.
 */
export function TkTableChildRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr {...props} className={cx("tk-v1-table-child-row", className)} />;
}

export interface TkTableDetailRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** How many columns the detail spans, the leading blank cell included. */
  colSpan: number;
  /** Leave the first column blank, so the detail lines up under the row's name column. */
  indent?: boolean;
}

/** The expanded detail of a table row, on a quiet tint (README 6.73). */
export function TkTableDetailRow({
  colSpan,
  indent = false,
  className,
  children,
  ...props
}: TkTableDetailRowProps) {
  return (
    <tr {...props} className={cx("tk-v1-table-detail-row", className)}>
      {indent ? <td /> : null}
      <td colSpan={indent ? colSpan - 1 : colSpan}>{children}</td>
    </tr>
  );
}

export interface TkTableMoreRowProps
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "children"> {
  colSpan: number;
  /** The "load more" button. */
  children: ReactNode;
}

/** The last row of a long group: one centred button that shows more rows (README 6.73). */
export function TkTableMoreRow({ colSpan, children, className, ...props }: TkTableMoreRowProps) {
  return (
    <tr className="tk-v1-table-more-row">
      <td {...props} colSpan={colSpan} className={className}>
        <span className="tk-v1-table-more-row-body">{children}</span>
      </td>
    </tr>
  );
}

export interface TkTableSummaryRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** The group's cells: its identity in the first, aggregates (2/3 authorised) in the others. */
  children: ReactNode;
}

/**
 * A group row that is a row of the table itself (README 6.75): the group's name and toggle in the
 * first cell and an aggregate in each of the other columns, on the table's own surface. When the
 * heading needs no aggregates use `TkTableGroupRow`.
 */
export function TkTableSummaryRow({ className, ...props }: TkTableSummaryRowProps) {
  return <tr {...props} className={cx("tk-v1-table-summary-row", className)} />;
}

/** A thin gap between two groups of rows; hidden from assistive technology (README 6.75). */
export function TkTableSpacerRow({ colSpan }: { colSpan: number }) {
  return (
    <tr className="tk-v1-table-spacer-row" aria-hidden="true">
      <td colSpan={colSpan} />
    </tr>
  );
}

/**
 * A column heading that shows the table is sorted by it (README 6.75): the title and an arrow. The
 * caller sets `aria-sort` on the `th`; the arrow is decoration.
 */
export function TkTableSortLabel({
  direction = "ascending",
  children,
}: {
  direction?: "ascending" | "descending";
  children: ReactNode;
}) {
  return (
    <span className="tk-v1-table-sort-label">
      {children}
      <span className="tk-v1-table-sort-arrow" aria-hidden="true">
        {direction === "ascending" ? "↑" : "↓"}
      </span>
    </span>
  );
}
