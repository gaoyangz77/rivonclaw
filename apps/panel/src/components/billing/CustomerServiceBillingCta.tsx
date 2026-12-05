import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { GQL } from "@rivonclaw/core";
import type { BillingEntitlementStatus, BillingPlanDefinition } from "@rivonclaw/core/models";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { BillingIcon, CloseIcon } from "../icons.js";
import { TkButton, TkConfirmDialog as ConfirmDialog } from "../design-system/index.js";
import { ShopServiceCheckoutModal } from "./ShopServiceCheckoutModal.js";
import { AccountServiceMembershipStatus } from "./AccountServiceMembershipStatus.js";
import {
  billingEnumLabel,
  billingPlanDisplayName,
  checkoutProviderFromBillingProvider,
  customerServicePlan,
  entitlementSourceLabel,
  entitlementStatusLabel,
  shouldShowRenewalReminder,
  isAccountServiceEntitlement,
} from "./billing-labels.js";
import panelI18n from "../../i18n/index.js";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import { TkAlert } from "../design-system/index.js";
import { shopSelectSearchTerms } from "../../lib/shop-display.js";

interface CustomerServiceBillingCtaProps {
  shopId: string;
  shopName?: string | null;
  /**
   * Whether `shopName` is the platform-issued name rather than the operator's
   * own alias. Resolved by the caller with `shopDisplayLabel`, because the name
   * arrives here already resolved and only the caller still holds the shop.
   */
  shopNameSensitive: boolean;
  entitlement: BillingEntitlementStatus | null;
  variant?: "card" | "inline";
}

function formatDateTime(value?: string | null): string {
  return formatLocalizedDateTime(value, panelI18n.language, undefined, "-");
}

function formatMoneyFromMajor(value: string | null | undefined, currency: string): string {
  if (!value) return "-";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return `${currency} ${value}`;
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 2,
  }).format(amount);
}

function planPriceLine(plan: BillingPlanDefinition | null, monthLabel: string): string {
  if (!plan) return "-";
  return `${formatMoneyFromMajor(plan.priceMonthly, plan.priceCurrency)}/${monthLabel}`;
}

export const CustomerServiceBillingCta = observer(function CustomerServiceBillingCta({
  shopId,
  shopName,
  shopNameSensitive,
  entitlement,
  variant = "card",
}: CustomerServiceBillingCtaProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const plan = customerServicePlan(entityStore.billingPlanDefinitions);
  const allowed = entitlement?.allowed ?? false;
  const accountManaged = isAccountServiceEntitlement(entitlement);
  const monthLabel = t("subscription.month");
  // The shop id we fall back to is opaque, so the name's sensitivity only
  // carries through when there actually is a name to fall back from.
  const checkoutShops = [
    {
      shopId,
      shopName: shopName ?? shopId,
      shopNameSensitive: shopName ? shopNameSensitive : false,
      shopSearchTerms: shopSelectSearchTerms(
        entityStore.shops.find((shop) => shop.id === shopId),
        shopId,
      ),
    },
  ];
  const subscription = entitlement?.subscription ?? null;
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [prepaidCheckout, setPrepaidCheckout] = useState(false);
  const [portalPending, setPortalPending] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);
  const showRenewalReminder = shouldShowRenewalReminder(entitlement);
  const canResumeSubscription =
    !!subscription &&
    subscription.renewalMode !== GQL.BillingRenewalMode.Prepaid &&
    (subscription.cancelAtPeriodEnd ||
      subscription.renewalMode === GQL.BillingRenewalMode.NonRenewing);
  const canCancelSubscription =
    !!subscription &&
    subscription.renewalMode === GQL.BillingRenewalMode.AutoRenews &&
    !subscription.cancelAtPeriodEnd;
  const canManagePaymentMethod = canCancelSubscription;
  const canExtendPrepaid =
    !!subscription && subscription.renewalMode === GQL.BillingRenewalMode.Prepaid;
  const isEndingAtPeriodEnd =
    !!subscription &&
    (subscription.cancelAtPeriodEnd ||
      subscription.renewalMode === GQL.BillingRenewalMode.NonRenewing);

  useEffect(() => {
    if (accountManaged) return;
    entityStore.refreshPlanDefinitions().catch(() => {});
  }, [entityStore, accountManaged]);

  async function confirmCancelSubscription() {
    if (!entitlement) return;
    await entityStore.cancelBillingSubscriptionAtPeriodEnd({
      product: entitlement.product,
      scopeType: entitlement.scopeType,
      scopeId: entitlement.scopeId,
    });
    setCancelConfirmOpen(false);
  }

  async function managePaymentMethod() {
    if (!entitlement) return;
    setPortalPending(true);
    setPortalError(null);
    try {
      const url = await entityStore.createStripeBillingPortalSession({
        product: entitlement.product,
        scopeType: entitlement.scopeType,
        scopeId: entitlement.scopeId,
      });
      if (!url) throw new Error(t("billing.errors.missingBillingPortalUrl"));
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : String(err));
    } finally {
      setPortalPending(false);
    }
  }

  if (entitlement && isAccountServiceEntitlement(entitlement)) {
    return <AccountServiceMembershipStatus entitlement={entitlement} />;
  }

  if (allowed) {
    return (
      <>
        <div className="cs-billing-access-card cs-billing-access-active">
          <div className="cs-billing-access-head">
            <span>{t("billing.customerService")}</span>
            <div className="cs-billing-status-badges">
              <span className="badge badge-active">{t("billing.active")}</span>
              {isEndingAtPeriodEnd && (
                <span className="badge badge-warning">{t("billing.cancelAtPeriodEnd")}</span>
              )}
            </div>
          </div>
          <div className="cs-billing-access-meta">
            <div className="cs-billing-metric">
              <span>{t("billing.source")}</span>
              <strong>{entitlementSourceLabel(t, entitlement)}</strong>
            </div>
            {subscription && (
              <>
                <div className="cs-billing-metric">
                  <span>{t("billing.renewalMode")}</span>
                  <strong>{billingEnumLabel(t, "renewalMode", subscription.renewalMode)}</strong>
                </div>
                <div className="cs-billing-metric">
                  <span>{t("billing.startsAt")}</span>
                  <strong>{formatDateTime(subscription.currentPeriodStart)}</strong>
                </div>
              </>
            )}
            <div className="cs-billing-metric">
              <span>{t("billing.validUntil")}</span>
              <strong>{formatDateTime(entitlement?.validUntil)}</strong>
            </div>
          </div>
          {showRenewalReminder && (
            <div className="billing-renewal-warning">
              {t("billing.renewalReminder", {
                date: formatDateTime(subscription?.currentPeriodEnd),
              })}
            </div>
          )}
          {(canExtendPrepaid ||
            showRenewalReminder ||
            canResumeSubscription ||
            canCancelSubscription) && (
            <div className="cs-billing-payment-actions cs-billing-access-actions">
              {canResumeSubscription && (
                <TkButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setPrepaidCheckout(true);
                    setCheckoutModalOpen(true);
                  }}
                  disabled={!plan}
                >
                  {t("billing.renewSubscription")}
                </TkButton>
              )}
              {canExtendPrepaid && (
                <TkButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setPrepaidCheckout(true);
                    setCheckoutModalOpen(true);
                  }}
                  disabled={!plan}
                >
                  {t("billing.extendPrepaid")}
                </TkButton>
              )}
              {showRenewalReminder && !canResumeSubscription && !canExtendPrepaid && (
                <TkButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setPrepaidCheckout(true);
                    setCheckoutModalOpen(true);
                  }}
                  disabled={!plan}
                >
                  {t("billing.renewSubscription")}
                </TkButton>
              )}
              {canManagePaymentMethod && (
                <TkButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="cs-billing-action-btn cs-billing-action-card"
                  leadingIcon={<BillingIcon size={15} />}
                  onClick={() => managePaymentMethod().catch(() => {})}
                  disabled={portalPending}
                >
                  {portalPending ? t("common.loading") : t("billing.changePaymentMethod")}
                </TkButton>
              )}
              {canCancelSubscription && (
                <TkButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="cs-billing-action-btn cs-billing-action-cancel"
                  leadingIcon={<CloseIcon size={15} />}
                  onClick={() => setCancelConfirmOpen(true)}
                >
                  {t("billing.cancelSubscription")}
                </TkButton>
              )}
            </div>
          )}
          {portalError && (
            <TkAlert tone="danger">
              {t("billing.errors.checkoutFailed", { message: portalError })}
            </TkAlert>
          )}
          <ShopServiceCheckoutModal
            isOpen={checkoutModalOpen}
            onClose={() => setCheckoutModalOpen(false)}
            title={
              prepaidCheckout
                ? t("billing.extendPrepaidTitle")
                : t("billing.subscribeCustomerService")
            }
            plans={plan ? [plan] : []}
            shops={checkoutShops}
            initialShopId={shopId}
            initialPlanId={plan?.planId}
            initialProvider={
              prepaidCheckout
                ? checkoutProviderFromBillingProvider(subscription?.provider)
                : undefined
            }
          />
        </div>
        <ConfirmDialog
          isOpen={cancelConfirmOpen}
          title={t("billing.cancelSubscriptionTitle")}
          message={t("billing.cancelSubscriptionMessage", {
            date: formatDateTime(subscription?.currentPeriodEnd),
          })}
          confirmLabel={t("billing.cancelSubscriptionConfirm")}
          cancelLabel={t("common.cancel")}
          onCancel={() => setCancelConfirmOpen(false)}
          onConfirm={() => {
            confirmCancelSubscription().catch(() => setCancelConfirmOpen(false));
          }}
        />
      </>
    );
  }

  const checkoutModal = (
    <ShopServiceCheckoutModal
      isOpen={checkoutModalOpen}
      onClose={() => setCheckoutModalOpen(false)}
      title={
        prepaidCheckout ? t("billing.extendPrepaidTitle") : t("billing.subscribeCustomerService")
      }
      plans={plan ? [plan] : []}
      shops={checkoutShops}
      initialShopId={shopId}
      initialPlanId={plan?.planId}
      initialProvider={
        prepaidCheckout ? checkoutProviderFromBillingProvider(subscription?.provider) : undefined
      }
    />
  );

  if (variant === "inline") {
    return (
      <>
        <div className="cs-billing-inline">
          <div className="cs-billing-inline-head">
            <span>
              {plan ? billingPlanDisplayName(t, plan) : t("billing.customerServiceUnlimited")}
            </span>
            <span className="badge badge-warning">{entitlementStatusLabel(t, entitlement)}</span>
          </div>
          <p className="cs-billing-access-copy">
            {t("billing.customerServiceUpgrade", {
              price: planPriceLine(plan, monthLabel),
            })}
          </p>
          {!plan && <TkAlert tone="danger">{t("billing.planDefinitionsUnavailable")}</TkAlert>}
          <div className="cs-billing-payment-actions cs-billing-payment-actions-inline">
            <TkButton
              variant="primary"
              size="sm"
              onClick={() => {
                setPrepaidCheckout(false);
                setCheckoutModalOpen(true);
              }}
              disabled={!plan}
            >
              {t("billing.subscribeCustomerService")}
            </TkButton>
          </div>
        </div>
        {checkoutModal}
      </>
    );
  }

  return (
    <>
      <div className="cs-billing-access-card">
        <div className="cs-billing-access-head">
          <span>
            {plan ? billingPlanDisplayName(t, plan) : t("billing.customerServiceUnlimited")}
          </span>
          <span className="badge badge-warning">{entitlementStatusLabel(t, entitlement)}</span>
        </div>
        <p className="cs-billing-access-copy">
          {t("billing.customerServiceUpgrade", {
            price: planPriceLine(plan, monthLabel),
          })}
        </p>
        {!plan && <TkAlert tone="danger">{t("billing.planDefinitionsUnavailable")}</TkAlert>}
        <div className="cs-billing-payment-actions">
          <TkButton
            variant="primary"
            onClick={() => {
              setPrepaidCheckout(false);
              setCheckoutModalOpen(true);
            }}
            disabled={!plan}
          >
            {t("billing.subscribeCustomerService")}
          </TkButton>
        </div>
      </div>
      {checkoutModal}
    </>
  );
});
