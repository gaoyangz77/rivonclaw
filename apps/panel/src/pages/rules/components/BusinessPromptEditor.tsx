import { useTranslation } from "react-i18next";
import { TkTextArea } from "../../../components/design-system/index.js";
import { CsRuleTemplateBuilder } from "../../../components/ecommerce/CsRuleTemplateBuilder.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";

/** The same ceiling the shop drawer's prompt editor enforces. */
export const BUSINESS_PROMPT_MAX_LENGTH = 10_000;

/** Editor of the Customer Service business prompt: a free-text field with a character count. */
export function BusinessPromptEditor({ value, onChange, disabled, scope }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  return (
    <TkTextArea
      label={t(`shopSettings.groups.csBusinessPrompt.${scope === "shop" ? "shopEditorLabel" : "editorLabel"}`)}
      hideLabel
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={15}
      maxLength={BUSINESS_PROMPT_MAX_LENGTH}
      showCount
      disabled={disabled}
    />
  );
}

/** The existing rule template builder, filling the business prompt editor. */
export function BusinessPromptTemplateBuilder({ onApply }: { onApply: (value: string) => void }) {
  return <CsRuleTemplateBuilder applyMode="manual" onApplyPrompt={(prompt) => onApply(prompt)} />;
}
