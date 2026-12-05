import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkSwitch,
} from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";
import {
  PERFORMANCE_FOLLOW_UP_MAX_DELAY_DAYS,
  PERFORMANCE_FOLLOW_UP_MAX_STAGES,
  newPerformanceStageDraft,
  performanceFollowUpIssues,
  type PerformanceFollowUpDraft,
} from "../../affiliate-setting-values.js";

/**
 * Editor of the post-fulfillment sales follow-up policy: whether it is on, the order count that
 * counts as low, and one to three checkpoints counted in days from the latest published content.
 * Numbers are held as the text of their fields; a message shows only for text that is wrong, never
 * for a field the seller has not filled yet.
 */
export function AffiliateSamplePerformanceFollowUpEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<PerformanceFollowUpDraft>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateSamplePerformanceFollowUp.editor";
  const issues = performanceFollowUpIssues(value);
  const fieldsDisabled = disabled || !value.enabled;

  return (
    <TkFormStack gap="lg">
      <TkSwitch
        label={t(`${stem}.enabledLabel`)}
        description={t(`${stem}.enabledHint`)}
        checked={value.enabled}
        onChange={(enabled) => onChange({ ...value, enabled })}
        disabled={disabled}
      />
      <TkField
        label={t(`${stem}.thresholdLabel`)}
        hint={t(`${stem}.thresholdHint`)}
        error={issues.threshold && value.lowOrderThreshold.trim() !== "" ? t(`${stem}.thresholdInvalid`) : undefined}
        type="number"
        inputMode="numeric"
        width="sm"
        min={1}
        step={1}
        value={value.lowOrderThreshold}
        onChange={(event) => onChange({ ...value, lowOrderThreshold: event.target.value })}
        disabled={fieldsDisabled}
      />
      <TkFormGroup title={t(`${stem}.stagesTitle`)} description={t(`${stem}.stagesHint`)}>
        {value.stages.map((stage, index) => (
          <div className="tk-v1-form-action-row" key={stage.id}>
            <TkField
              label={t(`${stem}.stageLabel`, { index: index + 1 })}
              error={issues.stages[index] && stage.delayDays.trim() !== "" ? t(`${stem}.delayInvalid`) : undefined}
              type="number"
              inputMode="numeric"
              width="sm"
              min={1}
              max={PERFORMANCE_FOLLOW_UP_MAX_DELAY_DAYS}
              step={1}
              value={stage.delayDays}
              onChange={(event) =>
                onChange({
                  ...value,
                  stages: value.stages.map((candidate) =>
                    candidate.id === stage.id ? { ...candidate, delayDays: event.target.value } : candidate,
                  ),
                })
              }
              disabled={fieldsDisabled}
            />
            <TkButton
              variant="ghost"
              size="sm"
              onClick={() =>
                onChange({ ...value, stages: value.stages.filter((candidate) => candidate.id !== stage.id) })
              }
              disabled={fieldsDisabled}
              aria-label={t(`${stem}.removeStage`, { index: index + 1 })}
            >
              {t("common.remove")}
            </TkButton>
          </div>
        ))}
        <TkButton
          variant="secondary"
          size="sm"
          onClick={() => onChange({ ...value, stages: [...value.stages, newPerformanceStageDraft()] })}
          disabled={fieldsDisabled || value.stages.length >= PERFORMANCE_FOLLOW_UP_MAX_STAGES}
        >
          {t(`${stem}.addStage`)}
        </TkButton>
      </TkFormGroup>
    </TkFormStack>
  );
}
