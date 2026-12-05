import { useTranslation } from "react-i18next";
import { TkFormStack, TkSwitch, TkText } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";

/**
 * The switch that lets the AI approve or reject refund, return and cancellation requests. The note
 * under it says what holds when it is off, as the AI switches do.
 */
export function CsAiAfterSaleDecisionsEditor({ value, onChange, disabled }: SettingEditorProps<boolean>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.csAiAfterSaleDecisions";
  return (
    <TkFormStack gap="sm">
      <TkSwitch label={t(`${stem}.editorLabel`)} checked={value} onChange={onChange} disabled={disabled} />
      <TkText as="p" tone="muted">
        {t(`${stem}.editorNote`)}
      </TkText>
    </TkFormStack>
  );
}
