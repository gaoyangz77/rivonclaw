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
import type { AffiliateAiValue } from "../../affiliate-ai-values.js";
import { openPanelRoute } from "../../../../lib/open-route.js";
import { useAffiliateProtectedListConfirmation } from "../../hooks/useAffiliateProtectedListConfirmation.js";

const CREATORS_PATH = "/commerce/affiliate/creators";

/**
 * Asked before AI Affiliate is saved as on, until the account has confirmed its protected Creator
 * list: turning it on is that confirmation. Confirming here records it, then the save goes on.
 */
export function AffiliateAiTurnOnDialog({ scope, value, onConfirm, onCancel }: SaveConfirmationProps<AffiliateAiValue>) {
  const { t } = useTranslation();
  const { confirmation, confirm } = useAffiliateProtectedListConfirmation();
  const [checked, setChecked] = useState(false);
  const [working, setWorking] = useState(false);
  const [failed, setFailed] = useState(false);
  const stem = "shopSettings.groups.affiliateAiEnabled.turnOn";
  // Read again while the dialog is open: it may turn out the account confirmed earlier.
  const alreadyConfirmed = confirmation === "confirmed";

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
          <TkText as="p">{t(`${stem}.${scope === "shop" ? "messageShop" : "message"}`)}</TkText>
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
