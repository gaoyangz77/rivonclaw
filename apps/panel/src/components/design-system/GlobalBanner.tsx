import type { HTMLAttributes, ReactNode } from "react";
import "./tk-v1.css";

export interface TkGlobalBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** A 16px icon before the message (a lucide icon). */
  icon?: ReactNode;
  /** The bold lead of the message. */
  title?: ReactNode;
  /** The label of the one button at the end of the line. */
  actionLabel: string;
  onAction: () => void;
}

/**
 * The loudest strip of the application shell (README 6.84): a solid accent bar across the whole
 * window, above the sidebar and the page, for news every open window must act on (a new release).
 * One message and one button; it has no close button on purpose, because it stays until the
 * person does what it asks. `TkBanner` is the quieter strip for everything else.
 */
export function TkGlobalBanner({
  icon,
  title,
  actionLabel,
  onAction,
  className,
  children,
  ...props
}: TkGlobalBannerProps) {
  return (
    <div
      role="status"
      className={["tk-v1-global-banner", className].filter(Boolean).join(" ")}
      {...props}
    >
      {icon ? <span className="tk-v1-global-banner-icon" aria-hidden="true">{icon}</span> : null}
      <span className="tk-v1-global-banner-message">
        {title ? <strong>{title}</strong> : null}
        {children}
      </span>
      <button type="button" className="tk-v1-global-banner-action" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}
