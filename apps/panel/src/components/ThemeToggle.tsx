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

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return;
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [menuOpen]);

  function chooseTheme(mode: ThemePreference) {
    setMenuOpen(false);
    choose(mode);
  }

  const TriggerIcon = THEME_ICON[themePreference];

  return (
    <div className="theme-menu-wrapper" ref={menuRef}>
      <button
        className="theme-menu-trigger sidebar-action-tooltip"
        onClick={() => setMenuOpen((v) => !v)}
        data-tooltip={t("common.themeControl")}
        aria-label={t("common.themeControl")}
      >
        <TriggerIcon />
      </button>
      {menuOpen && (
        <div className="theme-menu-popup">
          {THEME_PREFERENCES.map((mode) => {
            const Icon = THEME_ICON[mode];
            return (
              <button
                key={mode}
                className={`theme-menu-option${themePreference === mode ? " theme-menu-option-active" : ""}`}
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
