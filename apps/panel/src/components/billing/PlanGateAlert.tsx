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

interface PlanGateNoticeProps {
  gate: PlanGateError;
  /**
   * Called by the "View plans" action, which opens the plan page. Leave it out on the plan page
   * itself, where there is nowhere further to go: the alert then shows the words only.
   */
  onViewPlans?: () => void;
  /**
   * For a person who cannot open the plan page (no billing entry in their sidebar): the alert
   * then tells them to ask the account owner, instead of offering a way they do not have.
   */
  contactOwner?: boolean;
  /** The page or section the notice stands in; it prefixes the title when the notice tops a whole page. */
  subject?: string;
}

/** A plan refusal, whether read from a failed request or worked out before the request. */
export function PlanGateNotice({ gate, onViewPlans, contactOwner, subject }: PlanGateNoticeProps) {
  const { t } = useTranslation();
  const { title, message } = describePlanGate(t, gate);
  return (
    <TkAlert
      tone="warning"
      title={subject ? t("copilotPlan.notice.subjectTitle", { subject, title }) : title}
      actions={
        onViewPlans ? (
          <TkButton variant="secondary" size="sm" onClick={onViewPlans}>
            {t("copilotPlan.gate.viewPlans")}
          </TkButton>
        ) : undefined
      }
    >
      {contactOwner && !onViewPlans ? `${message} ${t("copilotPlan.notice.contactOwner")}` : message}
    </TkAlert>
  );
}

interface PlanGateAlertProps extends Omit<PlanGateNoticeProps, "gate"> {
  /** The failure a request raised; anything that is not a plan refusal renders nothing. */
  error: unknown;
}

/**
 * Presents a plan refusal with its way out. Wire it where a request can be refused by the plan:
 * `<PlanGateAlert error={err} onViewPlans={openPlanPage} />`, with `openPlanPage` calling
 * `openPlanBillingPage()`. Sites outside the plan page use `PlanRefusalAlert`, which picks the
 * way out from what the viewer can open.
 */
export function PlanGateAlert({ error, ...notice }: PlanGateAlertProps) {
  const gate = readPlanGateError(error);
  if (!gate) return null;
  return <PlanGateNotice gate={gate} {...notice} />;
}

/** Opens the plan and credits page. */
export function openPlanBillingPage(): void {
  openPanelRoute(PLAN_BILLING_ROUTE);
}
