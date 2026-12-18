import { useTranslation } from "react-i18next";
import { TkFormStack, TkSwitch, TkText } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";

/** Whether the AI asks the buyer for a rating before ending a chat (ADR-179), set for the account. */
export function CloseOutReviewRequestEditor({ value, onChange, disabled }: SettingEditorProps<boolean>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.csCloseOutReviewRequest";
  return (
    <TkFormStack gap="sm">
      <TkSwitch
        label={t(`${stem}.title`)}
        description={t(`${stem}.switchHint`)}
        checked={value}
        onChange={onChange}
        disabled={disabled}
      />
      <TkText as="p" tone="muted">
        {t(`${stem}.platformNote`)}
      </TkText>
    </TkFormStack>
  );
}
