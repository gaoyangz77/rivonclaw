import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkFactTileProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** What the value is ("Valid until"), a quiet line above it. */
  label: ReactNode;
  /** The value; "-" shows when it is empty. */
  value: ReactNode;
}

/**
 * One fact about a record as a quiet tile: the label above, the value below (README 6.76). Tiles
 * sit in a grid the page lays out (the subscription's source, renewal, amount and dates). For a
 * label and a value on one row use `TkFactRow`; for a list of facts, `TkKeyValueList`.
 */
export function TkFactTile({ label, value, className, ...props }: TkFactTileProps) {
  return (
    <div {...props} className={cx("tk-v1-fact-tile", className)}>
      <span className="tk-v1-fact-tile-label">{label}</span>
      <span className="tk-v1-fact-tile-value">{value || "-"}</span>
    </div>
  );
}

export interface TkActionZoneProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** `accent` for a thing the seller can do, `danger` for the one that ends something. */
  tone?: "accent" | "danger";
  title: ReactNode;
  /** What happens, in one or two sentences. */
  description?: ReactNode;
  /** The button that does it. */
  action: ReactNode;
}

/**
 * A tinted band inside a dialog that offers one action with its explanation: "Extend the plan",
 * "Change the payment method", "Cancel the subscription" (README 6.76). The text sits on the left,
 * the button on the right; below 480px the button drops under the text.
 */
export function TkActionZone({
  tone = "accent",
  title,
  description,
  action,
  className,
  ...props
}: TkActionZoneProps) {
  return (
    <div {...props} className={cx("tk-v1-action-zone", `tk-v1-action-zone-${tone}`, className)}>
      <div className="tk-v1-action-zone-text">
        <strong>{title}</strong>
        {description ? <span>{description}</span> : null}
      </div>
      {action}
    </div>
  );
}

export interface TkActionTileProps extends HTMLAttributes<HTMLDivElement> {
  /** The thing the tile stands for is on (a service that is active): the tile takes an accent tint. */
  active?: boolean;
  onActivate: () => void;
}

/**
 * A small tile that opens something when pressed (README 6.76): a shop's service with its status
 * badge and dates. It is a `div role="button"` so it can hold badges; Enter and Space activate it.
 * The page lays out what is inside (a title row, then facts).
 */
export function TkActionTile({
  active = false,
  onActivate,
  className,
  children,
  ...props
}: TkActionTileProps) {
  return (
    <div
      {...props}
      role="button"
      tabIndex={0}
      data-active={active ? "true" : undefined}
      className={cx("tk-v1-action-tile", className)}
      onClick={onActivate}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onActivate();
      }}
    >
      {children}
    </div>
  );
}

/**
 * Rows that belong to the row above, set in from the start edge under a guide line (README 6.76):
 * the shops of a collection under the collection's own row.
 */
export function TkNestedGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cx("tk-v1-nested-group", className)} />;
}
