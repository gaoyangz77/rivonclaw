import { useTranslation } from "react-i18next";
import { TkFormStack, TkSwitch, TkText } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import type { CsAiEnabledValue } from "../cs-setting-values.js";

/**
 * The AI Customer Service switch. The release choice is not edited here: it is asked for by the
 * confirmation that appears when the switch is saved as off, so a change of the switch resets it.
 */
export function CsAiEnabledEditor({ value, onChange, disabled }: SettingEditorProps<CsAiEnabledValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.csAiEnabled";
  return (
    <TkFormStack gap="sm">
      <TkSwitch
        label={t(`${stem}.editorLabel`)}
        checked={value.enabled}
        onChange={(enabled) => onChange({ enabled, releaseChatAssignment: false })}
        disabled={disabled}
      />
      <TkText as="p" tone="muted">
        {t(`${stem}.editorNote`)}
      </TkText>
    </TkFormStack>
  );
}
