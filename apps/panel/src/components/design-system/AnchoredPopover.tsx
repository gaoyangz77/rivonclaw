import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkAnchoredPopoverWidth = "sm" | "md" | "lg";

/**
 * Which anchor name a popover hangs from. Every kind has its own `anchor-name` / `position-anchor`
 * pair in `styles/anchored-popover.css`, so popovers in one pane never meet each other without
 * relying on `anchor-scope` (Chrome and Edge 125 to 130 anchor but do not scope). Two popovers that
 * can be on the page at once must use different kinds; a new kind needs a new CSS pair.
 */
export type TkAnchoredPopoverAnchor = "order" | "coupon" | "details";

export interface TkAnchoredPopoverProps extends HTMLAttributes<HTMLDivElement> {
  /** The button that opens it. The popover hangs from this element's bottom-right corner. */
  trigger: ReactNode;
  /** The anchor kind (see `TkAnchoredPopoverAnchor`): one per popover that shares a pane with others. */
  anchor: TkAnchoredPopoverAnchor;
  open: boolean;
  /** `sm` 300px (a few facts), `md` 560px (a list to act on), `lg` 640px (a record with sections). */
  width?: TkAnchoredPopoverWidth;
  /** The popover's parts: a head, a body, a bar, ... below. */
  children: ReactNode;
}

/**
 * A card that hangs under its trigger inside a workspace pane (README 6.70): an order's details,
 * the coupons to send, the facts of a conversation. It reaches from just under the trigger to the
 * bottom of the pane, so it never leaves it at any window height; the body scrolls. The page owns
 * the open state and closing (outside click, Escape); the part owns the look and the anchoring.
 * Put it in a `position: relative` pane and keep its wrapper unpositioned. Give each popover of a
 * pane its own `anchor` kind. For a menu of actions
 * use `TkMenu`; for a short hint `TkPopover`.
 */
export const TkAnchoredPopover = forwardRef<HTMLDivElement, TkAnchoredPopoverProps>(
  function TkAnchoredPopover(
    { trigger, anchor, open, width = "md", className, children, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        className={cx("tk-v1-anchored", className)}
        data-anchor={anchor}
        data-open={open ? "true" : undefined}
        {...props}
      >
        <span className="tk-v1-anchored-trigger">{trigger}</span>
        <div className="tk-v1-anchored-layer" data-width={width} hidden={!open}>
          <div className="tk-v1-anchored-card">{children}</div>
        </div>
      </div>
    );
  },
);

export interface TkAnchoredPopoverHeadProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  /** Buttons at the end of the head (a refresh). */
  actions?: ReactNode;
}

/** The title line of a popover, with its rule. */
export function TkAnchoredPopoverHead({
  title,
  actions,
  className,
  ...props
}: TkAnchoredPopoverHeadProps) {
  return (
    <div className={cx("tk-v1-anchored-head", className)} {...props}>
      <span>{title}</span>
      {actions}
    </div>
  );
}

/** The scrolling part of a popover: the one vertical scroll region. */
export function TkAnchoredPopoverBody({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-anchored-body", className)} {...props}>
      {children}
    </div>
  );
}

/** A band under the head that holds a control (a search field), with its rule. */
export function TkAnchoredPopoverBar({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-anchored-bar", className)} {...props}>
      {children}
    </div>
  );
}

/** A quiet note above the rows ("only the first 100 are shown"). */
export function TkAnchoredPopoverNote({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-anchored-note", className)} role="note" {...props}>
      {children}
    </div>
  );
}

export interface TkAnchoredPopoverStateProps extends HTMLAttributes<HTMLDivElement> {
  /** `error` reads in the danger colour and is announced as an alert. */
  tone?: "default" | "error";
}

/** What the body says when there are no rows: loading, empty, failed (with a retry as children). */
export function TkAnchoredPopoverState({
  tone = "default",
  className,
  children,
  ...props
}: TkAnchoredPopoverStateProps) {
  return (
    <div
      className={cx("tk-v1-anchored-state", tone === "error" && "tk-v1-anchored-state-error", className)}
      role={tone === "error" ? "alert" : "status"}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TkAnchoredPopoverSectionProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The section's heading. */
  title?: string;
  /** A custom head (a disclosure button and a summary) in place of the plain heading. */
  head?: ReactNode;
  /** Buttons at the end of the head. */
  actions?: ReactNode;
}

/** A block of a popover with a rule between it and the next; the head is a heading or your own. */
export function TkAnchoredPopoverSection({
  title,
  head,
  actions,
  className,
  children,
  ...props
}: TkAnchoredPopoverSectionProps) {
  const hasHead = Boolean(head || actions);
  return (
    <section className={cx("tk-v1-anchored-section", className)} {...props}>
      {hasHead ? (
        <div className="tk-v1-anchored-section-head">
          {head ?? <h3>{title}</h3>}
          {actions}
        </div>
      ) : title ? (
        <h3>{title}</h3>
      ) : null}
      {children}
    </section>
  );
}

export interface TkAnchoredPopoverAccordionItemProps {
  expanded: boolean;
  onToggle: () => void;
  /** What the row is called (an order id). */
  label: ReactNode;
  /** The id of the region the row opens; `aria-controls` points at it. */
  regionId: string;
  /** Buttons that appear beside the label while it is open. */
  actions?: ReactNode;
  children?: ReactNode;
}

/** A row of a popover that opens its own details in place, one at a time. */
export function TkAnchoredPopoverAccordionItem({
  expanded,
  onToggle,
  label,
  regionId,
  actions,
  children,
}: TkAnchoredPopoverAccordionItemProps) {
  return (
    <div className="tk-v1-anchored-accordion">
      <div className="tk-v1-anchored-accordion-heading">
        <button
          type="button"
          className="tk-v1-anchored-accordion-trigger"
          aria-expanded={expanded}
          aria-controls={regionId}
          onClick={onToggle}
        >
          <ChevronRight size={14} className="tk-v1-anchored-accordion-chevron" aria-hidden="true" />
          {label}
        </button>
        {actions}
      </div>
      <div id={regionId} hidden={!expanded}>
        {children}
      </div>
    </div>
  );
}

/** Rows of a popover with a rule between each. The rows lay out their own content. */
export function TkAnchoredPopoverList({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-anchored-list", className)} {...props}>
      {children}
    </div>
  );
}
