import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { Check, Copy } from "lucide-react";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkAnimatedQueue,
  TkAnimatedQueueItem,
  TkBadge,
  TkButton,
  TkChoiceCards,
  TkCollapsible,
  TkField,
  TkModal,
  TkModalBody,
  TkModalHeader,
  TkPanel,
  TkSegmented,
  TkSelect,
  TkSignalTrace,
  TkSkeleton,
  TkStepTransition,
} from "../design-system/index.js";
import {
  useShopDiagnosticSnapshot,
  type DiagnosticSectionKey,
} from "../../hooks/useShopDiagnosticSnapshot.js";
import { useShopOAuthFlow } from "../../hooks/useShopOAuthFlow.js";
import {
  DEMO_STORE_FIXTURE,
  completeOnboardingMilestone,
  requestOnboardingWizard,
  setDemoModeActive,
  setFirstRunModalDismissed,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import {
  onboardingMarkets,
  onboardingPlatforms,
  onboardingSellerTypes,
  platformAppsForOnboardingSelection,
} from "../../lib/shop-onboarding-options.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { onboardingPricingWording } from "../../lib/onboarding-pricing-wording.js";
import { OnboardingLivePreviewCard } from "./OnboardingLivePreviewCard.js";
import "./FirstRunActivationModal.css";

interface FirstRunActivationModalProps {
  isOpen: boolean;
  onRequestClose: () => void;
  onNavigate: (path: string) => void;
}

export const FirstRunActivationModal = observer(function FirstRunActivationModal({
  isOpen,
  onRequestClose,
  onNavigate,
}: FirstRunActivationModalProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboardingState = useOnboardingState();
  const shops = entityStore.shops ?? [];
  const platformApps = entityStore.platformApps ?? [];

  const oauthFlow = useShopOAuthFlow();
  const { loading, error, snapshot, progress, refresh, isDemo } = useShopDiagnosticSnapshot();

  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [selectedMarket, setSelectedMarket] = useState("");
  const [selectedSellerType, setSelectedSellerType] = useState("");
  const [oauthError, setOauthError] = useState<string | null>(null);

  const isStep2 = shops.length > 0 || onboardingState.demoModeActive;

  useEffect(() => {
    if (!isOpen) return;
    if (entityStore.currentUser && platformApps.length === 0) {
      void entityStore.fetchPlatformApps().catch(() => {});
    }
  }, [isOpen, entityStore, platformApps.length]);

  // Demo mode shows the second step, but only a real shop counts as connected.
  const hasRealShop = shops.length > 0;
  useEffect(() => {
    if (isOpen && hasRealShop) {
      completeOnboardingMilestone("shopConnectedAndDiagnosed");
    }
  }, [isOpen, hasRealShop]);

  const availablePlatforms = onboardingPlatforms(platformApps);
  const preferredPlatform = availablePlatforms.includes(GQL.PlatformType.TiktokShop)
    ? GQL.PlatformType.TiktokShop
    : (availablePlatforms[0] ?? "");
  const activePlatform =
    selectedPlatform && availablePlatforms.includes(selectedPlatform)
      ? selectedPlatform
      : preferredPlatform;

  const availableMarkets = onboardingMarkets(platformApps, activePlatform);
  const preferredMarket = availableMarkets.includes(GQL.PlatformMarket.Us)
    ? GQL.PlatformMarket.Us
    : (availableMarkets[0] ?? "");
  const activeMarket =
    selectedMarket && availableMarkets.includes(selectedMarket) ? selectedMarket : preferredMarket;

  const availableSellerTypes = onboardingSellerTypes(platformApps, activePlatform, activeMarket);
  const isUsMarket = activeMarket === GQL.PlatformMarket.Us;
  const activeSellerType =
    selectedSellerType &&
    (availableSellerTypes.includes(selectedSellerType) ||
      (isUsMarket && selectedSellerType === GQL.PlatformSellerType.CrossBorder))
      ? selectedSellerType
      : (availableSellerTypes[0] ?? "");

  // Product boundary: US Cross-Border (POP) is not supported yet; US Local is supported.
  const isUsCrossBorderBlocked =
    isUsMarket && activeSellerType === GQL.PlatformSellerType.CrossBorder;

  const matchedApps = isUsCrossBorderBlocked
    ? []
    : platformAppsForOnboardingSelection(
        platformApps,
        activePlatform,
        activeMarket,
        activeSellerType,
      );
  const selectedPlatformAppId = matchedApps.length === 1 ? matchedApps[0]!.id : "";

  function handleBrowseFirst() {
    oauthFlow.cleanupOAuthWait();
    setFirstRunModalDismissed(true);
    onRequestClose();
  }

  function handleEnterDemoMode() {
    oauthFlow.cleanupOAuthWait();
    setDemoModeActive(true);
  }

  async function handleGenerateAuthLink() {
    if (!selectedPlatformAppId || isUsCrossBorderBlocked) return;
    setOauthError(null);
    try {
      await oauthFlow.initiateOAuth(
        selectedPlatformAppId,
        async () => {
          setDemoModeActive(false);
          completeOnboardingMilestone("shopConnectedAndDiagnosed");
          await refresh();
        },
        (err) => {
          setOauthError(err instanceof Error ? err.message : t("ecommerce.oauthFailed"));
        },
      );
    } catch {
      // Handled via oauthError state
    }
  }

  function handleLaunchSetup(target: "affiliate" | "cs", path: string) {
    requestOnboardingWizard(target);
    setFirstRunModalDismissed(true);
    onRequestClose();
    onNavigate(path);
  }

  const headerTitle = isStep2
    ? t("onboardingEntry.firstRunTitleStep2")
    : t("onboardingEntry.firstRunTitleStep1");
  const pricing = onboardingPricingWording(entityStore.copilotPlan.enabled);
  const step1SubtitleKey = {
    trial: "onboardingEntry.firstRunSubtitleStep1",
    creditPlans: "onboardingEntry.firstRunSubtitleStep1CreditPlans",
    neutral: "onboardingEntry.firstRunSubtitleStep1Neutral",
  }[pricing];
  const headerSubtitle = isStep2
    ? t("onboardingEntry.firstRunSubtitleStep2")
    : t(step1SubtitleKey);

  const sectionStatus = (key: DiagnosticSectionKey) => progress?.sections[key] ?? "ready";
  const showStreamingMetric = (key: DiagnosticSectionKey) =>
    Boolean(snapshot) && (!loading || sectionStatus(key) !== "pending");

  const diagnosticItems: ReadonlyArray<{
    key: DiagnosticSectionKey;
    label: string;
    value: number;
  }> = snapshot
    ? [
        {
          key: "products",
          label: t("onboardingEntry.snapshotMetricProductsLabel"),
          value: snapshot.syncedProductCount,
        },
        {
          key: "inquiries",
          label: t("onboardingEntry.snapshotMetricInquiriesLabel"),
          value: snapshot.unreadInquiryCount,
        },
        {
          key: "samples",
          label: t("onboardingEntry.snapshotMetricSamplesLabel"),
          value: snapshot.pendingSampleCount,
        },
        {
          key: "afterSale",
          label: t("onboardingEntry.snapshotMetricAfterSaleLabel"),
          value: snapshot.pendingAfterSaleCount,
        },
        {
          key: "badReviews",
          label: t("onboardingEntry.snapshotMetricBadReviewsLabel"),
          value: snapshot.badReviewTotalCount,
        },
      ]
    : [];

  return (
    <TkModal
      isOpen={isOpen}
      onClose={() => {}}
      preventBackdropClose
      hideHeader
      size="lg"
      padding="none"
      title={headerTitle}
      className="first-run-modal"
    >
      <TkModalHeader
        eyebrow={t("onboardingEntry.firstRunEyebrow")}
        title={headerTitle}
        description={headerSubtitle}
        actions={
          <button
            type="button"
            className="first-run-browse-link"
            onClick={handleBrowseFirst}
          >
            {t("onboardingEntry.firstRunBrowseFirst")}
          </button>
        }
      />

      <TkModalBody scroll>
        <TkStepTransition stepKey={isStep2 ? "step-2" : "step-1"} direction={isStep2 ? 1 : -1}>
          {!isStep2 ? (
            <div className="first-run-step">
              {oauthError && (
                <TkAlert tone="danger" title={t("ecommerce.oauthFailed")}>
                  {oauthError}
                </TkAlert>
              )}

              {!oauthFlow.oauthWaiting ? (
                <div className="first-run-connect-form">
                  {availablePlatforms.length > 1 && (
                    <TkSegmented
                      label={t("ecommerce.addShopModal.platformLabel")}
                      size="sm"
                      value={activePlatform}
                      onChange={(platform) => {
                        setSelectedPlatform(platform);
                        setSelectedMarket("");
                        setSelectedSellerType("");
                      }}
                      items={availablePlatforms.map((platform) => ({
                        id: platform,
                        label: t(`ecommerce.platform.${platform}`, { defaultValue: platform }),
                      }))}
                    />
                  )}

                  {availableMarkets.length > 0 ? (
                    <TkChoiceCards
                      label={t("ecommerce.addShopModal.marketLabel")}
                      value={activeMarket}
                      onChange={(market) => {
                        setSelectedMarket(market);
                        setSelectedSellerType("");
                      }}
                      options={availableMarkets.map((market) => ({
                        value: market,
                        title: t(`ecommerce.market.${market}`, { defaultValue: market }),
                        description:
                          market === GQL.PlatformMarket.Us
                            ? t("onboardingEntry.usLocalCardDesc")
                            : t(`ecommerce.platform.${activePlatform}`, {
                                defaultValue: activePlatform,
                              }),
                      }))}
                    />
                  ) : (
                    <TkSelect
                      label={t("ecommerce.addShopModal.platformLabel")}
                      value=""
                      disabled
                    >
                      <option value="">{t("tiktokShops.noPlatformApps")}</option>
                    </TkSelect>
                  )}

                  {isUsMarket ? (
                    <TkChoiceCards
                      label={t("ecommerce.addShopModal.sellerTypeLabel")}
                      value={activeSellerType}
                      onChange={setSelectedSellerType}
                      options={[
                        {
                          value: GQL.PlatformSellerType.Local,
                          title: t(`ecommerce.sellerType.${GQL.PlatformSellerType.Local}`, {
                            defaultValue: "US Local",
                          }),
                          description: t("onboardingEntry.usLocalCardDesc"),
                        },
                        {
                          value: GQL.PlatformSellerType.CrossBorder,
                          title: t(`ecommerce.sellerType.${GQL.PlatformSellerType.CrossBorder}`, {
                            defaultValue: "US Cross-Border (POP)",
                          }),
                          description: t("onboardingEntry.usCrossBorderCardDesc"),
                        },
                      ]}
                    />
                  ) : availableSellerTypes.length > 1 ? (
                    <TkChoiceCards
                      label={t("ecommerce.addShopModal.sellerTypeLabel")}
                      value={activeSellerType}
                      onChange={setSelectedSellerType}
                      options={availableSellerTypes.map((sellerType) => ({
                        value: sellerType,
                        title: t(`ecommerce.sellerType.${sellerType}`, {
                          defaultValue: sellerType,
                        }),
                        description: t(`ecommerce.market.${activeMarket}`, {
                          defaultValue: activeMarket,
                        }),
                      }))}
                    />
                  ) : null}

                  <TkCollapsible open={isUsCrossBorderBlocked}>
                    <TkAlert
                      tone="warning"
                      title={t("onboardingEntry.usCrossBorderUnsupportedTitle")}
                      actions={
                        <TkButton variant="secondary" size="sm" onClick={handleEnterDemoMode}>
                          {t("onboardingEntry.usCrossBorderTryDemo")}
                        </TkButton>
                      }
                    >
                      {t("onboardingEntry.usCrossBorderUnsupportedDesc")}
                    </TkAlert>
                  </TkCollapsible>

                  <ul className="first-run-reassurance">
                    <li>{t("onboardingEntry.reassureOAuth")}</li>
                    <li>{t("onboardingEntry.reassureUnbind")}</li>
                    <li>{t("onboardingEntry.reassureNoAutoSend")}</li>
                  </ul>

                  <div className="first-run-primary-row">
                    <TkButton
                      variant="primary"
                      size="lg"
                      loading={oauthFlow.oauthLoading}
                      disabled={!selectedPlatformAppId || isUsCrossBorderBlocked}
                      onClick={() => void handleGenerateAuthLink()}
                    >
                      {t("onboardingEntry.firstRunGenerateAuthLink")}
                    </TkButton>
                    {pricing === "trial" && (
                      <TkBadge tone="accent">{t("onboardingEntry.trialBadge")}</TkBadge>
                    )}
                  </div>
                </div>
              ) : (
                <div className="first-run-oauth-waiting">
                  <TkField
                    label={t("onboardingEntry.step1Label")}
                    value={oauthFlow.oauthAuthUrl ?? ""}
                    readOnly
                  />
                  <div className="first-run-oauth-actions">
                    <TkButton
                      variant="secondary"
                      size="sm"
                      leadingIcon={
                        oauthFlow.linkCopied ? (
                          <Check size={14} strokeWidth={2.25} />
                        ) : (
                          <Copy size={14} strokeWidth={1.75} />
                        )
                      }
                      onClick={() => void oauthFlow.handleCopyAuthUrl()}
                    >
                      {oauthFlow.linkCopied
                        ? t("onboardingEntry.copied")
                        : t("onboardingEntry.copyAuthLink")}
                    </TkButton>
                    <TkButton
                      variant="primary"
                      size="sm"
                      onClick={() => oauthFlow.openAuthUrl()}
                    >
                      {t("onboardingEntry.firstRunOpenAuthBrowser")}
                    </TkButton>
                    <TkButton
                      variant="ghost"
                      size="sm"
                      onClick={() => oauthFlow.cleanupOAuthWait()}
                    >
                      {t("onboardingEntry.firstRunResetAuth")}
                    </TkButton>
                  </div>
                  <p className="first-run-browser-hint">{t("onboardingEntry.browserHint")}</p>
                  <TkSignalTrace
                    compact
                    state="thinking"
                    label={t("onboardingEntry.firstRunWaitingAuth")}
                    detail={t("onboardingEntry.oauthAutoDetectHint")}
                  />
                </div>
              )}

              <div className="first-run-escape-row">
                <button
                  type="button"
                  className="first-run-escape-link"
                  onClick={handleEnterDemoMode}
                >
                  {t("onboardingEntry.firstRunDemoEscape")}
                </button>
              </div>
            </div>
          ) : (
            <div className="first-run-step">
              {!isDemo && pricing === "trial" && (
                <div className="first-run-primary-row">
                  <TkBadge tone="success" dot>
                    {t("onboardingAssistant.trialAutoActiveBadge")}
                  </TkBadge>
                  <span className="first-run-browser-hint">
                    {t("onboardingAssistant.trialAutoNote")}
                  </span>
                </div>
              )}

              {isDemo && (
                <TkAlert
                  tone="warning"
                  title={t("onboardingEntry.demoBannerTitle", {
                    shopName: snapshot?.shopName ?? DEMO_STORE_FIXTURE.shopName,
                  })}
                  actions={
                    <TkButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setDemoModeActive(false)}
                    >
                      {t("onboardingEntry.firstRunBackToConnect")}
                    </TkButton>
                  }
                >
                  <TkBadge tone="warning">{t("onboardingEntry.demoReadOnlyBadge")}</TkBadge>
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
                <div className="first-run-snapshot-strip">
                  {Array.from({ length: 5 }, (_, idx) => (
                    <TkSkeleton key={idx} variant="metric" />
                  ))}
                </div>
              ) : snapshot ? (
                <TkAnimatedQueue className="first-run-snapshot-strip" animateInitial>
                  {diagnosticItems.map((item, idx) => (
                    <TkAnimatedQueueItem key={item.key} index={idx}>
                      {showStreamingMetric(item.key) ? (
                        <div className="first-run-snapshot-item">
                          <span>{item.label}</span>
                          <strong>{item.value}</strong>
                        </div>
                      ) : (
                        <TkSkeleton variant="metric" />
                      )}
                    </TkAnimatedQueueItem>
                  ))}
                </TkAnimatedQueue>
              ) : null}

              {snapshot && <OnboardingLivePreviewCard snapshot={snapshot} isDemo={isDemo} />}

              <div className="first-run-setup-grid">
                <TkPanel variant="raised" padding="md" className="first-run-setup-card">
                  <div className="first-run-setup-copy">
                    <h3>{t("onboardingEntry.firstRunSetupAffiliateTitle")}</h3>
                    <p>{t("onboardingEntry.firstRunSetupAffiliateDesc")}</p>
                  </div>
                  <TkButton
                    variant="primary"
                    onClick={() => handleLaunchSetup("affiliate", "/commerce/affiliate/campaigns")}
                  >
                    {t("onboardingEntry.firstRunSetupAffiliateCta")}
                  </TkButton>
                </TkPanel>

                <TkPanel variant="raised" padding="md" className="first-run-setup-card">
                  <div className="first-run-setup-copy">
                    <h3>{t("onboardingEntry.firstRunSetupCsTitle")}</h3>
                    <p>{t("onboardingEntry.firstRunSetupCsDesc")}</p>
                  </div>
                  <TkButton
                    variant="primary"
                    onClick={() =>
                      handleLaunchSetup("cs", "/commerce/customer-service/conversations")
                    }
                  >
                    {t("onboardingEntry.firstRunSetupCsCta")}
                  </TkButton>
                </TkPanel>
              </div>
              <p className="first-run-browser-hint">{t("onboardingEntry.firstRunChooseLaterHint")}</p>
            </div>
          )}
        </TkStepTransition>
      </TkModalBody>
    </TkModal>
  );
});
