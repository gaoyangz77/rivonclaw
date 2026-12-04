import { useEffect, useMemo, useSyncExternalStore } from "react";
import { reaction } from "mobx";
import type { GQL } from "@rivonclaw/core";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import type { PanelRootStore } from "../../store/entity-store.js";
import {
  planFeatureAccess,
  planSubAccountAccess,
  type PlanAccessInput,
  type PlanFeatureAccess,
  type PlanSubAccountAccess,
} from "../../lib/plan-access.js";

type CopilotPlanStore = PanelRootStore["copilotPlan"];

/**
 * The plan facts as one JSON string. The status node is replaced on every refresh, so nothing of
 * it may reach React: the string is a stable primitive that changes only when a fact does.
 */
function readPlanFacts(plan: CopilotPlanStore): string {
  const status = plan.accountStatus;
  const facts: PlanAccessInput = {
    enabled: plan.enabled,
    currentFeatureGroup: status?.plan.featureGroup ?? null,
    features: status ? [...status.plan.features] : [],
    subAccountsActive: status?.subAccounts.active ?? 0,
    subAccountsLimit: status?.subAccounts.limit ?? 0,
    catalog: plan.catalog.map((entry) => ({
      featureGroup: entry.featureGroup,
      features: [...entry.features],
    })),
  };
  return JSON.stringify(facts);
}

function usePlanFacts(): PlanAccessInput {
  const { copilotPlan } = useEntityStore();
  const json = useSyncExternalStore(
    (onChange) => reaction(() => readPlanFacts(copilotPlan), onChange),
    () => readPlanFacts(copilotPlan),
  );
  return useMemo(() => JSON.parse(json) as PlanAccessInput, [json]);
}

// One status read and one catalog read in flight at a time, however many notices ask.
let statusRead: Promise<void> | null = null;
let catalogRead: Promise<void> | null = null;

function loadStatus(plan: CopilotPlanStore): void {
  statusRead ??= plan
    .refreshStatus()
    .catch((error: unknown) => {
      console.error("[copilot-plan] could not read the plan status for a plan notice", error);
    })
    .finally(() => {
      statusRead = null;
    });
}

function loadCatalog(plan: CopilotPlanStore): void {
  catalogRead ??= plan
    .refreshCatalog()
    .catch((error: unknown) => {
      console.error("[copilot-plan] could not read the plan catalog for a plan notice", error);
    })
    .finally(() => {
      catalogRead = null;
    });
}

/**
 * Makes sure the facts a notice needs are loaded: the status once when the switch is unknown
 * (the quota banner and the sidebar normally have read it; this covers a page opened without
 * them), and the catalog once when a notice must name the group a feature needs. A failed read
 * is logged and leaves the notice without that name; it never blocks a page.
 */
function useEnsurePlanFacts(needsCatalog: boolean, switchUnknown: boolean) {
  const { copilotPlan, currentUser } = useEntityStore();
  const signedIn = Boolean(currentUser);
  useEffect(() => {
    if (signedIn && switchUnknown) loadStatus(copilotPlan);
  }, [copilotPlan, signedIn, switchUnknown]);
  useEffect(() => {
    if (needsCatalog) loadCatalog(copilotPlan);
  }, [copilotPlan, needsCatalog]);
}

/**
 * Whether the account's plan includes `feature`. Answers `included` while credit plans are off,
 * `unknown` while the switch is not loaded (both mean: offer the control, show nothing), and
 * `missing` with the current and the smallest required feature group otherwise.
 */
export function usePlanFeature(feature: GQL.PlanFeature): PlanFeatureAccess {
  const facts = usePlanFacts();
  const access = useMemo(() => planFeatureAccess(facts, feature), [facts, feature]);
  useEnsurePlanFacts(
    access.state === "missing" && access.requiredFeatureGroup === null && facts.catalog.length === 0,
    facts.enabled === null,
  );
  return access;
}

/** The sub-account counter of the plan: `applies` is false while credit plans are off or unknown. */
export function usePlanSubAccounts(): PlanSubAccountAccess {
  const facts = usePlanFacts();
  useEnsurePlanFacts(false, facts.enabled === null);
  return useMemo(() => planSubAccountAccess(facts), [facts]);
}
