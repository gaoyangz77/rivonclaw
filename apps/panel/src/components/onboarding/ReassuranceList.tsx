import { useTranslation } from "react-i18next";
import { TkCheckList, TkCheckListItem } from "../design-system/index.js";

/**
 * What the seller can rely on when connecting a shop: the three guarantees the first-run dialog and
 * the onboarding page both show. It carries the onboarding wording, so it lives here and not in the
 * Design System.
 */
export function ReassuranceList() {
  const { t } = useTranslation();

  return (
    <TkCheckList>
      <TkCheckListItem>{t("onboardingEntry.reassureOAuth")}</TkCheckListItem>
      <TkCheckListItem>{t("onboardingEntry.reassureUnbind")}</TkCheckListItem>
      <TkCheckListItem>{t("onboardingEntry.reassureNoAutoSend")}</TkCheckListItem>
    </TkCheckList>
  );
}
