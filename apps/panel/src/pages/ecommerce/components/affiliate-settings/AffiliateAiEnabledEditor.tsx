import { useTranslation } from "react-i18next";
import { TkSwitch } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";

/** The AI Affiliate switch: whether the AI handles creator business for the shops that follow. */
export function AffiliateAiEnabledEditor({ value, onChange, disabled }: SettingEditorProps<boolean>) {
  const { t } = useTranslation();
  return (
    <TkSwitch
      label={t("shopSettings.groups.affiliateAiEnabled.editorLabel")}
      checked={value}
      onChange={onChange}
      disabled={disabled}
    />
  );
}
