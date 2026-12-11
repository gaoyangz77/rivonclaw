import type { HTMLAttributes, ReactNode, Ref } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkSlidePanesProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Which pane is showing. */
  view: "first" | "second";
  first: ReactNode;
  second: ReactNode;
  containerRef?: Ref<HTMLDivElement>;
}

/**
 * Two views of one record in one frame, the second sliding in from the right (README 6.53):
 * a list and what is behind one of its rows, or a summary and its detail. The hidden pane is
 * `aria-hidden` and `inert`, so focus and the screen reader only reach the one showing. Each pane
 * fills the frame's height and lays its own content out (a heading, then a scrolling table frame
 * that takes the rest). Not for steps of a task (`TkStepTransition`) and not for tabs (`TkTabs`).
 */
export function TkSlidePanes({
  view,
  first,
  second,
  containerRef,
  className,
  ...props
}: TkSlidePanesProps) {
  return (
    <div
      ref={containerRef}
      className={cx("tk-v1-slide-panes", className)}
      data-view={view}
      {...props}
    >
      <div className="tk-v1-slide-panes-track">
        <div
          className="tk-v1-slide-pane"
          aria-hidden={view !== "first"}
          inert={view !== "first" ? true : undefined}
        >
          {first}
        </div>
        <div
          className="tk-v1-slide-pane"
          aria-hidden={view !== "second"}
          inert={view !== "second" ? true : undefined}
        >
          {second}
        </div>
      </div>
    </div>
  );
}
