import { useTranslation } from "react-i18next";
import { trackEvent } from "../api/index.js";
import { updateSettings } from "../api/settings.js";
import { normalizeLanguageCode, type SupportedLanguageCode } from "../i18n/meta.js";

/** The active interface language and the one way to change it (switch now, remember, count). */
export function useLanguageChoice(): {
  activeLanguage: SupportedLanguageCode;
  choose: (code: SupportedLanguageCode) => void;
} {
  const { i18n } = useTranslation();
  const activeLanguage = normalizeLanguageCode(i18n.resolvedLanguage ?? i18n.language);

  function choose(code: SupportedLanguageCode) {
    void i18n.changeLanguage(code);
    updateSettings({ locale: code }).catch(() => {});
    trackEvent("ui.language_changed", { language: code });
  }

  return { activeLanguage, choose };
}
