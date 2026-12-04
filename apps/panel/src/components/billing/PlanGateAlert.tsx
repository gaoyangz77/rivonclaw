import { useTranslation } from "react-i18next";
import { TkAlert, TkButton } from "../design-system/index.js";
import { readPlanGateError, type PlanGateError } from "../../lib/plan-gate-error.js";
import { openPanelRoute } from "../../lib/open-route.js";

/** The route of the plan and credits page, where a refused action can be upgraded. */
export const PLAN_BILLING_ROUTE = "/account/billing";

/**
 * Words for a plan refusal (ADR-136 §4): which feature group the action needs, or which limit is
 * reached. `t` is the Panel translation function.
 */
export function describePlanGate(
  t: (key: string, options?: Record<string, unknown>) => string,
  gate: PlanGateError,
): { title: string; message: string } {
  if (gate.kind === "feature") {
    if (!gate.currentFeatureGroup || !gate.requiredFeatureGroup) {
      return { title: t("copilotPlan.gate.featureTitle"), message: t("copilotPlan.gate.generic") };
    }
    return {
      title: t("copilotPlan.gate.featureTitle"),
      message: t("copilotPlan.gate.feature", {
        current: t(`copilotPlan.featureGroups.${gate.currentFeatureGroup}`),
        required: t(`copilotPlan.featureGroups.${gate.requiredFeatureGroup}`),
      }),
    };
  }
  if (gate.limit === null || gate.active === null) {
    return { title: t("copilotPlan.gate.limitTitle"), message: t("copilotPlan.gate.generic") };
  }
  return {
    title: t("copilotPlan.gate.limitTitle"),
    message: t("copilotPlan.gate.limit", { limit: gate.limit, active: gate.active }),
  };
}

interface PlanGateAlertProps {
  /** The failure a request raised; anything that is not a plan refusal renders nothing. */
  error: unknown;
  /**
   * Called by the "View plans" action, which opens the plan page. Leave it out on the plan page
   * itself, where there is nowhere further to go: the alert then shows the words only.
   */
  onViewPlans?: () => void;
}

/**
 * Presents a plan refusal with its way out. Wire it where a request can be refused by the plan:
 * `<PlanGateAlert error={err} onViewPlans={openPlanPage} />`, with `openPlanPage` calling
 * `openPlanBillingPage()`.
 */
export function PlanGateAlert({ error, onViewPlans }: PlanGateAlertProps) {
  const { t } = useTranslation();
  const gate = readPlanGateError(error);
  if (!gate) return null;
  const { title, message } = describePlanGate(t, gate);
  return (
    <TkAlert
      tone="warning"
      title={title}
      actions={
        onViewPlans ? (
          <TkButton variant="secondary" size="sm" onClick={onViewPlans}>
            {t("copilotPlan.gate.viewPlans")}
          </TkButton>
        ) : undefined
      }
    >
      {message}
    </TkAlert>
  );
}

/** Opens the plan and credits page. */
export function openPlanBillingPage(): void {
  openPanelRoute(PLAN_BILLING_ROUTE);
}
