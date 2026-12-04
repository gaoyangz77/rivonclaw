import { useTranslation } from "react-i18next";
import { TkTextArea } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";
import { SAMPLE_REVIEW_RULE_FIELD_ORDER } from "../../affiliate-sample-review-rule-text.js";
import { AFFILIATE_BUSINESS_PROMPT_MAX_LENGTH } from "../../affiliate-setting-values.js";

const STEM = "shopSettings.groups.affiliateSampleReviewInstructions";

/**
 * Editor of "Sample review": the text the sample review rules are compiled from. Under the field,
 * the creator data a condition may use, so a condition the platform cannot check is not written
 * in the first place.
 */
export function AffiliateSampleReviewInstructionsEditor({ value, onChange, disabled, scope }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  const fields = SAMPLE_REVIEW_RULE_FIELD_ORDER.map((field) => t(`${STEM}.understood.fields.${field}`)).join(" · ");
  return (
    <TkTextArea
      label={t(`${STEM}.${scope === "shop" ? "shopEditorLabel" : "editorLabel"}`)}
      placeholder={t(`${STEM}.editorPlaceholder`)}
      hint={t(`${STEM}.fieldsHint`, { fields })}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      rows={8}
      maxLength={AFFILIATE_BUSINESS_PROMPT_MAX_LENGTH}
      showCount
      disabled={disabled}
    />
  );
}
