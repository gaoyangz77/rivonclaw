import { useId, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkChoiceCardOption<TValue extends string = string> {
  value: TValue;
  title: ReactNode;
  /** One line that says what choosing this does. */
  description?: ReactNode;
  /** A short secondary line at the foot of the card (what it costs, who it is available to). */
  note?: ReactNode;
  /**
   * Help for this option, e.g. a `TkInfoTip`. Rendered as a sibling of the card's button in the
   * top-right corner, never inside it (a button cannot hold another button).
   */
  tip?: ReactNode;
  disabled?: boolean;
  /** Why the option cannot be chosen. Shown in the note line while the option is disabled. */
  disabledReason?: ReactNode;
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
 * An option may add a `note` line, a `tip` (help affordance next to the card) and, when disabled, a
 * `disabledReason`. Radio-group semantics: one tab stop (the selected card, or the first enabled one when nothing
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
  const idPrefix = useId();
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
        const optionDisabled = isDisabled(option);
        const hasTip = Boolean(option.tip);
        const footLine =
          optionDisabled && option.disabledReason ? option.disabledReason : option.note;
        const footId = footLine ? `${idPrefix}-${index}-note` : undefined;
        const card = (
          <button
            key={hasTip ? undefined : option.value}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-describedby={footId}
            data-state={selected ? "checked" : "unchecked"}
            className={cx(
              "tk-v1-choice-card",
              selected && "tk-v1-choice-card-selected",
              hasTip && "tk-v1-choice-card-has-tip",
            )}
            disabled={optionDisabled}
            tabIndex={index === tabStopIndex ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <strong className="tk-v1-choice-card-title">{option.title}</strong>
            {option.description ? (
              <span className="tk-v1-choice-card-description">{option.description}</span>
            ) : null}
            {footLine ? (
              <span id={footId} className="tk-v1-choice-card-note">
                {footLine}
              </span>
            ) : null}
          </button>
        );
        if (!hasTip) return card;
        return (
          <div key={option.value} className="tk-v1-choice-card-wrap">
            {card}
            <span className="tk-v1-choice-card-tip">{option.tip}</span>
          </div>
        );
      })}
    </div>
  );
}
