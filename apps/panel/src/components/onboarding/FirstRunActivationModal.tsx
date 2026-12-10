import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkField,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalHeader,
  TkPanel,
  TkStepTransition,
} from "../design-system/index.js";
import { useShopDiagnosticSnapshot } from "../../hooks/useShopDiagnosticSnapshot.js";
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
  const { loading, error, snapshot, refresh, isDemo } = useShopDiagnosticSnapshot({
    enabled: isOpen,
  });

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
  const activeSellerType =
    selectedSellerType && availableSellerTypes.includes(selectedSellerType)
      ? selectedSellerType
      : (availableSellerTypes[0] ?? "");

  const matchedApps = platformAppsForOnboardingSelection(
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

  async function handleGenerateAuthLink() {
    if (!selectedPlatformAppId) return;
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
    freePlan: "onboardingEntry.firstRunSubtitleStep1",
    neutral: "onboardingEntry.firstRunSubtitleStep1Neutral",
  }[pricing];
  const headerSubtitle = isStep2
    ? t("onboardingEntry.firstRunSubtitleStep2")
    : t(step1SubtitleKey);

  return (
    <TkModal
      isOpen={isOpen}
      onClose={handleBrowseFirst}
      preventBackdropClose
      preventEscapeClose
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
        {/* Connect, then choose what to set up: the second step comes in from the side. */}
        <TkStepTransition stepKey={isStep2 ? "setup" : "connect"} direction={isStep2 ? 1 : -1}>
          {!isStep2 ? (
            <div className="first-run-step">
              {oauthError && (
                <TkAlert tone="danger" title={t("ecommerce.oauthFailed")}>
                  {oauthError}
                </TkAlert>
              )}

              {!oauthFlow.oauthWaiting ? (
                <div className="first-run-connect-form">
                  <div className="first-run-select-grid">
                    <TkChoiceSelect
                      label={t("ecommerce.addShopModal.platformLabel")}
                      value={activePlatform}
                      onChange={(value) => {
                        setSelectedPlatform(value);
                        setSelectedMarket("");
                        setSelectedSellerType("");
                      }}
                      placeholder={
                        availablePlatforms.length === 0
                          ? t("tiktokShops.noPlatformApps")
                          : t("ecommerce.addShopModal.platformPlaceholder")
                      }
                      options={availablePlatforms.map((platform) => ({
                        value: platform,
                        label: t(`ecommerce.platform.${platform}`, { defaultValue: platform }),
                      }))}
                      disabled={availablePlatforms.length === 0}
                    />

                    <TkChoiceSelect
                      label={t("ecommerce.addShopModal.marketLabel")}
                      value={activeMarket}
                      onChange={(value) => {
                        setSelectedMarket(value);
                        setSelectedSellerType("");
                      }}
                      placeholder={t("ecommerce.addShopModal.marketPlaceholder")}
                      searchable
                      searchPlaceholder={t("ecommerce.addShopModal.marketSearchPlaceholder")}
                      options={availableMarkets.map((market) => ({
                        value: market,
                        label: t(`ecommerce.market.${market}`, { defaultValue: market }),
                      }))}
                      disabled={!activePlatform || availableMarkets.length === 0}
                    />

                    <TkChoiceSelect
                      label={t("ecommerce.addShopModal.sellerTypeLabel")}
                      value={activeSellerType}
                      onChange={(value) => setSelectedSellerType(value)}
                      placeholder={t("ecommerce.addShopModal.sellerTypePlaceholder")}
                      options={availableSellerTypes.map((sellerType) => ({
                        value: sellerType,
                        label: t(`ecommerce.sellerType.${sellerType}`, { defaultValue: sellerType }),
                      }))}
                      disabled={!activeMarket || availableSellerTypes.length === 0}
                    />
                  </div>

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
                      disabled={!selectedPlatformAppId}
                      onClick={() => void handleGenerateAuthLink()}
                    >
                      {t("onboardingEntry.firstRunGenerateAuthLink")}
                    </TkButton>
                    {pricing === "freePlan" && (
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
                      variant="primary"
                      size="sm"
                      onClick={() => void oauthFlow.handleCopyAuthUrl()}
                    >
                      {oauthFlow.linkCopied
                        ? t("onboardingEntry.copied")
                        : t("onboardingEntry.copyAuthLink")}
                    </TkButton>
                    <TkButton
                      variant="secondary"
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
                  <TkAlert tone="warning" title={t("onboardingEntry.step2Label")}>
                    {t("onboardingEntry.browserHint")}
                  </TkAlert>
                  <TkLoadingState size="inline" label={t("onboardingEntry.firstRunWaitingAuth")} />
                </div>
              )}

              <div className="first-run-escape-row">
                <button
                  type="button"
                  className="first-run-escape-link"
                  onClick={() => {
                    oauthFlow.cleanupOAuthWait();
                    setDemoModeActive(true);
                  }}
                >
                  {t("onboardingEntry.firstRunDemoEscape")}
                </button>
              </div>
            </div>
          ) : (
            <div className="first-run-step">
              {!isDemo && pricing === "freePlan" && (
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

              {loading && !snapshot ? (
                <TkLoadingState label={t("onboardingEntry.snapshotLoading")} />
              ) : snapshot ? (
                <div className="first-run-snapshot-strip">
                  <div className="first-run-snapshot-item">
                    <span>{t("onboardingEntry.snapshotMetricProductsLabel")}</span>
                    <strong>{snapshot.syncedProductCount}</strong>
                  </div>
                  <div className="first-run-snapshot-item">
                    <span>{t("onboardingEntry.snapshotMetricInquiriesLabel")}</span>
                    <strong>{snapshot.unreadInquiryCount}</strong>
                  </div>
                  <div className="first-run-snapshot-item">
                    <span>{t("onboardingEntry.snapshotMetricSamplesLabel")}</span>
                    <strong>{snapshot.pendingSampleCount}</strong>
                  </div>
                  <div className="first-run-snapshot-item">
                    <span>{t("onboardingEntry.snapshotMetricAfterSaleLabel")}</span>
                    <strong>{snapshot.pendingAfterSaleCount}</strong>
                  </div>
                  <div className="first-run-snapshot-item">
                    <span>{t("onboardingEntry.snapshotMetricBadReviewsLabel")}</span>
                    <strong>{snapshot.badReviewTotalCount}</strong>
                  </div>
                </div>
              ) : null}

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
