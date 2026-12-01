import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkBadge, TkButton } from "../design-system/index.js";
import { hostSupports } from "../../host/index.js";
import {
  countCompletedMilestones,
  isOnboardingChecklistComplete,
  requestOnboardingWizard,
  setChecklistCollapsed,
  setChecklistDismissed,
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
  targetPath: () => string;
  wizard: OnboardingWizardTarget | null;
}

const CHECKLIST_STEPS: readonly ChecklistStepConfig[] = [
  {
    key: "shopConnectedAndDiagnosed",
    labelKey: "onboardingEntry.stepConnect",
    targetPath: () => "/onboarding",
    wizard: null,
  },
  {
    key: "affiliateQuickstartDone",
    labelKey: "onboardingEntry.stepAffiliate",
    targetPath: () => "/commerce/affiliate/campaigns",
    wizard: "affiliate",
  },
  {
    key: "csQuickstartDone",
    labelKey: "onboardingEntry.stepCs",
    targetPath: () => "/commerce/customer-service/conversations",
    wizard: "cs",
  },
  {
    key: "chatDiagnosisDone",
    labelKey: "onboardingEntry.stepChat",
    targetPath: () =>
      hostSupports("localGateway") || hostSupports("backendChat") ? "/" : "/commerce/shops",
    wizard: "chat-diagnosis",
  },
];

interface OnboardingChecklistBarProps {
  onNavigate?: (path: string) => void;
}

export const OnboardingChecklistBar = observer(function OnboardingChecklistBar({
  onNavigate,
}: OnboardingChecklistBarProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();
  const shopsCount = entityStore.shops?.length ?? 0;

  if ((shopsCount === 0 && !onboarding.demoModeActive) || onboarding.checklistDismissed) {
    return null;
  }

  const completed = countCompletedMilestones(onboarding);
  const total = CHECKLIST_STEPS.length;
  const allComplete = isOnboardingChecklistComplete(onboarding);
  const progressPercent = Math.round((completed / total) * 100);

  function handleStepClick(step: ChecklistStepConfig) {
    if (step.wizard) {
      requestOnboardingWizard(step.wizard);
    } else {
      requestOnboardingWizard(null);
    }
    const destination = step.targetPath();
    if (onNavigate) {
      onNavigate(destination);
    } else {
      openPanelRoute(destination);
    }
  }

  return (
    <section
      className="onboarding-checklist-bar"
      aria-label={t("onboardingEntry.checklistRegionLabel")}
    >
      <div className="onboarding-checklist-header">
        <div className="onboarding-checklist-summary">
          <strong className="onboarding-checklist-title">
            {t("onboardingEntry.checklistTitle")}
          </strong>
          <TkBadge tone={allComplete ? "success" : "accent"}>
            {t("onboardingEntry.progressLabel", { completed, total })}
          </TkBadge>
          <div
            className="onboarding-checklist-progress-track"
            role="progressbar"
            aria-valuenow={completed}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-label={t("onboardingEntry.progressLabel", { completed, total })}
          >
            <div
              className="onboarding-checklist-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="onboarding-checklist-reward">{t("onboardingEntry.rewardHint")}</span>
        </div>

        <div className="onboarding-checklist-controls">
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
      </div>

      {!onboarding.checklistCollapsed && (
        <div className="onboarding-checklist-steps">
          {CHECKLIST_STEPS.map((step, index) => {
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
                <TkBadge tone={done ? "success" : "neutral"}>
                  {done ? t("onboardingEntry.doneTag") : t("onboardingEntry.actionTag")}
                </TkBadge>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
});
