import { createElement, type HTMLAttributes, type OlHTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkTextTone = "default" | "secondary" | "muted";

export interface TkTextProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. Defaults to `span`. */
  as?: "span" | "p" | "div";
  /** Foreground role. `muted` is for hints, secondary descriptions and counts. */
  tone?: TkTextTone;
  /** Omit to inherit the surrounding size; `supporting` is the 13px supporting ramp. */
  size?: "body" | "supporting";
  /**
   * Cap the text at a reading measure (76ch) however wide its container is. For a note or a
   * paragraph that is read, not scanned, and that is not a field's own hint (`TkField` already
   * caps its hint). Feature stylesheets never hard-code the measure themselves.
   */
  measure?: boolean;
  /** Semibold, for a short title or label inside a card that is not a heading. */
  strong?: boolean;
  /** Keep to one line and end with an ellipsis; give the full text in `title`. Renders as a block. */
  truncate?: boolean;
}

/**
 * A run of text with a semantic foreground role. It owns its colour and, as a paragraph, its
 * margin: a `p` rendered through it never inherits the legacy 16px paragraph margin.
 */
export function TkText({
  as = "span",
  tone = "default",
  size,
  measure = false,
  strong = false,
  truncate = false,
  className,
  children,
  ...props
}: TkTextProps) {
  return createElement(
    as,
    {
      className: cx(
        "tk-v1-text",
        `tk-v1-text-${tone}`,
        size && `tk-v1-text-${size}`,
        measure && "tk-v1-text-measure",
        strong && "tk-v1-text-strong",
        truncate && "tk-v1-text-truncate",
        className,
      ),
      ...props,
    },
    children,
  );
}

export interface TkListProps extends OlHTMLAttributes<HTMLElement> {
  /** A numbered list (`ol`); default is bulleted (`ul`). */
  ordered?: boolean;
  /** Foreground role of the items. Default `secondary`: a list explains, it does not head a section. */
  tone?: TkTextTone;
  /** Default `supporting`. */
  size?: "body" | "supporting";
}

/**
 * A short bulleted or numbered list of plain sentences (README 6.14): a few rules, the steps of a
 * flow. It owns the indent, the gap between items and the text role, so a stylesheet never styles a
 * bare `ul` / `ol`. Children are `li`. Not for records with an action (`TkItemList`) and not for
 * results with a status (`TkCheckList`).
 */
export function TkList({
  ordered = false,
  tone = "secondary",
  size = "supporting",
  className,
  children,
  ...props
}: TkListProps) {
  return createElement(
    ordered ? "ol" : "ul",
    {
      className: cx(
        "tk-v1-list",
        `tk-v1-text-${tone}`,
        `tk-v1-text-${size}`,
        className,
      ),
      ...props,
    },
    children,
  );
}
