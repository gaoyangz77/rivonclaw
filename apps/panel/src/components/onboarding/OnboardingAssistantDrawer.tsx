import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkBadge, TkButton } from "../design-system/index.js";
import { CloseIcon } from "../icons.js";
import { hostSupports } from "../../host/index.js";
import {
  closeOnboardingAssistant,
  openOnboardingAssistant,
  requestOnboardingWizard,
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

interface OnboardingAssistantDrawerProps {
  currentPath?: string;
  suppressFloating?: boolean;
  onNavigate?: (path: string) => void;
}

export const OnboardingAssistantDrawer = observer(function OnboardingAssistantDrawer({
  currentPath,
  suppressFloating = false,
  onNavigate,
}: OnboardingAssistantDrawerProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();
  const assistantUi = useOnboardingAssistantUi();

  const user = entityStore.currentUser;
  const isOwner = user?.isOwner ?? true;
  if (!user || !isOwner) return null;

  const shopsCount = entityStore.shops?.length ?? 0;
  const connected = shopsCount > 0;
  const chatSupported = safeChatSupported();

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
  const completed = steps.filter((step) => onboarding.milestones[step.key]).length;
  const allDone = completed === total;
  const firstPendingKey = steps.find((step) => !onboarding.milestones[step.key])?.key ?? null;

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

  const hideFloatingTrigger =
    suppressFloating || currentPath === "/onboarding" || onboarding.assistantDismissed;
  // The chat page ends in a message composer whose send button sits in the bottom-right corner;
  // there the trigger rides above the composer instead of over it.
  const raiseFloatingTrigger = currentPath === "/";

  return (
    <>
      {!assistantUi.open && !hideFloatingTrigger && (
        <button
          type="button"
          className={[
            "onboarding-assistant-fab",
            allDone && "onboarding-assistant-fab-done",
            raiseFloatingTrigger && "onboarding-assistant-fab-raised",
          ]
            .filter(Boolean)
            .join(" ")}
          data-testid="onboarding-assistant-fab"
          onClick={() => openOnboardingAssistant(null)}
        >
          <span className="onboarding-assistant-fab-dot" aria-hidden="true" />
          <span>
            {allDone
              ? t("onboardingAssistant.floatingPillDoneLabel")
              : t("onboardingAssistant.floatingPillLabel", { completed, total })}
          </span>
        </button>
      )}

      {assistantUi.open && (
        <aside
          className="onboarding-assistant-drawer"
          data-testid="onboarding-assistant-drawer"
          aria-label={t("onboardingAssistant.drawerTitle")}
        >
          <header className="onboarding-assistant-header">
            <div className="onboarding-assistant-header-copy">
              <div className="onboarding-assistant-title-row">
                <h2 className="onboarding-assistant-title">
                  {t("onboardingAssistant.drawerTitle")}
                </h2>
                <TkBadge tone={allDone ? "success" : "accent"}>
                  {t("onboardingEntry.progressLabel", { completed, total })}
                </TkBadge>
              </div>
              <p className="onboarding-assistant-subtitle">
                {t("onboardingAssistant.drawerSubtitle")}
              </p>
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

            {assistantUi.justCompleted === "affiliate" && (
              <div
                className="onboarding-assistant-handoff"
                data-testid="onboarding-handoff-affiliate"
              >
                <strong>{t("onboardingAssistant.handoffAffiliateTitle")}</strong>
                <p>{t("onboardingAssistant.handoffAffiliateDesc")}</p>
                {!onboarding.milestones.csQuickstartDone && (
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
                  {onboarding.milestones.affiliateQuickstartDone
                    ? t("onboardingAssistant.handoffCsDescReady")
                    : t("onboardingAssistant.handoffCsDescNeedAffiliate")}
                </p>
                {!onboarding.milestones.affiliateQuickstartDone && (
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

            {connected && onboardingPricingWording(entityStore.copilotPlan.enabled) === "trial" && (
              <div className="onboarding-assistant-trial-note">
                <TkBadge tone="success" dot>
                  {t("onboardingAssistant.trialAutoActiveBadge")}
                </TkBadge>
                <span>{t("onboardingAssistant.trialAutoNote")}</span>
              </div>
            )}

            <div className="onboarding-assistant-steps">
              {steps.map((step) => {
                const done = onboarding.milestones[step.key];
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
            <p className="onboarding-assistant-reopen-hint">
              {t("onboardingAssistant.reopenHint")}
            </p>
          </footer>
        </aside>
      )}
    </>
  );
});
