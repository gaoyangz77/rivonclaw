import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkCheckbox,
  TkFormStack,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkText,
} from "../../../components/design-system/index.js";
import type { SaveConfirmationProps } from "../../../components/rules/rules-types.js";
import type { CsAiEnabledValue } from "../cs-setting-values.js";

/**
 * Asked before AI Customer Service is saved as off: for the shops that follow the account setting,
 * or for one shop's own value (worded for that one shop).
 * Besides the consequences it offers the one choice that reaches TikTok: stop assigning chats to
 * the owner account. Ticking it is the only way `releaseChatAssignment` becomes true.
 */
export function CsAiTurnOffDialog({ scope, value, onConfirm, onCancel }: SaveConfirmationProps<CsAiEnabledValue>) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.csAiEnabled.turnOff";
  const [release, setRelease] = useState(false);

  return (
    <TkModal isOpen onClose={onCancel} title={t(`${stem}.title`)} size="md" padding="none">
      <TkModalBody>
        <TkFormStack>
          <TkText as="p">{t(`${stem}.${scope === "shop" ? "consequenceShop" : "consequence"}`)}</TkText>
          <TkText as="p">{t(`${stem}.conversations`)}</TkText>
          <TkFormStack gap="sm">
            <TkCheckbox label={t(`${stem}.releaseLabel`)} checked={release} onChange={setRelease} />
            <TkText as="p" tone="muted">
              {t(`${stem}.releaseHint`)}
            </TkText>
          </TkFormStack>
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onCancel}>
            {t("shopSettings.account.cancel")}
          </TkButton>
        }
        primary={
          <TkButton variant="danger" onClick={() => onConfirm({ ...value, releaseChatAssignment: release })}>
            {t(`${stem}.confirm`)}
          </TkButton>
        }
      />
    </TkModal>
  );
}
