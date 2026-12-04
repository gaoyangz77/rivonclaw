/**
 * What the account's credit plan (ADR-136 §4) allows, read from primitives. The backend refuses
 * the actions a plan does not include; this tells the person before they try.
 *
 * With credit plans off (`enabled === false`) the backend allows everything, so every feature is
 * included and no limit is reached. With the switch not yet known (`null`) the Panel offers
 * everything and shows nothing, the same as off: a refusal that still happens is rendered from
 * the backend's own answer (see `readPlanGateError`).
 */

/** The plan facts the checks read: plain values, never MST nodes. */
export interface PlanAccessInput {
  /** `null` until the status is loaded. */
  enabled: boolean | null;
  currentFeatureGroup: string | null;
  features: string[];
  subAccountsActive: number;
  subAccountsLimit: number;
  /** The catalog of plans; empty until the plan page or a notice has loaded it. */
  catalog: Array<{ featureGroup: string; features: string[] }>;
}

export type PlanFeatureAccess =
  | { state: "included" }
  | { state: "unknown" }
  | {
      state: "missing";
      currentFeatureGroup: string;
      /** The smallest feature group that has the feature; null until the catalog is loaded. */
      requiredFeatureGroup: string | null;
    };

/** Whether `feature` (a `GQL.PlanFeature` value) is part of the account's plan. */
export function planFeatureAccess(plan: PlanAccessInput, feature: string): PlanFeatureAccess {
  if (plan.enabled === null) return { state: "unknown" };
  if (!plan.enabled || !plan.currentFeatureGroup) return { state: "included" };
  if (plan.features.includes(feature)) return { state: "included" };
  return {
    state: "missing",
    currentFeatureGroup: plan.currentFeatureGroup,
    requiredFeatureGroup: smallestGroupWith(plan.catalog, feature),
  };
}

/**
 * The feature group the backend catalog lists the feature in. Groups are nested (each holds the
 * ones below it), so the smallest one is the entry with the fewest features. The catalog is the
 * source of truth (ADR-027); no feature-to-group table is kept here.
 */
function smallestGroupWith(catalog: PlanAccessInput["catalog"], feature: string): string | null {
  let best: { featureGroup: string; features: string[] } | null = null;
  for (const entry of catalog) {
    if (!entry.features.includes(feature)) continue;
    if (!best || entry.features.length < best.features.length) best = entry;
  }
  return best?.featureGroup ?? null;
}

export interface PlanSubAccountAccess {
  /** Whether the counter and limit notice apply: credit plans are on and the status is loaded. */
  applies: boolean;
  active: number;
  limit: number;
  /** A sub-account cannot be added or re-enabled. */
  reached: boolean;
}

/** The sub-account counter of the plan. A limit of 0 (Starter) is reached from the start. */
export function planSubAccountAccess(plan: PlanAccessInput): PlanSubAccountAccess {
  if (plan.enabled !== true) return { applies: false, active: 0, limit: 0, reached: false };
  return {
    applies: true,
    active: plan.subAccountsActive,
    limit: plan.subAccountsLimit,
    reached: plan.subAccountsActive >= plan.subAccountsLimit,
  };
}
