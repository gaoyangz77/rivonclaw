import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { usePanelTheme, THEME_PREFERENCES, type ThemePreference } from "../hooks/usePanelTheme.js";
import { MonitorIcon, SunIcon, MoonIcon } from "./icons.js";
import type { IconProps } from "./icons.js";

export const THEME_ICON: Record<ThemePreference, (props: IconProps) => React.JSX.Element> = {
  system: MonitorIcon,
  light: SunIcon,
  dark: MoonIcon,
};

export const ThemeToggle = observer(function ThemeToggle() {
  const { t } = useTranslation();
  const { preference: themePreference, choose } = usePanelTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close menu on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  function chooseTheme(mode: ThemePreference) {
    setMenuOpen(false);
    choose(mode);
    triggerRef.current?.focus();
  }

  const TriggerIcon = THEME_ICON[themePreference];

  return (
    <div className="theme-menu-wrapper" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        className="theme-menu-trigger sidebar-action-tooltip"
        onClick={() => setMenuOpen((v) => !v)}
        data-tooltip={t("common.themeControl")}
        aria-label={t("common.themeControl")}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
      >
        <TriggerIcon />
      </button>
      {menuOpen && (
        <div className="theme-menu-popup" role="menu" aria-label={t("common.themeControl")}>
          {THEME_PREFERENCES.map((mode) => {
            const Icon = THEME_ICON[mode];
            const selected = themePreference === mode;
            return (
              <button
                key={mode}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className={`theme-menu-option${selected ? " theme-menu-option-active" : ""}`}
                onClick={() => chooseTheme(mode)}
              >
                <span className="theme-menu-option-icon">
                  <Icon />
                </span>
                <span>{t(`theme.${mode}`)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});
