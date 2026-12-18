import { useTranslation } from "react-i18next";
import { TkButton, TkFormStack, TkModal, TkModalBody, TkModalFooter } from "../../../../components/design-system/index.js";
import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";
import type { AffiliateAiValue } from "../../affiliate-ai-values.js";
import { AffiliateAiDirectSendNotice } from "./AffiliateAiDirectSendNotice.js";

/** Asked when a save turns "send video reminders without review" on and nothing else needs a question (ADR-181). */
export function AffiliateAiDirectSendDialog({ scope, shopCount, value, onConfirm, onCancel }: SaveConfirmationProps<AffiliateAiValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateAiEnabled.directSend.confirm";
  return (
    <TkModal isOpen onClose={onCancel} title={t(`${stem}.title`)} size="md" padding="none">
      <TkModalBody>
        <TkFormStack gap="sm">
          <AffiliateAiDirectSendNotice scope={scope} shopCount={shopCount} />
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
