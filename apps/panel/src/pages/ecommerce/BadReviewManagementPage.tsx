import { useEffect, useState } from "react";
import { useStoreViewInAddress } from "../../lib/workspace-tab-context.js";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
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
import { DownloadIcon } from "../../components/icons.js";
import { useToast } from "../../components/Toast.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { usePlanFeature } from "../../components/billing/usePlanAccess.js";
import { PlanFeatureNotice } from "../../components/billing/PlanNotices.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { downloadAfterSaleWorkbook } from "./after-sale-export.js";
import {
  BAD_REVIEW_TEMPLATE_FILENAME,
  buildBadReviewTemplateWorkbook,
} from "./bad-review-template.js";
import { BadReviewBulkFollowUpModal } from "./components/bad-review/BadReviewBulkFollowUpModal.js";
import { BadReviewDetailModal } from "./components/bad-review/BadReviewDetailModal.js";
import { BadReviewFilters } from "./components/bad-review/BadReviewFilters.js";
import { BadReviewImportModal } from "./components/bad-review/BadReviewImportModal.js";
import { BadReviewTable } from "./components/bad-review/BadReviewTable.js";
import { useVisibleInterval } from "./hooks/useVisibleInterval.js";
// The order cell reuses the after-sale copy control, whose styles live there.
import "./AfterSaleReview.css";
import "./BadReviewManagement.css";

/** The page that shows the opened conversation. */
const CONVERSATIONS_PATH = "/commerce/customer-service/conversations";
/** How often the open page re-reads its rows, the same as After-Sales. */
const AUTO_REFRESH_MS = 60_000;

export const BadReviewManagementPage = observer(function BadReviewManagementPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const badReview = entityStore.ecommerceBadReview;
  const signedIn = Boolean(entityStore.currentUser);
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const querySignature = badReview.querySignature;
  const [importOpen, setImportOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  // Starting a bulk follow-up is the bad-review follow-up feature of the plan (ADR-136 §4).
  const followUpLocked = usePlanFeature(GQL.PlanFeature.BadReviewFollowUp).state === "missing";

  // The open review is part of the address. One the loaded page does not list is not opened: the
  // list load clears it, here as anywhere.
  useStoreViewInAddress({
    current: () => ({ review: badReview.selectedReviewId }),
    apply: (linked) => {
      if (linked.review) badReview.selectReview(linked.review);
    },
  });

  // Every filter change is a new query; the signature is the only dependency that carries them.
  useEffect(() => {
    if (!signedIn) {
      badReview.reset();
      return;
    }
    badReview.fetchReviews().catch(() => {});
  }, [badReview, signedIn, querySignature]);

  useVisibleInterval(
    () => entityStore.ecommerceBadReview.refreshInBackground().catch(() => {}),
    AUTO_REFRESH_MS,
    signedIn,
  );

  /** Only reads: AI, the status and TikTok are left alone. */
  const openConversation = (orderId: string) => {
    entityStore.customerServiceWorkspace.focusConversationOrder(orderId);
    openPanelRoute(CONVERSATIONS_PATH);
  };

  const startFollowUp = (shopId: string, reviewId: string) => {
    const orderId = entityStore.ecommerceBadReview.rows.find((row) => row.id === reviewId)?.orderId;
    entityStore.ecommerceBadReview
      .startFollowUp(shopId, reviewId)
      .then(() => {
        if (orderId) openConversation(orderId);
      })
      .catch(() => {});
  };

  const downloadTemplate = async () => {
    const { default: ExcelJS } = await import("exceljs");
    await downloadAfterSaleWorkbook(
      buildBadReviewTemplateWorkbook(ExcelJS, t),
      BAD_REVIEW_TEMPLATE_FILENAME,
    );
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

  const firstReview = badReview.rows[0];
  const showReassuringEmpty =
    badReview.loaded && !badReview.error && badReview.rows.length === 0;

  return (
    <TkPageFrame className="bad-review-page">
      <TkPageHeader
        data-tutorial-id="bad-review-header"
        title={t("ecommerce.badReview.pageTitle")}
        description={t("ecommerce.badReview.pageSubtitle")}
      />
      <ModuleNuxBanner
        moduleKey="badReview"
        title={t("onboardingModules.badReviewGuideTitle")}
        description={t("onboardingModules.badReviewGuideDesc")}
        ctaLabel={firstReview ? t("onboardingModules.aiSuggestionBtn") : undefined}
        onCtaClick={firstReview ? () => badReview.selectReview(firstReview.id) : undefined}
        alreadyConfigured={entityStore.shops.some((shop) =>
          Boolean(shop.services?.customerService?.reviewOptimization?.badReviewReachout?.enabled),
        )}
      />
      <PlanFeatureNotice
        feature={GQL.PlanFeature.BadReviewFollowUp}
        subject={t("ecommerce.badReview.bulk.title")}
      />
      <TkAlert tone="info">{t("ecommerce.badReview.coverageNotice")}</TkAlert>
      {badReview.actionError && !badReview.selectedReviewId ? (
        <TkAlert
          tone="danger"
          title={t("ecommerce.badReview.actions.failed")}
          actions={
            <TkButton variant="ghost" size="sm" onClick={() => badReview.dismissActionError()}>
              {t("common.close")}
            </TkButton>
          }
        >
          {badReview.actionError}
        </TkAlert>
      ) : null}
      {/* List page (README 6.19): one panel holding the header, the filter bar, the table and paging. */}
      <TkPanel padding="none" data-tutorial-id="bad-review-table">
        <TkPanelHeader
          title={
            badReview.loaded
              ? t("ecommerce.badReview.totalCount", { count: badReview.totalCount })
              : t("ecommerce.badReview.pageTitle")
          }
          actions={
            <>
              <TkButton
                variant="secondary"
                leadingIcon={<DownloadIcon />}
                onClick={() => {
                  downloadTemplate().catch((err: unknown) =>
                    showToast(err instanceof Error ? err.message : String(err), "error"),
                  );
                }}
              >
                {t("ecommerce.badReview.downloadTemplate")}
              </TkButton>
              <TkButton
                variant="secondary"
                disabled={badReview.bulkSelectedIds.length === 0 || followUpLocked}
                data-tutorial-id="bad-review-bulk-followup"
                onClick={() => setBulkOpen(true)}
              >
                {t("ecommerce.badReview.bulk.button", { count: badReview.bulkSelectedIds.length })}
              </TkButton>
              <TkButton
                variant="primary"
                data-tutorial-id="bad-review-import"
                onClick={() => setImportOpen(true)}
              >
                {t("ecommerce.badReview.importButton")}
              </TkButton>
            </>
          }
        />
        <BadReviewFilters />
        {badReview.error ? (
          <TkPanelBody>
            <TkAlert
              tone="danger"
              title={t("ecommerce.badReview.loadFailed")}
              actions={
                <TkButton
                  size="sm"
                  variant="secondary"
                  onClick={() => void badReview.fetchReviews().catch(() => {})}
                >
                  {t("ecommerce.customerServiceWorkspace.orderRetry")}
                </TkButton>
              }
            >
              {badReview.error}
            </TkAlert>
          </TkPanelBody>
        ) : null}
        {showReassuringEmpty ? (
          <TkPanelBody data-testid="bad-review-reassuring-empty">
            <TkEmptyState
              title={t("onboardingModules.badReviewEmptyCleanTitle")}
              description={t("onboardingModules.badReviewEmptyCleanDesc")}
              action={
                <TkButton variant="secondary" size="sm" onClick={() => setImportOpen(true)}>
                  {t("ecommerce.badReview.importButton")}
                </TkButton>
              }
            />
          </TkPanelBody>
        ) : (
          <BadReviewTable onStart={startFollowUp} onOpenConversation={openConversation} />
        )}
      </TkPanel>
      <BadReviewDetailModal onStart={startFollowUp} onOpenConversation={openConversation} />
      <BadReviewImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} />
      <BadReviewBulkFollowUpModal isOpen={bulkOpen} onClose={() => setBulkOpen(false)} />
    </TkPageFrame>
  );
});
