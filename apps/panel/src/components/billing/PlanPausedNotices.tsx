import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { TkAlert, TkBadge, TkButton, TkCluster, TkSwitch, TkText } from "../design-system/index.js";
import { PlanFeatureNotice, useWayOut } from "./PlanNotices.js";
import { usePlanFeature } from "./usePlanAccess.js";

/**
 * A plan-gated switch has two plan states (plan feature gate v1). Off and not in the plan: the
 * switch cannot be turned on (`missing`, disable it with `missing && !checked`). On and not in the
 * plan (a downgrade, an expiry, or turned on before the gate): it stays clickable so it can be
 * turned off, and the feature is `paused`. Nothing here ever turns a switch off.
 */
export function usePlanFeatureSwitch(feature: GQL.PlanFeature, on: boolean) {
  const missing = usePlanFeature(feature).state === "missing";
  return { missing, paused: missing && on };
}

/** The "Paused" badge for a switch that is on but not covered by the plan: `<TkSwitch status={...} />`. */
export function PlanPausedBadge() {
  const { t } = useTranslation();
  return <TkBadge tone="warning">{t("copilotPlan.paused.badge")}</TkBadge>;
}

/**
 * A switch of a plan-gated feature: it cannot be turned on while the plan lacks the feature, and
 * one that is on stays clickable and carries the "Paused" badge. For a form that keeps the value
 * in its own state (the CS quickstart wizard); the rules editors share one notice for the group.
 */
export const PlanGatedSwitch = observer(function PlanGatedSwitch({
  feature,
  checked,
  disabled = false,
  ...switchProps
}: {
  feature: GQL.PlanFeature;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const { missing, paused } = usePlanFeatureSwitch(feature, checked);
  return (
    <TkSwitch
      {...switchProps}
      checked={checked}
      disabled={disabled || (missing && !checked)}
      status={paused ? <PlanPausedBadge /> : undefined}
    />
  );
});

/**
 * The compact lock line under a locked switch: which plan it needs and the way to the plan page,
 * or "ask the account owner" for a member who cannot open it. Renders nothing while the plan
 * includes the feature or is not known.
 */
export const PlanFeatureLockLine = observer(function PlanFeatureLockLine({
  feature,
}: {
  feature: GQL.PlanFeature;
}) {
  const { t } = useTranslation();
  const access = usePlanFeature(feature);
  const wayOut = useWayOut();
  if (access.state !== "missing") return null;
  const text = access.requiredFeatureGroup
    ? t("copilotPlan.lock.line", { tier: t(`copilotPlan.tierNames.${access.requiredFeatureGroup}`) })
    : t("copilotPlan.lock.generic");
  return (
    <TkCluster>
      <TkText tone="muted" size="supporting">
        {text}
      </TkText>
      {wayOut.onViewPlans ? (
        <TkButton variant="ghost" size="sm" onClick={wayOut.onViewPlans}>
          {t("copilotPlan.gate.viewPlans")}
        </TkButton>
      ) : (
        <TkText tone="muted" size="supporting">
          {t("copilotPlan.lock.contactOwner")}
        </TkText>
      )}
    </TkCluster>
  );
});

/** The alert for a feature that is switched on but not in the plan: it is paused and resumes on its own. */
export const PlanPausedNotice = observer(function PlanPausedNotice({
  feature,
}: {
  feature: GQL.PlanFeature;
}) {
  const { t } = useTranslation();
  const access = usePlanFeature(feature);
  const wayOut = useWayOut();
  if (access.state !== "missing") return null;
  const name = t(`copilotPlan.featureNames.${feature}`);
  const body = access.requiredFeatureGroup
    ? t("copilotPlan.paused.body", {
        feature: name,
        tier: t(`copilotPlan.tierNames.${access.requiredFeatureGroup}`),
      })
    : t("copilotPlan.paused.bodyGeneric", { feature: name });
  return (
    <TkAlert
      tone="warning"
      title={t("copilotPlan.paused.title", { feature: name })}
      actions={
        wayOut.onViewPlans ? (
          <TkButton variant="secondary" size="sm" onClick={wayOut.onViewPlans}>
            {t("copilotPlan.gate.viewPlans")}
          </TkButton>
        ) : undefined
      }
    >
      {wayOut.onViewPlans ? body : `${body} ${t("copilotPlan.paused.contactOwner")}`}
    </TkAlert>
  );
});

/**
 * What a rules editor shows above a plan-gated switch: the paused alert when the feature is on but
 * not in the plan, the plan notice (which locks the switch) when it is off. Nothing when the plan
 * includes the feature.
 */
export function PlanFeatureStatusNotice({
  feature,
  on,
}: {
  feature: GQL.PlanFeature;
  /** Whether the feature is switched on in the value being edited. */
  on: boolean;
}) {
  return on ? <PlanPausedNotice feature={feature} /> : <PlanFeatureNotice feature={feature} />;
}
