import { useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkChoiceCardOption<TValue extends string = string> {
  value: TValue;
  title: ReactNode;
  /** One line that says what choosing this does. */
  description?: ReactNode;
  disabled?: boolean;
}

export interface TkChoiceCardsProps<TValue extends string = string> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  /** Accessible name of the group; there is no visible caption. */
  label: string;
  options: readonly TkChoiceCardOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  disabled?: boolean;
}

/**
 * A mutually exclusive choice rendered as cards, each with a title and a line of description.
 * Radio-group semantics: one tab stop (the selected card, or the first enabled one when nothing
 * is selected), arrow keys / Home / End move and select, like `TkSegmented`. Use it when each
 * option needs an explanation; use `TkSegmented` for short mode labels.
 */
export function TkChoiceCards<TValue extends string = string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  className,
  ...props
}: TkChoiceCardsProps<TValue>) {
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isDisabled = (option: TkChoiceCardOption<TValue>) => disabled || option.disabled === true;
  const enabledIndexes = options.flatMap((option, index) => (isDisabled(option) ? [] : [index]));
  const selectedEnabled = enabledIndexes.some((index) => options[index].value === value);
  const tabStopIndex = selectedEnabled
    ? options.findIndex((option) => option.value === value)
    : (enabledIndexes[0] ?? -1);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    if (enabledIndexes.length === 0) return;
    const position = Math.max(0, enabledIndexes.indexOf(index));
    let next = position;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (position - 1 + enabledIndexes.length) % enabledIndexes.length;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (position + 1) % enabledIndexes.length;
    }
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = enabledIndexes.length - 1;
    const target = enabledIndexes[next];
    onChange(options[target].value);
    itemRefs.current[target]?.focus();
  }

  return (
    <div
      className={cx("tk-v1-choice-cards", className)}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      {...props}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            data-state={selected ? "checked" : "unchecked"}
            className={cx("tk-v1-choice-card", selected && "tk-v1-choice-card-selected")}
            disabled={isDisabled(option)}
            tabIndex={index === tabStopIndex ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <strong className="tk-v1-choice-card-title">{option.title}</strong>
            {option.description ? (
              <span className="tk-v1-choice-card-description">{option.description}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
