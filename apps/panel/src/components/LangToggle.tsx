import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLanguageChoice } from "../hooks/useLanguageChoice.js";
import { LANGUAGE_META } from "../i18n/meta.js";
import { GlobeIcon } from "./icons.js";

export function LangToggle({ popupDirection = "up" }: { popupDirection?: "up" | "down" }) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { activeLanguage, choose } = useLanguageChoice();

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

  return (
    <div className="lang-menu-wrapper" ref={menuRef}>
      <button
        className="lang-menu-trigger sidebar-action-tooltip"
        onClick={() => setMenuOpen((v) => !v)}
        data-tooltip={t("common.languageControl")}
        aria-label={t("common.languageControl")}
      >
        <GlobeIcon />
      </button>
      {menuOpen && (
        <div
          className={`lang-menu-popup ${popupDirection === "down" ? "lang-menu-popup-down" : ""}`}
        >
          {LANGUAGE_META.map((language) => (
            <button
              key={language.code}
              className={`lang-menu-option${activeLanguage === language.code ? " lang-menu-option-active" : ""}`}
              onClick={() => {
                choose(language.code);
                setMenuOpen(false);
              }}
            >
              {language.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
