import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkAlert, TkChoiceSelect, TkFormStack } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import {
  MESSAGE_AUTO_TRANSLATION_LEVELS,
  type MessageAutoTranslationValue,
} from "../cs-setting-values.js";

/** Which conversation messages are translated automatically (ADR-109), set for the account. */
export function MessageAutoTranslationEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<MessageAutoTranslationValue>) {
  const { t } = useTranslation();
  return (
    <TkFormStack gap="sm">
      <TkChoiceSelect
        label={t("ecommerce.messageAutoTranslation.field")}
        width="md"
        value={value}
        onChange={(level) => onChange(level as MessageAutoTranslationValue)}
        options={MESSAGE_AUTO_TRANSLATION_LEVELS.map((level) => ({
          value: level.value,
          label: t(`ecommerce.messageAutoTranslation.${level.labelKey}`),
        }))}
        hint={t("ecommerce.messageAutoTranslation.hint")}
        disabled={disabled}
      />
      {value === GQL.CustomerServiceMessageAutoTranslation.All && (
        <TkAlert tone="warning">{t("ecommerce.messageAutoTranslation.allHint")}</TkAlert>
      )}
    </TkFormStack>
  );
}
