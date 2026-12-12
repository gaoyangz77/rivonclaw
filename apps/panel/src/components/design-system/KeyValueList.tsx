import type { HTMLAttributes, ReactNode } from "react";
import { TkPrivate } from "./Privacy.js";
import "./tk-v1.css";
import { TkHoverTip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkKeyValueItem {
  /** Stable key; defaults to the label when the label is a string. */
  id?: string;
  label: ReactNode;
  value: ReactNode;
  /**
   * `wrap` (the list's default) lets a long value take more lines; `truncate` keeps it on one
   * line and shows the full text in `title`.
   */
  overflow?: "wrap" | "truncate";
  /** Full text of a truncated value, for its tooltip; defaults to `value` when it is a string. */
  title?: string;
  /** The value is sensitive text that privacy mode masks (the `TkPrivate` contract). */
  sensitive?: boolean;
  /** Take the whole width even where the list shows two columns (an address, a note). */
  span?: "full";
}

export interface TkKeyValueListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  items: readonly TkKeyValueItem[];
  /** Width of the fixed label column: `sm` 120px, `md` 160px (default). */
  labelWidth?: "sm" | "md";
  /** Default overflow for every value; an item may override it. */
  overflow?: "wrap" | "truncate";
  /**
   * `auto` (default) shows two columns of pairs when the list's container is at least 960px
   * wide; `single` always shows one.
   */
  columns?: "auto" | "single";
  /**
   * `compact` tightens the row pitch (24px instead of 32px) for a summary that sits beside others
   * and must fit one screen (the wizard's review groups). Use the default everywhere else.
   */
  density?: "default" | "compact";
}

/**
 * A record's facts (README 6.19): each label beside its value, with a fixed label column, so a
 * value never sits at the far edge of a wide surface away from its label. Measured against its
 * own container, not the window, so it reads the same in a drawer, a dialog and a page.
 */
export function TkKeyValueList({
  items,
  labelWidth = "md",
  overflow = "wrap",
  columns = "auto",
  density = "default",
  className,
  ...props
}: TkKeyValueListProps) {
  return (
    <div
      className={cx(
        "tk-v1-kv",
        `tk-v1-kv-label-${labelWidth}`,
        columns === "single" && "tk-v1-kv-single",
        density === "compact" && "tk-v1-kv-compact",
        className,
      )}
      {...props}
    >
      <dl className="tk-v1-kv-list">
        {items.map((item, index) => {
          const itemOverflow = item.overflow ?? overflow;
          const truncate = itemOverflow === "truncate";
          const title =
            item.title ?? (truncate && typeof item.value === "string" ? item.value : undefined);
          const key = item.id ?? (typeof item.label === "string" ? item.label : String(index));
          return (
            <div
              key={key}
              className={cx("tk-v1-kv-pair", item.span === "full" && "tk-v1-kv-pair-full")}
            >
              <dt className="tk-v1-kv-label">{item.label}</dt>
              <dd className={cx("tk-v1-kv-value", truncate && "tk-v1-kv-value-truncate")}>
                {item.sensitive ? (
                  <TkPrivate className="tk-v1-kv-value-text" title={truncate ? title : undefined}>
                    {item.value}
                  </TkPrivate>
                ) : (
                  <TkHoverTip
                    className="tk-v1-kv-value-text"
                    label={truncate ? title : undefined}
                    onlyWhenClipped
                  >
                    {item.value}
                  </TkHoverTip>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
