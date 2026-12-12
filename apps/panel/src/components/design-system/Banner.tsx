import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type TkBannerTone = "neutral" | "info" | "warning" | "danger";

export interface TkBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** `neutral` is a plain note, `info` news, `warning` something to fix soon, `danger` something blocked. */
  tone?: TkBannerTone;
  /** The bold lead of the message ("Credits are almost used up"). */
  title?: ReactNode;
  /** Trailing controls: one or two small `TkButton`s (`size="sm"`). */
  actions?: ReactNode;
  /** A louder strip for a state that outranks the page: larger text and a thick edge in the tone. */
  emphasis?: boolean;
}

/**
 * A full-width strip at the top of the application shell (README 6.72): news or a problem that
 * concerns the whole account, not one page. Its content is centred and wraps; `title` leads, the
 * children follow, `actions` close the line. It is not for a message inside a page (`TkAlert`) and
 * it never carries a close button of its own: a dismissible banner puts a `TkIconButton` in
 * `actions`. Give it `role="alert"` when it appears without the person asking.
 */
export function TkBanner({
  tone = "neutral",
  title,
  actions,
  emphasis = false,
  className,
  children,
  ...props
}: TkBannerProps) {
  return (
    <div
      className={cx(
        "tk-v1-banner",
        `tk-v1-banner-${tone}`,
        emphasis && "tk-v1-banner-emphasis",
        className,
      )}
      {...props}
    >
      {title ? <strong className="tk-v1-banner-title">{title}</strong> : null}
      {children}
      {actions ? <span className="tk-v1-banner-actions">{actions}</span> : null}
    </div>
  );
}
