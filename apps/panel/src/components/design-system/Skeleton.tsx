import type { ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkSkeletonVariant = "metric" | "table-row" | "thread" | "kv" | "card" | "list";

export interface TkSkeletonProps {
  /**
   * Which surface it stands in for (README 6.31). Each takes the geometry of the real one, so
   * nothing moves when the data arrives:
   * - `metric`: one `TkMetric` (label, number, change, note), a direct child of `TkStatGrid`;
   * - `table-row`: `rows` native `<tr>` of `columns` cells, inside the caller's `<tbody>` of a
   *   `TkTableFrame` (so the frame's 44px, or 36px compact, row height holds);
   * - `thread`: a conversation's alternating buyer and seller bubbles;
   * - `kv`: a `TkKeyValueList` of `rows` label/value pairs;
   * - `card`: a panel's title, two lines of text and an action;
   * - `list`: `rows` list entries of an avatar beside a name line and a preview line (a
   *   conversation inbox, a creator list).
   */
  variant: TkSkeletonVariant;
  /** Rows of `table-row`, `kv`, `thread` and `list`. */
  rows?: number;
  /** Cells per `table-row`. */
  columns?: number;
  /**
   * What is loading, in the product language ("Loading conversations"). Given, the skeleton is a
   * polite `status` with that name; without it the skeleton is decorative (`aria-hidden`) and the
   * caller announces the wait elsewhere (`TkTableFrame busy`, a `TkSignalTrace`).
   */
  label?: string;
  className?: string;
}

/** One placeholder bar; its width is a fraction of the line it sits on. */
function Bar({ width, block = "line" }: { width: number; block?: "line" | "control" }) {
  return (
    <span
      className={cx("tk-v1-skeleton-bar", block !== "line" && `tk-v1-skeleton-bar-${block}`)}
      data-width={width}
    />
  );
}

/** Varies the bar widths a little row by row, so a column of placeholders reads as text. */
const WIDTHS = [72, 56, 64, 48, 80, 60] as const;
const widthAt = (index: number, offset = 0) => WIDTHS[(index + offset) % WIDTHS.length]!;

function statusProps(label: string | undefined) {
  return label
    ? ({ role: "status", "aria-live": "polite", "aria-busy": true, "aria-label": label } as const)
    : ({ "aria-hidden": true } as const);
}

/**
 * A structured placeholder for content that is on its way (README 6.31): the shape of the real
 * surface in quiet blocks, with a slow neutral sheen crossing them (still under reduced motion).
 * The first load of a surface uses it; a surface that already shows data and is refreshing keeps its
 * rows and uses `TkTableFrame busy` instead.
 */
export function TkSkeleton({
  variant,
  rows = 3,
  columns = 4,
  label,
  className,
}: TkSkeletonProps): ReactNode {
  if (variant === "table-row") {
    return Array.from({ length: rows }, (_, row) => (
      <tr key={row} className={cx("tk-v1-skeleton-row", className)} aria-hidden="true">
        {Array.from({ length: columns }, (_, column) => (
          <td key={column}>
            <Bar width={column === 0 ? widthAt(row, 4) : widthAt(row + column)} />
          </td>
        ))}
      </tr>
    ));
  }

  if (variant === "metric") {
    return (
      <div className={cx("tk-v1-metric", "tk-v1-skeleton", className)} {...statusProps(label)}>
        <span>
          <Bar width={56} />
        </span>
        <strong>
          <Bar width={40} />
        </strong>
        <small>
          <Bar width={32} />
        </small>
        <p className="tk-v1-metric-note">
          <Bar width={64} />
        </p>
      </div>
    );
  }

  if (variant === "kv") {
    return (
      <div className={cx("tk-v1-kv", "tk-v1-skeleton", className)} {...statusProps(label)}>
        <div className="tk-v1-kv-list">
          {Array.from({ length: rows }, (_, row) => (
            <div key={row} className="tk-v1-kv-pair">
              <span className="tk-v1-kv-label">
                <Bar width={widthAt(row, 2)} />
              </span>
              <span className="tk-v1-kv-value">
                <Bar width={widthAt(row)} />
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div className={cx("tk-v1-skeleton", "tk-v1-skeleton-list", className)} {...statusProps(label)}>
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="tk-v1-skeleton-list-item">
            <span className="tk-v1-skeleton-avatar" />
            <span className="tk-v1-skeleton-list-lines">
              <Bar width={widthAt(row, 2)} />
              <Bar width={widthAt(row)} />
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "thread") {
    return (
      <div
        className={cx("tk-v1-skeleton", "tk-v1-skeleton-thread", className)}
        {...statusProps(label)}
      >
        {Array.from({ length: rows }, (_, row) => (
          <div
            key={row}
            className="tk-v1-skeleton-bubble"
            data-side={row % 2 === 0 ? "inbound" : "outbound"}
          >
            <Bar width={100} />
            {row % 2 === 0 ? <Bar width={widthAt(row)} /> : null}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cx("tk-v1-skeleton", "tk-v1-skeleton-card", className)} {...statusProps(label)}>
      <span className="tk-v1-skeleton-card-title">
        <Bar width={44} />
      </span>
      <span className="tk-v1-skeleton-card-text">
        <Bar width={92} />
      </span>
      <span className="tk-v1-skeleton-card-text">
        <Bar width={68} />
      </span>
      <Bar width={28} block="control" />
    </div>
  );
}
