import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { TkLoadingState } from "./Primitives.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * The shell of a workspace screen (README 6.70): a list column, a draggable divider and a detail
 * pane side by side, filling the room under a `TkWorkspaceBar`. Children are, in order, a
 * `TkSplitWorkspaceList`, a `TkSplitResizer` and the detail pane (which the page lays out). The
 * list width is the CSS variable `--tk-v1-split-list-width` the page sets while the seller drags.
 * Below 960px the columns stack and the divider is hidden.
 */
export const TkSplitWorkspace = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function TkSplitWorkspace({ className, children, ...props }, ref) {
    return (
      <div ref={ref} className={cx("tk-v1-split-workspace", className)} {...props}>
        {children}
      </div>
    );
  },
);

export interface TkSplitWorkspaceListProps extends HTMLAttributes<HTMLDivElement> {
  /** A pager or summary under the scrolling rows (`TkPanelFooter`). */
  footer?: ReactNode;
  /** While the list reloads, dims it and says so with this text. */
  loadingLabel?: string;
}

/** The list column: rows scroll in the middle, the footer stays at the bottom. */
export const TkSplitWorkspaceList = forwardRef<HTMLDivElement, TkSplitWorkspaceListProps>(
  function TkSplitWorkspaceList({ footer, loadingLabel, className, children, ...props }, ref) {
    return (
      <div ref={ref} className={cx("tk-v1-split-list", className)} {...props}>
        <div className="tk-v1-split-list-scroll">{children}</div>
        {footer}
        {loadingLabel ? (
          <div className="tk-v1-split-list-loading">
            <TkLoadingState label={loadingLabel} size="inline" />
          </div>
        ) : null}
      </div>
    );
  },
);

/**
 * The divider between the list and the detail. It is a keyboard-operable separator: the page
 * passes the pointer and key handlers and the `aria-value*` / `aria-label` that name the width.
 */
export const TkSplitResizer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function TkSplitResizer({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        className={cx("tk-v1-split-resizer", "tk-v1-transition-surface", className)}
        {...props}
      />
    );
  },
);

/**
 * The band above a workspace (README 6.70): tabs on the left that name the views, the filter
 * controls on the right (`TkWorkspaceBarControls`), and an alert that wraps below when there is
 * one. It carries the rule under the band; the tabs drop their own.
 */
export function TkWorkspaceBar({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-workspace-bar", className)} {...props}>
      {children}
    </div>
  );
}

/** The compact filter controls of a `TkWorkspaceBar`, right-aligned and wrapping. */
export function TkWorkspaceBarControls({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-workspace-bar-controls", className)} {...props}>
      {children}
    </div>
  );
}

/**
 * A second, quieter row of filters under a `TkWorkspaceBar` (README 6.73), shown when the seller
 * asks for more filters. Put it in a `TkCollapsible` so it opens in place.
 */
export function TkWorkspaceFilterBand({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-workspace-filter-band", className)} {...props}>
      {children}
    </div>
  );
}

export interface TkBusyOverlayProps extends HTMLAttributes<HTMLDivElement> {
  /** What the AI is doing, one short line. */
  title: string;
  /** What the seller can do meanwhile, one short line. */
  description?: string;
}

/**
 * A card over a dimmed, blurred surface that says work is going on (README 6.70): an AI summary
 * being written over the conversation it reads. Position it over a `position: relative` pane; it
 * is announced as a status and blocks nothing else on the page.
 */
export function TkBusyOverlay({ title, description, className, ...props }: TkBusyOverlayProps) {
  return (
    <div
      className={cx("tk-v1-busy-overlay", className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      <div className="tk-v1-busy-card">
        <span className="tk-v1-spinner" aria-hidden="true" />
        <div>
          <strong>{title}</strong>
          {description ? <p>{description}</p> : null}
        </div>
      </div>
    </div>
  );
}
