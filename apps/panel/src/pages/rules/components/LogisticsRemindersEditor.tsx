import { useTranslation } from "react-i18next";
import { TkFormStack, TkSwitch } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import type { LogisticsRemindersValue } from "../cs-setting-values.js";

/** The two logistics reminders the shop drawer switches one shop at a time, set for the account. */
export function LogisticsRemindersEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<LogisticsRemindersValue>) {
  const { t } = useTranslation();
  return (
    <TkFormStack gap="sm">
      <TkSwitch
        label={t("ecommerce.pickupReminder.enabled")}
        description={t("ecommerce.pickupReminder.hint")}
        checked={value.pickupReminderEnabled}
        onChange={(pickupReminderEnabled) => onChange({ ...value, pickupReminderEnabled })}
        disabled={disabled}
      />
      <TkSwitch
        label={t("ecommerce.deliveryFailureReminder.enabled")}
        description={t("ecommerce.deliveryFailureReminder.hint")}
        checked={value.deliveryFailureReminderEnabled}
        onChange={(deliveryFailureReminderEnabled) =>
          onChange({ ...value, deliveryFailureReminderEnabled })
        }
        disabled={disabled}
      />
    </TkFormStack>
  );
}
