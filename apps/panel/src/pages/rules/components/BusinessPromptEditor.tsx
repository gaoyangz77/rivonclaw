import { useTranslation } from "react-i18next";
import { CsRuleTemplateBuilder } from "../../../components/ecommerce/CsRuleTemplateBuilder.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";

/** The same ceiling the shop drawer's prompt editor enforces. */
export const BUSINESS_PROMPT_MAX_LENGTH = 10_000;

/** Editor of the Customer Service business prompt: a free-text field with a character count. */
export function BusinessPromptEditor({ value, onChange, disabled }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  return (
    <div className="rules-prompt-field">
      <textarea
        className="input-full rules-textarea"
        aria-label={t("shopSettings.groups.csBusinessPrompt.editorLabel")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={15}
        maxLength={BUSINESS_PROMPT_MAX_LENGTH}
        disabled={disabled}
      />
      <span className="rules-charcount">
        {value.length} / {BUSINESS_PROMPT_MAX_LENGTH}
      </span>
    </div>
  );
}

/** The existing rule template builder, filling the business prompt editor. */
export function BusinessPromptTemplateBuilder({ onApply }: { onApply: (value: string) => void }) {
  return <CsRuleTemplateBuilder applyMode="manual" onApplyPrompt={(prompt) => onApply(prompt)} />;
}
