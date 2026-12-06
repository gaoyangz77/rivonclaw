import { useId } from "react";
import { TkInfoTip } from "./Overlays.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkChipOption<T extends string> {
  id: T;
  label: string;
}

export interface TkChipSelectProps<T extends string> {
  /** Name of the group; visible above the chips unless `hideLabel`. */
  label: string;
  hideLabel?: boolean;
  hint?: string;
  /**
   * An explanation behind an info tip beside the label. For a filter bar, where a visible hint
   * would push one group's chips down a line.
   */
  labelInfo?: string;
  options: readonly TkChipOption<T>[];
  selectedIds: readonly T[];
  onChange: (ids: T[]) => void;
  /** Shown in place of the chips when there are no options. */
  emptyLabel?: string;
  /** One quiet line under the chips, worded by the caller ("matches all", "3 selected"). */
  summary?: string;
  /** A line in the warning tone, for selected ids that are no longer among the options. */
  warning?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * "Any of these" from a short list (README 6.26): options as pill toggles that wrap. The group
 * reports ids only, never entities. For one choice use `TkChoiceCards` or `TkSegmented`; for a
 * long or searchable list use a select; a yes/no setting is `TkSwitch`.
 */
export function TkChipSelect<T extends string>({
  label,
  hideLabel,
  hint,
  labelInfo,
  options,
  selectedIds,
  onChange,
  emptyLabel,
  summary,
  warning,
  disabled = false,
  className,
}: TkChipSelectProps<T>) {
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const hintId = hint ? `${baseId}-hint` : undefined;
  const summaryId = summary ? `${baseId}-summary` : undefined;
  const warningId = warning ? `${baseId}-warning` : undefined;
  const describedBy = [hintId, summaryId, warningId].filter(Boolean).join(" ") || undefined;

  function toggle(id: T) {
    onChange(
      selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
    );
  }

  return (
    <div
      className={cx("tk-v1-field", "tk-v1-chip-select", className)}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
    >
      <div className={cx("tk-v1-chip-select-head", hideLabel && "tk-v1-label-hidden")}>
        <span id={labelId} className="tk-v1-label">
          {label}
        </span>
        {labelInfo ? <TkInfoTip label={labelInfo} /> : null}
      </div>
      {hint ? (
        <div id={hintId} className="tk-v1-field-support">
          {hint}
        </div>
      ) : null}
      {options.length === 0 ? (
        emptyLabel ? (
          <p className="tk-v1-chip-select-empty">{emptyLabel}</p>
        ) : null
      ) : (
        <div className="tk-v1-chip-select-chips">
          {options.map((option) => {
            const selected = selectedIds.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                className="tk-v1-chip"
                aria-pressed={selected}
                disabled={disabled}
                onClick={() => toggle(option.id)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
      {summary ? (
        <p id={summaryId} className="tk-v1-chip-select-summary">
          {summary}
        </p>
      ) : null}
      {warning ? (
        <p id={warningId} className="tk-v1-chip-select-summary tk-v1-chip-select-warning">
          {warning}
        </p>
      ) : null}
    </div>
  );
}
