import { useTranslation } from "react-i18next";
import { TkFormStack, TkSwitch, TkText } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";

/**
 * The AI Affiliate switch: whether the AI handles creator business for the shops that follow. The
 * note under it says what holds either way, as the Customer Service switch does.
 */
export function AffiliateAiEnabledEditor({ value, onChange, disabled }: SettingEditorProps<boolean>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateAiEnabled";
  return (
    <TkFormStack gap="sm">
      <TkSwitch label={t(`${stem}.editorLabel`)} checked={value} onChange={onChange} disabled={disabled} />
      <TkText as="p" tone="muted">
        {t(`${stem}.editorNote`)}
      </TkText>
    </TkFormStack>
  );
}
