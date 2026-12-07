import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCollapsibleProps extends Omit<HTMLAttributes<HTMLDivElement>, "hidden"> {
  /** Whether the content shows. Closed, the region is `hidden`: out of the tab order and the accessibility tree. */
  open: boolean;
  children: ReactNode;
}

/**
 * A region that opens and closes in place (README 6.33): its height grows from nothing to its
 * content (`grid-template-rows: 0fr` to `1fr`, the base duration) while it fades in, and shrinks
 * back on close. It is pure CSS - no measuring, no JavaScript timers - and the region carries
 * `hidden` exactly while it is closed, so the trigger's `aria-controls` / `aria-expanded` contract
 * and keyboard order are those of any disclosure. Under reduced motion it opens and closes at once.
 *
 * Give it the `id` the trigger's `aria-controls` names. The disclosure's trigger stays the caller's.
 */
export const TkCollapsible = forwardRef<HTMLDivElement, TkCollapsibleProps>(function TkCollapsible(
  { open, className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx("tk-v1-collapsible", className)}
      data-state={open ? "open" : "closed"}
      hidden={!open}
      {...props}
    >
      <div className="tk-v1-collapsible-content">{children}</div>
    </div>
  );
});
