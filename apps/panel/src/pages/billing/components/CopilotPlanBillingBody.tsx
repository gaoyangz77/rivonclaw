import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { PaymentPendingModal } from "../../../components/billing/PaymentPendingModal.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  checkoutInterval,
  defaultCopilotCurrency,
  type CopilotCheckoutKind,
  type CopilotCurrency,
  type CopilotInterval,
} from "../../../lib/copilot-plan.js";
import { useCheckoutReturn } from "../hooks/useCheckoutReturn.js";
import { buildPlanRows, canUpgrade, type CheckoutTarget } from "../billing-utils.js";
import { CreditsPanel } from "./CreditsPanel.js";
import { CurrentPlanPanel } from "./CurrentPlanPanel.js";
import { PaymentHistoryPanel } from "./PaymentHistoryPanel.js";
import { PlanCatalogPanel, PLAN_CATALOG_ANCHOR } from "./PlanCatalogPanel.js";
import { PlanCheckoutDialog } from "./PlanCheckoutDialog.js";

/**
 * The billing page while credit plans are on (ADR-136): the plan, this month's credits, the plan
 * table and the payment records. Purchases are confirmed in a dialog and paid in the shared
 * pending-payment modal; both read what they show from the store.
 */
export const CopilotPlanBillingBody = observer(function CopilotPlanBillingBody() {
  const { i18n } = useTranslation();
  const entityStore = useEntityStore();
  const plans = entityStore.copilotPlan;
  const status = plans.accountStatus;
  const [pickedInterval, setPickedInterval] = useState<CopilotInterval | null>(null);
  const [pickedCurrency, setPickedCurrency] = useState<CopilotCurrency | null>(null);
  const [target, setTarget] = useState<CheckoutTarget | null>(null);

  useEffect(() => {
    entityStore.readPayments().catch(() => {});
  }, [entityStore]);
  useCheckoutReturn();

  if (!status) return null;

  // Until the seller picks one, the table follows the interval the account already pays in, so
  // renewing continues it and upgrading is quoted in it.
  const currentInterval: CopilotInterval = status.plan.billingInterval === "YEAR" ? "YEAR" : "MONTH";
  const selectedInterval = pickedInterval ?? currentInterval;
  // Likewise the currency: the one the subscription was paid in, else the language's.
  const selectedCurrency = pickedCurrency ?? defaultCopilotCurrency(status.plan.provider, i18n.language);
  const currentPlanId = status.plan.planId;
  const canManage = entityStore.currentUser?.isOwner !== false;
  const upgradable =
    plans.catalog.length > 0 &&
    canUpgrade(buildPlanRows(plans.catalog, status, selectedInterval, selectedCurrency, () => null));

  function scrollToCatalog() {
    document.getElementById(PLAN_CATALOG_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function choose(planId: string, kind: CopilotCheckoutKind) {
    setTarget({ planId, kind });
  }

  return (
    <>
      <CurrentPlanPanel
        canManage={canManage}
        canUpgrade={upgradable}
        onUpgrade={scrollToCatalog}
        onRenew={() => choose(currentPlanId, "RENEWAL")}
      />
      <CreditsPanel canUpgrade={canManage && upgradable} onUpgrade={scrollToCatalog} />
      <PlanCatalogPanel
        canManage={canManage}
        selectedInterval={selectedInterval}
        onIntervalChange={setPickedInterval}
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setPickedCurrency}
        onChoose={choose}
      />
      <PaymentHistoryPanel />
      <PlanCheckoutDialog
        target={target}
        currency={selectedCurrency}
        interval={target ? checkoutInterval(target.kind, selectedInterval, status.plan.billingInterval) : selectedInterval}
        onClose={() => setTarget(null)}
      />
      <PaymentPendingModal
        paymentId={entityStore.activeCheckout?.id ?? null}
        onClose={() => entityStore.clearActiveCheckout()}
      />
    </>
  );
});
