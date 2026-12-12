import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkIconTileTone = "neutral" | "accent" | "success" | "info" | "whatsapp";

export interface TkIconTileProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: TkIconTileTone;
  /** `sm` 26px for a list row, `md` 34px for a row of a comparison. */
  size?: "sm" | "md";
  /** A decorative icon (an `svg` that draws with `currentColor`). */
  children: ReactNode;
}

/**
 * A small rounded tile that holds one icon (README 6.60): the mark in front of a row's name. It is
 * decorative (`aria-hidden`); the row's text names the thing. The tile sizes and strokes its `svg`.
 */
export function TkIconTile({
  tone = "neutral",
  size = "md",
  className,
  children,
  ...props
}: TkIconTileProps) {
  return (
    <span
      className={cx("tk-v1-icon-tile", `tk-v1-icon-tile-${tone}`, `tk-v1-icon-tile-${size}`, className)}
      aria-hidden="true"
      {...props}
    >
      {children}
    </span>
  );
}

export interface TkFigureBadgeProps extends HTMLAttributes<HTMLDivElement> {
  /** The headline figure ("+19.4%"). */
  value: ReactNode;
  /** What the figure measures, one short line. */
  caption: ReactNode;
  /** `success` a favourable result, `danger` an unfavourable one. */
  tone?: "success" | "danger";
}

/**
 * One big result in a tinted badge (README 6.60): the figure a comparison card leads with, at the
 * trailing end of its header. Not for a list of numbers (`TkStatGrid`) and not for a status
 * (`TkBadge`).
 */
export function TkFigureBadge({
  value,
  caption,
  tone = "success",
  className,
  ...props
}: TkFigureBadgeProps) {
  return (
    <div className={cx("tk-v1-figure-badge", `tk-v1-figure-badge-${tone}`, className)} {...props}>
      <strong>{value}</strong>
      <span>{caption}</span>
    </div>
  );
}
