import {
  createElement,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import "./tk-v1.css";
import { useTitleAsTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkRecordCardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "article" | "section" | "li";
  /** The whole card opens something: it fades its border and fill toward the accent on hover. */
  interactive?: boolean;
  /** A card that sits inside another surface drops its shadow. */
  flat?: boolean;
}

/**
 * A record shown as a card (README 6.64): a creator's proposal, a collaboration, a work item. A
 * raised surface that clips its content, so a `TkRecordCardHead` band meets the card edge. Padding
 * and the gap between parts belong to the page that arranges them; the card carries only the look.
 */
export function TkRecordCard({
  as = "article",
  interactive = false,
  flat = false,
  className,
  children,
  ...props
}: TkRecordCardProps) {
  return createElement(
    as,
    {
      className: cx(
        "tk-v1-record-card",
        interactive && "tk-v1-record-card-interactive",
        flat && "tk-v1-record-card-flat",
        className,
      ),
      ...props,
    },
    children,
  );
}

/** The quiet band at the top of a `TkRecordCard`: who it is about on the left, its badges on the right. */
export function TkRecordCardHead({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-record-card-head", className)} {...props}>
      {children}
    </div>
  );
}

/** The bar at the bottom of a `TkRecordCard`: the decision actions of a record under review. */
export function TkRecordCardFoot({
  as = "div",
  className,
  children,
  ...props
}: HTMLAttributes<HTMLElement> & { as?: "div" | "aside" | "footer" }) {
  return createElement(as, { className: cx("tk-v1-record-card-foot", className), ...props }, children);
}

export interface TkRecordNameProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children"> {
  children: ReactNode;
}

/**
 * The name of a record or person on a card, as one text button that opens it. Semibold, one line
 * with an ellipsis, accent on hover. A name that opens nothing is `disabled` (it keeps its look).
 */
export function TkRecordName({ className, children, ...rest }: TkRecordNameProps) {
  // A cut-off name gives its full text as `title`, shown in the shared tooltip.
  const { props, tooltip } = useTitleAsTooltip<HTMLButtonElement, typeof rest>(rest);
  return (
    <>
      <button type="button" className={cx("tk-v1-record-name", className)} {...props}>
        {children}
      </button>
      {tooltip}
    </>
  );
}

export type TkStackedBadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "accent";

/**
 * A status with a second line under it ("Active" over "Open collaboration"): a badge that is two
 * lines tall, for a card head where the status and its kind belong together. With no `detail` it
 * is a plain badge, so use `TkBadge` there.
 */
export function TkStackedBadge({
  tone = "neutral",
  detail,
  className,
  children,
  ...props
}: {
  tone?: TkStackedBadgeTone;
  /** The quiet line under the status. */
  detail: ReactNode;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLSpanElement>, "children">) {
  return (
    <span
      className={cx("tk-v1-badge", `tk-v1-badge-${tone}`, "tk-v1-badge-stacked", className)}
      {...props}
    >
      <strong>{children}</strong>
      <span>{detail}</span>
    </span>
  );
}
