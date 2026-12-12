import type { HTMLAttributes } from "react";
import "./tk-v1.css";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** The accent colours the Panel's themes offer (`--tk-v1-accent-*` in tokens.css). */
export type TkSwatchTone =
  | "blue"
  | "orange"
  | "emerald"
  | "rose"
  | "violet"
  | "gold"
  | "crimson"
  | "tiffany"
  | "gray";

export interface TkSwatchOption<TValue extends string = string> {
  value: TValue;
  /** The colour's name: the swatch's accessible name and tooltip. */
  label: string;
  tone: TkSwatchTone;
}

export interface TkSwatchPickerProps<TValue extends string = string> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  /** Accessible name of the group ("Accent colour"). */
  label: string;
  options: readonly TkSwatchOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  disabled?: boolean;
}

/**
 * A choice of one colour, as a row of round swatches (README 6.75): the accent colour of the Panel.
 * Each swatch is a radio named by its colour; the chosen one carries a ring, so colour is never the
 * only sign. For a choice between words use `TkSegmented`; for options that need a sentence,
 * `TkChoiceCards`.
 */
export function TkSwatchPicker<TValue extends string = string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  className,
  ...props
}: TkSwatchPickerProps<TValue>) {
  return (
    <div
      {...props}
      className={cx("tk-v1-swatch-picker", className)}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
    >
      {options.map((option) => (
        <Swatch
          key={option.value}
          label={option.label}
          tone={option.tone}
          checked={option.value === value}
          disabled={disabled}
          onSelect={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}

/** One swatch: its name shows in the shared tooltip, never the browser's `title` bubble. */
function Swatch({
  label,
  tone,
  checked,
  disabled,
  onSelect,
}: {
  label: string;
  tone: string;
  checked: boolean;
  disabled: boolean | undefined;
  onSelect: () => void;
}) {
  const { anchorProps, tooltip } = useTkTooltip({ label });
  return (
    <>
      <button
        type="button"
        role="radio"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={cx("tk-v1-swatch", `tk-v1-swatch-${tone}`)}
        onClick={onSelect}
        {...mergeTooltipAnchor(anchorProps, {})}
      />
      {tooltip}
    </>
  );
}
