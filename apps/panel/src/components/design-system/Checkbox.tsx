import { useEffect, useId, useRef, type InputHTMLAttributes } from "react";
import { TkPrivate } from "./Privacy.js";
import "./tk-v1.css";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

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
  /**
   * The visible label is sensitive text (a shop or a person's name) that privacy mode must mask.
   * Only the visible text is marked; the checkbox's accessible name stays, as for a dialog's
   * `titleSensitive`.
   */
  labelSensitive?: boolean;
  /**
   * A second, muted line under the label: what ticking it means. The box stays on the label's
   * first line and the checkbox is described by it. Ignored with `hideLabel`.
   */
  description?: string;
  checked: boolean;
  /** Some, not all, of what the checkbox stands for are selected (a select-all header). */
  indeterminate?: boolean;
  /**
   * A sub-option of the checkbox above it: indented so its box lines up under the parent's label
   * (README 6.16). Show it only while the parent is ticked.
   */
  nested?: boolean;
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
  labelSensitive = false,
  description,
  checked,
  indeterminate = false,
  nested = false,
  onChange,
  disabled = false,
  className,
  title,
  ...props
}: TkCheckboxProps) {
  // A `title` (why a box is unavailable, say) shows in the shared tooltip over the whole row.
  const { anchorProps, tooltip } = useTkTooltip({ label: title });
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const descriptionId = `${baseId}-description`;
  const described = !hideLabel && Boolean(description);
  const labelText = labelSensitive ? <TkPrivate>{label}</TkPrivate> : label;
  // `indeterminate` is a DOM property with no attribute.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate && !checked;
  }, [indeterminate, checked]);

  return (
    <label
      className={cx(
        "tk-v1-checkbox",
        described && "tk-v1-checkbox-described",
        nested && "tk-v1-checkbox-nested",
        disabled && "is-disabled",
        className,
      )}
      data-tk-row-action-exempt
      {...mergeTooltipAnchor(anchorProps, {})}
    >
      <input
        {...props}
        ref={inputRef}
        className="tk-v1-checkbox-input"
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={hideLabel ? label : undefined}
        // The enclosing label would otherwise fold the description into the name.
        aria-labelledby={described ? labelId : undefined}
        aria-describedby={described ? descriptionId : props["aria-describedby"]}
        onChange={(event) => onChange(event.target.checked)}
      />
      {!hideLabel &&
        (described ? (
          <span className="tk-v1-checkbox-copy">
            <span id={labelId} className="tk-v1-checkbox-label">
              {labelText}
            </span>
            <span id={descriptionId} className="tk-v1-checkbox-description">
              {description}
            </span>
          </span>
        ) : (
          <span className="tk-v1-checkbox-label">{labelText}</span>
        ))}
      {tooltip}
    </label>
  );
}
