import { useTranslation } from "react-i18next";
import { TkField } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";
import {
  DAILY_OUTREACH_LIMIT_MAX,
  DAILY_OUTREACH_LIMIT_MIN,
  parseDailyOutreachLimit,
} from "../../affiliate-setting-values.js";

/** Editor of the daily outreach limit: a whole number from 1 to 20,000, held as the field's text. */
export function AffiliateDailyOutreachLimitEditor({ value, onChange, disabled }: SettingEditorProps<string>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateDailyOutreachLimit";
  const invalid = value.trim() !== "" && parseDailyOutreachLimit(value) === null;
  return (
    <TkField
      label={t(`${stem}.editorLabel`)}
      hint={t(`${stem}.editorHint`)}
      error={invalid ? t(`${stem}.editorInvalid`) : undefined}
      type="number"
      inputMode="numeric"
      width="sm"
      min={DAILY_OUTREACH_LIMIT_MIN}
      max={DAILY_OUTREACH_LIMIT_MAX}
      step={1}
      placeholder="1–20,000"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    />
  );
}
