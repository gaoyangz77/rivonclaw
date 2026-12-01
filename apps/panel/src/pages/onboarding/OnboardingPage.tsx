import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ConnectShopModal } from "../../components/ecommerce/ConnectShopModal.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
} from "../../components/design-system/index.js";
import { useShopDiagnosticSnapshot } from "../../hooks/useShopDiagnosticSnapshot.js";
import { useShopOAuthFlow } from "../../hooks/useShopOAuthFlow.js";
import { getHost, hostSupports } from "../../host/index.js";
import {
  DEMO_STORE_FIXTURE,
  completeOnboardingMilestone,
  requestOnboardingWizard,
  setDemoModeActive,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import "./OnboardingPage.css";

function resolveChatPath(): string {
  return hostSupports("localGateway") || hostSupports("backendChat") ? "/" : "/commerce/shops";
}

export const OnboardingPage = observer(function OnboardingPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboardingState = useOnboardingState();
  const user = entityStore.currentUser;
  const shops = entityStore.shops ?? [];
  const platformApps = entityStore.platformApps ?? [];

  const oauthFlow = useShopOAuthFlow();
  const { loading, error, snapshot, refresh, isDemo } = useShopDiagnosticSnapshot();

  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);

  const isStoreReady = shops.length > 0 || onboardingState.demoModeActive;

  useEffect(() => {
    if (isStoreReady) {
      completeOnboardingMilestone("shopConnectedAndDiagnosed");
    }
  }, [isStoreReady]);

  useEffect(() => {
    if (user && connectModalOpen && platformApps.length === 0) {
      void entityStore.fetchPlatformApps().catch(() => {});
    }
  }, [user, connectModalOpen, platformApps.length, entityStore]);

  function handleStartConnectShop() {
    setOauthError(null);
    if (!user) {
      getHost().auth.startSignIn("/onboarding");
      return;
    }
    setConnectModalOpen(true);
  }

  async function handleConnectShop(platformAppId: string) {
    setOauthError(null);
    try {
      await oauthFlow.initiateOAuth(
        platformAppId,
        async () => {
          setConnectModalOpen(false);
          setDemoModeActive(false);
          completeOnboardingMilestone("shopConnectedAndDiagnosed");
          await refresh();
        },
        (err) => {
          setOauthError(err instanceof Error ? err.message : t("ecommerce.oauthFailed"));
        },
      );
    } catch {
      // Error surfaced via oauthError state
    }
  }

  function handleLaunchAffiliateWizard() {
    requestOnboardingWizard("affiliate");
    openPanelRoute("/commerce/affiliate/campaigns");
  }

  function handleLaunchCsWizard() {
    requestOnboardingWizard("cs");
    openPanelRoute("/commerce/customer-service/conversations");
  }

  function handleLaunchChatDiagnosis() {
    requestOnboardingWizard("chat-diagnosis");
    openPanelRoute(resolveChatPath());
  }

  return (
    <TkPageFrame className="onboarding-page">
      <TkPageHeader
        eyebrow={t("onboardingEntry.pageEyebrow")}
        title={t("onboardingEntry.title")}
        description={t("onboardingEntry.subtitle")}
        actions={<TkBadge tone="accent">{t("onboardingEntry.trialBadge")}</TkBadge>}
      />

      {oauthError && (
        <TkAlert tone="danger" title={t("ecommerce.oauthFailed")}>
          {oauthError}
        </TkAlert>
      )}

      {!isStoreReady ? (
        <div className="onboarding-hero-grid">
          <TkPanel
            variant="raised"
            padding="lg"
            className="onboarding-hero-card onboarding-hero-card-primary"
          >
            <div className="onboarding-hero-card-top">
              <TkBadge tone="accent" dot>
                {t("onboardingEntry.primaryPathBadge")}
              </TkBadge>
              <h2>{t("onboardingEntry.connectButton")}</h2>
              <p className="onboarding-hero-desc">{t("onboardingEntry.connectPathDesc")}</p>
            </div>

            <ul className="onboarding-reassurance-list">
              <li>{t("onboardingEntry.reassureOAuth")}</li>
              <li>{t("onboardingEntry.reassureUnbind")}</li>
              <li>{t("onboardingEntry.reassureNoAutoSend")}</li>
            </ul>

            <div className="onboarding-hero-hint">
              <span>{t("onboardingEntry.step1Label")}</span>
              <span>{t("onboardingEntry.step2Label")}</span>
            </div>

            <div className="onboarding-hero-actions">
              <TkButton variant="primary" size="lg" onClick={handleStartConnectShop}>
                {t("onboardingEntry.connectPrimaryCta")}
              </TkButton>
            </div>
          </TkPanel>

          <TkPanel variant="framed" padding="lg" className="onboarding-hero-card">
            <div className="onboarding-hero-card-top">
              <TkBadge tone="info">{t("onboardingEntry.demoPathBadge")}</TkBadge>
              <h2>{t("onboardingEntry.demoPathTitle")}</h2>
              <p className="onboarding-hero-desc">{t("onboardingEntry.demoPathDesc")}</p>
            </div>

            <div className="onboarding-demo-preview-list">
              <div className="onboarding-demo-preview-item">
                <strong>{DEMO_STORE_FIXTURE.syncedProductCount}</strong>
                <span>{t("onboardingEntry.snapshotMetricProductsLabel")}</span>
              </div>
              <div className="onboarding-demo-preview-item">
                <strong>{DEMO_STORE_FIXTURE.unreadInquiryCount}</strong>
                <span>{t("onboardingEntry.snapshotMetricInquiriesLabel")}</span>
              </div>
              <div className="onboarding-demo-preview-item">
                <strong>{DEMO_STORE_FIXTURE.pendingSampleCount}</strong>
                <span>{t("onboardingEntry.snapshotMetricSamplesLabel")}</span>
              </div>
            </div>

            <div className="onboarding-hero-actions">
              <TkButton
                variant="secondary"
                size="lg"
                onClick={() => setDemoModeActive(true)}
              >
                {t("onboardingEntry.demoButton")}
              </TkButton>
            </div>
          </TkPanel>
        </div>
      ) : (
        <div className="onboarding-activated-stack">
          {isDemo && (
            <TkAlert
              tone="warning"
              title={t("onboardingEntry.demoBannerTitle", {
                shopName: snapshot?.shopName ?? DEMO_STORE_FIXTURE.shopName,
              })}
              actions={
                <div className="onboarding-banner-actions">
                  <TkButton variant="primary" size="sm" onClick={handleStartConnectShop}>
                    {t("onboardingEntry.connectRealShop")}
                  </TkButton>
                  <TkButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setDemoModeActive(false)}
                  >
                    {t("onboardingEntry.exitDemo")}
                  </TkButton>
                </div>
              }
            >
              {t("onboardingEntry.demoBannerDesc")}
            </TkAlert>
          )}

          {error && !snapshot && (
            <TkAlert
              tone="danger"
              title={t("onboardingEntry.snapshotErrorTitle")}
              actions={
                <TkButton variant="secondary" size="sm" onClick={() => void refresh()}>
                  {t("onboardingEntry.refreshSnapshot")}
                </TkButton>
              }
            >
              {error}
            </TkAlert>
          )}

          <TkPanel variant="framed" padding="none">
            <TkPanelHeader
              title={t("onboardingEntry.snapshotTitle")}
              description={
                snapshot
                  ? t("onboardingEntry.snapshotShopConnected", {
                      shopName: snapshot.shopName,
                      region: snapshot.region,
                    })
                  : undefined
              }
              actions={
                <TkButton
                  variant="ghost"
                  size="sm"
                  loading={loading}
                  onClick={() => void refresh()}
                >
                  {t("onboardingEntry.refreshSnapshot")}
                </TkButton>
              }
            />
            <TkPanelBody>
              {loading && !snapshot ? (
                <TkLoadingState label={t("onboardingEntry.snapshotLoading")} />
              ) : snapshot ? (
                <div className="onboarding-snapshot-content">
                  <div className="onboarding-snapshot-grid">
                    <div className="onboarding-snapshot-stat">
                      <span className="onboarding-snapshot-stat-label">
                        {t("onboardingEntry.snapshotMetricProductsLabel")}
                      </span>
                      <strong className="onboarding-snapshot-stat-value">
                        {snapshot.syncedProductCount}
                      </strong>
                      <span className="onboarding-snapshot-stat-detail">
                        {t("onboardingEntry.syncedProducts", {
                          count: snapshot.syncedProductCount,
                        })}
                      </span>
                    </div>

                    <div className="onboarding-snapshot-stat">
                      <span className="onboarding-snapshot-stat-label">
                        {t("onboardingEntry.snapshotMetricInquiriesLabel")}
                      </span>
                      <strong className="onboarding-snapshot-stat-value">
                        {snapshot.unreadInquiryCount}
                      </strong>
                      <span className="onboarding-snapshot-stat-detail">
                        {t("onboardingEntry.unreadInquiries", {
                          count: snapshot.unreadInquiryCount,
                        })}
                      </span>
                    </div>

                    <div className="onboarding-snapshot-stat">
                      <span className="onboarding-snapshot-stat-label">
                        {t("onboardingEntry.snapshotMetricSamplesLabel")}
                      </span>
                      <strong className="onboarding-snapshot-stat-value">
                        {snapshot.pendingSampleCount}
                      </strong>
                      <span className="onboarding-snapshot-stat-detail">
                        {t("onboardingEntry.pendingSamples", {
                          count: snapshot.pendingSampleCount,
                        })}
                      </span>
                    </div>

                    <div className="onboarding-snapshot-stat">
                      <span className="onboarding-snapshot-stat-label">
                        {t("onboardingEntry.snapshotMetricAfterSaleLabel")}
                      </span>
                      <strong className="onboarding-snapshot-stat-value">
                        {snapshot.pendingAfterSaleCount}
                      </strong>
                      <span className="onboarding-snapshot-stat-detail">
                        {t("onboardingEntry.urgentAfterSale", {
                          count: snapshot.pendingAfterSaleCount,
                          urgentCount: snapshot.urgentAfterSaleCount,
                        })}
                      </span>
                    </div>

                    <div className="onboarding-snapshot-stat">
                      <span className="onboarding-snapshot-stat-label">
                        {t("onboardingEntry.snapshotMetricBadReviewsLabel")}
                      </span>
                      <strong className="onboarding-snapshot-stat-value">
                        {snapshot.recentBadReviewCount}
                      </strong>
                      <span className="onboarding-snapshot-stat-detail">
                        {t("onboardingEntry.recentBadReviews", {
                          count: snapshot.recentBadReviewCount,
                        })}
                      </span>
                    </div>
                  </div>

                  {snapshot.partialErrors.length > 0 && (
                    <TkAlert tone="info">{t("onboardingEntry.snapshotPartialWarning")}</TkAlert>
                  )}
                </div>
              ) : null}
            </TkPanelBody>
          </TkPanel>

          <section className="onboarding-actions-section" aria-label={t("onboardingEntry.nextActionsHeading")}>
            <h2 className="onboarding-actions-heading">{t("onboardingEntry.nextActionsHeading")}</h2>
            <div className="onboarding-actions-grid">
              <TkPanel variant="raised" padding="md" className="onboarding-action-card">
                <div className="onboarding-action-card-header">
                  <h3>{t("onboardingEntry.nextAffiliateTitle")}</h3>
                  <TkBadge
                    tone={
                      onboardingState.milestones.affiliateQuickstartDone ? "success" : "accent"
                    }
                  >
                    {onboardingState.milestones.affiliateQuickstartDone
                      ? t("onboardingEntry.doneTag")
                      : t("onboardingEntry.actionTag")}
                  </TkBadge>
                </div>
                <p className="onboarding-action-card-desc">
                  {t("onboardingEntry.nextAffiliateDesc")}
                </p>
                <div className="onboarding-action-card-footer">
                  <TkButton variant="primary" onClick={handleLaunchAffiliateWizard}>
                    {t("onboardingEntry.nextAffiliateButton")}
                  </TkButton>
                </div>
              </TkPanel>

              <TkPanel variant="raised" padding="md" className="onboarding-action-card">
                <div className="onboarding-action-card-header">
                  <h3>{t("onboardingEntry.nextCsTitle")}</h3>
                  <TkBadge
                    tone={onboardingState.milestones.csQuickstartDone ? "success" : "accent"}
                  >
                    {onboardingState.milestones.csQuickstartDone
                      ? t("onboardingEntry.doneTag")
                      : t("onboardingEntry.actionTag")}
                  </TkBadge>
                </div>
                <p className="onboarding-action-card-desc">{t("onboardingEntry.nextCsDesc")}</p>
                <div className="onboarding-action-card-footer">
                  <TkButton variant="primary" onClick={handleLaunchCsWizard}>
                    {t("onboardingEntry.nextCsButton")}
                  </TkButton>
                </div>
              </TkPanel>

              <TkPanel variant="raised" padding="md" className="onboarding-action-card">
                <div className="onboarding-action-card-header">
                  <h3>{t("onboardingEntry.nextChatTitle")}</h3>
                  <TkBadge
                    tone={onboardingState.milestones.chatDiagnosisDone ? "success" : "info"}
                  >
                    {onboardingState.milestones.chatDiagnosisDone
                      ? t("onboardingEntry.doneTag")
                      : t("onboardingEntry.actionTag")}
                  </TkBadge>
                </div>
                <p className="onboarding-action-card-desc">{t("onboardingEntry.nextChatDesc")}</p>
                <div className="onboarding-action-card-footer">
                  <TkButton variant="secondary" onClick={handleLaunchChatDiagnosis}>
                    {t("onboardingEntry.nextChatButton")}
                  </TkButton>
                </div>
              </TkPanel>
            </div>
          </section>
        </div>
      )}

      <ConnectShopModal
        isOpen={connectModalOpen}
        onClose={() => {
          oauthFlow.cleanupOAuthWait();
          setConnectModalOpen(false);
        }}
        platformApps={platformApps}
        oauthLoading={oauthFlow.oauthLoading}
        oauthWaiting={oauthFlow.oauthWaiting}
        oauthAuthUrl={oauthFlow.oauthAuthUrl}
        linkCopied={oauthFlow.linkCopied}
        onConnectShop={(platformAppId) => {
          void handleConnectShop(platformAppId);
        }}
        onCopyAuthUrl={() => {
          void oauthFlow.handleCopyAuthUrl();
        }}
        onCancelOAuth={() => {
          oauthFlow.cleanupOAuthWait();
        }}
      />
    </TkPageFrame>
  );
});
