import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  TkAlert,
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
} from "../../components/design-system/index.js";
import { BILLING_NAV_LABEL, resolveNavLabelKey } from "../../lib/nav-label.js";
import { CopilotPlanBillingBody } from "./components/CopilotPlanBillingBody.js";
import { LegacyBillingBody } from "./components/LegacyBillingBody.js";
import { useCopilotPlanStatus } from "./hooks/useCopilotPlanStatus.js";

/**
 * Billing. Which page it is follows the backend's switch (`copilotPlanStatus.enabled`): credit
 * plans on shows plan and credits (ADR-136); off keeps today's token-window billing. While the
 * switch is unknown the page waits; if it cannot be read the page says so and keeps today's
 * billing, which is what an account without credit plans sees.
 */
export const BillingPage = observer(function BillingPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const { error } = useCopilotPlanStatus(user?.userId ?? null);
  const enabled = entityStore.copilotPlan.enabled;

  const pageTitle = t(
    resolveNavLabelKey(BILLING_NAV_LABEL, { creditPlans: enabled === true })!,
  );

  if (authChecking) {
    return (
      <TkPageFrame className="billing-page">
        <TkPageHeader title={pageTitle} />
        <TkLoadingState label={t("common.loading")} />
      </TkPageFrame>
    );
  }

  if (!user) {
    return (
      <TkPageFrame className="billing-page">
        <TkPageHeader title={pageTitle} />
        <TkPanel>
          <TkPanelBody>
            <TkEmptyState
              headingLevel={2}
              title={t("auth.loginRequired")}
              description={t("auth.loginFromSidebar")}
            />
          </TkPanelBody>
        </TkPanel>
      </TkPageFrame>
    );
  }

  const pending = enabled === null && !error;
  return (
    <TkPageFrame className="billing-page" data-tutorial-id="billing-page">
      <TkPageHeader
        title={pageTitle}
        description={enabled ? t("copilotPlan.description") : undefined}
      />
      {error && <TkAlert tone="danger">{t("copilotPlan.loadFailed", { message: error })}</TkAlert>}
      {pending && <TkLoadingState label={t("copilotPlan.loading")} />}
      {enabled === true && <CopilotPlanBillingBody />}
      {enabled !== true && !pending && <LegacyBillingBody />}
    </TkPageFrame>
  );
});
