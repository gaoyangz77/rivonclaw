import { useTranslation } from "react-i18next";
import { TkTextArea } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";

/** The same ceiling the business prompt editor enforces. */
export const AFTER_SALE_RULES_MAX_LENGTH = 10_000;

/** Editor of the refund and return rules: a free-text field with a character count. */
export function AfterSaleRulesEditor({ value, onChange, disabled, scope }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.csAfterSaleRules";
  return (
    <TkTextArea
      label={t(`${stem}.${scope === "shop" ? "shopEditorLabel" : "editorLabel"}`)}
      hideLabel
      hint={t(`${stem}.editorHint`)}
      placeholder={t(`${stem}.placeholder`)}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={12}
      maxLength={AFTER_SALE_RULES_MAX_LENGTH}
      showCount
      disabled={disabled}
    />
  );
}
