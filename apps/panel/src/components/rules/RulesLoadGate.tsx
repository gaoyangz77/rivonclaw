import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { TkAlert, TkButton, TkLoadingState } from "../design-system/index.js";
import { useRulesLoad } from "./useSettingGroup.js";

/**
 * Loads the shops and the account defaults that every setting group reads, and renders its
 * children once they are in the store: the loading state and the retry belong to the shell, not
 * to each page that shows a setting group.
 */
export function RulesLoadGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { loadState, reload } = useRulesLoad();

  if (loadState === "loading") {
    return <TkLoadingState label={t("shopSettings.loading")} size="inline" />;
  }
  if (loadState === "error") {
    return (
      <TkAlert
        tone="danger"
        actions={<TkButton size="sm" onClick={() => void reload()}>{t("shopSettings.retry")}</TkButton>}
      >
        {t("shopSettings.loadFailed")}
      </TkAlert>
    );
  }
  return <>{children}</>;
}
