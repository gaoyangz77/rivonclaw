import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { ROUTE_MAP, isRouteAvailableOnHost } from "../../routes.js";
import { canSeeRoute } from "../../lib/permission-scope.js";
import { readPlanGateError, type PlanGateError } from "../../lib/plan-gate-error.js";
import { PLAN_BILLING_ROUTE, PlanGateNotice, openPlanBillingPage } from "./PlanGateAlert.js";
import { usePlanFeature, usePlanSubAccounts } from "./usePlanAccess.js";

/**
 * Whether the viewer can open the plan page: the rule that puts the billing entry in their
 * sidebar. Those who can get "View plans"; the others are told to ask the account owner.
 */
export function useCanOpenPlanPage(): boolean {
  const user = useEntityStore().currentUser;
  const route = ROUTE_MAP.get(PLAN_BILLING_ROUTE);
  return (
    route !== undefined &&
    isRouteAvailableOnHost(route) &&
    canSeeRoute(
      route,
      user ? { isOwner: user.isOwner, permissionScopes: [...user.permissionScopes] } : null,
    )
  );
}

/** The way to the plan page for the viewer: a button for those who can open it, "ask the owner" for the rest. */
export function useWayOut() {
  const canOpen = useCanOpenPlanPage();
  return canOpen
    ? { onViewPlans: openPlanBillingPage, contactOwner: false }
    : { onViewPlans: undefined, contactOwner: true };
}

/**
 * Tells the person, before they try, that their plan does not include `feature`: which feature
 * group it needs and the way to the plan page. Renders nothing while credit plans are off or
 * unknown, or when the plan includes the feature. Pair it with `usePlanFeature(feature)` to
 * disable the controls that would call the refused operation.
 *
 * To add the notice to another section: `<PlanFeatureNotice feature={GQL.PlanFeature.XXX} />`.
 */
export const PlanFeatureNotice = observer(function PlanFeatureNotice({
  feature,
  subject,
}: {
  feature: GQL.PlanFeature;
  /** The page's own name, for a notice that tops a whole page. */
  subject?: string;
}) {
  const access = usePlanFeature(feature);
  if (access.state !== "missing") return null;
  const gate: PlanGateError = {
    kind: "feature",
    feature,
    currentFeatureGroup: access.currentFeatureGroup,
    requiredFeatureGroup: access.requiredFeatureGroup,
  };
  return <PlanGateRefusal gate={gate} subject={subject} />;
});

/** The limit notice, once the plan's sub-account limit is reached (a limit of 0 is reached from the start). */
export const PlanSubAccountLimitNotice = observer(function PlanSubAccountLimitNotice() {
  const counter = usePlanSubAccounts();
  if (!counter.applies || !counter.reached) return null;
  const gate: PlanGateError = {
    kind: "limit",
    resource: "SUB_ACCOUNT_LIMIT",
    limit: counter.limit,
    active: counter.active,
  };
  return <PlanGateRefusal gate={gate} />;
});

/** "Sub-accounts 2 / 3" while credit plans are on; nothing otherwise. */
export const PlanSubAccountCounter = observer(function PlanSubAccountCounter({
  className,
}: {
  className?: string;
}) {
  const { t } = useTranslation();
  const counter = usePlanSubAccounts();
  if (!counter.applies) return null;
  return (
    <span className={className}>
      {t("copilotPlan.notice.subAccountCounter", { active: counter.active, limit: counter.limit })}
    </span>
  );
});

/** A plan refusal already read from a failed request (`readPlanGateError`), as the plan notice. */
export const PlanGateRefusal = observer(function PlanGateRefusal({
  gate,
  subject,
}: {
  gate: PlanGateError;
  subject?: string;
}) {
  const wayOut = useWayOut();
  return <PlanGateNotice gate={gate} subject={subject} {...wayOut} />;
});

/**
 * A request the plan refused, shown as the plan notice instead of a raw error. Renders nothing for
 * an error that is not a plan refusal, so a site keeps its own error display for those:
 * `isPlanRefusal(error) ? <PlanRefusalAlert error={error} /> : <existing display>`.
 */
export function PlanRefusalAlert({ error, subject }: { error: unknown; subject?: string }) {
  const gate = readPlanGateError(error);
  return gate ? <PlanGateRefusal gate={gate} subject={subject} /> : null;
}

/** Whether a request failed because of the plan (`PlanRefusalAlert` would render it). */
export function isPlanRefusal(error: unknown): boolean {
  return readPlanGateError(error) !== null;
}
