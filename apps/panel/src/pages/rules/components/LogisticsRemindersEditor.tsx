import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkFormStack, TkSwitch } from "../../../components/design-system/index.js";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import { PlanFeatureNotice } from "../../../components/billing/PlanNotices.js";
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
  // one that is already on can still be turned off.
  const locked = usePlanFeature(GQL.PlanFeature.DeliveryReminder).state === "missing";
  return (
    <TkFormStack gap="sm">
      <PlanFeatureNotice feature={GQL.PlanFeature.DeliveryReminder} />
      <TkSwitch
        label={t("ecommerce.pickupReminder.enabled")}
        description={t("ecommerce.pickupReminder.hint")}
        checked={value.pickupReminderEnabled}
        onChange={(pickupReminderEnabled) => onChange({ ...value, pickupReminderEnabled })}
        disabled={disabled || (locked && !value.pickupReminderEnabled)}
      />
      <TkSwitch
        label={t("ecommerce.deliveryFailureReminder.enabled")}
        description={t("ecommerce.deliveryFailureReminder.hint")}
        checked={value.deliveryFailureReminderEnabled}
        onChange={(deliveryFailureReminderEnabled) =>
          onChange({ ...value, deliveryFailureReminderEnabled })
        }
        disabled={disabled || (locked && !value.deliveryFailureReminderEnabled)}
      />
    </TkFormStack>
  );
}
