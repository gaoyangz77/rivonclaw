import { createElement, type HTMLAttributes } from "react";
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
