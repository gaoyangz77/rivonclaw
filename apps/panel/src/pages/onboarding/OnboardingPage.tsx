import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ConnectShopModal } from "../../components/ecommerce/ConnectShopModal.js";
import {
  TkAlert,
  TkAnimatedQueue,
  TkAnimatedQueueItem,
  TkBadge,
  TkButton,
  TkNumberTicker,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSignalTrace,
  TkSkeleton,
} from "../../components/design-system/index.js";
import {
  useShopDiagnosticSnapshot,
  type DiagnosticSectionKey,
} from "../../hooks/useShopDiagnosticSnapshot.js";
import { OnboardingLivePreviewCard } from "../../components/onboarding/OnboardingLivePreviewCard.js";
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
import { onboardingPricingWording } from "../../lib/onboarding-pricing-wording.js";
import "./OnboardingPage.css";

export const OnboardingPage = observer(function OnboardingPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboardingState = useOnboardingState();
  const user = entityStore.currentUser;
  const pricing = onboardingPricingWording(entityStore.copilotPlan.enabled);
  const shops = entityStore.shops ?? [];
  const platformApps = entityStore.platformApps ?? [];

  const oauthFlow = useShopOAuthFlow();
  const { loading, error, snapshot, progress, refresh, isDemo } = useShopDiagnosticSnapshot();

  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);

  const isStoreReady = shops.length > 0 || onboardingState.demoModeActive;
  const chatSupported = hostSupports("localGateway") || hostSupports("backendChat");

  // Demo mode shows the connected view, but only a real shop counts as connected.
  const hasRealShop = shops.length > 0;
  useEffect(() => {
    if (hasRealShop) {
      completeOnboardingMilestone("shopConnectedAndDiagnosed");
    }
  }, [hasRealShop]);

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
    if (!chatSupported) return;
    requestOnboardingWizard("chat-diagnosis");
    openPanelRoute("/");
  }

  return (
    <TkPageFrame className="onboarding-page">
      <TkPageHeader
        eyebrow={t("onboardingEntry.pageEyebrow")}
        title={t(pricing === "trial" ? "onboardingEntry.title" : "onboardingEntry.titleNoTrial")}
        description={t("onboardingEntry.subtitle")}
        actions={
          isDemo ? (
            <TkBadge tone="warning">{t("onboardingEntry.demoReadOnlyBadge")}</TkBadge>
          ) : pricing === "trial" ? (
            <TkBadge tone="accent">{t("onboardingEntry.trialBadge")}</TkBadge>
          ) : undefined
        }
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
            padding="md"
            className="onboarding-hero-card onboarding-hero-card-primary"
          >
            <div className="onboarding-hero-card-top">
              <TkBadge tone="accent" dot>
                {t("onboardingEntry.primaryPathBadge")}
              </TkBadge>
              <h2>{t("onboardingEntry.connectButton")}</h2>
              <p className="onboarding-hero-desc">{t(pricing === "trial" ? "onboardingEntry.connectPathDesc" : "onboardingEntry.connectPathDescNoTrial")}</p>
            </div>

            <ul className="onboarding-reassurance-list">
              <li>{t("onboardingEntry.reassureOAuth")}</li>
              <li>{t("onboardingEntry.reassureUnbind")}</li>
              <li>{t("onboardingEntry.reassureNoAutoSend")}</li>
            </ul>

            <div className="onboarding-hero-actions">
              <TkButton variant="primary" size="lg" onClick={handleStartConnectShop}>
                {t("onboardingEntry.connectPrimaryCta")}
              </TkButton>
            </div>
          </TkPanel>

          <TkPanel variant="framed" padding="md" className="onboarding-hero-card">
            <div className="onboarding-hero-card-top">
              <TkBadge tone="warning">{t("onboardingEntry.demoPathBadge")}</TkBadge>
              <h2>{t("onboardingEntry.demoPathTitle")}</h2>
              <p className="onboarding-hero-desc">{t("onboardingEntry.demoPathDesc")}</p>
            </div>

            <div className="onboarding-hero-actions">
              <TkButton variant="secondary" size="lg" onClick={() => setDemoModeActive(true)}>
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
                  <TkButton variant="ghost" size="sm" onClick={() => setDemoModeActive(false)}>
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
            <TkPanelBody padding="sm">
              <div className="onboarding-snapshot-content">
                {(loading || snapshot) && (
                  <TkSignalTrace
                    compact
                    state={loading ? "thinking" : "complete"}
                    label={
                      loading
                        ? t("onboardingEntry.diagnosticRunning")
                        : t("onboardingEntry.diagnosticComplete")
                    }
                    progress={
                      progress ? `${progress.completedCount} / ${progress.totalCount}` : undefined
                    }
                  />
                )}

                {loading && !snapshot ? (
                  <div className="onboarding-snapshot-grid">
                    {Array.from({ length: 5 }, (_, idx) => (
                      <TkSkeleton key={idx} variant="metric" />
                    ))}
                  </div>
                ) : snapshot ? (
                  <>
                    <TkAnimatedQueue className="onboarding-snapshot-grid" animateInitial>
                      {(
                        [
                          {
                            key: "products" as DiagnosticSectionKey,
                            label: t("onboardingEntry.snapshotMetricProductsLabel"),
                            value: snapshot.syncedProductCount,
                            detail: t("onboardingEntry.syncedProducts", {
                              count: snapshot.syncedProductCount,
                            }),
                          },
                          {
                            key: "inquiries" as DiagnosticSectionKey,
                            label: t("onboardingEntry.snapshotMetricInquiriesLabel"),
                            value: snapshot.unreadInquiryCount,
                            detail: t("onboardingEntry.unreadInquiries", {
                              count: snapshot.unreadInquiryCount,
                            }),
                          },
                          {
                            key: "samples" as DiagnosticSectionKey,
                            label: t("onboardingEntry.snapshotMetricSamplesLabel"),
                            value: snapshot.pendingSampleCount,
                            detail: t("onboardingEntry.pendingSamples", {
                              count: snapshot.pendingSampleCount,
                            }),
                          },
                          {
                            key: "afterSale" as DiagnosticSectionKey,
                            label: t("onboardingEntry.snapshotMetricAfterSaleLabel"),
                            value: snapshot.pendingAfterSaleCount,
                            detail: t("onboardingEntry.urgentAfterSale", {
                              count: snapshot.pendingAfterSaleCount,
                              urgentCount: snapshot.urgentAfterSaleCount,
                            }),
                          },
                          {
                            key: "badReviews" as DiagnosticSectionKey,
                            label: t("onboardingEntry.snapshotMetricBadReviewsLabel"),
                            value: snapshot.badReviewTotalCount,
                            detail: t("onboardingEntry.totalBadReviews", {
                              count: snapshot.badReviewTotalCount,
                            }),
                          },
                        ] as const
                      ).map((metric, idx) => (
                        <TkAnimatedQueueItem key={metric.key} index={idx}>
                          {!loading || (progress?.sections[metric.key] ?? "ready") !== "pending" ? (
                            <div className="onboarding-snapshot-stat">
                              <span className="onboarding-snapshot-stat-label">{metric.label}</span>
                              <strong className="onboarding-snapshot-stat-value">
                                <TkNumberTicker value={metric.value} />
                              </strong>
                              <span className="onboarding-snapshot-stat-detail">
                                {metric.detail}
                              </span>
                            </div>
                          ) : (
                            <TkSkeleton variant="metric" />
                          )}
                        </TkAnimatedQueueItem>
                      ))}
                    </TkAnimatedQueue>

                    {snapshot.partialErrors.length > 0 && (
                      <TkAlert tone="info">{t("onboardingEntry.snapshotPartialWarning")}</TkAlert>
                    )}

                    <OnboardingLivePreviewCard
                      snapshot={snapshot}
                      isDemo={isDemo}
                      onConnectShop={isDemo ? handleStartConnectShop : undefined}
                    />
                  </>
                ) : null}
              </div>
            </TkPanelBody>
          </TkPanel>

          <section
            className="onboarding-actions-section"
            aria-label={t("onboardingEntry.nextActionsHeading")}
          >
            <h2 className="onboarding-actions-heading">
              {t("onboardingEntry.nextActionsHeading")}
            </h2>
            <div
              className={`onboarding-actions-grid${chatSupported ? " onboarding-actions-grid-3" : ""}`}
            >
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

              {chatSupported && (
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
              )}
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
