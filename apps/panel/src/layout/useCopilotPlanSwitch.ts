import { useEffect } from "react";
import { useEntityStore } from "../store/EntityStoreProvider.js";

/**
 * Reads the account's plan status once when the sidebar needs to know the credit-plan switch and
 * nothing has loaded it yet (the quota banner and the billing page load it on their own, but a
 * Desktop on its own provider key shows neither). Later refreshes belong to the banner's poll.
 *
 * `wanted` is false for a viewer whose sidebar has no billing entry: the switch changes nothing
 * they see. A failed read is logged and leaves the switch unknown, which shows today's billing
 * name and no credits card.
 */
export function useCopilotPlanSwitch(userId: string | null, wanted: boolean) {
  const { copilotPlan } = useEntityStore();

  useEffect(() => {
    if (!userId || !wanted || copilotPlan.enabled !== null) return;
    copilotPlan.refreshStatus().catch((error: unknown) => {
      console.error("[copilot-plan] could not read the plan status for the sidebar", error);
    });
  }, [copilotPlan, userId, wanted]);
}
