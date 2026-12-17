import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkChoiceSelect,
  TkCluster,
  TkField,
  TkFormStack,
  TkInfoTip,
  TkSegmented,
  TkSwitch,
  TkText,
} from "../../../components/design-system/index.js";
import {
  PlanFeatureStatusNotice,
  PlanPausedBadge,
  usePlanFeatureSwitch,
} from "../../../components/billing/PlanPausedNotices.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import {
  BAD_REVIEW_MAX_ATTEMPTS_OPTIONS,
  BAD_REVIEW_RECENT_DAYS_RANGE,
  BAD_REVIEW_STARS_RANGE,
  type BadReviewFollowUpValue,
} from "../cs-setting-values.js";

const AI_STEM = "ecommerce.shopDrawer.aiCS";

/** A number as typed; empty or not a number is NaN, which the value's validation refuses. */
function parseTyped(text: string): number {
  return text.trim() === "" ? Number.NaN : Number(text);
}

interface WholeNumberFieldProps {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
}

/**
 * A whole-number field. It keeps what is typed, so a half-typed entry is not rewritten, and
 * reports the number (NaN when it is not one). A value that changes from outside (a saved
 * account setting arriving) replaces the text.
 */
function WholeNumberField({ label, hint, value, min, max, disabled, onChange }: WholeNumberFieldProps) {
  const [text, setText] = useState(String(value));
  useEffect(() => {
    setText((current) => (Object.is(parseTyped(current), value) ? current : String(value)));
  }, [value]);
  return (
    <TkField
      type="number"
      width="sm"
      label={label}
      hint={hint}
      min={min}
      max={max}
      step={1}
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
 * The bad-review follow-up of review management (ADR-102), set for the account: the two
 * switches, who follows up, how many contacts the AI makes, and which reviews count. The limits
 * are the ones the shop drawer enforces; a draft that breaks one is explained beside Save.
 */
export function BadReviewFollowUpEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<BadReviewFollowUpValue>) {
  const { t } = useTranslation();
  const reachout = value.badReviewReachout;
  // Only turning the follow-up ON needs the bad-review follow-up feature of the plan (ADR-136 §4);
  // one that is already on stays clickable so it can be turned off and edited, and shows as paused.
  const followUpOn = value.enabled && reachout.enabled;
  const { missing, paused } = usePlanFeatureSwitch(GQL.PlanFeature.BadReviewFollowUp, followUpOn);
  const modeDisabled = disabled || !value.enabled || !reachout.enabled;
  const setReachout = (patch: Partial<BadReviewFollowUpValue["badReviewReachout"]>) =>
    onChange({ ...value, badReviewReachout: { ...reachout, ...patch } });

  return (
    <TkFormStack gap="sm">
      <PlanFeatureStatusNotice feature={GQL.PlanFeature.BadReviewFollowUp} on={followUpOn} />
      <TkSwitch
        label={t(`${AI_STEM}.reviewOptimizationEnabled`)}
        description={t(`${AI_STEM}.reviewOptimizationHint`)}
        checked={value.enabled}
        onChange={(enabled) => onChange({ ...value, enabled })}
        disabled={disabled}
      />
      <TkSwitch
        label={t(`${AI_STEM}.badReviewReachoutTitle`)}
        description={t(`${AI_STEM}.badReviewReachoutHint`)}
        status={paused ? <PlanPausedBadge /> : undefined}
        checked={reachout.enabled}
        onChange={(enabled) => setReachout({ enabled })}
        disabled={disabled || !value.enabled || (missing && !reachout.enabled)}
      />
      <div className="tk-v1-field">
        <span className="tk-v1-label">{t(`${AI_STEM}.badReviewModeLabel`)}</span>
        {/* The cluster keeps the two modes as wide as their labels; a grid row would stretch them across the card. */}
        <TkCluster>
          <TkSegmented
            label={t(`${AI_STEM}.badReviewModeLabel`)}
            items={[
              { id: GQL.BadReviewFollowUpMode.Ai, label: t(`${AI_STEM}.badReviewModeAi`), disabled: modeDisabled },
              {
                id: GQL.BadReviewFollowUpMode.Manual,
                label: t(`${AI_STEM}.badReviewModeManual`),
                disabled: modeDisabled,
              },
            ]}
            value={reachout.mode}
            onChange={(mode) => setReachout({ mode: mode as GQL.BadReviewFollowUpMode })}
          />
        </TkCluster>
        <div className="tk-v1-field-support">
          {t(
            reachout.mode === GQL.BadReviewFollowUpMode.Manual
              ? `${AI_STEM}.badReviewModeManualHint`
              : `${AI_STEM}.badReviewModeAiHint`,
          )}
        </div>
      </div>
      {reachout.mode === GQL.BadReviewFollowUpMode.Ai && (
        <TkFormStack gap="sm">
          <TkChoiceSelect
            label={t(`${AI_STEM}.badReviewReachoutMaxAttempts`)}
            width="sm"
            value={String(reachout.maxAttempts)}
            onChange={(count) => setReachout({ maxAttempts: Number(count) })}
            options={BAD_REVIEW_MAX_ATTEMPTS_OPTIONS.map((count) => ({
              value: String(count),
              label: t(`${AI_STEM}.badReviewReachoutAttemptCount`, { count }),
            }))}
            disabled={modeDisabled}
          />
          <TkCluster>
            <TkText tone="muted">{t(`${AI_STEM}.badReviewReachoutSchedule${reachout.maxAttempts}`)}</TkText>
            <TkInfoTip label={t(`${AI_STEM}.badReviewReachoutTimingTooltip`)} />
          </TkCluster>
        </TkFormStack>
      )}
      <WholeNumberField
        label={t(`${AI_STEM}.badReviewReachoutStars`)}
        hint={t(`${AI_STEM}.badReviewReachoutStarsHint`)}
        value={reachout.stars}
        min={BAD_REVIEW_STARS_RANGE.min}
        max={BAD_REVIEW_STARS_RANGE.max}
        disabled={disabled || !value.enabled}
        onChange={(stars) => setReachout({ stars })}
      />
      <WholeNumberField
        label={t(`${AI_STEM}.badReviewReachoutRecentDays`)}
        hint={t(
          // MANUAL: the window only decides which reviews are marked "to follow up" on their own;
          // AI: it decides which reviews the AI contacts.
          reachout.mode === GQL.BadReviewFollowUpMode.Manual
            ? `${AI_STEM}.badReviewReachoutRecentDaysManualHint`
            : `${AI_STEM}.badReviewReachoutRecentDaysHint`,
        )}
        value={reachout.recentDays}
        min={BAD_REVIEW_RECENT_DAYS_RANGE.min}
        max={BAD_REVIEW_RECENT_DAYS_RANGE.max}
        disabled={disabled || !value.enabled}
        onChange={(recentDays) => setReachout({ recentDays })}
      />
    </TkFormStack>
  );
}
