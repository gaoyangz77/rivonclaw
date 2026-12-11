import { useId, useState, type KeyboardEvent } from "react";
import { Plus, Search, X } from "lucide-react";
import { TkChipSelect } from "./ChipSelect.js";
import { TkButton, TkField, TkPanel, TkPanelBody } from "./Primitives.js";
import "./tk-v1.css";

export interface TkTagPickerOption<T extends string> {
  id: T;
  label: string;
}

export interface TkTagPickerProps<T extends string> {
  /** Name of the group; visible above the chips. */
  label: string;
  /** Every tag that exists. The part filters them by the search box; it never sees entities. */
  options: readonly TkTagPickerOption<T>[];
  selectedIds: readonly T[];
  /** Receives ids, in the order they were chosen. */
  onChange: (ids: T[]) => void;
  /** The search box's name and placeholder. */
  searchLabel: string;
  /** Names the list of selected tags, for a screen reader. */
  selectedLabel: string;
  /** Names the choices group, for a screen reader. */
  optionsLabel: string;
  /** The accessible name of one selected tag's remove button ("Remove tag Summer"). */
  removeLabel: (name: string) => string;
  /** Shown in the choices area when no tag exists at all (or while they load). */
  emptyLabel: string;
  /** Shown in the choices area when the search matches none. */
  noMatchLabel: string;
  /**
   * Offer to make a tag from the search text when no tag has exactly that name. The caller adds
   * it to `options` and selects it; the part only reports the name. Give `createLabel` with it.
   */
  onCreate?: (name: string) => void;
  /** The create row's text ("Create tag “summer”"). */
  createLabel?: (name: string) => string;
  disabled?: boolean;
  className?: string;
}

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * "Any of these" from a long, searchable list of tags (README 6.50). The chosen tags stay in view
 * above the search box as removable chips, whatever the search says; the choices below are
 * `TkChipSelect` chips in a height-capped scroll region. For a short list use `TkChipSelect`;
 * for one choice use a select.
 */
export function TkTagPicker<T extends string>({
  label,
  options,
  selectedIds,
  onChange,
  searchLabel,
  selectedLabel,
  optionsLabel,
  removeLabel,
  emptyLabel,
  noMatchLabel,
  onCreate,
  createLabel,
  disabled = false,
  className,
}: TkTagPickerProps<T>) {
  const labelId = useId();
  const [query, setQuery] = useState("");
  const trimmed = query.trim();
  const needle = trimmed.toLowerCase();
  const visible = options.filter((option) => option.label.toLowerCase().includes(needle));
  const canCreate =
    onCreate !== undefined &&
    trimmed !== "" &&
    !options.some((option) => option.label.toLowerCase() === needle);

  function create() {
    onCreate?.(trimmed);
    setQuery("");
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && canCreate) {
      event.preventDefault();
      create();
    }
  }

  return (
    <div
      className={cx("tk-v1-field", "tk-v1-tag-picker", className)}
      role="group"
      aria-labelledby={labelId}
    >
      <span id={labelId} className="tk-v1-label">
        {label}
      </span>
      {selectedIds.length > 0 ? (
        <ul className="tk-v1-tag-picker-selected" aria-label={selectedLabel}>
          {selectedIds.map((id) => {
            const name = options.find((option) => option.id === id)?.label ?? id;
            return (
              <li key={id} className="tk-v1-tag-picker-tag">
                <span>{name}</span>
                <button
                  type="button"
                  className="tk-v1-tag-picker-remove"
                  aria-label={removeLabel(name)}
                  disabled={disabled}
                  onClick={() => onChange(selectedIds.filter((selected) => selected !== id))}
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <TkField
        label={searchLabel}
        hideLabel
        placeholder={searchLabel}
        prefix={<Search size={14} aria-hidden="true" />}
        value={query}
        autoComplete="off"
        disabled={disabled}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onSearchKeyDown}
      />
      <TkPanel variant="subtle" padding="none" className="tk-v1-tag-picker-list">
        <TkPanelBody scroll padding="sm">
          <div className="tk-v1-tag-picker-options">
            <TkChipSelect
              label={optionsLabel}
              hideLabel
              options={visible}
              selectedIds={selectedIds}
              onChange={onChange}
              emptyLabel={options.length === 0 ? emptyLabel : noMatchLabel}
              disabled={disabled}
            />
            {canCreate && createLabel ? (
              <TkButton
                variant="ghost"
                size="sm"
                leadingIcon={<Plus size={14} aria-hidden="true" />}
                disabled={disabled}
                onClick={create}
              >
                {createLabel(trimmed)}
              </TkButton>
            ) : null}
          </div>
        </TkPanelBody>
      </TkPanel>
    </div>
  );
}
