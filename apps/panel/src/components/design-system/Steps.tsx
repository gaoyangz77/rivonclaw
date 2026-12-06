import { Check } from "lucide-react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkStepItem {
  id: string;
  label: string;
}

export interface TkStepsProps {
  /** Accessible name of the sequence ("Setup steps"). */
  label: string;
  steps: readonly TkStepItem[];
  /** Id of the step the seller is on. Steps before it show a check. */
  current: string;
  /**
   * Makes every step a button, for a sequence the seller may jump around in. Without it the steps
   * are plain text: progress is shown, never chosen.
   */
  onSelect?: (id: string) => void;
  className?: string;
}

/**
 * Where the seller is in a fixed sequence (README 6.25): numbered steps in a row, done steps
 * checked, the current one filled. Not for a choice between peers (`TkTabs`) and not for a
 * progress that is a quantity (`TkProgress`). In a dialog use `TkModalSteps` so the band stays
 * put while the body scrolls.
 */
export function TkSteps({ label, steps, current, onSelect, className }: TkStepsProps) {
  const currentIndex = steps.findIndex((step) => step.id === current);
  if (currentIndex < 0) {
    throw new Error(`TkSteps: current step "${current}" is not one of the steps.`);
  }

  return (
    <ol className={cx("tk-v1-steps", className)} aria-label={label}>
      {steps.map((step, index) => {
        const state =
          index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
        const content = (
          <>
            <span className="tk-v1-step-marker" aria-hidden="true">
              {state === "done" ? <Check size={14} strokeWidth={2.25} /> : index + 1}
            </span>
            <span className="tk-v1-step-label">{step.label}</span>
          </>
        );
        return (
          <li key={step.id} className="tk-v1-step" data-state={state}>
            {onSelect ? (
              <button
                type="button"
                className="tk-v1-step-body tk-v1-step-button"
                aria-current={state === "current" ? "step" : undefined}
                onClick={() => onSelect(step.id)}
              >
                {content}
              </button>
            ) : (
              <span
                className="tk-v1-step-body"
                aria-current={state === "current" ? "step" : undefined}
              >
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
