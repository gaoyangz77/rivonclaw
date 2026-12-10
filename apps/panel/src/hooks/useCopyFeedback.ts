import { useCallback, useEffect, useRef, useState } from "react";

const COPIED_MS = 1400;

/**
 * Copies text to the clipboard and remembers which thing was copied for a moment, so its button can
 * say "Copied". `key` names what was copied ("code", "link"). A browser without the clipboard API
 * (or a page without permission to use it) falls back to a hidden text area and `execCommand`; when
 * even that fails nothing is marked as copied.
 */
export function useCopyFeedback<K extends string>() {
  const [copied, setCopied] = useState<K | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async (key: K, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(key);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), COPIED_MS);
    } catch {
      setCopied(null);
    }
  }, []);

  return { copied, copy };
}
