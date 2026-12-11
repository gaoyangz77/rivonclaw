import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkChoiceCards, TkFormStack, TkText } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import {
  AFTER_SALE_REQUEST_KINDS,
  type AfterSaleDecisionModesValue,
} from "../cs-setting-values.js";

const MODES = [GQL.CsAfterSaleDecisionMode.AiDecides, GQL.CsAfterSaleDecisionMode.HumanApproval] as const;

/**
 * Who decides each kind of after-sale request (ADR-167): one two-option choice per kind. Under the
 * choices, what the AI does with blank rules.
 */
export function CsAiAfterSaleDecisionsEditor({
  value,
  onChange,
  disabled,
}: SettingEditorProps<AfterSaleDecisionModesValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.csAiAfterSaleDecisions";
  return (
    <TkFormStack>
      {AFTER_SALE_REQUEST_KINDS.map((kind) => (
        <TkFormStack key={kind} gap="sm">
          <TkText as="p" strong>
            {t(`${stem}.kinds.${kind}.label`)}
          </TkText>
          <TkChoiceCards<GQL.CsAfterSaleDecisionMode>
            label={t(`${stem}.kinds.${kind}.label`)}
            options={MODES.map((mode) => ({
              value: mode,
              title: t(`${stem}.modes.${mode}.title`),
              description: t(`${stem}.modes.${mode}.description`),
            }))}
            value={value[kind]}
            onChange={(mode) => onChange({ ...value, [kind]: mode })}
            disabled={disabled}
          />
        </TkFormStack>
      ))}
      <TkText as="p" tone="muted">
        {t(`${stem}.rulesNote`)}
      </TkText>
    </TkFormStack>
  );
}
