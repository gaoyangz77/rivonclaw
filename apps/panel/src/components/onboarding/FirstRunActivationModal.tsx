import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { Headset, Users } from "lucide-react";
import {
  TkActionCard,
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkCluster,
  TkField,
  TkFormGroup,
  TkFormRow,
  TkFormStack,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkModalSteps,
  TkPersonaNote,
  TkStack,
  TkStepTransition,
  TkText,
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
import { useOptionalToast } from "../Toast.js";
import {
  onboardingMarkets,
  onboardingPlatforms,
  onboardingSellerTypes,
} from "../../lib/shop-onboarding-options.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { onboardingPricingWording } from "../../lib/onboarding-pricing-wording.js";
import {
  CrossBorderAccountTypeGuide,
  needsCrossBorderAccountTypeGuide,
} from "../ecommerce/CrossBorderAccountTypeGuide.js";
import { OnboardingGoalPicker } from "./OnboardingGoalPicker.js";
import { ONBOARDING_PERSONAS, onboardingPersona } from "./onboarding-catalog.js";
import { ReassuranceList } from "./ReassuranceList.js";
import { ShopSnapshot } from "./ShopSnapshot.js";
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

  const toast = useOptionalToast();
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

  const canConnect = Boolean(activePlatform && activeMarket && activeSellerType);
  const showCrossBorderGuide = needsCrossBorderAccountTypeGuide(
    activePlatform,
    activeMarket,
    activeSellerType,
  );

  /** Leaving the dialog is a pause, not an exit: say where the guide and the tryout stay. */
  function showComeBackNotice(withShortcut: boolean) {
    toast?.showToast(t("onboardingHub.firstRun.laterTitle"), {
      type: "ai",
      description: t("onboardingHub.firstRun.laterBody"),
      action: withShortcut
        ? { label: t("onboardingHub.firstRun.openHubCta"), onClick: () => onNavigate("/onboarding") }
        : undefined,
      durationMs: 9000,
    });
  }

  function handleBrowseFirst() {
    oauthFlow.cleanupOAuthWait();
    setFirstRunModalDismissed(true);
    onRequestClose();
    showComeBackNotice(true);
  }

  function handleTryoutFirst() {
    oauthFlow.cleanupOAuthWait();
    setFirstRunModalDismissed(true);
    onRequestClose();
    onNavigate("/onboarding");
    showComeBackNotice(false);
  }

  async function handleGenerateAuthLink() {
    if (!canConnect) return;
    setOauthError(null);
    try {
      await oauthFlow.initiateOAuth(
        {
          kind: "connect",
          market: activeMarket as GQL.PlatformMarket,
          sellerType: activeSellerType as GQL.PlatformSellerType,
        },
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
  const activationSteps = [
    { id: "connect", label: t("onboardingEntry.firstRunStepConnect") },
    { id: "setup", label: t("onboardingEntry.firstRunStepSetup") },
  ];
  const jiang = onboardingPersona("jiang");
  const goalPersona =
    ONBOARDING_PERSONAS.find((persona) => persona.goal === onboardingState.selectedGoal) ?? jiang;
  const tryoutButton = (
    <TkButton variant="secondary" size="sm" onClick={handleTryoutFirst} data-testid="first-run-tryout">
      {t("onboardingHub.firstRun.tryoutCta")}
    </TkButton>
  );
  const setupCards = [
    {
      target: "affiliate" as const,
      node: (
        <TkActionCard
          key="affiliate"
          headingLevel={4}
          icon={<Users size={18} aria-hidden="true" />}
          emphasis={onboardingState.selectedGoal === "affiliate" ? "primary" : undefined}
          title={t("onboardingEntry.firstRunSetupAffiliateTitle")}
          description={t("onboardingEntry.firstRunSetupAffiliateDesc")}
        >
          <TkButton
            variant={onboardingState.selectedGoal === "affiliate" ? "primary" : "secondary"}
            size="sm"
            onClick={() => handleLaunchSetup("affiliate", "/commerce/affiliate/campaigns")}
          >
            {t("onboardingEntry.firstRunSetupAffiliateCta")}
          </TkButton>
        </TkActionCard>
      ),
    },
    {
      target: "cs" as const,
      node: (
        <TkActionCard
          key="cs"
          headingLevel={4}
          icon={<Headset size={18} aria-hidden="true" />}
          emphasis={onboardingState.selectedGoal === "cs" ? "primary" : undefined}
          title={t("onboardingEntry.firstRunSetupCsTitle")}
          description={t("onboardingEntry.firstRunSetupCsDesc")}
        >
          <TkButton
            variant={onboardingState.selectedGoal === "cs" ? "primary" : "secondary"}
            size="sm"
            onClick={() => handleLaunchSetup("cs", "/commerce/customer-service/conversations")}
          >
            {t("onboardingEntry.firstRunSetupCsCta")}
          </TkButton>
        </TkActionCard>
      ),
    },
  ].sort(
    (a, b) =>
      Number(b.target === onboardingState.selectedGoal) -
      Number(a.target === onboardingState.selectedGoal),
  );
  const demoEscapeLink = (
    <TkButton
      variant="link"
      size="sm"
      onClick={() => {
        oauthFlow.cleanupOAuthWait();
        setDemoModeActive(true);
      }}
    >
      {t("onboardingEntry.firstRunDemoEscape")}
    </TkButton>
  );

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
        meta={
          !isStep2 && pricing === "freePlan" ? (
            <TkBadge tone="accent">{t("onboardingEntry.trialBadge")}</TkBadge>
          ) : undefined
        }
        actions={
          <TkButton variant="link" size="sm" onClick={handleBrowseFirst}>
            {t("onboardingEntry.firstRunBrowseFirst")}
          </TkButton>
        }
      />
      <TkModalSteps
        label={t("onboardingEntry.firstRunStepsLabel")}
        steps={activationSteps}
        current={isStep2 ? "setup" : "connect"}
      />

      <TkModalBody scroll>
        {/* Connect, then choose what to set up: the second step comes in from the side. */}
        <TkStepTransition stepKey={isStep2 ? "setup" : "connect"} direction={isStep2 ? 1 : -1}>
          {!isStep2 ? (
            <TkFormStack>
              {oauthError && (
                <TkAlert tone="danger" title={t("ecommerce.oauthFailed")}>
                  {oauthError}
                </TkAlert>
              )}

              {!oauthFlow.oauthWaiting ? (
                <>
                  <TkPersonaNote
                    src={jiang.portrait}
                    name={`${t(jiang.nameKey)} · ${t(jiang.titleKey)}`}
                    action={tryoutButton}
                    data-testid="first-run-welcome"
                  >
                    {t("onboardingHub.firstRun.welcome")}
                  </TkPersonaNote>
                  <TkFormRow columns={3}>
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
                      width="md"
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
                      width="md"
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
                      width="md"
                    />
                  </TkFormRow>

                  <ReassuranceList />
                </>
              ) : (
                <>
                  <div className="tk-v1-form-action-row">
                    <TkField
                      label={t("onboardingEntry.step1Label")}
                      value={oauthFlow.oauthAuthUrl ?? ""}
                      readOnly
                    />
                    <TkButton variant="secondary" onClick={() => void oauthFlow.handleCopyAuthUrl()}>
                      {oauthFlow.linkCopied
                        ? t("onboardingEntry.copied")
                        : t("onboardingEntry.copyAuthLink")}
                    </TkButton>
                  </div>
                  {showCrossBorderGuide && <CrossBorderAccountTypeGuide />}
                  <TkAlert tone="warning" title={t("onboardingEntry.step2Label")}>
                    {t("onboardingEntry.browserHint")}
                  </TkAlert>
                  <div>{demoEscapeLink}</div>
                </>
              )}
            </TkFormStack>
          ) : (
            <TkStack gap="md">
              {!isDemo && pricing === "freePlan" && (
                <TkCluster>
                  <TkBadge tone="success" dot>
                    {t("onboardingAssistant.trialAutoActiveBadge")}
                  </TkBadge>
                  <TkText tone="muted" size="supporting">
                    {t("onboardingAssistant.trialAutoNote")}
                  </TkText>
                </TkCluster>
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
                <TkFormGroup
                  headingLevel={3}
                  divider={false}
                  title={t("onboardingEntry.snapshotTitle")}
                  description={t("onboardingEntry.snapshotShopConnected", {
                    shopName: snapshot.shopName,
                    region: snapshot.region,
                  })}
                  actions={
                    <TkButton variant="link" size="sm" onClick={() => void refresh()}>
                      {t("onboardingEntry.refreshSnapshot")}
                    </TkButton>
                  }
                >
                  <ShopSnapshot snapshot={snapshot} variant="compact" />
                </TkFormGroup>
              ) : null}

              <OnboardingGoalPicker variant="segmented" />
              <TkPersonaNote
                src={goalPersona.portrait}
                name={`${t(goalPersona.nameKey)} · ${t(goalPersona.titleKey)}`}
                action={tryoutButton}
              >
                {t(goalPersona.summaryKey)}
              </TkPersonaNote>

              <div className="first-run-setup-grid">{setupCards.map((card) => card.node)}</div>
              <TkText tone="muted" size="supporting">
                {t("onboardingEntry.firstRunChooseLaterHint")}
              </TkText>
            </TkStack>
          )}
        </TkStepTransition>
      </TkModalBody>

      {!isStep2 &&
        (!oauthFlow.oauthWaiting ? (
          <TkModalFooter
            start={demoEscapeLink}
            primary={
              <TkButton
                variant="primary"
                size="lg"
                loading={oauthFlow.oauthLoading}
                disabled={!canConnect}
                onClick={() => void handleGenerateAuthLink()}
              >
                {t("onboardingEntry.firstRunGenerateAuthLink")}
              </TkButton>
            }
          />
        ) : (
          <TkModalFooter
            start={<TkLoadingState size="inline" label={t("onboardingEntry.firstRunWaitingAuth")} />}
            actions={
              <TkButton variant="secondary" onClick={() => oauthFlow.openAuthUrl()}>
                {t("onboardingEntry.firstRunOpenAuthBrowser")}
              </TkButton>
            }
            cancel={
              <TkButton variant="ghost" onClick={() => oauthFlow.cleanupOAuthWait()}>
                {t("onboardingEntry.firstRunResetAuth")}
              </TkButton>
            }
          />
        ))}
    </TkModal>
  );
});
