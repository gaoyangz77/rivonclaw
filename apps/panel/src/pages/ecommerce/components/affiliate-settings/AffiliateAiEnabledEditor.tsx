import { GQL } from "@rivonclaw/core";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { TkCheckbox, TkFormStack, TkSwitch, TkText } from "../../../../components/design-system/index.js";
import type { SettingEditorProps } from "../../../../components/rules/rules-types.js";
import {
  AFFILIATE_AI_SCOPES,
  AFFILIATE_AI_SCOPE_KEYS,
  type AffiliateAiValue,
} from "../../affiliate-ai-values.js";

/**
 * The AI Affiliate switch and, while it is on, the kinds of creator work it covers (ADR-175), and
 * under following up the option to send video reminders without review (ADR-181). With the switch
 * off the ticks are hidden but kept in the value. The note under it says what holds
 * either way, as the Customer Service switch does.
 */
export function AffiliateAiEnabledEditor({ value, onChange, disabled, scope }: SettingEditorProps<AffiliateAiValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateAiEnabled";
  const off = new Set(value.disabledScopes);

  function toggle(target: GQL.AffiliateAiScope, ticked: boolean) {
    const next = new Set(off);
    if (ticked) next.delete(target);
    else next.add(target);
    onChange({ ...value, disabledScopes: AFFILIATE_AI_SCOPES.filter((item) => next.has(item)) });
  }

  // WhatsApp and email belong to the account, not to a shop: say so where one shop's replies are switched off.
  const channelsNote = scope === "shop" && value.enabled && off.has(GQL.AffiliateAiScope.CreatorReply);

  return (
    <TkFormStack gap="sm">
      <TkSwitch
        label={t(`${stem}.editorLabel`)}
        checked={value.enabled}
        onChange={(enabled) => onChange({ ...value, enabled })}
        disabled={disabled}
      />
      {value.enabled && (
        <TkFormStack gap="sm">
          {AFFILIATE_AI_SCOPES.map((item) => {
            const key = AFFILIATE_AI_SCOPE_KEYS[item];
            return (
              <Fragment key={item}>
                <TkCheckbox
                  label={t(`${stem}.scopes.${key}.label`)}
                  description={t(`${stem}.scopes.${key}.description`)}
                  checked={!off.has(item)}
                  disabled={disabled}
                  onChange={(ticked) => toggle(item, ticked)}
                />
                {/* ADR-181: only while the AI follows up at all; the value is kept while it does not. */}
                {item === GQL.AffiliateAiScope.ProactiveFollowUp && !off.has(item) && (
                  <TkCheckbox
                    nested
                    label={t(`${stem}.directSend.label`)}
                    description={t(`${stem}.directSend.description`)}
                    checked={value.contentFollowUpDirectSend}
                    disabled={disabled}
                    onChange={(contentFollowUpDirectSend) => onChange({ ...value, contentFollowUpDirectSend })}
                  />
                )}
              </Fragment>
            );
          })}
        </TkFormStack>
      )}
      {channelsNote && (
        <TkText as="p" tone="muted">
          {t(`${stem}.channelsNote`)}
        </TkText>
      )}
      <TkText as="p" tone="muted">
        {t(`${stem}.editorNote`)}
      </TkText>
    </TkFormStack>
  );
}
