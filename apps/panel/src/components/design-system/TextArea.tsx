import { useId, type ReactNode, type Ref, type TextareaHTMLAttributes } from "react";
import { FieldSupport, describedBy, fieldSupportIds } from "./FieldSupport.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkTextAreaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "className"
> {
  label: string;
  /** Keep an accessible label without adding a visible label row. */
  hideLabel?: boolean;
  hint?: string;
  /** Shown first, in the danger tone; the hint stays under it. */
  error?: string;
  /**
   * At the trailing end of the label row: an "insert variable" menu or a "reset to default" link.
   * Keep it one small control; it is never the field's primary action.
   */
  labelAction?: ReactNode;
  /** Reaches the `<textarea>` (React 19 passes `ref` as a prop), for callers that must read the caret. */
  ref?: Ref<HTMLTextAreaElement>;
  /** The text is controlled: the counter and the field must agree on it. */
  value: string;
  /** Show `length / maxLength` in the corner; requires `maxLength`. */
  showCount?: boolean;
  /** How much text the field is for: `sm` a short message (about three lines), `md` (default) a
   *  paragraph or longer. The seller can still drag it taller. */
  size?: "sm" | "md";
  /** Class of the field wrapper. */
  className?: string;
}

/**
 * A multi-line text field with the same label, hint and error contract as `TkField`, and an
 * optional character counter. The counter is announced as part of the field's description rather
 * than on every keystroke, and never intercepts the pointer.
 */
export function TkTextArea({
  label,
  hideLabel,
  hint,
  error,
  labelAction,
  value,
  showCount = false,
  size = "md",
  maxLength,
  className,
  id,
  rows = 5,
  ...props
}: TkTextAreaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const { errorId, hintId } = fieldSupportIds(fieldId, error, hint);
  const countId = `${fieldId}-count`;
  const counted = showCount && maxLength !== undefined;

  return (
    <div className={cx("tk-v1-field", error && "tk-v1-field-error", className)}>
      {labelAction && !hideLabel ? (
        <div className="tk-v1-label-row">
          <label className="tk-v1-label" htmlFor={fieldId}>
            {label}
          </label>
          <div className="tk-v1-label-action">{labelAction}</div>
        </div>
      ) : (
        <label className={cx("tk-v1-label", hideLabel && "tk-v1-label-hidden")} htmlFor={fieldId}>
          {label}
        </label>
      )}
      <div className={cx("tk-v1-textarea-shell", size === "sm" && "tk-v1-textarea-shell-sm")}>
        <textarea
          id={fieldId}
          className="tk-v1-textarea"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(errorId, hintId, counted ? countId : undefined)}
          value={value}
          maxLength={maxLength}
          rows={rows}
          {...props}
        />
        {counted ? (
          <span id={countId} className="tk-v1-textarea-count">
            {value.length} / {maxLength}
          </span>
        ) : null}
      </div>
      <FieldSupport error={error} hint={hint} errorId={errorId} hintId={hintId} />
    </div>
  );
}
