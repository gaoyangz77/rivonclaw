import { useTranslation } from "react-i18next";
import { TkTextArea } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";
import { AFFILIATE_BUSINESS_PROMPT_MAX_LENGTH } from "../../affiliate-setting-values.js";

/** Editor of the Affiliate business prompt: a free-text field with a character count. */
export function AffiliateBusinessPromptEditor({ value, onChange, disabled, scope }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  return (
    <TkTextArea
      label={t(`shopSettings.groups.affiliateBusinessPrompt.${scope === "shop" ? "shopEditorLabel" : "editorLabel"}`)}
      hideLabel
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={15}
      maxLength={AFFILIATE_BUSINESS_PROMPT_MAX_LENGTH}
      showCount
      disabled={disabled}
    />
  );
}
