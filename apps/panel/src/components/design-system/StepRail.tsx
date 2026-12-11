import type { ReactNode } from "react";
import { Check, Lock } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * What a step holds, set by the caller: `done` is saved, `todo` is not done yet, `attention`
 * needs a change before the whole can be saved, `locked` cannot be entered yet. Which step the
 * seller is on is `current`, not a state: any state can be the current one.
 */
export type TkStepRailState = "done" | "todo" | "attention" | "locked";

export interface TkStepRailItem {
  id: string;
  title: string;
  /** One line under the title: what this step holds now, or why it is locked or needs attention. */
  summary?: string;
  /** Default `todo`. */
  state?: TkStepRailState;
}

export interface TkStepRailProps {
  /** Accessible name of the sequence ("Plan setup steps"). */
  label: string;
  steps: readonly TkStepRailItem[];
  /** Id of the step the seller is on. */
  current: string;
  /**
   * Makes every step that is not `locked` a button, for a wizard the seller may jump around in.
   * Without it the steps are plain text: progress is shown, never chosen.
   */
  onSelect?: (id: string) => void;
  /** A note under the rail: what saving does, how to go back. */
  foot?: ReactNode;
  className?: string;
}

function marker(state: TkStepRailState, index: number) {
  if (state === "done") return <Check size={14} strokeWidth={2.25} />;
  if (state === "locked") return <Lock size={12} />;
  if (state === "attention") return "!";
  return index + 1;
}

/**
 * The steps of a wizard in a column beside its work area (README 6.25): a numbered marker, a title
 * and a live one-line summary per step. Not a `TkSteps`: the states come from the caller (saved,
 * needs attention, locked), not from the order, and each step says what it holds. Put it in the
 * `aside` of `TkModalPanes asideWidth="xs"`. `current` must be one of the step ids; anything else
 * throws.
 */
export function TkStepRail({ label, steps, current, onSelect, foot, className }: TkStepRailProps) {
  if (!steps.some((step) => step.id === current)) {
    throw new Error(`TkStepRail: current step "${current}" is not one of the steps.`);
  }

  return (
    <div className={cx("tk-v1-step-rail", className)}>
      <ol className="tk-v1-step-rail-list" aria-label={label}>
        {steps.map((step, index) => {
          const state = step.state ?? "todo";
          const isCurrent = step.id === current;
          const content = (
            <>
              <span className="tk-v1-step-rail-marker" aria-hidden="true">
                {marker(state, index)}
              </span>
              <span className="tk-v1-step-rail-title">{step.title}</span>
              {step.summary ? (
                <span className="tk-v1-step-rail-summary">{step.summary}</span>
              ) : null}
            </>
          );
          return (
            <li
              key={step.id}
              className="tk-v1-step-rail-item"
              data-state={state}
              data-current={isCurrent}
            >
              {onSelect ? (
                <button
                  type="button"
                  className="tk-v1-step-rail-body tk-v1-step-rail-button"
                  disabled={state === "locked"}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => onSelect(step.id)}
                >
                  {content}
                </button>
              ) : (
                <span
                  className="tk-v1-step-rail-body"
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {foot ? <div className="tk-v1-step-rail-foot">{foot}</div> : null}
    </div>
  );
}
