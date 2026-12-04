import { useEffect, useRef, type InputHTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "checked" | "onChange" | "children"
> {
  /** Name of the checkbox; visible beside it unless `hideLabel` (a checkbox in a table cell). */
  label: string;
  hideLabel?: boolean;
  checked: boolean;
  /** Some, not all, of what the checkbox stands for are selected (a select-all header). */
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
}

/**
 * A checkbox for choosing items: a row of a table, or "all rows" in its header. A switch
 * (`TkSwitch`) applies a setting at once; a checkbox only marks items for a later action.
 * Its box is tagged so a clickable table row does not take its clicks.
 */
export function TkCheckbox({
  label,
  hideLabel = false,
  checked,
  indeterminate = false,
  onChange,
  disabled = false,
  className,
  ...props
}: TkCheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  // `indeterminate` is a DOM property with no attribute.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate && !checked;
  }, [indeterminate, checked]);

  return (
    <label
      className={cx("tk-v1-checkbox", disabled && "is-disabled", className)}
      data-tk-row-action-exempt
    >
      <input
        {...props}
        ref={inputRef}
        className="tk-v1-checkbox-input"
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={hideLabel ? label : undefined}
        onChange={(event) => onChange(event.target.checked)}
      />
      {!hideLabel && <span className="tk-v1-checkbox-label">{label}</span>}
    </label>
  );
}
