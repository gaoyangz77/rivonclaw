import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkField,
  TkFormStack,
  TkInset,
  TkSegmented,
  TkSwitch,
  TkText,
  TkTextArea,
} from "../../../components/design-system/index.js";
import {
  PlanFeatureStatusNotice,
  PlanPausedBadge,
  usePlanFeatureSwitch,
} from "../../../components/billing/PlanPausedNotices.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import {
  FIRST_UNPAID_ORDER_REACHOUT_STAGE,
  UNPAID_REACHOUT_DELAY_RANGE,
  UNPAID_REACHOUT_MAX_STAGES,
  type UnpaidOrderReachoutStageValue,
  type UnpaidOrderReachoutValue,
} from "../cs-setting-values.js";
import { UnpaidTokenButtons, humanDelay } from "./UnpaidReachoutParts.js";

const STEM = "shopSettings.groups.csUnpaidOrderReachout";
const SYSTEM = "system";
const CUSTOM = "custom";

/** A number as typed; empty or not a number is NaN, which the value's validation refuses. */
function parseTyped(text: string): number {
  return text.trim() === "" ? Number.NaN : Number(text);
}

interface DelayFieldProps {
  label: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}

/** The wait of one reminder. It keeps what is typed, so a half-typed entry is not rewritten. */
function DelayField({ label, value, disabled, onChange }: DelayFieldProps) {
  const { i18n } = useTranslation();
  const [text, setText] = useState(String(value));
  useEffect(() => {
    setText((current) => (Object.is(parseTyped(current), value) ? current : String(value)));
  }, [value]);
  return (
    <TkField
      type="number"
      width="sm"
      min={UNPAID_REACHOUT_DELAY_RANGE.min}
      max={UNPAID_REACHOUT_DELAY_RANGE.max}
      step={1}
      label={label}
      suffix={Number.isFinite(parseTyped(text)) ? humanDelay(parseTyped(text), i18n.language) : undefined}
      value={text}
      disabled={disabled}
      onChange={(event) => {
        setText(event.target.value);
        onChange(parseTyped(event.target.value));
      }}
    />
  );
}

/**
 * The unpaid-order reminders (ADR-177), as one setting: the switch and up to three reminders, each
 * sent a set number of minutes after the order with the system wording (written in each shop's
 * market language) or with custom wording. Custom wording is sent as written to every shop that
 * gets the value, so the account setting says so beside it. Used for the account setting and for a
 * shop's own value.
 */
export function UnpaidOrderReachoutEditor({
  value,
  onChange,
  disabled,
  scope = "account",
}: SettingEditorProps<UnpaidOrderReachoutValue>) {
  const { t } = useTranslation();
  // Only turning the reminders ON needs the abandoned-cart feature of the plan (ADR-136 §4);
  // one that is already on stays clickable so it can be turned off and edited, and shows as paused.
  const { missing, paused } = usePlanFeatureSwitch(GQL.PlanFeature.AbandonedCartFollowUp, value.enabled);
  const setStage = (index: number, patch: Partial<UnpaidOrderReachoutStageValue>) =>
    onChange({
      ...value,
      stages: value.stages.map((stage, item) => (item === index ? { ...stage, ...patch } : stage)),
    });
  const anyCustom = value.stages.some((stage) => stage.messageTemplate !== null);

  return (
    <TkFormStack gap="sm">
      <PlanFeatureStatusNotice feature={GQL.PlanFeature.AbandonedCartFollowUp} on={value.enabled} />
      <TkSwitch
        label={t(`${STEM}.switchLabel`)}
        description={t(`${STEM}.switchHint`, { count: UNPAID_REACHOUT_MAX_STAGES })}
        status={paused ? <PlanPausedBadge /> : undefined}
        checked={value.enabled}
        onChange={(enabled) =>
          onChange({
            enabled,
            // Turned on with nothing to send: start from one reminder with the system wording.
            stages: enabled && value.stages.length === 0 ? [FIRST_UNPAID_ORDER_REACHOUT_STAGE] : value.stages,
          })
        }
        disabled={disabled || (missing && !value.enabled)}
      />
      {value.enabled && (
        <>
          {value.stages.map((stage, index) => {
            const custom = stage.messageTemplate !== null;
            return (
              <TkInset key={index}>
                <TkFormStack gap="sm">
                  <TkText strong>{t(`${STEM}.reminderTitle`, { index: index + 1 })}</TkText>
                  <DelayField
                    label={t(`${STEM}.delayLabel`)}
                    value={stage.delayMinutes}
                    disabled={disabled}
                    onChange={(delayMinutes) => setStage(index, { delayMinutes })}
                  />
                  <TkSegmented
                    label={t(`${STEM}.wordingLabel`)}
                    items={[
                      { id: SYSTEM, label: t(`${STEM}.wordingSystem`), disabled },
                      { id: CUSTOM, label: t(`${STEM}.wordingCustom`), disabled },
                    ]}
                    value={custom ? CUSTOM : SYSTEM}
                    onChange={(choice) =>
                      setStage(index, { messageTemplate: choice === CUSTOM ? (stage.messageTemplate ?? "") : null })
                    }
                  />
                  {custom && (
                    <>
                      <TkTextArea
                        label={t(`${STEM}.customLabel`)}
                        hideLabel
                        rows={4}
                        value={stage.messageTemplate ?? ""}
                        placeholder={t(`${STEM}.customPlaceholder`)}
                        disabled={disabled}
                        onChange={(event) => setStage(index, { messageTemplate: event.target.value })}
                      />
                      <UnpaidTokenButtons
                        disabled={disabled}
                        onInsert={(token) => setStage(index, { messageTemplate: `${stage.messageTemplate ?? ""}${token}` })}
                      />
                    </>
                  )}
                  {value.stages.length > 1 && (
                    <div>
                      <TkButton
                        variant="ghost"
                        size="sm"
                        disabled={disabled}
                        onClick={() => onChange({ ...value, stages: value.stages.filter((_, item) => item !== index) })}
                      >
                        {t("common.delete")}
                      </TkButton>
                    </div>
                  )}
                </TkFormStack>
              </TkInset>
            );
          })}
          {value.stages.length < UNPAID_REACHOUT_MAX_STAGES && (
            <div>
              <TkButton
                variant="secondary"
                size="sm"
                disabled={disabled}
                onClick={() =>
                  onChange({ ...value, stages: [...value.stages, { delayMinutes: Number.NaN, messageTemplate: null }] })
                }
              >
                {t(`${STEM}.addReminder`)}
              </TkButton>
            </div>
          )}
          {scope === "account" && anyCustom && <TkAlert tone="info">{t(`${STEM}.accountCustomNote`)}</TkAlert>}
        </>
      )}
    </TkFormStack>
  );
}
