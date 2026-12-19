import { useEffect, useRef } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkActionCard,
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkCornerDrawer,
  TkPersonaNote,
  TkText,
  useTkExitPresence,
} from "../design-system/index.js";
import { hostSupports } from "../../host/index.js";
import {
  closeOnboardingAssistant,
  openOnboardingCompletionModal,
  requestOnboardingWizard,
  resolveEffectiveMilestones,
  setAssistantDismissed,
  setDemoModeActive,
  setFirstRunModalDismissed,
  setOnboardingGoal,
  useOnboardingAssistantUi,
  useOnboardingState,
  type OnboardingMilestoneKey,
  type OnboardingWizardTarget,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { MILESTONE_PERSONA, onboardingPersona } from "./onboarding-catalog.js";

const STEP_HINT_KEY: Record<OnboardingMilestoneKey, string> = {
  shopConnectedAndDiagnosed: "onboardingHub.drawer.hintConnect",
  affiliateQuickstartDone: "onboardingHub.drawer.hintAffiliate",
  csQuickstartDone: "onboardingHub.drawer.hintCs",
  chatDiagnosisDone: "onboardingHub.drawer.hintChat",
};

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
  onNavigate?: (path: string) => void;
}

const DRAWER_EXIT_MS = 150;

export const OnboardingAssistantDrawer = observer(function OnboardingAssistantDrawer({
  onNavigate,
}: OnboardingAssistantDrawerProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();
  const assistantUi = useOnboardingAssistantUi();
  const drawerRef = useRef<HTMLElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  // The drawer tucks back into its corner before it unmounts; the CSS exit matches this.
  const presence = useTkExitPresence(assistantUi.open, DRAWER_EXIT_MS);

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

  // The demo store has no shop the real assistant could look up, so Vera's tryout on the
  // onboarding page stands in for the chat step until a real shop is connected.
  const chatViaTryout = onboarding.demoModeActive && !connected;
  if (chatSupported) {
    steps.push({
      key: "chatDiagnosisDone",
      titleKey: "onboardingAssistant.stepChatTitle",
      descKey: chatViaTryout ? "onboardingHub.drawer.hintChatDemo" : "onboardingAssistant.stepChatDesc",
      targetPath: chatViaTryout ? "/onboarding" : "/",
      wizard: chatViaTryout ? null : "chat-diagnosis",
    });
  }

  const total = steps.length;
  const completed = steps.filter((step) => effectiveMilestones[step.key]).length;
  const allDone = completed === total;
  const firstPendingKey = steps.find((step) => !effectiveMilestones[step.key])?.key ?? null;

  function navigateTo(path: string) {
    if (onNavigate) {
      onNavigate(path);
    } else {
      openPanelRoute(path);
    }
  }

  function handleOpenHub() {
    closeOnboardingAssistant();
    navigateTo("/onboarding");
  }

  function handleOpenOpsTryout() {
    setOnboardingGoal("ops");
    handleOpenHub();
  }

  function handleLaunchStep(step: AssistantStepDef) {
    if (step.key === "chatDiagnosisDone" && chatViaTryout) {
      handleOpenOpsTryout();
      return;
    }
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

  function handleHandoffToChat() {
    requestOnboardingWizard("chat-diagnosis");
    closeOnboardingAssistant();
    navigateTo("/");
  }

  if (!presence.present) return null;

  const guideMilestone = firstPendingKey ?? "shopConnectedAndDiagnosed";
  const guidePersona = onboardingPersona(allDone ? "jiang" : MILESTONE_PERSONA[guideMilestone]);
  const guideHintKey = allDone
    ? "onboardingHub.drawer.hintAllDone"
    : guideMilestone === "chatDiagnosisDone" && chatViaTryout
      ? "onboardingHub.drawer.hintChatDemo"
      : STEP_HINT_KEY[guideMilestone];

  return (
    <TkCornerDrawer
      innerRef={drawerRef}
      tabIndex={-1}
      data-testid="onboarding-assistant-drawer"
      aria-label={t("onboardingAssistant.drawerTitle")}
      title={t("onboardingAssistant.drawerTitle")}
      badge={
        <TkBadge tone={allDone ? "success" : "accent"}>
          {t("onboardingEntry.progressLabel", { completed, total })}
        </TkBadge>
      }
      description={t("onboardingAssistant.drawerSubtitle")}
      closeLabel={t("onboardingAssistant.closeDrawer")}
      onClose={() => closeOnboardingAssistant()}
      closing={presence.closing}
      footer={
        <>
          <TkCluster justify="between">
            <TkText tone="muted" size="supporting">
              {t("onboardingAssistant.stuckFooterTitle")}{" "}
              <TkButton
                variant="link"
                size="sm"
                onClick={() => {
                  closeOnboardingAssistant();
                  navigateTo("/commerce/shops");
                }}
              >
                {t("onboardingAssistant.stuckFooterAction")}
              </TkButton>
            </TkText>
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
          </TkCluster>
          <TkText tone="muted" size="supporting">
            {t("onboardingAssistant.reopenHint")}
          </TkText>
        </>
      }
    >
      <TkPersonaNote
        src={guidePersona.portrait}
        name={`${t(guidePersona.nameKey)} · ${t(guidePersona.titleKey)}`}
        data-testid="onboarding-assistant-persona-hint"
        action={
          <>
            {!allDone && guideMilestone === "chatDiagnosisDone" && chatViaTryout ? (
              <TkButton variant="primary" size="sm" onClick={handleOpenOpsTryout}>
                {t("onboardingHub.drawer.chatDemoCta")}
              </TkButton>
            ) : null}
            <TkButton
              variant="secondary"
              size="sm"
              onClick={handleOpenHub}
              data-testid="onboarding-assistant-open-hub"
            >
              {t("onboardingHub.drawer.openHubCta")}
            </TkButton>
          </>
        }
      >
        {t(guideHintKey)}
      </TkPersonaNote>

      {allDone && (
        <TkAlert
          tone="success"
          title={t("onboardingAssistant.graduationTitle")}
          data-testid="onboarding-graduation-banner"
        >
          <p>{t("onboardingAssistant.graduationDesc")}</p>
          <TkCluster gap="sm">
            <TkButton
              variant="secondary"
              size="sm"
              onClick={() => openOnboardingCompletionModal()}
              data-testid="onboarding-open-completion-modal"
            >
              {t("onboardingModules.completionReopenBtn")}
            </TkButton>
            <TkButton
              variant="primary"
              size="sm"
              onClick={handleDismissGuide}
              data-testid="onboarding-graduate-hide"
            >
              {t("onboardingAssistant.graduationHideCta")}
            </TkButton>
          </TkCluster>
        </TkAlert>
      )}

      {assistantUi.justCompleted === "affiliate" && (
        <TkAlert
          tone="success"
          title={t("onboardingAssistant.handoffAffiliateTitle")}
          data-testid="onboarding-handoff-affiliate"
        >
          <p>{t("onboardingAssistant.handoffAffiliateDesc")}</p>
          {!effectiveMilestones.csQuickstartDone && (
            <TkButton
              variant="primary"
              size="sm"
              onClick={handleHandoffToCs}
              data-testid="onboarding-handoff-to-cs"
            >
              {t("onboardingAssistant.handoffAffiliateCta")}
            </TkButton>
          )}
        </TkAlert>
      )}

      {assistantUi.justCompleted === "cs" && (
        <TkAlert
          tone="success"
          title={t("onboardingAssistant.handoffCsTitle")}
          data-testid="onboarding-handoff-cs"
        >
          <p>
            {effectiveMilestones.affiliateQuickstartDone
              ? t("onboardingAssistant.handoffCsDescReady")
              : t("onboardingAssistant.handoffCsDescNeedAffiliate")}
          </p>
          {!effectiveMilestones.affiliateQuickstartDone ? (
            <TkButton
              variant="primary"
              size="sm"
              onClick={handleHandoffToAffiliate}
              data-testid="onboarding-handoff-to-affiliate"
            >
              {t("onboardingAssistant.handoffCsToAffiliateCta")}
            </TkButton>
          ) : chatSupported && !effectiveMilestones.chatDiagnosisDone ? (
            <TkButton
              variant="primary"
              size="sm"
              onClick={handleHandoffToChat}
              data-testid="onboarding-handoff-to-chat"
            >
              {t("onboardingAssistant.handoffCsToChatCta")}
            </TkButton>
          ) : null}
        </TkAlert>
      )}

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
          <TkActionCard
            key={step.key}
            headingLevel={4}
            state={done ? "done" : undefined}
            emphasis={isNext ? "primary" : undefined}
            title={t(step.titleKey)}
            description={t(step.descKey)}
            status={
              <TkBadge tone={done ? "success" : isNext ? "accent" : "neutral"}>
                {done
                  ? t("onboardingAssistant.statusDone")
                  : isNext
                    ? t("onboardingAssistant.statusNext")
                    : t("onboardingAssistant.statusPending")}
              </TkBadge>
            }
            data-testid={`onboarding-assistant-step-${step.key}`}
          >
            <TkButton
              variant={isNext ? "primary" : "secondary"}
              size="sm"
              onClick={() => handleLaunchStep(step)}
            >
              {ctaLabel}
            </TkButton>
          </TkActionCard>
        );
      })}
    </TkCornerDrawer>
  );
});
