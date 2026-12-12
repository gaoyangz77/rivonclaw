import { createElement, type HTMLAttributes, type Ref } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkInsetTone = "surface" | "subtle" | "accent" | "info" | "success" | "warning" | "danger";
export type TkInsetPadding = "none" | "sm" | "md" | "lg";

export interface TkInsetProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "section" | "article" | "aside" | "li" | "blockquote";
  /**
   * `surface` is the card colour (a box inside a subtle area), `subtle` the default quiet box. The
   * tinted tones say what the box is about: a decision to review (`accent`), a bundled message
   * (`info`), a done state (`success`), something to read carefully (`warning`, `danger`).
   */
  tone?: TkInsetTone;
  /** `sm` 8px, `md` 12px (default), `lg` 16px, `none` when the content brings its own inset. */
  padding?: TkInsetPadding;
  /** A dashed border: an area that is missing something (no product, no content yet). */
  dashed?: boolean;
  /** The box itself, for code that scrolls it (a log that follows its newest line). */
  ref?: Ref<HTMLElement>;
}

/**
 * A bordered, rounded box nested inside a panel or card (README 6.64): the execution preview under
 * a proposal, a shop's state in a side column, a fact tile. It carries no title and no layout; the
 * content arranges itself. For the outermost surface of a record use `TkPanel` or `TkRecordCard`.
 */
export function TkInset({
  as = "div",
  tone = "subtle",
  padding = "md",
  dashed = false,
  className,
  children,
  ...props
}: TkInsetProps) {
  return createElement(
    as,
    {
      className: cx(
        "tk-v1-inset",
        `tk-v1-inset-${tone}`,
        `tk-v1-inset-padding-${padding}`,
        dashed && "tk-v1-inset-dashed",
        className,
      ),
      ...props,
    },
    children,
  );
}

/**
 * Class for a scrolling region that takes keyboard focus (`tabIndex={0}`) so the keys can scroll
 * it: the focus ring is drawn inside its edge, where the scroll box does not clip it. A
 * `TkPanelBody scroll` with a tabIndex already carries it.
 */
export const tkFocusRegionClass = "tk-v1-focus-region";
