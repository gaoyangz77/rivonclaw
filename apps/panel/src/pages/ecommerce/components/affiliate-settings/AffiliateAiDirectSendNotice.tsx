import { useTranslation } from "react-i18next";
import { TkText } from "../../../../components/design-system/index.js";
import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";

/**
 * What turning on "send video reminders without review" does (ADR-181): the paragraphs of its
 * question, shared by its own dialog and by the dialogs that already ask about the same save, so
 * one save never asks twice. The shop count is not known to a confirmation dialog, so the account
 * case says "these stores" as the scope-off questions do.
 */
export function AffiliateAiDirectSendNotice({ scope }: Pick<SaveConfirmationProps<unknown>, "scope">) {
  const { t } = useTranslation();
  const stem = "shopSettings.groups.affiliateAiEnabled.directSend.confirm";
  return (
    <>
      <TkText as="p">{t(`${stem}.${scope === "shop" ? "messageShop" : "message"}`)}</TkText>
      <TkText as="p">{t(`${stem}.pace`)}</TkText>
      <TkText as="p" tone="muted">
        {t(`${stem}.note`)}
      </TkText>
    </>
  );
}
