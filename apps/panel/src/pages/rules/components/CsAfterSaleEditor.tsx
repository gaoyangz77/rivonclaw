import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkChoiceCards, TkFormStack, TkText, TkTextArea } from "../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../components/rules/rules-types.js";
import { AFTER_SALE_REQUEST_KINDS, type CsAfterSaleValue } from "../cs-setting-values.js";

const MODES = [GQL.CsAfterSaleDecisionMode.AiDecides, GQL.CsAfterSaleDecisionMode.HumanApproval] as const;

/** The same ceiling the business prompt editor enforces. */
export const AFTER_SALE_RULES_MAX_LENGTH = 10_000;

/**
 * Refund and return as one setting (ADR-167): who decides each kind of request (one two-option
 * choice per kind, ADR-167), then the rules the AI follows and decides by.
 */
export function CsAfterSaleEditor({ value, onChange, disabled, scope }: SettingEditorProps<CsAfterSaleValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.csAfterSale";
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
            value={value.modes[kind]}
            onChange={(mode) => onChange({ ...value, modes: { ...value.modes, [kind]: mode } })}
            disabled={disabled}
          />
        </TkFormStack>
      ))}
      <TkText as="p" tone="muted">
        {t(`${stem}.rulesNote`)}
      </TkText>
      <TkTextArea
        label={t(`${stem}.rules.${scope === "shop" ? "shopEditorLabel" : "editorLabel"}`)}
        hint={t(`${stem}.rules.editorHint`)}
        placeholder={t(`${stem}.rules.placeholder`)}
        value={value.rules}
        onChange={(event) => onChange({ ...value, rules: event.target.value })}
        rows={12}
        maxLength={AFTER_SALE_RULES_MAX_LENGTH}
        showCount
        disabled={disabled}
      />
    </TkFormStack>
  );
}
