import { useState, useRef, useEffect, useCallback, useId, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp } from "lucide-react";
import { TkPrivate } from "../design-system/index.js";

const DROPDOWN_MAX_HEIGHT = 280;
const DROPDOWN_GAP = 4;
const VIEWPORT_GUTTER = 20;

interface DropdownVerticalLayout {
  top?: number;
  bottom?: number;
  maxHeight: number;
}

function getDropdownVerticalLayout(
  rect: Pick<DOMRect, "top" | "bottom">,
  viewportHeight: number,
): DropdownVerticalLayout {
  const availableBelow = Math.max(0, viewportHeight - rect.bottom - DROPDOWN_GAP - VIEWPORT_GUTTER);
  const availableAbove = Math.max(0, rect.top - DROPDOWN_GAP - VIEWPORT_GUTTER);
  const openAbove = availableBelow < DROPDOWN_MAX_HEIGHT && availableAbove > availableBelow;

  return openAbove
    ? {
        bottom: viewportHeight - rect.top + DROPDOWN_GAP,
        maxHeight: Math.min(DROPDOWN_MAX_HEIGHT, availableAbove),
      }
    : {
        top: rect.bottom + DROPDOWN_GAP,
        maxHeight: Math.min(DROPDOWN_MAX_HEIGHT, availableBelow),
      };
}

export interface SelectOption {
  value: string;
  label: string;
  /** Additional values that should match dropdown search without being rendered. */
  searchTerms?: readonly string[];
  /**
   * Whether `label` is sensitive text that privacy mode must mask. `label`
   * stays a plain string so search/filtering keeps working on it; only the
   * rendered node is marked.
   */
  sensitive?: boolean;
  description?: string;
  badge?: string;
  badgeTone?: "neutral" | "success" | "warning" | "info";
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  disabled?: boolean;
  className?: string;
  size?: "compact" | "default";
  variant?: "default" | "ghost";
  /** Show a search input at the top of the dropdown to filter options. */
  searchable?: boolean;
  /** Localized placeholder for the dropdown search input. */
  searchPlaceholder?: string;
  /** When true (requires searchable), allow the user to submit a custom value not in the options list. */
  creatable?: boolean;
}

export function Select({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  ariaDescribedBy,
  disabled,
  className,
  size = "default",
  variant = "default",
  searchable,
  searchPlaceholder,
  creatable,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const listboxId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const verticalStyle = getDropdownVerticalLayout(rect, window.innerHeight);
    // Horizontal: if dropdown would overflow right edge, align to right side of trigger
    const dropdownWidth = Math.max(rect.width, 200);
    const overflowsRight = rect.left + dropdownWidth > window.innerWidth - 8;
    const horizontalStyle = overflowsRight
      ? { right: window.innerWidth - rect.right, left: "auto" as const }
      : { left: rect.left };

    setDropdownStyle({
      position: "fixed",
      ...verticalStyle,
      ...horizontalStyle,
      minWidth: rect.width,
      width: "max-content",
      maxWidth: window.innerWidth - 16,
    });
  }, []);

  useEffect(() => {
    if (!open) {
      setSearch("");
      return;
    }

    updatePosition();

    // Auto-focus the search input when opening a searchable dropdown
    if (searchable) {
      requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
    }

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (ref.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    }
    function handleScroll(e: Event) {
      // Ignore scroll events from within the select wrapper or the portal dropdown
      if (ref.current && ref.current.contains(e.target as Node)) return;
      if (dropdownRef.current && dropdownRef.current.contains(e.target as Node)) return;
      // If an ancestor of the select scrolled (e.g. modal backdrop), reposition via
      // direct DOM update to avoid re-render → scroll → reposition loop.
      const scrollTarget = e.target as Node;
      // Ancestor check: covers both Element ancestors and the Document node itself
      // (focus-induced scrolls, e.g. when auto-focusing the search input, can fire
      // scroll events on `document` which is not an Element).
      if (scrollTarget.contains(ref.current)) {
        if (triggerRef.current && dropdownRef.current) {
          const rect = triggerRef.current.getBoundingClientRect();
          const verticalStyle = getDropdownVerticalLayout(rect, window.innerHeight);
          const s = dropdownRef.current.style;
          s.top = verticalStyle.top === undefined ? "" : `${verticalStyle.top}px`;
          s.bottom = verticalStyle.bottom === undefined ? "" : `${verticalStyle.bottom}px`;
          s.maxHeight = `${verticalStyle.maxHeight}px`;
          const dw = Math.max(rect.width, 200);
          if (rect.left + dw > window.innerWidth - 8) {
            s.left = "auto";
            s.right = `${window.innerWidth - rect.right}px`;
          } else {
            s.right = "";
            s.left = `${rect.left}px`;
          }
          s.minWidth = `${rect.width}px`;
          s.width = "max-content";
          s.maxWidth = `${window.innerWidth - 16}px`;
        }
        return;
      }
      setOpen(false);
    }
    function handleResize() {
      setOpen(false);
    }
    // Capture outside presses before a modal or nested control can stop propagation.
    document.addEventListener("mousedown", handleClickOutside, true);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open, updatePosition, searchable]);

  const selected =
    options.find((o) => o.value === value) ??
    (creatable && value ? { value, label: value } : undefined);

  const normalizedSearch = search.toLocaleLowerCase();
  const filteredOptions =
    searchable && search
      ? options.filter((option) =>
          [option.label, option.value, ...(option.searchTerms ?? [])].some((term) =>
            term.toLocaleLowerCase().includes(normalizedSearch),
          ),
        )
      : options;

  const showCreatable =
    creatable &&
    searchable &&
    search.trim() &&
    !filteredOptions.some((o) => o.value === search.trim());
  const totalOptionCount = filteredOptions.length + (showCreatable ? 1 : 0);

  const selectAndClose = useCallback(
    (nextValue: string) => {
      onChange(nextValue);
      setOpen(false);
      requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
    },
    [onChange],
  );

  useEffect(() => {
    if (!open) {
      setHighlightedIndex(-1);
      return;
    }
    const selectedIdx = filteredOptions.findIndex((o) => o.value === value);
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : totalOptionCount > 0 ? 0 : -1);
  }, [open, search, value, filteredOptions, totalOptionCount]);

  function handleNavigationKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
      return;
    }
    if (totalOptionCount === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = highlightedIndex < 0 ? 0 : (highlightedIndex + 1) % totalOptionCount;
      setHighlightedIndex(next);
      optionRefs.current[next]?.scrollIntoView?.({ block: "nearest" });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next =
        highlightedIndex <= 0 ? totalOptionCount - 1 : highlightedIndex - 1;
      setHighlightedIndex(next);
      optionRefs.current[next]?.scrollIntoView?.({ block: "nearest" });
    } else if (event.key === "Home") {
      event.preventDefault();
      setHighlightedIndex(0);
      optionRefs.current[0]?.scrollIntoView?.({ block: "nearest" });
    } else if (event.key === "End") {
      event.preventDefault();
      const last = totalOptionCount - 1;
      setHighlightedIndex(last);
      optionRefs.current[last]?.scrollIntoView?.({ block: "nearest" });
    } else if (event.key === "Enter" && highlightedIndex >= 0) {
      event.preventDefault();
      const chosen = filteredOptions[highlightedIndex];
      if (chosen) {
        selectAndClose(chosen.value);
      } else if (showCreatable && highlightedIndex === filteredOptions.length) {
        selectAndClose(search.trim());
      }
    }
  }

  const activeOptionId =
    open && highlightedIndex >= 0 ? `${listboxId}-option-${highlightedIndex}` : undefined;
  const selectClasses = `tk-v1-select-${size} tk-v1-select-${variant}`;
  const modalChild = Boolean(triggerRef.current?.closest('[aria-modal="true"]'));

  return (
    <div
      ref={ref}
      className={`custom-select tk-v1-select-root ${selectClasses}${className ? ` ${className}` : ""}`}
    >
      <button
        ref={triggerRef}
        type="button"
        className="custom-select-trigger tk-v1-select-trigger"
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={activeOptionId}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={handleNavigationKeyDown}
        disabled={disabled}
      >
        <TkPrivate
          as="span"
          className={selected ? "custom-select-label" : "custom-select-placeholder"}
          sensitive={Boolean(selected?.sensitive)}
        >
          {selected ? selected.label : (placeholder ?? "")}
        </TkPrivate>
        {selected?.badge ? (
          <span className={`custom-select-badge ${selected.badgeTone ?? "neutral"}`}>
            {selected.badge}
          </span>
        ) : null}
        <span className="custom-select-chevron" aria-hidden="true">
          {open ? (
            <ChevronUp size={15} strokeWidth={1.75} />
          ) : (
            <ChevronDown size={15} strokeWidth={1.75} />
          )}
        </span>
      </button>
      {open &&
        createPortal(
          <div
            ref={dropdownRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className={`custom-select-dropdown tk-v1-select-dropdown ${selectClasses}${modalChild ? " tk-v1-overlay-modal-child" : ""}${className ? ` ${className}` : ""}`}
            style={dropdownStyle}
            onKeyDown={handleNavigationKeyDown}
          >
            {searchable && (
              <div className="custom-select-search-wrap">
                <input
                  ref={searchRef}
                  type="text"
                  className="custom-select-search tk-v1-select-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder ?? "Search..."}
                  aria-label={searchPlaceholder ?? "Search..."}
                  aria-activedescendant={activeOptionId}
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}
            {filteredOptions.map((opt, index) => (
              <button
                type="button"
                key={opt.value}
                id={`${listboxId}-option-${index}`}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                role="option"
                aria-selected={opt.value === value}
                className="custom-select-option tk-v1-select-option"
                data-selected={opt.value === value || undefined}
                data-highlighted={highlightedIndex === index || undefined}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => selectAndClose(opt.value)}
              >
                <div className="custom-select-option-main">
                  <TkPrivate
                    as="div"
                    className="custom-select-option-label"
                    sensitive={Boolean(opt.sensitive)}
                  >
                    {opt.label}
                  </TkPrivate>
                  {opt.badge ? (
                    <span className={`custom-select-badge ${opt.badgeTone ?? "neutral"}`}>
                      {opt.badge}
                    </span>
                  ) : null}
                </div>
                {opt.description && (
                  <div className="custom-select-option-desc">{opt.description}</div>
                )}
              </button>
            ))}
            {showCreatable && (
              <button
                type="button"
                id={`${listboxId}-option-${filteredOptions.length}`}
                ref={(node) => {
                  optionRefs.current[filteredOptions.length] = node;
                }}
                role="option"
                aria-selected={false}
                className="custom-select-option custom-select-option-create tk-v1-select-option"
                data-highlighted={highlightedIndex === filteredOptions.length || undefined}
                onMouseEnter={() => setHighlightedIndex(filteredOptions.length)}
                onClick={() => selectAndClose(search.trim())}
              >
                <div className="custom-select-option-label">{search.trim()}</div>
              </button>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
