import { useTranslation } from "react-i18next";
import { TkText } from "../../../../components/design-system/index.js";
import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";

/**
 * What turning on "send video reminders without review" does (ADR-181): the paragraphs of its
 * question, shared by its own dialog and by the dialogs that already ask about the same save, so
 * one save never asks twice. It names how many shops the save reaches ("these 12 stores"); an
 * account setting no shop follows yet says "these stores".
 */
export function AffiliateAiDirectSendNotice({ scope, shopCount }: Pick<SaveConfirmationProps<unknown>, "scope" | "shopCount">) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateAiEnabled.directSend.confirm";
  return (
    <>
      <TkText as="p">
        {scope === "shop"
          ? t(`${stem}.messageShop`)
          : shopCount > 0
            ? t(`${stem}.messageCount`, { count: shopCount })
            : t(`${stem}.message`)}
      </TkText>
      <TkText as="p">{t(`${stem}.pace`)}</TkText>
      <TkText as="p" tone="muted">
        {t(`${stem}.note`)}
      </TkText>
    </>
  );
}
