/**
 * The label a route shows in navigation (sidebar, page title, workspace tab) follows the backend's
 * credit-plan switch (ADR-136): a route may name a second label key for while credit plans are on.
 * Both states and the unknown state (`enabled === null`, the status is not loaded yet) use the
 * route's own `navLabelKey` unless the switch is known to be on, so nothing flashes the new name
 * before the backend has said so.
 */
export interface NavLabelSource {
  navLabelKey?: string;
  /** The label key to use instead of `navLabelKey` while credit plans are on. */
  navLabelKeyWithCreditPlans?: string;
}

export interface NavLabelState {
  creditPlans: boolean;
}

/** The label key a route shows now, or undefined when it has none (not a navigation entry). */
export function resolveNavLabelKey(route: NavLabelSource, state: NavLabelState): string | undefined {
  return state.creditPlans && route.navLabelKeyWithCreditPlans
    ? route.navLabelKeyWithCreditPlans
    : route.navLabelKey;
}

/** The billing entry: "Billing" without credit plans, "Plan and credits" with them. */
export const BILLING_NAV_LABEL: Required<NavLabelSource> = {
  navLabelKey: "nav.billing",
  navLabelKeyWithCreditPlans: "copilotPlan.title",
};
