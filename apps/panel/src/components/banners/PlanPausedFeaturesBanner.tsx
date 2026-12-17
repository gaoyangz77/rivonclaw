import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { COPILOT_ENTERPRISE_TRIAL_PLAN_ID } from "../../lib/copilot-plan.js";
import { PLAN_BILLING_ROUTE } from "../billing/PlanGateAlert.js";
import { useCanOpenPlanPage } from "../billing/PlanNotices.js";
import { TkBanner, TkButton } from "../design-system/index.js";

/** The plan-gated features the banner has a name for (the three of ADR-136 §4). */
const NAMED_FEATURES: ReadonlySet<string> = new Set([
  GQL.PlanFeature.AbandonedCartFollowUp,
  GQL.PlanFeature.DeliveryReminder,
  GQL.PlanFeature.BadReviewFollowUp,
]);

interface PlanPausedFeaturesBannerProps {
  onNavigate: (path: string) => void;
}

/**
 * Names the features that are switched on but not in the plan, so they are paused (the backend
 * lists them in the plan status). Shown only while credit plans are on; not dismissible, since it
 * goes away by itself once the plan includes them or the seller turns them off. After an expiry the
 * button says "Renew"; after a trial it says "View plans" with the trial-ended wording. A member who cannot open the plan page is told to ask the account owner.
 */
export const PlanPausedFeaturesBanner = observer(function PlanPausedFeaturesBanner({
  onNavigate,
}: PlanPausedFeaturesBannerProps) {
  const plan = useEntityStore().copilotPlan;
  const status = plan.accountStatus;
  if (plan.enabled !== true || !status) return null;
  const features = status.pausedFeatures.filter((feature) => NAMED_FEATURES.has(feature));
  if (features.length === 0) return null;
  return (
    <PausedBanner
      features={features}
      lapsedPlanId={status.lapsedPlanId ?? null}
      onNavigate={onNavigate}
    />
  );
});

function PausedBanner({
  features,
  lapsedPlanId,
  onNavigate,
}: {
  features: string[];
  /** The plan that covered the account and has expired, if any. */
  lapsedPlanId: string | null;
  onNavigate: (path: string) => void;
}) {
  const { t } = useTranslation();
  const canOpenPlanPage = useCanOpenPlanPage();
  const names = features
    .map((feature) => t(`copilotPlan.featureNames.${feature}`))
    .join(t("copilotPlan.pausedBanner.listSeparator"));
  // A lapsed plan is renewed; a lapsed trial cannot be, so its way out is the plan table (ADR-178 §4).
  const expired = lapsedPlanId !== null;
  const trialEnded = lapsedPlanId === COPILOT_ENTERPRISE_TRIAL_PLAN_ID;
  const kind = trialEnded ? "trialEnded" : expired ? "expired" : "notIncluded";
  const base = canOpenPlanPage ? kind : `${kind}NoAccess`;
  // One feature reads "it", several read "them": separate keys, because zh, id and th have no plural forms.
  const bodyKey = features.length === 1 ? `${base}One` : base;

  return (
    <TkBanner
      tone="warning"
      role="alert"
      title={t("copilotPlan.pausedBanner.title", { features: names })}
      actions={
        canOpenPlanPage ? (
          <TkButton size="sm" variant="secondary" onClick={() => onNavigate(PLAN_BILLING_ROUTE)}>
            {t(expired && !trialEnded ? "copilotPlan.pausedBanner.renew" : "copilotPlan.pausedBanner.viewPlans")}
          </TkButton>
        ) : undefined
      }
    >
      <span>{t(`copilotPlan.pausedBanner.${bodyKey}`)}</span>
    </TkBanner>
  );
}
