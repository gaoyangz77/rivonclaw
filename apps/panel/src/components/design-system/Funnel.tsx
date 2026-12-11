import type { HTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkFunnelBranch {
  id: string;
  /** Which main step this branch hangs under: 0 is the first. */
  under: number;
  /** Drawn at full strength instead of dimmed (the branch the seller should read first). */
  emphasized?: boolean;
  /** A `TkFunnelStage size="branch"`. */
  stage: ReactNode;
}

export interface TkFunnelProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The main steps, left to right (up to four). An arrow joins each to the next. */
  steps: ReactNode[];
  /** Where creators leave the main path, shown below the step they leave from. */
  branches?: readonly TkFunnelBranch[];
}

/**
 * A funnel (README 6.52): a row of stages joined by arrows, with side stages below for what
 * dropped out at a step. It owns the grid, the arrows and the drop lines; a stage is
 * `TkFunnelStage`.
 */
export function TkFunnel({ steps, branches = [], className, ...props }: TkFunnelProps) {
  return (
    <div className={cx("tk-v1-funnel", className)} {...props}>
      <div className="tk-v1-funnel-mainline">
        {steps.map((step, index) => (
          <FunnelStep key={index} first={index === 0}>
            {step}
          </FunnelStep>
        ))}
      </div>
      {branches.length > 0 ? (
        <div className="tk-v1-funnel-branches">
          {branches.map((branch) => (
            <div
              key={branch.id}
              className="tk-v1-funnel-branch"
              data-under={branch.under}
              data-emphasized={branch.emphasized ? "true" : undefined}
            >
              <span className="tk-v1-funnel-drop" aria-hidden="true" />
              {branch.stage}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function FunnelStep({ first, children }: { first: boolean; children: ReactNode }) {
  return (
    <>
      {first ? null : <span className="tk-v1-funnel-connector" aria-hidden="true" />}
      {children}
    </>
  );
}

export type TkFunnelTone = "neutral" | "primary" | "success" | "warning" | "danger";

export interface TkFunnelStageProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** A short mark before the label ("01", "02A"). */
  marker: string;
  label: ReactNode;
  /** The number, or "—" when it is not known. Worded and formatted by the caller. */
  value: ReactNode;
  tone?: TkFunnelTone;
  /** `main` is a step of the path; `branch` is a smaller dashed side stage. */
  size?: "main" | "branch";
  /** With `actionLabel`, the whole stage is one click target. */
  onActivate?: () => void;
  actionLabel?: string;
  /** Facts, a note or a disclosure under the number. */
  children?: ReactNode;
}

export function TkFunnelStage({
  marker,
  label,
  value,
  tone = "neutral",
  size = "main",
  onActivate,
  actionLabel,
  className,
  children,
  ...props
}: TkFunnelStageProps) {
  return (
    <article
      className={cx("tk-v1-funnel-stage", className)}
      data-tone={tone}
      data-size={size}
      data-interactive={onActivate ? "true" : undefined}
      {...props}
    >
      <header className="tk-v1-funnel-stage-head">
        <span className="tk-v1-funnel-stage-marker">{marker}</span>
        <strong>{label}</strong>
      </header>
      <div className="tk-v1-funnel-stage-value">{value}</div>
      {children}
      {onActivate ? (
        <button type="button" className="tk-v1-funnel-stage-action" onClick={onActivate}>
          {actionLabel}
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      ) : null}
    </article>
  );
}

export interface TkFunnelFact {
  id: string;
  label: ReactNode;
  value: ReactNode;
}

/** The rows of facts under a stage's number: a label, and its value at the end. */
export function TkFunnelFacts({ items }: { items: readonly TkFunnelFact[] }) {
  return (
    <dl className="tk-v1-funnel-facts">
      {items.map((item) => (
        <div key={item.id}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
