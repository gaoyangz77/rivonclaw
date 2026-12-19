import { useEffect } from "react";
import { useStoreViewInAddress } from "../../lib/workspace-tab-context.js";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../components/design-system/index.js";
import { ModuleNuxBanner } from "../../components/onboarding/ModuleNuxBanner.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { AfterSaleAutomationBar } from "./components/after-sale/AfterSaleAutomationBar.js";
import { AfterSaleDetailModal } from "./components/after-sale/AfterSaleDetailModal.js";
import { AfterSaleExportButton } from "./components/after-sale/AfterSaleExportButton.js";
import { AfterSaleFilters } from "./components/after-sale/AfterSaleFilters.js";
import { AfterSaleTable } from "./components/after-sale/AfterSaleTable.js";
import { useVisibleInterval } from "./hooks/useVisibleInterval.js";
import { afterSaleKindLabel } from "./after-sale-labels.js";
import "./AfterSaleReview.css";

/** How often the open workspace re-reads its rows (ADR-099 Decision 12). */
const AUTO_REFRESH_MS = 60_000;
/** The page that shows the opened conversation. */
const CONVERSATIONS_PATH = "/commerce/customer-service/conversations";

export const AfterSaleReviewPage = observer(function AfterSaleReviewPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const afterSale = entityStore.ecommerceAfterSale;
  const signedIn = Boolean(entityStore.currentUser);
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const querySignature = afterSale.querySignature;

  // The view and the open request are part of the address. A request can only be opened from the
  // loaded rows, so the one a link names is opened once they are there.
  useStoreViewInAddress({
    current: () => ({
      view: afterSale.view === "TO_REVIEW" ? null : afterSale.view,
      request: afterSale.detail.key,
    }),
    apply: (linked) => {
      if (linked.view === "ALL" || linked.view === "TO_REVIEW") afterSale.setView(linked.view);
    },
    applyLoaded: (linked) => {
      if (linked.request) afterSale.openDetail(linked.request).catch(() => {});
    },
    loaded: afterSale.loaded,
  });

  // Every filter change is a new query; the signature is the only dependency that carries them.
  useEffect(() => {
    if (!signedIn) {
      afterSale.reset();
      return;
    }
    entityStore.ensureShopsLoaded?.().catch(() => {});
    afterSale.fetchRequests().catch(() => {});
  }, [afterSale, entityStore, signedIn, querySignature]);

  // Webhook and sync changes appear without a manual refresh. The store is read when the tick
  // runs, never captured by the timer.
  useVisibleInterval(
    () => entityStore.ecommerceAfterSale.refreshInBackground().catch(() => {}),
    AUTO_REFRESH_MS,
    signedIn,
  );

  /**
   * The same as Bad Reviews: searches the order in the conversation list, which only reads. The
   * buyer's conversation opens if there is one; otherwise the order is listed as a draft row and a
   * conversation is created only when an operator opens it.
   */
  const openConversation = (orderId: string) => {
    entityStore.customerServiceWorkspace.focusConversationOrder(orderId);
    openPanelRoute(CONVERSATIONS_PATH);
  };

  if (authChecking) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkLoadingState label={t("common.loading")} />
        </TkPanel>
      </TkPageFrame>
    );
  }

  if (!signedIn) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkEmptyState
            title={t("auth.loginRequired")}
            description={t("auth.loginFromSidebar")}
          />
        </TkPanel>
      </TkPageFrame>
    );
  }

  const notice = afterSale.notice;
  const showReassuringEmpty =
    afterSale.loaded &&
    !afterSale.error &&
    afterSale.requests.length === 0 &&
    afterSale.view === "TO_REVIEW" &&
    !afterSale.windowIssue &&
    (afterSale.allShops || afterSale.shopIds.length > 0);
  const firstRequest = afterSale.requests[0];
  return (
    <TkPageFrame className="after-sale-page">
      <TkPageHeader
        data-tutorial-id="after-sale-header"
        title={t("ecommerce.afterSale.pageTitle")}
        description={t("ecommerce.afterSale.pageSubtitle")}
      />
      <ModuleNuxBanner
        moduleKey="afterSale"
        title={t("onboardingModules.afterSaleGuideTitle")}
        badgeLabel={t("onboardingModules.afterSaleGuideBadge")}
        badgeTone="info"
        description={t("onboardingModules.afterSaleGuideDesc")}
        ctaLabel={firstRequest ? t("onboardingModules.afterSaleGuideCta") : undefined}
        onCtaClick={firstRequest ? () => void afterSale.openDetail(firstRequest.key).catch(() => {}) : undefined}
        alreadyConfigured={entityStore.shops.some((shop) =>
          Boolean(
            shop.services?.customerService?.afterSaleRules?.trim() ||
              shop.services?.customerService?.aiAfterSaleDecisionsEnabled,
          ),
        )}
      />
      <AfterSaleAutomationBar />
      {notice ? (
        <TkAlert
          tone="success"
          actions={
            <TkButton variant="ghost" size="sm" onClick={() => afterSale.dismissNotice()}>
              {t("ecommerce.afterSale.notice.dismiss")}
            </TkButton>
          }
        >
          {t(`ecommerce.afterSale.notice.${notice.outcome}`, {
            kind: afterSaleKindLabel(t, notice.kind),
            requestId: notice.requestId,
          })}
        </TkAlert>
      ) : null}
      {/* List page (README 6.19): one panel holding the header, the filter bar and the table. */}
      <TkPanel padding="none" data-tutorial-id="after-sale-table">
        <TkPanelHeader
          title={
            afterSale.loaded
              ? t("ecommerce.afterSale.totalCount", { count: afterSale.totalCount })
              : t("ecommerce.afterSale.pageTitle")
          }
          actions={<AfterSaleExportButton />}
        />
        <AfterSaleFilters />
        {afterSale.error ? (
          <TkPanelBody>
            <TkAlert
              tone="danger"
              title={t("ecommerce.afterSale.loadFailed")}
              actions={
                <TkButton
                  size="sm"
                  variant="secondary"
                  onClick={() => void afterSale.fetchRequests().catch(() => {})}
                >
                  {t("ecommerce.customerServiceWorkspace.orderRetry")}
                </TkButton>
              }
            >
              {afterSale.error}
            </TkAlert>
          </TkPanelBody>
        ) : null}
        {showReassuringEmpty ? (
          <TkPanelBody data-testid="after-sale-reassuring-empty">
            <TkEmptyState
              eyebrow={t("onboardingModules.afterSaleGuideBadge")}
              title={t("onboardingModules.afterSaleEmptyActiveTitle")}
              description={t("onboardingModules.afterSaleEmptyActiveDesc")}
              action={
                <TkButton
                  variant="secondary"
                  size="sm"
                  onClick={() => afterSale.setView("ALL")}
                >
                  {t("onboardingModules.afterSaleEmptyViewAllBtn")}
                </TkButton>
              }
            />
          </TkPanelBody>
        ) : (
          <AfterSaleTable onOpenConversation={openConversation} />
        )}
      </TkPanel>
      <AfterSaleDetailModal onOpenConversation={openConversation} />
    </TkPageFrame>
  );
});
