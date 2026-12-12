import type { HTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** The class of the fade-in a page plays when it appears; `TkPageFrame` already carries it. */
export const tkPageEnterClass = "tk-v1-page-enter";

/**
 * The wrapper a page-level state (a loading placeholder before the real page exists) sits in so it
 * fades in like a page does: opacity only, 250ms, full width. A page built on `TkPageFrame` does not
 * need it.
 */
export function TkPageEnter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(tkPageEnterClass, className)} {...props}>
      {children}
    </div>
  );
}

/**
 * The full-window state before the app shell exists: a muted line (or nothing) centred in the
 * window, shown while the app decides what to render and while a page chunk loads. It is the whole
 * screen, so it takes `min-height: 100vh`; inside a page use `TkEmptyState busy` instead.
 */
export function TkLoadingScreen({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-loading-screen", className)} {...props}>
      {children}
    </div>
  );
}
