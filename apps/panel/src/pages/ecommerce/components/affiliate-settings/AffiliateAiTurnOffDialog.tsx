import { useTranslation } from "react-i18next";
import { TkConfirmDialog } from "../../../../components/design-system/index.js";
import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";
import type { AffiliateAiValue } from "../../affiliate-ai-values.js";

/** Asked before AI Affiliate is saved as off: for the shops that follow the account setting, or for one shop. */
export function AffiliateAiTurnOffDialog({ scope, value, onConfirm, onCancel }: SaveConfirmationProps<AffiliateAiValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateAiEnabled.turnOff";
  return (
    <TkConfirmDialog
      isOpen
      title={t(`${stem}.title`)}
      message={t(`${stem}.${scope === "shop" ? "messageShop" : "message"}`)}
      confirmLabel={t(`${stem}.confirm`)}
      cancelLabel={t("shopSettings.account.cancel")}
      onCancel={onCancel}
      onConfirm={() => onConfirm(value)}
    />
  );
}
