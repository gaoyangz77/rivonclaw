import { createElement, type HTMLAttributes, type OlHTMLAttributes } from "react";
import "./tk-v1.css";
import { useTitleAsTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkTextTone = "default" | "secondary" | "muted" | "danger" | "warning" | "accent";

/** Elements a text role can render as: the tag keeps its meaning (a title is a `strong`, a time a `time`). */
export type TkTextElement =
  | "span"
  | "p"
  | "div"
  | "small"
  | "strong"
  | "time"
  | "h3"
  | "h4"
  | "dt"
  | "dd"
  | "pre";

export interface TkTextProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. Defaults to `span`. */
  as?: TkTextElement;
  /** Foreground role. `muted` is for hints, secondary descriptions and counts. */
  tone?: TkTextTone;
  /**
   * Omit to inherit the surrounding size. `micro` 12px, `supporting` 13px, `body` 14px, `lead` 16px
   * (a card's headline), `title` 18px (a record's name or a modal title).
   */
  size?: "micro" | "supporting" | "body" | "lead" | "title";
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
  /** Cut after this many lines with an ellipsis; give the full text in `title`. Renders as a block. */
  lines?: 2 | 3 | 4;
  /**
   * Let the text wrap inside a table whose cells keep to one line (`TkTableFrame nowrap`): a reason
   * or a message that is longer than its column.
   */
  wrap?: boolean;
  /** Keep the line breaks of the text (a message, a note, a bio) and let long words wrap. */
  preserveBreaks?: boolean;
  /** Tabular figures, for a time or a count that sits in a column. */
  numeric?: boolean;
  /** The machine-readable value of a `time` element. */
  dateTime?: string;
  /** Monospace, for an address, a code or a password the seller copies. */
  mono?: boolean;
  /** Break an unbroken string (an email, an id) at the edge instead of widening its container. */
  breakAnywhere?: boolean;
  /** One click selects the whole text, for a value the seller copies by hand. */
  selectAll?: boolean;
}

type TkTextRole = Pick<
  TkTextProps,
  | "tone"
  | "size"
  | "measure"
  | "strong"
  | "truncate"
  | "lines"
  | "wrap"
  | "preserveBreaks"
  | "numeric"
  | "mono"
  | "breakAnywhere"
  | "selectAll"
>;

/**
 * The class list of a text role, for the one case where the element is not a `TkText`: a
 * `TkPrivate` that must mask seller text and still carry the role
 * (`<TkPrivate className={tkTextClass({ strong: true })}>`).
 */
export function tkTextClass({
  tone = "default",
  size,
  measure = false,
  strong = false,
  truncate = false,
  lines,
  wrap = false,
  preserveBreaks = false,
  numeric = false,
  mono = false,
  breakAnywhere = false,
  selectAll = false,
}: TkTextRole = {}): string {
  return cx(
    "tk-v1-text",
    `tk-v1-text-${tone}`,
    size && `tk-v1-text-${size}`,
    measure && "tk-v1-text-measure",
    strong && "tk-v1-text-strong",
    truncate && "tk-v1-text-truncate",
    lines && `tk-v1-text-lines tk-v1-text-lines-${lines}`,
    wrap && "tk-v1-text-wrap",
    preserveBreaks && "tk-v1-text-preserve",
    numeric && "tk-v1-text-numeric",
    mono && "tk-v1-text-mono",
    breakAnywhere && "tk-v1-text-break",
    selectAll && "tk-v1-text-select-all",
  );
}

/**
 * The text roles a card repeats, as class lists, for an element whose tag matters (`h3`, `small`,
 * a `div` that a stylesheet places) and so cannot become a `TkText`. Product code passes one as the
 * `className` and keeps its own layout class beside it: `className={`${tkTextRole.label} my-slot`}`.
 */
export const tkTextRole = {
  /** A small name above a value ("AI recommendation", "Status"): muted, 13px, semibold. */
  label: tkTextClass({ tone: "muted", size: "supporting", strong: true }),
  /** A quiet detail line (a time, a shop, a count): muted, 13px. */
  caption: tkTextClass({ tone: "muted", size: "supporting" }),
  /** A sentence of explanation or a summary: secondary, 13px. */
  copy: tkTextClass({ tone: "secondary", size: "supporting" }),
  /** A card's headline or a record's name: default colour, 14px, semibold. */
  title: tkTextClass({ size: "body", strong: true }),
  /** The finest print (who decided, a unit): muted, 12px. */
  fine: tkTextClass({ tone: "muted", size: "micro" }),
} as const;

/**
 * A run of text with a semantic foreground role. It owns its colour and, as a paragraph, its
 * margin: a `p` rendered through it never inherits the legacy 16px paragraph margin.
 */
export function TkText({
  as = "span",
  tone,
  size,
  measure,
  strong,
  truncate,
  lines,
  wrap,
  preserveBreaks,
  numeric,
  mono,
  breakAnywhere,
  selectAll,
  className,
  children,
  ...rest
}: TkTextProps) {
  // A `title` (the full text behind a cut-off line) shows in the shared tooltip.
  const { props, tooltip } = useTitleAsTooltip(rest);
  const text = createElement(
    as,
    {
      className: cx(
        tkTextClass({
          tone,
          size,
          measure,
          strong,
          truncate,
          lines,
          wrap,
          preserveBreaks,
          numeric,
          mono,
          breakAnywhere,
          selectAll,
        }),
        className,
      ),
      ...props,
    },
    children,
  );
  return tooltip ? (
    <>
      {text}
      {tooltip}
    </>
  ) : (
    text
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
