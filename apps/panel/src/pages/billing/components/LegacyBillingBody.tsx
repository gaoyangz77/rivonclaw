import { useEffect } from "react";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { AccountBillingSection } from "../../../components/billing/AccountBillingSection.js";

/**
 * The billing page while credit plans are off: the token-window plans, per-shop services and
 * payment records, loaded and refreshed exactly as before credit plans existed.
 */
export function LegacyBillingBody() {
  const entityStore = useEntityStore();

  useEffect(() => {
    entityStore.refreshBilling().catch(() => {});
    entityStore.refreshPlanDefinitions().catch(() => {});
    entityStore.readPayments().catch(() => {});
    function onVisibilityChange() {
      if (document.visibilityState === "visible") {
        entityStore.refreshBilling().catch(() => {});
        entityStore.readPayments().catch(() => {});
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [entityStore]);

  return <AccountBillingSection />;
}
