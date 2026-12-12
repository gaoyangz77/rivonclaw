import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { AccountProfileCard } from "./components/AccountProfileCard.js";
import { AccountPreferencesSection } from "./components/AccountPreferencesSection.js";
import { TkPageFrame, TkPageHeader, TkPanel } from "../../components/design-system/index.js";

export const AccountPage = observer(function AccountPage({
  onNavigate,
  onRequestLogout,
}: {
  onNavigate: (path: string) => void;
  onRequestLogout?: () => void;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";

  // Refresh billing (subscription + LLM quota) on mount and whenever the
  // window becomes visible again. Quota changes as the user consumes LLM
  // calls elsewhere, and without a refetch the page would show stale
  // numbers from initSession time. No polling — visibility is enough
  // coverage for "I came back to check".
  useEffect(() => {
    entityStore.refreshBilling().catch(() => {});
    entityStore.refreshPlanDefinitions().catch(() => {});
    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        entityStore.refreshBilling().catch(() => {});
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [entityStore]);

  function handleLogout() {
    if (onRequestLogout) onRequestLogout();
    else {
      entityStore.logout();
      onNavigate("/");
    }
  }

  if (authChecking) {
    return (
      <TkPageFrame>
        <TkPanel>
          <p>{t("common.loading")}</p>
        </TkPanel>
      </TkPageFrame>
    );
  }

  if (!user) {
    return (
      <TkPageFrame>
        <TkPanel>
          <h2>{t("auth.loginRequired")}</h2>
          <p>{t("auth.loginFromSidebar")}</p>
        </TkPanel>
      </TkPageFrame>
    );
  }

  return (
    <TkPageFrame data-tutorial-id="account-page">
      <TkPageHeader title={t("nav.account")} />
      {/* ── Profile & Subscription ── */}
      <AccountProfileCard onLogout={handleLogout} />

      {/* ── AI language and time zone (members read the owner's values) ── */}
      <AccountPreferencesSection />
    </TkPageFrame>
  );
});
