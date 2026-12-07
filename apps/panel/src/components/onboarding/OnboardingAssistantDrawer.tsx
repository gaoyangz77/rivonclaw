import { useEffect, useRef } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkBadge, TkButton, TkPanel } from "../design-system/index.js";
import { CloseIcon } from "../icons.js";
import { hostSupports } from "../../host/index.js";
import {
  closeOnboardingAssistant,
  requestOnboardingWizard,
  resolveEffectiveMilestones,
  setAssistantDismissed,
  setDemoModeActive,
  setFirstRunModalDismissed,
  useOnboardingAssistantUi,
  useOnboardingState,
  type OnboardingMilestoneKey,
  type OnboardingWizardTarget,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { onboardingPricingWording } from "../../lib/onboarding-pricing-wording.js";
import "./OnboardingAssistantDrawer.css";

interface AssistantStepDef {
  key: OnboardingMilestoneKey;
  titleKey: string;
  descKey: string;
  targetPath: string;
  wizard: OnboardingWizardTarget | null;
}

function safeChatSupported(): boolean {
  try {
    return hostSupports("localGateway") || hostSupports("backendChat");
  } catch {
    return false;
  }
}

function safeChannelsSupported(): boolean {
  try {
    return hostSupports("channels") || hostSupports("backendChannels");
  } catch {
    return false;
  }
}

interface QuickJumpItem {
  id: string;
  titleKey: string;
  descKey: string;
  path: string;
}

const DAILY_PATROL_ITEMS: readonly QuickJumpItem[] = [
  {
    id: "patrol-cs-conversations",
    titleKey: "onboardingAssistant.opsPatrolCsTitle",
    descKey: "onboardingAssistant.opsPatrolCsDesc",
    path: "/commerce/customer-service/conversations",
  },
  {
    id: "patrol-after-sales",
    titleKey: "onboardingAssistant.opsPatrolAfterSaleTitle",
    descKey: "onboardingAssistant.opsPatrolAfterSaleDesc",
    path: "/commerce/customer-service/after-sales",
  },
  {
    id: "patrol-bad-reviews",
    titleKey: "onboardingAssistant.opsPatrolBadReviewTitle",
    descKey: "onboardingAssistant.opsPatrolBadReviewDesc",
    path: "/commerce/customer-service/bad-reviews",
  },
  {
    id: "patrol-affiliate-workbench",
    titleKey: "onboardingAssistant.opsPatrolAffiliateTitle",
    descKey: "onboardingAssistant.opsPatrolAffiliateDesc",
    path: "/commerce/affiliate/workbench",
  },
  {
    id: "patrol-shop-analytics",
    titleKey: "onboardingAssistant.opsPatrolAnalyticsTitle",
    descKey: "onboardingAssistant.opsPatrolAnalyticsDesc",
    path: "/commerce/shop-analytics",
  },
];

const MULTI_SHOP_TUNING_ITEMS: readonly QuickJumpItem[] = [
  {
    id: "tuning-cs-rules",
    titleKey: "onboardingAssistant.opsTuningCsRulesTitle",
    descKey: "onboardingAssistant.opsTuningCsRulesDesc",
    path: "/commerce/customer-service/rules",
  },
  {
    id: "tuning-affiliate-rules",
    titleKey: "onboardingAssistant.opsTuningAffiliateRulesTitle",
    descKey: "onboardingAssistant.opsTuningAffiliateRulesDesc",
    path: "/commerce/affiliate/rules",
  },
  {
    id: "tuning-product-knowledge",
    titleKey: "onboardingAssistant.opsTuningKnowledgeTitle",
    descKey: "onboardingAssistant.opsTuningKnowledgeDesc",
    path: "/commerce/product-knowledge",
  },
  {
    id: "tuning-shops",
    titleKey: "onboardingAssistant.opsTuningShopsTitle",
    descKey: "onboardingAssistant.opsTuningShopsDesc",
    path: "/commerce/shops",
  },
  {
    id: "tuning-members",
    titleKey: "onboardingAssistant.opsTuningMembersTitle",
    descKey: "onboardingAssistant.opsTuningMembersDesc",
    path: "/account/members",
  },
];

const CHANNELS_TUNING_ITEM: QuickJumpItem = {
  id: "tuning-channels",
  titleKey: "onboardingAssistant.opsTuningChannelsTitle",
  descKey: "onboardingAssistant.opsTuningChannelsDesc",
  path: "/connections/channels",
};

interface OnboardingAssistantDrawerProps {
  onNavigate?: (path: string) => void;
}

export const OnboardingAssistantDrawer = observer(function OnboardingAssistantDrawer({
  onNavigate,
}: OnboardingAssistantDrawerProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();
  const assistantUi = useOnboardingAssistantUi();
  const drawerRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!assistantUi.open) {
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
      return;
    }
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    requestAnimationFrame(() => drawerRef.current?.focus({ preventScroll: true }));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeOnboardingAssistant();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [assistantUi.open]);

  const user = entityStore.currentUser;
  const isOwner = user?.isOwner ?? true;
  if (!user || !isOwner) return null;

  const shops = entityStore.shops ?? [];
  const shopsCount = shops.length;
  const connected = shopsCount > 0;
  const chatSupported = safeChatSupported();
  const channelsSupported = safeChannelsSupported();
  const effectiveMilestones = resolveEffectiveMilestones(onboarding, {
    shopCount: shopsCount,
    hasAnyCsEnabled: shops.some((shop) => Boolean(shop.services?.customerService?.enabled)),
  });

  const steps: AssistantStepDef[] = [
    {
      key: "shopConnectedAndDiagnosed",
      titleKey: "onboardingAssistant.stepConnectTitle",
      descKey: connected
        ? "onboardingAssistant.stepConnectDescConnected"
        : "onboardingAssistant.stepConnectDescEmpty",
      targetPath: connected ? "/commerce/shops" : "/",
      wizard: null,
    },
    {
      key: "affiliateQuickstartDone",
      titleKey: "onboardingAssistant.stepAffiliateTitle",
      descKey: "onboardingAssistant.stepAffiliateDesc",
      targetPath: "/commerce/affiliate/campaigns",
      wizard: "affiliate",
    },
    {
      key: "csQuickstartDone",
      titleKey: "onboardingAssistant.stepCsTitle",
      descKey: "onboardingAssistant.stepCsDesc",
      targetPath: "/commerce/customer-service/conversations",
      wizard: "cs",
    },
  ];

  if (chatSupported) {
    steps.push({
      key: "chatDiagnosisDone",
      titleKey: "onboardingAssistant.stepChatTitle",
      descKey: "onboardingAssistant.stepChatDesc",
      targetPath: "/",
      wizard: "chat-diagnosis",
    });
  }

  const total = steps.length;
  const completed = steps.filter((step) => effectiveMilestones[step.key]).length;
  const allDone = completed === total;
  const firstPendingKey = steps.find((step) => !effectiveMilestones[step.key])?.key ?? null;
  const tuningItems = channelsSupported
    ? [...MULTI_SHOP_TUNING_ITEMS, CHANNELS_TUNING_ITEM]
    : MULTI_SHOP_TUNING_ITEMS;

  function navigateTo(path: string) {
    if (onNavigate) {
      onNavigate(path);
    } else {
      openPanelRoute(path);
    }
  }

  function handleLaunchStep(step: AssistantStepDef) {
    if (step.key === "shopConnectedAndDiagnosed" && !connected) {
      setAssistantDismissed(false);
      setDemoModeActive(false);
      setFirstRunModalDismissed(false);
      closeOnboardingAssistant();
      return;
    }
    requestOnboardingWizard(step.wizard);
    closeOnboardingAssistant();
    navigateTo(step.targetPath);
  }

  function handleDismissGuide() {
    setAssistantDismissed(true);
    closeOnboardingAssistant();
  }

  function handleHandoffToCs() {
    requestOnboardingWizard("cs");
    closeOnboardingAssistant();
    navigateTo("/commerce/customer-service/conversations");
  }

  function handleHandoffToAffiliate() {
    requestOnboardingWizard("affiliate");
    closeOnboardingAssistant();
    navigateTo("/commerce/affiliate/campaigns");
  }

  if (!assistantUi.open) return null;

  return (
    <aside
      ref={drawerRef}
      tabIndex={-1}
      className="onboarding-assistant-drawer"
      data-testid="onboarding-assistant-drawer"
      aria-label={t("onboardingAssistant.drawerTitle")}
    >
      <header className="onboarding-assistant-header">
        <div className="onboarding-assistant-header-copy">
          <div className="onboarding-assistant-title-row">
            <h2 className="onboarding-assistant-title">{t("onboardingAssistant.drawerTitle")}</h2>
            <TkBadge tone={allDone ? "success" : "accent"}>
              {t("onboardingEntry.progressLabel", { completed, total })}
            </TkBadge>
          </div>
          <p className="onboarding-assistant-subtitle">{t("onboardingAssistant.drawerSubtitle")}</p>
        </div>
        <TkButton
          variant="ghost"
          size="sm"
          aria-label={t("onboardingAssistant.closeDrawer")}
          onClick={() => closeOnboardingAssistant()}
        >
          <CloseIcon size={16} />
        </TkButton>
      </header>

      <div className="onboarding-assistant-body">
        {allDone && (
          <div
            className="onboarding-assistant-graduation"
            data-testid="onboarding-graduation-banner"
          >
            <strong>{t("onboardingAssistant.graduationTitle")}</strong>
            <p>{t("onboardingAssistant.graduationDesc")}</p>
            <div>
              <TkButton
                variant="primary"
                size="sm"
                onClick={handleDismissGuide}
                data-testid="onboarding-graduate-hide"
              >
                {t("onboardingAssistant.graduationHideCta")}
              </TkButton>
            </div>
          </div>
        )}

        {allDone && (
          <div className="onboarding-assistant-ops" data-testid="onboarding-operations-map">
            <div className="onboarding-assistant-ops-group">
              <div className="onboarding-assistant-ops-head">
                <strong>{t("onboardingAssistant.opsPatrolTitle")}</strong>
                <p>{t("onboardingAssistant.opsPatrolDesc")}</p>
              </div>
              <div className="onboarding-assistant-ops-grid">
                {DAILY_PATROL_ITEMS.map((item) => (
                  <TkPanel
                    key={item.id}
                    variant="subtle"
                    padding="sm"
                    className="onboarding-assistant-ops-card"
                  >
                    <div className="onboarding-assistant-ops-card-copy">
                      <strong>{t(item.titleKey)}</strong>
                      <span>{t(item.descKey)}</span>
                    </div>
                    <TkButton
                      variant="secondary"
                      size="sm"
                      data-testid={`onboarding-jump-${item.id}`}
                      onClick={() => {
                        closeOnboardingAssistant();
                        navigateTo(item.path);
                      }}
                    >
                      {t("onboardingEntry.actionTag")}
                    </TkButton>
                  </TkPanel>
                ))}
              </div>
            </div>

            <div className="onboarding-assistant-ops-group">
              <div className="onboarding-assistant-ops-head">
                <strong>{t("onboardingAssistant.opsTuningTitle")}</strong>
                <p>{t("onboardingAssistant.opsTuningDesc")}</p>
              </div>
              <div className="onboarding-assistant-ops-grid">
                {tuningItems.map((item) => (
                  <TkPanel
                    key={item.id}
                    variant="subtle"
                    padding="sm"
                    className="onboarding-assistant-ops-card"
                  >
                    <div className="onboarding-assistant-ops-card-copy">
                      <strong>{t(item.titleKey)}</strong>
                      <span>{t(item.descKey)}</span>
                    </div>
                    <TkButton
                      variant="secondary"
                      size="sm"
                      data-testid={`onboarding-jump-${item.id}`}
                      onClick={() => {
                        closeOnboardingAssistant();
                        navigateTo(item.path);
                      }}
                    >
                      {t("onboardingEntry.actionTag")}
                    </TkButton>
                  </TkPanel>
                ))}
              </div>
            </div>
          </div>
        )}

        {assistantUi.justCompleted === "affiliate" && (
          <div className="onboarding-assistant-handoff" data-testid="onboarding-handoff-affiliate">
            <strong>{t("onboardingAssistant.handoffAffiliateTitle")}</strong>
            <p>{t("onboardingAssistant.handoffAffiliateDesc")}</p>
            {!effectiveMilestones.csQuickstartDone && (
              <div>
                <TkButton
                  variant="primary"
                  size="sm"
                  onClick={handleHandoffToCs}
                  data-testid="onboarding-handoff-to-cs"
                >
                  {t("onboardingAssistant.handoffAffiliateCta")}
                </TkButton>
              </div>
            )}
          </div>
        )}

        {assistantUi.justCompleted === "cs" && (
          <div className="onboarding-assistant-handoff" data-testid="onboarding-handoff-cs">
            <strong>{t("onboardingAssistant.handoffCsTitle")}</strong>
            <p>
              {effectiveMilestones.affiliateQuickstartDone
                ? t("onboardingAssistant.handoffCsDescReady")
                : t("onboardingAssistant.handoffCsDescNeedAffiliate")}
            </p>
            {!effectiveMilestones.affiliateQuickstartDone && (
              <div>
                <TkButton
                  variant="primary"
                  size="sm"
                  onClick={handleHandoffToAffiliate}
                  data-testid="onboarding-handoff-to-affiliate"
                >
                  {t("onboardingAssistant.handoffCsToAffiliateCta")}
                </TkButton>
              </div>
            )}
          </div>
        )}

        {connected && onboardingPricingWording(entityStore.copilotPlan.enabled) === "freePlan" && (
          <div className="onboarding-assistant-trial-note">
            <TkBadge tone="success" dot>
              {t("onboardingAssistant.trialAutoActiveBadge")}
            </TkBadge>
            <span>{t("onboardingAssistant.trialAutoNote")}</span>
          </div>
        )}

        <div className="onboarding-assistant-steps">
          {steps.map((step) => {
            const done = effectiveMilestones[step.key];
            const isNext = !done && firstPendingKey === step.key;
            const ctaLabel =
              step.key === "shopConnectedAndDiagnosed"
                ? connected
                  ? t("onboardingAssistant.stepConnectCtaConnected")
                  : t("onboardingAssistant.stepConnectCtaEmpty")
                : done
                  ? t("onboardingAssistant.actionReplay")
                  : t("onboardingAssistant.actionStart");

            return (
              <div
                key={step.key}
                className={[
                  "onboarding-assistant-step-card",
                  done ? "is-done" : "",
                  isNext ? "is-next" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-testid={`onboarding-assistant-step-${step.key}`}
              >
                <div className="onboarding-assistant-step-head">
                  <strong>{t(step.titleKey)}</strong>
                  <TkBadge tone={done ? "success" : isNext ? "accent" : "neutral"}>
                    {done
                      ? t("onboardingAssistant.statusDone")
                      : isNext
                        ? t("onboardingAssistant.statusNext")
                        : t("onboardingAssistant.statusPending")}
                  </TkBadge>
                </div>
                <p className="onboarding-assistant-step-desc">{t(step.descKey)}</p>
                <div className="onboarding-assistant-step-actions">
                  <TkButton
                    variant={isNext ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => handleLaunchStep(step)}
                  >
                    {ctaLabel}
                  </TkButton>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="onboarding-assistant-footer">
        <div className="onboarding-assistant-footer-row">
          <span>{t("onboardingAssistant.stuckFooterTitle")}</span>
          <div className="onboarding-assistant-footer-actions">
            <TkButton
              variant="ghost"
              size="sm"
              onClick={() => {
                closeOnboardingAssistant();
                navigateTo("/commerce/shops");
              }}
            >
              {t("onboardingAssistant.stuckFooterAction")}
            </TkButton>
            {!allDone && (
              <TkButton
                variant="ghost"
                size="sm"
                onClick={handleDismissGuide}
                data-testid="onboarding-hide-guide"
              >
                {t("onboardingAssistant.hideGuideCta")}
              </TkButton>
            )}
          </div>
        </div>
        <p className="onboarding-assistant-reopen-hint">{t("onboardingAssistant.reopenHint")}</p>
      </footer>
    </aside>
  );
});
