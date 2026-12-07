import { useEffect, useRef } from "react";

export interface KeyboardShortcutBinding {
  /**
   * Key spec such as `"j"`, `"k"`, `"a"`, `"r"`, `"s"`, `"Enter"`, `"Tab"`, `"Escape"`,
   * `"ArrowLeft"`, `"ArrowRight"`, or `"mod+Enter"` (`metaKey` or `ctrlKey` + key).
   */
  key: string;
  /** Invoked when the shortcut fires. */
  handler: (event: KeyboardEvent) => void;
  /** Per-binding enable toggle. Defaults to `true`. */
  enabled?: boolean;
  /** Allow firing while focus is inside an editable element. Defaults to `false`. */
  allowInEditable?: boolean;
  /** Allow firing while an `[aria-modal="true"]` dialog is active. Defaults to `false`. */
  allowInModal?: boolean;
  /** Ignore when focus is on a button, link, tab, menuitem, option, or row. Defaults to `false`. */
  ignoreInteractive?: boolean;
  /** Call `event.preventDefault()` when matched. Defaults to `true`. */
  preventDefault?: boolean;
}

export interface UseKeyboardShortcutsOptions {
  /** Global enable switch for all bindings in this call. Defaults to `true`. */
  enabled?: boolean;
  /** Event target to listen on. Defaults to `window`. */
  target?: EventTarget | null;
}

const INTERACTIVE_CONTROL_SELECTOR =
  'button, a[href], [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="option"], [role="combobox"], [role="radio"], tr[tabindex="0"]';

export function isEditableKeyboardTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if ((target as HTMLElement).isContentEditable) return true;
  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]',
    )
  ) {
    return true;
  }
  return false;
}

export function isInteractiveControlTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(INTERACTIVE_CONTROL_SELECTOR));
}

export function hasActiveModalDialog(): boolean {
  if (typeof document === "undefined") return false;
  return Boolean(document.querySelector('[aria-modal="true"]'));
}

interface ParsedShortcut {
  mod: boolean;
  shift: boolean;
  alt: boolean;
  key: string;
}

function normalizeKeyName(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (lower === "esc") return "escape";
  return lower;
}

function parseShortcutSpec(spec: string): ParsedShortcut {
  const parts = spec.split("+").map((part) => part.trim().toLowerCase());
  let mod = false;
  let shift = false;
  let alt = false;
  let key = "";

  for (const part of parts) {
    if (part === "mod" || part === "meta" || part === "ctrl") {
      mod = true;
    } else if (part === "shift") {
      shift = true;
    } else if (part === "alt") {
      alt = true;
    } else {
      key = normalizeKeyName(part);
    }
  }

  return { mod, shift, alt, key };
}

function matchesShortcut(event: KeyboardEvent, parsed: ParsedShortcut): boolean {
  if (!parsed.key) return false;
  if (normalizeKeyName(event.key) !== parsed.key) return false;

  if (parsed.mod) {
    if (!event.metaKey && !event.ctrlKey) return false;
  } else if (event.metaKey || event.ctrlKey) {
    return false;
  }

  if (parsed.alt !== event.altKey) return false;
  if (parsed.shift !== event.shiftKey) return false;

  return true;
}

/**
 * Shared safe keyboard shortcut listener for operator workbenches.
 * Automatically ignores editable inputs, active IME compositions, open modals,
 * and modifier-held single-key presses unless explicitly opted in.
 */
export function useKeyboardShortcuts(
  bindings: readonly KeyboardShortcutBinding[],
  options: UseKeyboardShortcutsOptions = {},
): void {
  const { enabled = true, target } = options;
  const bindingsRef = useRef(bindings);
  bindingsRef.current = bindings;

  useEffect(() => {
    if (!enabled) return;
    const listenerTarget = target !== undefined ? target : typeof window !== "undefined" ? window : null;
    if (!listenerTarget) return;

    const onKeyDown = (rawEvent: Event) => {
      const event = rawEvent as KeyboardEvent;
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;

      const editable = isEditableKeyboardTarget(event.target);
      const modalOpen = hasActiveModalDialog();
      const interactive = isInteractiveControlTarget(event.target);

      for (const binding of bindingsRef.current) {
        if (binding.enabled === false) continue;
        if (editable && !binding.allowInEditable) continue;
        if (modalOpen && !binding.allowInModal) continue;
        if (interactive && binding.ignoreInteractive) continue;

        const parsed = parseShortcutSpec(binding.key);
        if (!matchesShortcut(event, parsed)) continue;

        if (binding.preventDefault !== false) {
          event.preventDefault();
        }
        binding.handler(event);
        return;
      }
    };

    listenerTarget.addEventListener("keydown", onKeyDown);
    return () => listenerTarget.removeEventListener("keydown", onKeyDown);
  }, [enabled, target]);
}
