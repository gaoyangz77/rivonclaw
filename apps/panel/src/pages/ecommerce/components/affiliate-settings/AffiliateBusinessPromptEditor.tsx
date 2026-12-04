import { useTranslation } from "react-i18next";
import { TkTextArea } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";
import { AFFILIATE_BUSINESS_PROMPT_MAX_LENGTH } from "../../affiliate-setting-values.js";

/**
 * Editor of "Reply to creators" (the tone and stock answers the AI replies with): a free-text
 * field with a character count. Under it, one line says where a rule about what needs a person's
 * approval is set: writing it here does not change the approval rules.
 */
export function AffiliateBusinessPromptEditor({ value, onChange, disabled, scope }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateBusinessPrompt";
  return (
    <TkTextArea
      label={t(`${stem}.${scope === "shop" ? "shopEditorLabel" : "editorLabel"}`)}
      placeholder={t(`${stem}.editorPlaceholder`)}
      hint={t(`${stem}.approvalHint`)}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={10}
      maxLength={AFFILIATE_BUSINESS_PROMPT_MAX_LENGTH}
      showCount
      disabled={disabled}
    />
  );
}
