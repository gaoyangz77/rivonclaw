import { useEffect } from "react";
import { useWorkspaceTab, useWorkspaceViewWriter } from "../../../lib/workspace-tab-context.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/** The view parameter the card checkout (USD) returns with: `success` or `cancel`. */
export const CHECKOUT_RETURN_PARAM = "checkout";

/** The page the card checkout sends the seller back to, with the outcome in the address. */
export function checkoutReturnUrl(outcome: "success" | "cancel"): string {
  return `${window.location.origin}/account/billing?${CHECKOUT_RETURN_PARAM}=${outcome}`;
}

/**
 * Handles the seller coming back from the card checkout: after `success` the plan, credits and
 * payment records are read again (the payment may already have been confirmed server-side), then
 * the parameter is removed from the tab's view so a reload does not repeat it. Runs once, when the
 * page mounts. The route lists the parameter in its `viewParams`.
 */
export function useCheckoutReturn(): void {
  const entityStore = useEntityStore();
  const outcome = useWorkspaceTab().view[CHECKOUT_RETURN_PARAM] ?? null;
  const writeView = useWorkspaceViewWriter();
  useEffect(() => {
    if (outcome === null) return;
    writeView({ [CHECKOUT_RETURN_PARAM]: null });
    if (outcome === "success") {
      void entityStore.refreshBillingAfterPayment();
    }
    // Once per arrival: the parameter is gone from the view after the first run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome]);
}
