import type { HTMLAttributes } from "react";
import "./tk-v1.css";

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
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.label}
          title={option.label}
          disabled={disabled}
          className={cx("tk-v1-swatch", `tk-v1-swatch-${option.tone}`)}
          onClick={() => onChange(option.value)}
        />
      ))}
    </div>
  );
}
