import { useEffect, useRef } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkBadge, TkButton, TkSignalTrace } from "../design-system/index.js";
import { useOptionalToast } from "../Toast.js";
import { hostSupports } from "../../host/index.js";
import {
  openOnboardingAssistant,
  requestOnboardingWizard,
  setChecklistCollapsed,
  setChecklistDismissed,
  setDemoModeActive,
  setFirstRunModalDismissed,
  useOnboardingAssistantUi,
  useOnboardingState,
  type OnboardingMilestoneKey,
  type OnboardingWizardTarget,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import "./OnboardingChecklistBar.css";

interface ChecklistStepConfig {
  key: OnboardingMilestoneKey;
  labelKey: string;
  targetPath: string;
  wizard: OnboardingWizardTarget | null;
}

const BASE_STEPS: readonly ChecklistStepConfig[] = [
  {
    key: "shopConnectedAndDiagnosed",
    labelKey: "onboardingEntry.stepConnect",
    targetPath: "/onboarding",
    wizard: null,
  },
  {
    key: "affiliateQuickstartDone",
    labelKey: "onboardingEntry.stepAffiliate",
    targetPath: "/commerce/affiliate/campaigns",
    wizard: "affiliate",
  },
  {
    key: "csQuickstartDone",
    labelKey: "onboardingEntry.stepCs",
    targetPath: "/commerce/customer-service/conversations",
    wizard: "cs",
  },
];

const CHAT_STEP: ChecklistStepConfig = {
  key: "chatDiagnosisDone",
  labelKey: "onboardingEntry.stepChat",
  targetPath: "/",
  wizard: "chat-diagnosis",
};

interface OnboardingChecklistBarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export const OnboardingChecklistBar = observer(function OnboardingChecklistBar({
  currentPath,
  onNavigate,
}: OnboardingChecklistBarProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();
  const assistantUi = useOnboardingAssistantUi();
  const toast = useOptionalToast();
  const user = entityStore.currentUser;
  const isOwner = user?.isOwner ?? true;
  const shopsCount = entityStore.shops?.length ?? 0;

  const chatSupported = hostSupports("localGateway") || hostSupports("backendChat");
  const steps = chatSupported ? [...BASE_STEPS, CHAT_STEP] : BASE_STEPS;
  const total = steps.length;
  const completed = steps.filter((step) => onboarding.milestones[step.key]).length;
  const allComplete = completed === total;
  const isDemo = onboarding.demoModeActive && shopsCount === 0;

  const prevMilestonesRef = useRef(onboarding.milestones);
  useEffect(() => {
    const prev = prevMilestonesRef.current;
    const next = onboarding.milestones;
    prevMilestonesRef.current = next;
    if (!toast) return;

    const newlyDone = steps.find((step) => !prev[step.key] && next[step.key]);
    if (!newlyDone) return;

    const nextPending = steps.find((step) => !next[step.key]);
    if (nextPending) {
      toast.showToast(t(newlyDone.labelKey), {
        type: "ai",
        description: t("onboardingEntry.progressLabel", { completed, total }),
        action: {
          label: t(nextPending.labelKey),
          onClick: () => {
            if (nextPending.wizard) {
              requestOnboardingWizard(nextPending.wizard);
            } else {
              requestOnboardingWizard(null);
            }
            if (onNavigate) {
              onNavigate(nextPending.targetPath);
            } else {
              openPanelRoute(nextPending.targetPath);
            }
          },
        },
      });
    } else if (allComplete) {
      toast.showToast(t("onboardingEntry.graduationTraceTitle"), { type: "success" });
    }
  }, [allComplete, completed, onNavigate, onboarding.milestones, steps, t, toast, total]);

  const firstRunModalOpen =
    Boolean(user) &&
    isOwner &&
    shopsCount === 0 &&
    !onboarding.demoModeActive &&
    !onboarding.firstRunModalDismissed;

  if (
    currentPath === "/onboarding" ||
    firstRunModalOpen ||
    assistantUi.open ||
    (shopsCount === 0 && !onboarding.demoModeActive) ||
    onboarding.checklistDismissed
  ) {
    return null;
  }

  function handleStepClick(step: ChecklistStepConfig) {
    if (step.wizard) {
      requestOnboardingWizard(step.wizard);
    } else {
      requestOnboardingWizard(null);
    }
    if (onNavigate) {
      onNavigate(step.targetPath);
    } else {
      openPanelRoute(step.targetPath);
    }
  }

  return (
    <section
      className="onboarding-checklist-bar"
      aria-label={t("onboardingEntry.checklistRegionLabel")}
    >
      <div className="onboarding-checklist-summary">
        <strong className="onboarding-checklist-title">
          {t("onboardingEntry.checklistTitle")}
        </strong>
        <TkBadge tone={allComplete ? "success" : "accent"}>
          {t("onboardingEntry.progressLabel", { completed, total })}
        </TkBadge>
        {allComplete && (
          <TkSignalTrace
            compact
            state="complete"
            autoCalmMs={600}
            label={t("onboardingEntry.graduationTraceTitle")}
          />
        )}
        {isDemo && (
          <>
            <TkBadge tone="warning">{t("onboardingEntry.demoStripBadge")}</TkBadge>
            <TkButton
              variant="primary"
              size="sm"
              onClick={() => {
                setDemoModeActive(false);
                setFirstRunModalDismissed(false);
              }}
            >
              {t("onboardingEntry.connectRealShop")}
            </TkButton>
          </>
        )}
      </div>

      {!onboarding.checklistCollapsed && (
        <div className="onboarding-checklist-steps-strip">
          {steps.map((step, index) => {
            const done = onboarding.milestones[step.key];
            return (
              <button
                key={step.key}
                type="button"
                className={`onboarding-checklist-pill${done ? " onboarding-checklist-pill-done" : ""}`}
                onClick={() => handleStepClick(step)}
              >
                <span className="onboarding-checklist-pill-index">
                  {done ? "✓" : index + 1}
                </span>
                <span className="onboarding-checklist-pill-label">{t(step.labelKey)}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="onboarding-checklist-controls">
        <TkButton variant="secondary" size="sm" onClick={() => openOnboardingAssistant(null)}>
          {t("onboardingAssistant.openGuideBtn")}
        </TkButton>
        <TkButton
          variant="ghost"
          size="sm"
          aria-expanded={!onboarding.checklistCollapsed}
          onClick={() => setChecklistCollapsed(!onboarding.checklistCollapsed)}
        >
          {onboarding.checklistCollapsed
            ? t("onboardingEntry.expand")
            : t("onboardingEntry.collapse")}
        </TkButton>
        <TkButton variant="ghost" size="sm" onClick={() => setChecklistDismissed(true)}>
          {t("onboardingEntry.dismiss")}
        </TkButton>
      </div>
    </section>
  );
});
