import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkNoticeBodyProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** `warning` for something that can be undone, `danger` for what ends something. */
  tone: "warning" | "danger";
  /** A small icon (an `svg`), drawn in the tone's colour inside a round tile. */
  icon: ReactNode;
  /** What happens if the seller confirms, one sentence. */
  title: ReactNode;
  /** What does not change, or what to know first. */
  children?: ReactNode;
  /** A small box under the text that names what the action applies to. */
  extra?: ReactNode;
}

/**
 * The body of a confirmation dialog that needs more than one line (README 6.70): a round icon, the
 * consequence in bold, and the supporting sentence under it. Put it in a `TkModalBody` with the
 * `TkModalFooter` for the buttons.
 */
export function TkNoticeBody({
  tone,
  icon,
  title,
  children,
  extra,
  className,
  ...props
}: TkNoticeBodyProps) {
  return (
    <div className={cx("tk-v1-notice-body", className)} {...props}>
      <span className={cx("tk-v1-notice-icon", `tk-v1-notice-icon-${tone}`)} aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="tk-v1-notice-title">{title}</p>
        {children ? <p className="tk-v1-notice-hint">{children}</p> : null}
        {extra}
      </div>
    </div>
  );
}
