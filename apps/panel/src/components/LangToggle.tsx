import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLanguageChoice } from "../hooks/useLanguageChoice.js";
import { LANGUAGE_META } from "../i18n/meta.js";
import { GlobeIcon } from "./icons.js";

export function LangToggle({ popupDirection = "up" }: { popupDirection?: "up" | "down" }) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { activeLanguage, choose } = useLanguageChoice();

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

  return (
    <div className="lang-menu-wrapper" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        className="lang-menu-trigger sidebar-action-tooltip"
        onClick={() => setMenuOpen((v) => !v)}
        data-tooltip={t("common.languageControl")}
        aria-label={t("common.languageControl")}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
      >
        <GlobeIcon />
      </button>
      {menuOpen && (
        <div
          className={`lang-menu-popup ${popupDirection === "down" ? "lang-menu-popup-down" : ""}`}
          role="menu"
          aria-label={t("common.languageControl")}
        >
          {LANGUAGE_META.map((language) => {
            const selected = activeLanguage === language.code;
            return (
              <button
                key={language.code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className={`lang-menu-option${selected ? " lang-menu-option-active" : ""}`}
                onClick={() => {
                  choose(language.code);
                  setMenuOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                {language.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
