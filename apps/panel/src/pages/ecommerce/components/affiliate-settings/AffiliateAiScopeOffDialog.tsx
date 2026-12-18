import { useTranslation } from "react-i18next";
import { TkButton, TkFormStack, TkModal, TkModalBody, TkModalFooter, TkText } from "../../../../components/design-system/index.js";
import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";
import {
  AFFILIATE_AI_SCOPE_KEYS,
  describeScopes,
  enabledScopes,
  newlyDirectSend,
  newlyDisabledScopes,
  type AffiliateAiValue,
} from "../../affiliate-ai-values.js";
import { AffiliateAiDirectSendNotice } from "./AffiliateAiDirectSendNotice.js";

/**
 * Asked before a kind of AI Affiliate work is switched off while the AI stays on (ADR-175): first
 * what each switched-off kind does from now on, then which kinds go on as before. Only the kinds
 * this save switches off are listed, not the ones that were already off.
 */
export function AffiliateAiScopeOffDialog({
  scope,
  shopCount,
  value,
  saved,
  onConfirm,
  onCancel,
}: SaveConfirmationProps<AffiliateAiValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateAiEnabled.scopeOff";
  const switchedOff = newlyDisabledScopes(value, saved);
  const message = scope === "shop" ? "messageShop" : "message";
  const [only] = switchedOff;
  return (
    <TkModal
      isOpen
      onClose={onCancel}
      title={t(switchedOff.length === 1 ? `${stem}.${AFFILIATE_AI_SCOPE_KEYS[only!]}.title` : `${stem}.titleMany`)}
      size="md"
      padding="none"
    >
      <TkModalBody>
        <TkFormStack gap="sm">
          {switchedOff.map((item) => (
            <TkText as="p" key={item}>
              {t(`${stem}.${AFFILIATE_AI_SCOPE_KEYS[item]}.${message}`)}
            </TkText>
          ))}
          {newlyDirectSend(value, saved) && <AffiliateAiDirectSendNotice scope={scope} shopCount={shopCount} />}
          <TkText as="p" tone="muted">
            {t(`${stem}.unchanged`, { scopes: describeScopes(enabledScopes(value), t) })}
          </TkText>
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={<TkButton onClick={onCancel}>{t("shopSettings.account.cancel")}</TkButton>}
        primary={
          <TkButton variant="primary" onClick={() => onConfirm(value)}>
            {t(`${stem}.confirm`)}
          </TkButton>
        }
      />
    </TkModal>
  );
}
