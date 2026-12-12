import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkNumberedStepProps extends HTMLAttributes<HTMLDivElement> {
  /** The step's number, as the seller counts it. */
  number: number;
  children: ReactNode;
}

/**
 * One instruction of a short hand-off in a dialog (README 6.73), "1  Open the link": a filled
 * number and a bold sentence. The steps of a wizard are `TkStepRail`; this is for a dialog that
 * sends the seller to another site and waits for them.
 */
export function TkNumberedStep({ number, className, children, ...props }: TkNumberedStepProps) {
  return (
    <div {...props} className={cx("tk-v1-numbered-step", className)}>
      <span className="tk-v1-numbered-step-number" aria-hidden="true">
        {number}
      </span>
      <span className="tk-v1-numbered-step-text">{children}</span>
    </div>
  );
}

export interface TkLinkBoxProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The address the seller opens in another browser. One click selects all of it. */
  children: ReactNode;
  /** The buttons under the address (copy). */
  actions?: ReactNode;
}

/** An address the seller copies by hand or with a button, in a quiet box (README 6.73). */
export function TkLinkBox({ children, actions, className, ...props }: TkLinkBoxProps) {
  return (
    <div {...props} className={cx("tk-v1-link-box", className)}>
      <div className="tk-v1-link-box-url">{children}</div>
      {actions ? <div className="tk-v1-link-box-actions">{actions}</div> : null}
    </div>
  );
}
