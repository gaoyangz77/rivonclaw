import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkCheckbox,
  TkFormStack,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkText,
} from "../../../../components/design-system/index.js";
import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";
import {
  AFFILIATE_AI_SCOPES,
  AFFILIATE_AI_SCOPE_KEYS,
  describeScopes,
  enabledScopes,
  newlyDirectSend,
  newlyDisabledScopes,
  type AffiliateAiValue,
} from "../../affiliate-ai-values.js";
import { AffiliateAiDirectSendNotice } from "./AffiliateAiDirectSendNotice.js";
import { openPanelRoute } from "../../../../lib/open-route.js";
import { useAffiliateProtectedListConfirmation } from "../../hooks/useAffiliateProtectedListConfirmation.js";

const CREATORS_PATH = "/commerce/affiliate/creators";

/**
 * Asked before AI Affiliate is saved as on, until the account has confirmed its protected Creator
 * list: turning it on is that confirmation. Confirming here records it, then the save goes on.
 *
 * It says which kinds of work the AI takes on (ADR-175): the whole sentence when all three are ticked,
 * otherwise the ticked ones by name. A kind this save unticks while the AI was already on is
 * explained here too, so one save never asks twice; so is sending video reminders without review (ADR-181).
 */
export function AffiliateAiTurnOnDialog({ scope, shopCount, value, saved, onConfirm, onCancel }: SaveConfirmationProps<AffiliateAiValue>) {
  const { t } = useTranslation();
  const { confirmation, confirm } = useAffiliateProtectedListConfirmation();
  const [checked, setChecked] = useState(false);
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);
  const stem = "shopSettings.groups.affiliateAiEnabled.turnOn";
  // Read again while the dialog is open: it may turn out the account confirmed earlier.
  const alreadyConfirmed = confirmation === "confirmed";
  const onScopes = enabledScopes(value);
  const shopSuffix = scope === "shop" ? "Shop" : "";
  const message =
    onScopes.length === AFFILIATE_AI_SCOPES.length
      ? t(`${stem}.message${shopSuffix}`)
      : t(`${stem}.messagePartial${shopSuffix}`, { scopes: describeScopes(onScopes, t, "label") });
  const switchedOff = newlyDisabledScopes(value, saved);

  async function submit() {
    setWorking(true);
    setFailed(false);
    try {
      if (!alreadyConfirmed) await confirm();
    } catch (error) {
      console.error("[affiliate] could not confirm the protected list", error);
      setFailed(true);
      setWorking(false);
      return;
    }
    setWorking(false);
    onConfirm(value);
  }

  return (
    <TkModal isOpen onClose={onCancel} title={t(`${stem}.title`)} size="md" padding="none">
      <TkModalBody>
        <TkFormStack>
          <TkText as="p">{message}</TkText>
          {switchedOff.map((item) => (
            <TkText as="p" key={item}>
              {t(`shopSettings.groups.affiliateAiEnabled.scopeOff.${AFFILIATE_AI_SCOPE_KEYS[item]}.message${shopSuffix}`)}
            </TkText>
          ))}
          {newlyDirectSend(value, saved) && <AffiliateAiDirectSendNotice scope={scope} shopCount={shopCount} />}
          {!alreadyConfirmed && (
            <TkFormStack gap="sm">
              <TkText as="p" tone="muted">
                {t(`${stem}.listHint`)}
              </TkText>
              <TkButton size="sm" onClick={() => openPanelRoute(CREATORS_PATH, { view: "protections" })}>
                {t("ecommerce.affiliateRules.protectionListLink")}
              </TkButton>
              <TkCheckbox
                label={t("ecommerce.affiliateTeam.confirmBoundary")}
                checked={checked}
                disabled={working}
                onChange={setChecked}
              />
            </TkFormStack>
          )}
          {failed && <TkAlert tone="danger">{t("shopSettings.errors.generic")}</TkAlert>}
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton disabled={working} onClick={onCancel}>
            {t("shopSettings.account.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            disabled={working || (!alreadyConfirmed && !checked)}
            onClick={() => void submit()}
          >
            {t(`${stem}.confirm`)}
          </TkButton>
        }
      />
    </TkModal>
  );
}
