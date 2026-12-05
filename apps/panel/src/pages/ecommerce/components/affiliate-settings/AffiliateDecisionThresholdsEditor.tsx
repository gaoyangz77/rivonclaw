import { useTranslation } from "react-i18next";
import { TkField } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";
import { parseMinExpectedSalesUnits } from "../../affiliate-setting-values.js";

/**
 * Editor of the Sample review standard: the minimum expected sales, as the text of one number
 * field. The text is the value; the descriptor turns it into the backend's number.
 */
export function AffiliateDecisionThresholdsEditor({ value, onChange, disabled }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateDecisionThresholds";
  const invalid = value.trim() !== "" && parseMinExpectedSalesUnits(value) === null;
  return (
    <TkField
      label={t(`${stem}.editorLabel`)}
      hint={t(`${stem}.editorHint`)}
      error={invalid ? t(`${stem}.editorInvalid`) : undefined}
      type="number"
      inputMode="decimal"
      width="sm"
      min={0}
      step={0.1}
      placeholder="≥ 0"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    />
  );
}
