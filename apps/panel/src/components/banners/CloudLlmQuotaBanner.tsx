import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { hostSupports } from "../../host/index.js";
import {
  isUsingCloudLlm,
  resolveCloudLlmQuotaBannerState,
  resolveCopilotCreditsBannerState,
} from "../../lib/cloud-llm-quota-banner.js";

interface CloudLlmQuotaBannerProps {
  onNavigate: (path: string) => void;
}

export const CloudLlmQuotaBanner = observer(function CloudLlmQuotaBanner({
  onNavigate,
}: CloudLlmQuotaBannerProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  // Without Desktop's key store (web host) every run is on the cloud model.
  const cloudOnly = !hostSupports("localLlmUsage");
  const usingCloudLlm = cloudOnly || isUsingCloudLlm(entityStore.providerKeys);
  // With credit plans on, the month's credits are the quota; otherwise the token windows are.
  const creditPlans = entityStore.copilotPlan.enabled === true;
  const banner = creditPlans
    ? resolveCopilotCreditsBannerState(
        entityStore.providerKeys,
        entityStore.copilotPlan.accountStatus,
        cloudOnly,
      )
    : resolveCloudLlmQuotaBannerState(entityStore.providerKeys, entityStore.billingOverview, cloudOnly);

  useEffect(() => {
    if (!user || authChecking || !usingCloudLlm) return;

    let cancelled = false;
    // The startup queries have just read the account overview, token-window quota included: the
    // first pass only asks which quota applies, unless that overview is missing.
    let quotaJustLoaded = entityStore.billingOverview?.accountLlm != null;
    function refreshBilling() {
      const readQuota = !quotaJustLoaded;
      quotaJustLoaded = false;
      if (cancelled || document.visibilityState === "hidden") return;
      // Quota only: the full overview (every shop) is refreshed by the billing pages. The plan
      // status says which quota applies; the token-window quota is read only without credit plans.
      entityStore.copilotPlan
        .refreshStatus()
        .then(() =>
          entityStore.copilotPlan.enabled === true || !readQuota
            ? undefined
            : entityStore.refreshAccountLlmBilling(),
        )
        .catch(() => {});
    }
    function onVisibilityChange() {
      if (document.visibilityState === "visible") refreshBilling();
    }

    refreshBilling();
    const interval = window.setInterval(refreshBilling, 60_000);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [authChecking, entityStore, usingCloudLlm, user]);

  if (!banner) return null;

  const openKey = creditPlans ? "copilotPlan.banner.open" : "billing.openBilling";
  const exhausted = banner.severity === "error";
  const titleKey = creditPlans
    ? exhausted ? "copilotPlan.banner.exhaustedTitle" : "copilotPlan.banner.lowTitle"
    : exhausted ? "billing.cloudQuotaExhaustedTitle" : "billing.cloudQuotaLowTitle";
  const bodyKey = creditPlans
    ? exhausted ? "copilotPlan.banner.exhaustedBody" : "copilotPlan.banner.lowBody"
    : exhausted ? "billing.cloudQuotaExhaustedBody" : "billing.cloudQuotaLowBody";

  return (
    <div className={`quota-banner quota-banner-${banner.severity}`} role="alert">
      <span className="quota-banner-title">{t(titleKey)}</span>
      <span>{t(bodyKey)}</span>
      <span className="quota-banner-actions">
        <button
          type="button"
          className="quota-banner-action"
          onClick={() => onNavigate("/account/billing")}
        >
          {t(openKey)}
        </button>
      </span>
    </div>
  );
});
