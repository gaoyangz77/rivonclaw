import type { HTMLAttributes, ReactNode } from "react";
import { TkCluster } from "./Cluster.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkSelectionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Accessible name of the bar. */
  label: string;
  /** What is selected, as a sentence ("3 shops selected"); announced politely when it changes. */
  summary: ReactNode;
  /** The actions on the selection, and the way to select more or clear it. */
  actions: ReactNode;
}

/**
 * The band that appears above a table while rows are selected: how many, and what can be done
 * with them. It is a region, not a toolbar: the selection is the page's state and the bar only
 * reports it, so it takes no focus when it appears.
 */
export function TkSelectionBar({ label, summary, actions, className, ...props }: TkSelectionBarProps) {
  return (
    <div role="region" aria-label={label} className={cx("tk-v1-selection-bar", className)} {...props}>
      <span className="tk-v1-selection-bar-summary" role="status">
        {summary}
      </span>
      <TkCluster justify="end">{actions}</TkCluster>
    </div>
  );
}
