import { useId, type TextareaHTMLAttributes } from "react";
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
  error?: string;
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
  const supportId = `${fieldId}-support`;
  const countId = `${fieldId}-count`;
  const counted = showCount && maxLength !== undefined;
  const describedBy =
    [hint || error ? supportId : null, counted ? countId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className={cx("tk-v1-field", error && "tk-v1-field-error", className)}>
      <label className={cx("tk-v1-label", hideLabel && "tk-v1-label-hidden")} htmlFor={fieldId}>
        {label}
      </label>
      <div className={cx("tk-v1-textarea-shell", size === "sm" && "tk-v1-textarea-shell-sm")}>
        <textarea
          id={fieldId}
          className="tk-v1-textarea"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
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
      {(error || hint) && (
        <div id={supportId} className="tk-v1-field-support">
          {error ?? hint}
        </div>
      )}
    </div>
  );
}
