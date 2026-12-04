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
}

/**
 * A run of text with a semantic foreground role. It owns its colour and, as a paragraph, its
 * margin: a `p` rendered through it never inherits the legacy 16px paragraph margin.
 */
export function TkText({
  as = "span",
  tone = "default",
  size,
  className,
  children,
  ...props
}: TkTextProps) {
  return createElement(
    as,
    {
      className: cx("tk-v1-text", `tk-v1-text-${tone}`, size && `tk-v1-text-${size}`, className),
      ...props,
    },
    children,
  );
}
