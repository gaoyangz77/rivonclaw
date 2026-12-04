import { useEffect, useLayoutEffect, useState } from "react";
import { trackEvent } from "../api/index.js";
import { useRuntimeStatus } from "../store/RuntimeStatusProvider.js";

export type ThemePreference = "system" | "light" | "dark";

export const THEME_PREFERENCES: readonly ThemePreference[] = ["system", "light", "dark"];

function isThemePreference(v: string): v is ThemePreference {
  return (THEME_PREFERENCES as readonly string[]).includes(v);
}

function getSystemTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * The person's theme preference and the one place it is applied to the document.
 *
 * The preference lives in the runtime status store (written through Desktop, synced back over SSE),
 * so call this from an `observer` component. It applies the theme and the accent as attributes on
 * `<html>`; setting the same attribute from two mounted callers is harmless, and the app shell
 * mounts one for as long as the Panel runs, so the theme does not depend on a control being visible.
 */
export function usePanelTheme(): {
  preference: ThemePreference;
  choose: (mode: ThemePreference) => void;
} {
  const runtimeStatus = useRuntimeStatus();
  const rawTheme = runtimeStatus.appSettings.panelTheme;
  const preference: ThemePreference = isThemePreference(rawTheme) ? rawTheme : "system";
  const accent = runtimeStatus.appSettings.panelAccent;
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">(getSystemTheme);

  const effectiveTheme = preference === "system" ? systemTheme : preference;

  // Listen for OS theme changes
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setSystemTheme(e.matches ? "dark" : "light");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Apply theme attribute whenever effective theme changes (driven by MST).
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", effectiveTheme);
  }, [effectiveTheme]);

  // Apply accent color reactively from MST (SSE-synced).
  useLayoutEffect(() => {
    if (accent && accent !== "blue") {
      document.documentElement.setAttribute("data-accent", accent);
    } else {
      document.documentElement.removeAttribute("data-accent");
    }
  }, [accent]);

  function choose(mode: ThemePreference) {
    trackEvent("ui.theme_changed", { theme: mode });
    // MST action writes through Desktop -> SQLite -> SSE patch back;
    // the layout effect above reacts to the updated panelTheme.
    runtimeStatus.appSettings.setPanelTheme(mode).catch(() => {});
  }

  return { preference, choose };
}
