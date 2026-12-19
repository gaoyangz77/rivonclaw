import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { ConnectShopModal } from "../../components/ecommerce/ConnectShopModal.js";
import { OnboardingGoalPicker } from "../../components/onboarding/OnboardingGoalPicker.js";
import {
  MILESTONE_PERSONA,
  onboardingPersona,
} from "../../components/onboarding/onboarding-catalog.js";
import { ReassuranceList } from "../../components/onboarding/ReassuranceList.js";
import { ShopSnapshot } from "../../components/onboarding/ShopSnapshot.js";
import { Headset, ShoppingBag, Sparkles, Store, Users } from "lucide-react";
import {
  TkActionCard,
  TkAlert,
  TkBadge,
  TkButton,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPersonaBadge,
  TkSection,
  TkStack,
} from "../../components/design-system/index.js";
import { useShopDiagnosticSnapshot } from "../../hooks/useShopDiagnosticSnapshot.js";
import { useShopOAuthFlow } from "../../hooks/useShopOAuthFlow.js";
import { getHost, hostSupports } from "../../host/index.js";
import {
  DEMO_STORE_FIXTURE,
  completeOnboardingMilestone,
  requestOnboardingWizard,
  resolveEffectiveMilestones,
  setDemoModeActive,
  setOnboardingGoal,
  useOnboardingState,
  type OnboardingGoal,
  type OnboardingMilestoneKey,
} from "../../lib/onboarding-state.js";
import type { ShopConnectSelection } from "../../lib/shop-authorization-target.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { onboardingPricingWording } from "../../lib/onboarding-pricing-wording.js";
import { OnboardingCapabilityAtlas } from "./OnboardingCapabilityAtlas.js";
import { OnboardingTryoutSandbox } from "./OnboardingTryoutSandbox.js";
import "./OnboardingPage.css";

/** The goal each next-step card serves; the chosen goal's card comes first and is emphasized. */
const NEXT_STEP_GOAL: Record<"affiliate" | "cs" | "chat", OnboardingGoal> = {
  affiliate: "affiliate",
  cs: "cs",
  chat: "ops",
};

export const OnboardingPage = observer(function OnboardingPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboardingState = useOnboardingState();
  const user = entityStore.currentUser;
  const pricing = onboardingPricingWording(entityStore.copilotPlan.enabled);
  const shops = entityStore.shops ?? [];
  const platformApps = entityStore.platformApps ?? [];

  const oauthFlow = useShopOAuthFlow();
  const { loading, error, snapshot, refresh, isDemo } = useShopDiagnosticSnapshot();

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

  async function handleConnectShop({ market, sellerType }: ShopConnectSelection) {
    setOauthError(null);
    try {
      await oauthFlow.initiateOAuth(
        { kind: "connect", market, sellerType },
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
    // The demo store has no shop the assistant could look up: Vera's tryout covers this step.
    if (onboardingState.demoModeActive && !hasRealShop) {
      setOnboardingGoal("ops");
      document.getElementById("onboarding-tryout")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    requestOnboardingWizard("chat-diagnosis");
    openPanelRoute("/");
  }

  const effectiveMilestones = resolveEffectiveMilestones(onboardingState, {
    shopCount: shops.length,
    hasAnyCsEnabled: shops.some((shop) => Boolean(shop.services?.customerService?.enabled)),
  });

  function personaBody(milestone: OnboardingMilestoneKey) {
    const persona = onboardingPersona(MILESTONE_PERSONA[milestone]);
    return (
      <TkPersonaBadge src={persona.portrait} name={t(persona.nameKey)} title={t(persona.titleKey)} size="sm" />
    );
  }

  const goal = onboardingState.selectedGoal;
  const nextStepCards = [
    {
      id: "affiliate" as const,
      node: (
        <TkActionCard
          key="affiliate"
          icon={<Users size={18} aria-hidden="true" />}
          state={onboardingState.milestones.affiliateQuickstartDone ? "done" : undefined}
          emphasis={goal === NEXT_STEP_GOAL.affiliate ? "primary" : undefined}
          title={t("onboardingEntry.nextAffiliateTitle")}
          description={t("onboardingEntry.nextAffiliateDesc")}
          body={personaBody("affiliateQuickstartDone")}
          status={
            <TkBadge tone={onboardingState.milestones.affiliateQuickstartDone ? "success" : "accent"}>
              {onboardingState.milestones.affiliateQuickstartDone
                ? t("onboardingEntry.doneTag")
                : t("onboardingEntry.actionTag")}
            </TkBadge>
          }
        >
          <TkButton
            variant={goal === NEXT_STEP_GOAL.affiliate ? "primary" : "secondary"}
            onClick={handleLaunchAffiliateWizard}
          >
            {t("onboardingEntry.nextAffiliateButton")}
          </TkButton>
        </TkActionCard>
      ),
    },
    {
      id: "cs" as const,
      node: (
        <TkActionCard
          key="cs"
          icon={<Headset size={18} aria-hidden="true" />}
          state={onboardingState.milestones.csQuickstartDone ? "done" : undefined}
          emphasis={goal === NEXT_STEP_GOAL.cs ? "primary" : undefined}
          title={t("onboardingEntry.nextCsTitle")}
          description={t("onboardingEntry.nextCsDesc")}
          body={personaBody("csQuickstartDone")}
          status={
            <TkBadge tone={onboardingState.milestones.csQuickstartDone ? "success" : "accent"}>
              {onboardingState.milestones.csQuickstartDone
                ? t("onboardingEntry.doneTag")
                : t("onboardingEntry.actionTag")}
            </TkBadge>
          }
        >
          <TkButton
            variant={goal === NEXT_STEP_GOAL.cs ? "primary" : "secondary"}
            onClick={handleLaunchCsWizard}
          >
            {t("onboardingEntry.nextCsButton")}
          </TkButton>
        </TkActionCard>
      ),
    },
    ...(chatSupported
      ? [
          {
            id: "chat" as const,
            node: (
              <TkActionCard
                key="chat"
                icon={<Sparkles size={18} aria-hidden="true" />}
                state={onboardingState.milestones.chatDiagnosisDone ? "done" : undefined}
                emphasis={goal === NEXT_STEP_GOAL.chat ? "primary" : undefined}
                title={t("onboardingEntry.nextChatTitle")}
                description={t("onboardingEntry.nextChatDesc")}
                body={personaBody("chatDiagnosisDone")}
                status={
                  <TkBadge tone={onboardingState.milestones.chatDiagnosisDone ? "success" : "info"}>
                    {onboardingState.milestones.chatDiagnosisDone
                      ? t("onboardingEntry.doneTag")
                      : t("onboardingEntry.actionTag")}
                  </TkBadge>
                }
              >
                <TkButton
                  variant={goal === NEXT_STEP_GOAL.chat ? "primary" : "secondary"}
                  onClick={handleLaunchChatDiagnosis}
                >
                  {t("onboardingEntry.nextChatButton")}
                </TkButton>
              </TkActionCard>
            ),
          },
        ]
      : []),
  ].sort((a, b) => Number(NEXT_STEP_GOAL[b.id] === goal) - Number(NEXT_STEP_GOAL[a.id] === goal));

  return (
    <TkPageFrame>
      <TkPageHeader
        eyebrow={t("onboardingEntry.pageEyebrow")}
        title={t(pricing === "freePlan" ? "onboardingEntry.title" : "onboardingEntry.titleNoTrial")}
        description={t("onboardingEntry.subtitle")}
        actions={
          isDemo ? (
            <TkBadge tone="warning">{t("onboardingEntry.demoReadOnlyBadge")}</TkBadge>
          ) : pricing === "freePlan" ? (
            <TkBadge tone="accent">{t("onboardingEntry.trialBadge")}</TkBadge>
          ) : undefined
        }
      />

      {oauthError && (
        <TkAlert tone="danger" title={t("ecommerce.oauthFailed")}>
          {oauthError}
        </TkAlert>
      )}

      <TkPanel variant="framed" padding="none" data-testid="onboarding-team-panel">
        <TkPanelHeader
          headingLevel={2}
          eyebrow={t("onboardingHub.team.eyebrow")}
          title={t("onboardingHub.team.title")}
          description={t("onboardingHub.team.goalLabel")}
        />
        <TkPanelBody padding="sm">
          <OnboardingGoalPicker />
        </TkPanelBody>
      </TkPanel>

      <OnboardingTryoutSandbox hasRealShop={hasRealShop} />

      {!isStoreReady ? (
        <div className="onboarding-hero-grid">
          <TkActionCard
            emphasis="primary"
            icon={<Store size={18} aria-hidden="true" />}
            title={t("onboardingEntry.connectButton")}
            description={t(
              pricing === "freePlan"
                ? "onboardingEntry.connectPathDesc"
                : "onboardingEntry.connectPathDescNoTrial",
            )}
            status={
              <TkBadge tone="accent" dot>
                {t("onboardingEntry.primaryPathBadge")}
              </TkBadge>
            }
            body={<ReassuranceList />}
          >
            <TkButton variant="primary" size="lg" onClick={handleStartConnectShop}>
              {t("onboardingEntry.connectPrimaryCta")}
            </TkButton>
          </TkActionCard>

          <TkActionCard
            icon={<ShoppingBag size={18} aria-hidden="true" />}
            title={t("onboardingEntry.demoPathTitle")}
            description={t("onboardingEntry.demoPathDesc")}
            status={<TkBadge tone="warning">{t("onboardingEntry.demoPathBadge")}</TkBadge>}
          >
            <TkButton variant="secondary" size="lg" onClick={() => setDemoModeActive(true)}>
              {t("onboardingEntry.demoButton")}
            </TkButton>
          </TkActionCard>
        </div>
      ) : (
        <TkStack gap="md">
          {isDemo && (
            <TkAlert
              tone="warning"
              title={t("onboardingEntry.demoBannerTitle", {
                shopName: snapshot?.shopName ?? DEMO_STORE_FIXTURE.shopName,
              })}
              actions={
                <>
                  <TkButton variant="primary" size="sm" onClick={handleStartConnectShop}>
                    {t("onboardingEntry.connectRealShop")}
                  </TkButton>
                  <TkButton variant="ghost" size="sm" onClick={() => setDemoModeActive(false)}>
                    {t("onboardingEntry.exitDemo")}
                  </TkButton>
                </>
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
              headingLevel={2}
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
              {loading && !snapshot ? (
                <TkLoadingState label={t("onboardingEntry.snapshotLoading")} />
              ) : snapshot ? (
                <TkStack gap="sm">
                  <ShopSnapshot snapshot={snapshot} variant="detailed" />
                  {snapshot.partialErrors.length > 0 && (
                    <TkAlert tone="info">{t("onboardingEntry.snapshotPartialWarning")}</TkAlert>
                  )}
                </TkStack>
              ) : null}
            </TkPanelBody>
          </TkPanel>

          <TkSection title={t("onboardingEntry.nextActionsHeading")} headingLevel={2}>
            <div
              className={`onboarding-actions-grid${chatSupported ? " onboarding-actions-grid-3" : ""}`}
            >
              {nextStepCards.map((card) => card.node)}
            </div>
          </TkSection>
        </TkStack>
      )}

      <OnboardingCapabilityAtlas
        milestones={effectiveMilestones}
        hasRealShop={hasRealShop}
        onConnectShop={handleStartConnectShop}
      />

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
        onConnectShop={(selection) => {
          void handleConnectShop(selection);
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
