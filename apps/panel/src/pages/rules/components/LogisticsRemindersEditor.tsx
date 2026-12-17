import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkFormStack, TkSwitch } from "../../../components/design-system/index.js";
import {
  PlanFeatureStatusNotice,
  PlanPausedBadge,
  usePlanFeatureSwitch,
} from "../../../components/billing/PlanPausedNotices.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import type { LogisticsRemindersValue } from "../cs-setting-values.js";

/** The two logistics reminders the shop drawer switches one shop at a time, set for the account. */
export function LogisticsRemindersEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<LogisticsRemindersValue>) {
  const { t } = useTranslation();
  // Only turning a reminder ON needs the delivery-reminder feature of the plan (ADR-136 §4);
  // one that is already on stays clickable so it can be turned off, and shows as paused.
  const anyOn = value.pickupReminderEnabled || value.deliveryFailureReminderEnabled;
  const { missing, paused } = usePlanFeatureSwitch(GQL.PlanFeature.DeliveryReminder, anyOn);
  return (
    <TkFormStack gap="sm">
      <PlanFeatureStatusNotice feature={GQL.PlanFeature.DeliveryReminder} on={anyOn} />
      <TkSwitch
        label={t("ecommerce.pickupReminder.enabled")}
        description={t("ecommerce.pickupReminder.hint")}
        status={paused && value.pickupReminderEnabled ? <PlanPausedBadge /> : undefined}
        checked={value.pickupReminderEnabled}
        onChange={(pickupReminderEnabled) => onChange({ ...value, pickupReminderEnabled })}
        disabled={disabled || (missing && !value.pickupReminderEnabled)}
      />
      <TkSwitch
        label={t("ecommerce.deliveryFailureReminder.enabled")}
        description={t("ecommerce.deliveryFailureReminder.hint")}
        status={paused && value.deliveryFailureReminderEnabled ? <PlanPausedBadge /> : undefined}
        checked={value.deliveryFailureReminderEnabled}
        onChange={(deliveryFailureReminderEnabled) =>
          onChange({ ...value, deliveryFailureReminderEnabled })
        }
        disabled={disabled || (missing && !value.deliveryFailureReminderEnabled)}
      />
    </TkFormStack>
  );
}
