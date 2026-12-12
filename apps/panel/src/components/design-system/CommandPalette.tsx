import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CornerDownLeft, Search } from "lucide-react";
import { AnimatePresence, MotionGlobalConfig } from "motion/react";
import * as m from "motion/react-m";
import { TK_SPRING_SNAPPY, TK_TRANSITION_FAST } from "./motion.js";
import { TkKbd } from "./Primitives.js";
import "./tk-v1.css";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkCommandItem {
  id: string;
  group: string;
  label: string;
  description?: string;
  keywords?: readonly string[];
  shortcut?: string;
  badge?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface TkCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: readonly TkCommandItem[];
  placeholder: string;
  emptyText: string;
  searchLabel: string;
  footerHints?: readonly { keyLabel: string; label: string }[];
}

export interface TkCommandTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  shortcut?: string;
  collapsed?: boolean;
  icon?: ReactNode;
}

interface CommandGroupBucket {
  group: string;
  items: Array<{ item: TkCommandItem; flatIndex: number }>;
}

function matchesCommandQuery(item: TkCommandItem, tokens: readonly string[]): boolean {
  if (tokens.length === 0) return true;
  const haystack = [item.label, item.description ?? "", item.group, ...(item.keywords ?? [])]
    .join(" ")
    .toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Compact sidebar or toolbar launcher for `TkCommandPalette`. Renders full label + shortcut when
 * expanded and collapses cleanly into a square icon control for the narrow rail.
 */
export function TkCommandTrigger({
  label,
  shortcut,
  collapsed = false,
  icon,
  className,
  type = "button",
  title,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TkCommandTriggerProps) {
  const accessibleTitle = title ?? (shortcut ? `${label} (${shortcut})` : label);
  const { anchorProps, tooltip } = useTkTooltip({
    label: collapsed ? accessibleTitle : title,
    placement: collapsed ? "right" : "top",
  });
  return (
    <>
    <button
      type={type}
      className={cx("tk-v1-cmd-trigger", collapsed && "tk-v1-cmd-trigger-collapsed", className)}
      aria-label={collapsed ? accessibleTitle : props["aria-label"]}
      {...props}
      {...mergeTooltipAnchor(anchorProps, {
        "aria-describedby": props["aria-describedby"],
        onPointerEnter,
        onPointerLeave,
        onFocus,
        onBlur,
      })}
    >
      <span className="tk-v1-cmd-trigger-icon" aria-hidden="true">
        {icon ?? <Search size={15} strokeWidth={1.75} />}
      </span>
      {!collapsed ? (
        <>
          <span className="tk-v1-cmd-trigger-label">{label}</span>
          {shortcut ? <TkKbd subtle>{shortcut}</TkKbd> : null}
        </>
      ) : null}
    </button>
    {tooltip}
    </>
  );
}

/**
 * Portal-hosted global command palette (README 6.37): case-insensitive multi-token filtering
 * across labels, descriptions, groups and keywords; wrapping keyboard navigation; and a critically
 * damped sliding selection pill (`TK_SPRING_SNAPPY`, zero overshoot).
 */
export function TkCommandPalette({
  open,
  onClose,
  items,
  placeholder,
  emptyText,
  searchLabel,
  footerHints,
}: TkCommandPaletteProps) {
  const paletteId = useId();
  const listboxId = `${paletteId}-listbox`;
  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mouseDownInsideRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredItems = useMemo(() => {
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (tokens.length === 0) return items;
    return items.filter((item) => matchesCommandQuery(item, tokens));
  }, [items, query]);

  const groupedItems = useMemo<CommandGroupBucket[]>(() => {
    const buckets = new Map<string, CommandGroupBucket>();
    filteredItems.forEach((item, flatIndex) => {
      let bucket = buckets.get(item.group);
      if (!bucket) {
        bucket = { group: item.group, items: [] };
        buckets.set(item.group, bucket);
      }
      bucket.items.push({ item, flatIndex });
    });
    return Array.from(buckets.values());
  }, [filteredItems]);

  const safeActiveIndex =
    filteredItems.length === 0 ? -1 : Math.min(Math.max(0, activeIndex), filteredItems.length - 1);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    inputRef.current?.focus();
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || safeActiveIndex < 0) return;
    const activeNode = optionRefs.current[safeActiveIndex];
    if (activeNode && typeof activeNode.scrollIntoView === "function") {
      activeNode.scrollIntoView({ block: "nearest" });
    }
  }, [open, safeActiveIndex]);

  useEffect(() => {
    if (!open) return;
    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onCloseRef.current();
    };
    document.addEventListener("keydown", handleDocumentKeyDown, true);
    return () => document.removeEventListener("keydown", handleDocumentKeyDown, true);
  }, [open]);

  function selectItem(item: TkCommandItem) {
    item.onSelect();
    onClose();
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }

    if (filteredItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      return;
    }

    if (event.key === "Enter") {
      const target = filteredItems[safeActiveIndex];
      if (!target) return;
      event.preventDefault();
      selectItem(target);
    }
  }

  const activeOptionId =
    safeActiveIndex >= 0 ? `${paletteId}-opt-${filteredItems[safeActiveIndex].id}` : undefined;

  const dialogContent = (
    <div onKeyDown={handleKeyDown} className="tk-v1-cmd-shell">
      <div className="tk-v1-cmd-search">
        <span className="tk-v1-cmd-search-icon" aria-hidden="true">
          <Search size={16} strokeWidth={1.75} />
        </span>
        <input
          ref={inputRef}
          type="text"
          className="tk-v1-cmd-input"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-label={searchLabel}
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          className="tk-v1-cmd-esc-btn"
          onClick={onClose}
          aria-label="Close"
        >
          <TkKbd subtle>Esc</TkKbd>
        </button>
      </div>

      <div id={listboxId} className="tk-v1-cmd-list" role="listbox" aria-label={searchLabel}>
        {groupedItems.length === 0 ? (
          <div className="tk-v1-cmd-empty" role="status">
            {emptyText}
          </div>
        ) : (
          groupedItems.map((bucket, groupIndex) => {
            const groupLabelId = `${paletteId}-group-${groupIndex}`;
            return (
              <div
                key={bucket.group}
                className="tk-v1-cmd-group"
                role="group"
                aria-labelledby={groupLabelId}
              >
                <div id={groupLabelId} className="tk-v1-cmd-group-label">
                  {bucket.group}
                </div>
                {bucket.items.map(({ item, flatIndex }) => {
                  const isActive = flatIndex === safeActiveIndex;
                  const optionId = `${paletteId}-opt-${item.id}`;
                  return (
                    <button
                      key={item.id}
                      ref={(node) => {
                        optionRefs.current[flatIndex] = node;
                      }}
                      id={optionId}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-active={isActive ? "true" : undefined}
                      className={cx("tk-v1-cmd-item", isActive && "tk-v1-cmd-item-active")}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => selectItem(item)}
                    >
                      {isActive ? (
                        MotionGlobalConfig.skipAnimations ? (
                          <span className="tk-v1-cmd-active-pill" aria-hidden="true" />
                        ) : (
                          <m.span
                            className="tk-v1-cmd-active-pill"
                            layoutId={`tk-cmd-active-${paletteId}`}
                            transition={TK_SPRING_SNAPPY}
                            aria-hidden="true"
                          />
                        )
                      ) : null}
                      <span className="tk-v1-cmd-item-inner">
                        {item.icon ? (
                          <span className="tk-v1-cmd-item-icon" aria-hidden="true">
                            {item.icon}
                          </span>
                        ) : null}
                        <span className="tk-v1-cmd-item-copy">
                          <strong>{item.label}</strong>
                          {item.description ? <small>{item.description}</small> : null}
                        </span>
                        <span className="tk-v1-cmd-item-trailing">
                          {item.badge ? (
                            <span className="tk-v1-cmd-item-badge">{item.badge}</span>
                          ) : null}
                          {item.shortcut ? <TkKbd subtle>{item.shortcut}</TkKbd> : null}
                          {isActive ? (
                            <CornerDownLeft
                              size={13}
                              strokeWidth={1.75}
                              className="tk-v1-cmd-enter-mark"
                              aria-hidden="true"
                            />
                          ) : null}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      {footerHints && footerHints.length > 0 ? (
        <footer className="tk-v1-cmd-footer">
          {footerHints.map((hint) => (
            <span key={`${hint.keyLabel}-${hint.label}`} className="tk-v1-cmd-footer-hint">
              <TkKbd subtle>{hint.keyLabel}</TkKbd>
              <span>{hint.label}</span>
            </span>
          ))}
        </footer>
      ) : null}
    </div>
  );

  if (MotionGlobalConfig.skipAnimations) {
    if (!open) return null;
    return createPortal(
      <div
        className="tk-v1-cmd-backdrop"
        onMouseDown={(event) => {
          mouseDownInsideRef.current = event.target !== event.currentTarget;
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && !mouseDownInsideRef.current) {
            onClose();
          }
          mouseDownInsideRef.current = false;
        }}
      >
        <div
          className="tk-v1-cmd-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={searchLabel}
        >
          {dialogContent}
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <m.div
          key="tk-cmd-backdrop"
          className="tk-v1-cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={TK_TRANSITION_FAST}
          onMouseDown={(event) => {
            mouseDownInsideRef.current = event.target !== event.currentTarget;
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget && !mouseDownInsideRef.current) {
              onClose();
            }
            mouseDownInsideRef.current = false;
          }}
        >
          <m.div
            key="tk-cmd-dialog"
            className="tk-v1-cmd-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={searchLabel}
            initial={{ opacity: 0, y: -8, scale: 0.965 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.975 }}
            transition={TK_SPRING_SNAPPY}
          >
            {dialogContent}
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
