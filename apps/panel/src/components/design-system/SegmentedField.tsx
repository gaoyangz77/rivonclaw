import { useId } from "react";
import { describedBy, FieldSupport, fieldSupportIds } from "./FieldSupport.js";
import { TkInfoTip } from "./Overlays.js";
import { TkSegmented, type TkSegmentedProps } from "./Primitives.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkSegmentedFieldProps
  extends Pick<TkSegmentedProps, "items" | "value" | "onChange" | "size"> {
  /** The field's name: shown above the control, and the radio group's accessible name. */
  label: string;
  /** Keep the label as the accessible name without showing it, as `TkField` does. */
  hideLabel?: boolean;
  /** A `TkInfoTip` beside the label: what the choices mean. Not shown while the label is hidden. */
  labelInfo?: string;
  /** Under the control, like any field's hint. */
  hint?: string;
  className?: string;
}

/**
 * A `TkSegmented` with the field contract (README 6.2): a visible label (optionally with an info
 * tip) above it and a hint under it, so a mode choice in a form reads like every other field.
 * Replaces a hand-written label row in front of a segmented control. The control keeps its own
 * width; it never stretches across the row.
 */
export function TkSegmentedField({
  label,
  hideLabel,
  labelInfo,
  hint,
  items,
  value,
  onChange,
  size,
  className,
}: TkSegmentedFieldProps) {
  const generatedId = useId();
  const { hintId } = fieldSupportIds(generatedId, undefined, hint);

  return (
    <div className={cx("tk-v1-field", className)}>
      {labelInfo && !hideLabel ? (
        <div className="tk-v1-label-info-row">
          <span className="tk-v1-label">{label}</span>
          <TkInfoTip label={labelInfo} />
        </div>
      ) : (
        <span className={cx("tk-v1-label", hideLabel && "tk-v1-label-hidden")}>{label}</span>
      )}
      <TkSegmented
        label={label}
        items={items}
        value={value}
        onChange={onChange}
        size={size}
        aria-describedby={describedBy(hintId)}
      />
      <FieldSupport hint={hint} hintId={hintId} />
    </div>
  );
}
