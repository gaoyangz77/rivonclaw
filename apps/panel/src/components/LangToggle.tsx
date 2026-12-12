import { useTranslation } from "react-i18next";
import { TkMenu, type TkOverlayPlacement } from "./design-system/index.js";
import { useLanguageChoice } from "../hooks/useLanguageChoice.js";
import { LANGUAGE_META } from "../i18n/meta.js";
import { GlobeIcon } from "./icons.js";

export function LangToggle({ popupDirection = "up" }: { popupDirection?: "up" | "down" }) {
  const { t } = useTranslation();
  const { activeLanguage, choose } = useLanguageChoice();
  const placement: TkOverlayPlacement = popupDirection === "down" ? "bottom-start" : "top-start";

  return (
    <TkMenu
      label={t("common.languageControl")}
      triggerLabel={t("common.languageControl")}
      triggerIcon={<GlobeIcon />}
      triggerVariant="ghost"
      placement={placement}
      items={LANGUAGE_META.map((language) => ({
        id: language.code,
        label: language.label,
        selected: activeLanguage === language.code,
        onSelect: () => choose(language.code),
      }))}
    />
  );
}
