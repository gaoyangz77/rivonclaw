import { useEffect } from "react";
import { useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";
import { useAffiliateAccess } from "../../hooks/useAffiliateAccess.js";

import { affiliateAccessMaySearchCampaigns } from "../../lib/affiliate-access.js";

import { useWorkspaceViewId } from "../../lib/workspace-tab-context.js";
import { RefreshIcon, UserPlusIcon } from "../../components/icons.js";

import { TkConfirmDialog as ConfirmDialog } from "../../components/design-system/index.js";

import { useToast } from "../../components/Toast.js";

import { TkAlert, TkButton, TkMetric, TkStatGrid } from "../../components/design-system/index.js";
import { dismissModuleGuide } from "../../lib/onboarding-state.js";

import { useEntityStore } from "../../store/EntityStoreProvider.js";

import {
  AffiliatePageFrame,
  AffiliatePageHeader,
} from "../../components/affiliate-team/AffiliateUi.js";

import "./components/AffiliateUi.css";
import { AFFILIATE_CAMPAIGN_AI_READINESS_QUERY } from "../../api/shops-queries.js";

import { formatNumber } from "./affiliate-campaign-view.js";

import { AffiliateCampaignWizardDialog } from "./components/campaign-wizard/AffiliateCampaignWizard.js";
import {
  useAffiliateCampaignWizard,
  useGuidedWizardEntry,
} from "./hooks/useAffiliateCampaignWizard.js";

import { AffiliateCampaignDirectory } from "./components/AffiliateCampaignDirectory.js";
import { AffiliateCampaignDetailModal } from "./components/AffiliateCampaignDetailModal.js";
import { useCampaignActions } from "./hooks/useCampaignActions.js";
import { useCampaignDetail } from "./hooks/useCampaignDetail.js";
import { useCampaignDirectory } from "./hooks/useCampaignDirectory.js";
import { useCampaignNux } from "./hooks/useCampaignNux.js";
import { useCampaignRefresh } from "./hooks/useCampaignRefresh.js";

export const AffiliateCampaignPage = observer(function AffiliateCampaignPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  // What this login may do with Campaigns (ADR-118). The search-only helpers are refused by the
  // Backend for a BD, so they are never requested for one.
  const access = useAffiliateAccess();
  const searchCampaignsAllowed = affiliateAccessMaySearchCampaigns(access);
  const entityStore = useEntityStore();
  // The campaign whose detail is open lives in the address, so a link opens it.
  const [linkedCampaignId, linkCampaign] = useWorkspaceViewId("campaign");
  const selectedCampaignId = linkedCampaignId ?? "";
  const setSelectedCampaignId = (id: string) => linkCampaign(id || null);

  const directory = useCampaignDirectory(access);
  const detail = useCampaignDetail({
    selectedCampaignId,
    setSelectedCampaignId,
    visibleCampaigns: directory.visibleCampaigns,
    searchCampaignsAllowed,
  });
  const refresh = useCampaignRefresh({ directory, detail, selectedCampaignId });
  const { campaignPortfolio, campaignPortfolioTotal, portfolioQuery } = directory;

  // The shop list lives in the entity store (one copy); read it on open unless startup just did.
  const shopsLoading = entityStore.shopListLoadedAt === null;
  useEffect(() => {
    entityStore.ensureShopsLoaded().catch((error: unknown) => {
      showToast(
        t("common.operationFailed", {
          message: error instanceof Error ? error.message : String(error),
        }),
        "error",
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityStore]);
  const shops = (entityStore.shops ?? []).filter(
    (shop) =>
      shop.platform === GQL.ShopPlatform.TiktokShop &&
      shop.authStatus === GQL.ShopAuthStatus.Authorized,
  );
  const nux = useCampaignNux({
    shops,
    shopsLoading,
    campaignPortfolioTotal,
    portfolioLoading: portfolioQuery.loading,
  });

  // Readiness is read once for the page, not per Campaign: the artifact is
  // resolved at user scope, so the answer is the same for every Campaign here.
  const aiReadinessQuery = useQuery<{
    affiliateCampaignAiReadiness: GQL.AffiliateCampaignAiReadiness;
  }>(AFFILIATE_CAMPAIGN_AI_READINESS_QUERY, {
    fetchPolicy: "cache-and-network",
    skip: !searchCampaignsAllowed,
  });
  const aiReadiness = aiReadinessQuery.data?.affiliateCampaignAiReadiness ?? null;
  const aiReadinessLoading = aiReadinessQuery.loading && !aiReadiness;

  const wizard = useAffiliateCampaignWizard({
    shops,
    sellerContactDefaults: directory.sellerContactDefaults,
    aiReadiness,
    loadedCampaigns: directory.visibleCampaigns,
    isOwner: nux.isOwner,
    onSaved: async (saved) => {
      setSelectedCampaignId(saved.id);
      await Promise.all([refresh.refreshCampaigns(), refresh.refreshAttentionCount()]);
    },
  });
  useGuidedWizardEntry({
    openCreate: wizard.openCreate,
    wizardOpen: wizard.open,
    shopsLoading,
    portfolioLoading: portfolioQuery.loading,
    shopCount: shops.length,
    hasRealCampaigns: nux.hasRealCampaigns,
    isOwner: nux.isOwner,
  });
  const actions = useCampaignActions({
    shops,
    selectedCampaignId,
    setSelectedCampaignId,
    detail,
    refresh,
    openEdit: wizard.openEdit,
  });
  const { confirmation, setConfirmation, confirmPendingAction } = actions;
  const refreshCampaigns = refresh.refreshCampaigns;
  const activeCount = campaignPortfolio?.activeCount ?? 0;
  const activeShopCount = campaignPortfolio?.activeShopCount ?? 0;
  const dailyTargetTotal = campaignPortfolio?.activeDailyOutreachTarget ?? 0;

  return (
    <AffiliatePageFrame className="affiliate-campaign-page">
      <AffiliatePageHeader
        className="affiliate-campaign-hero"
        data-tutorial-id="affiliate-campaign-header"
        eyebrow={t("ecommerce.affiliateCampaign.eyebrow")}
        title={t("ecommerce.affiliateCampaign.title")}
        subtitle={t("ecommerce.affiliateCampaign.subtitle")}
        actions={
          <>
            <TkButton
              variant="secondary"
              leadingIcon={<RefreshIcon />}
              onClick={() => void refreshCampaigns()}
            >
              {t("common.refresh")}
            </TkButton>
            <TkButton
              variant="primary"
              leadingIcon={<UserPlusIcon />}
              onClick={() => wizard.openCreate()}
              data-tutorial-id="affiliate-campaign-create"
            >
              {t("ecommerce.affiliateCampaign.create")}
            </TkButton>
          </>
        }
      />

      {nux.showAffiliateNuxBanner && (
        <TkAlert
          tone="info"
          className="affiliate-quickstart-nux-banner"
          data-testid="affiliate-nux-banner"
          title={t("onboardingAffiliate.bannerTitle")}
          actions={
            <div className="affiliate-quickstart-nux-actions">
              <TkButton
                variant="primary"
                size="sm"
                onClick={() => wizard.openCreate({ guided: true })}
                data-testid="affiliate-nux-guided-cta"
              >
                {t("onboardingAffiliate.bannerCta")}
              </TkButton>
              <TkButton variant="ghost" size="sm" onClick={() => dismissModuleGuide("affiliate")}>
                {t("onboardingAffiliate.bannerDismiss")}
              </TkButton>
            </div>
          }
        >
          {t("onboardingAffiliate.bannerDescription")}
        </TkAlert>
      )}

      <TkStatGrid data-tutorial-id="affiliate-campaign-summary">
        <TkMetric
          label={t("ecommerce.affiliateCampaign.sendingWindow")}
          value="08:00 – 22:00"
          note={`${t("ecommerce.affiliateCampaign.localTime")} · ${t("ecommerce.affiliateCampaign.pacing.uniform")}`}
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.activeShops")}
          value={formatNumber(activeShopCount)}
          note={t("ecommerce.affiliateCampaign.activeShopsDescription")}
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.activeCampaigns")}
          value={formatNumber(activeCount)}
          note={t("ecommerce.affiliateCampaign.totalCampaigns", {
            count: campaignPortfolioTotal,
          })}
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.dailyTargetTotal")}
          value={formatNumber(dailyTargetTotal)}
          note={t("ecommerce.affiliateCampaign.acrossActiveCampaigns")}
        />
      </TkStatGrid>

      <AffiliateCampaignDirectory
        directory={directory}
        shops={shops}
        isOwner={nux.isOwner}
        quickstartDone={nux.effectiveMilestones.affiliateQuickstartDone}
        justCreatedCampaignId={nux.lastCreatedCampaignId}
        onSelect={setSelectedCampaignId}
        onCreate={wizard.openCreate}
      />

      <AffiliateCampaignDetailModal
        detail={detail}
        actions={actions}
        shops={shops}
        openEdit={wizard.openEdit}
        onClose={() => setSelectedCampaignId("")}
      />

      <AffiliateCampaignWizardDialog
        wizard={wizard}
        shops={shops}
        aiReadiness={aiReadiness}
        aiReadinessLoading={aiReadinessLoading}
      />

      <ConfirmDialog
        isOpen={confirmation !== null}
        onCancel={() => setConfirmation(null)}
        onConfirm={confirmPendingAction}
        title={t(
          confirmation?.kind === "delete-draft"
            ? "ecommerce.affiliateCampaign.deleteDraftTitle"
            : "ecommerce.affiliateCampaign.archiveTitle",
        )}
        message={
          confirmation?.kind === "delete-draft"
            ? t("ecommerce.affiliateCampaign.deleteDraftConfirm", {
                name: confirmation.campaignName,
              })
            : t("ecommerce.affiliateCampaign.archiveConfirm", {
                name: confirmation?.campaignName,
              })
        }
        confirmLabel={t(
          confirmation?.kind === "delete-draft"
            ? "ecommerce.affiliateCampaign.deleteDraft"
            : "ecommerce.affiliateCampaign.archive",
        )}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
      />
    </AffiliatePageFrame>
  );
});
