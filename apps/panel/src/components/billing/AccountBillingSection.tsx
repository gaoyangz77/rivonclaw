import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { GQL } from "@rivonclaw/core";
import type {
  AccountLlmBillingStatus,
  BillingEntitlementStatus,
  BillingPlanDefinition,
  Shop,
} from "@rivonclaw/core/models";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { ChevronRightIcon } from "../icons.js";
import { ShopServiceCheckoutModal } from "./ShopServiceCheckoutModal.js";
import { AccountServiceMembershipStatus } from "./AccountServiceMembershipStatus.js";
import { TkButton, TkConfirmDialog as ConfirmDialog, TkProgress } from "../design-system/index.js";
import { TkModal as Modal } from "../design-system/Overlays.js";
import {
  billingEnumLabel,
  billingPlanDisplayName,
  checkoutProviderFromBillingProvider,
  entitlementSourceLabel,
  entitlementStatusLabel,
  isAccountServiceEntitlement,
  findPlanDefinition,
  isHighestAccountPlan,
  shouldShowRenewalReminder,
  sortUsageWindows,
  upgradeableAccountPlans,
  type CheckoutProvider,
  usagePercentLabel,
} from "./billing-labels.js";
import { shopCollectionDisplayName, shopCollectionName } from "../../lib/shop-collections.js";
import {
  shopDisplayLabel,
  shopSelectSearchTerms,
  type ShopDisplayLabel,
} from "../../lib/shop-display.js";
import {
  buildShopServiceBillingGroups,
  type ShopServiceBillingGroup,
  type ShopServiceBillingRow,
} from "../../lib/shop-billing-groups.js";
import panelI18n from "../../i18n/index.js";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import {
  TkAlert,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPrivate,
  TkTableFrame,
} from "../design-system/index.js";

type ShopServiceKey = "customerService" | "inventory" | "affiliate";
const SHOP_SERVICE_KEYS: readonly ShopServiceKey[] = ["customerService", "inventory", "affiliate"];
const STANDALONE_SHOP_SERVICE_KEYS: readonly ShopServiceKey[] = ["inventory", "affiliate"];

interface BillingCancelTarget {
  product: string;
  scopeType: string;
  scopeId: string;
  currentPeriodEnd: string | null;
}

function billingCancelTarget(entitlement: BillingEntitlementStatus): BillingCancelTarget {
  return {
    product: entitlement.product,
    scopeType: entitlement.scopeType,
    scopeId: entitlement.scopeId,
    currentPeriodEnd: entitlement.subscription?.currentPeriodEnd ?? null,
  };
}

/**
 * A collection label is built from the member shop names, so it is sensitive
 * unless every member fell back to an alias or an id. Asking whether the label
 * equals one of the shop names keeps the judgement tied to what
 * `shopCollectionDisplayName` actually returned instead of restating its rule.
 */
function collectionDisplayLabel(shops: readonly Shop[]): ShopDisplayLabel {
  const name = shopCollectionName(shops);
  return {
    text: shopCollectionDisplayName(shops),
    sensitive: shops.some((shop) => shop.shopName?.trim() === name),
  };
}

function rowDisplayLabel(row: ShopServiceBillingRow & { shops?: Shop[] }): ShopDisplayLabel {
  return row.shops && row.shops.length > 1
    ? collectionDisplayLabel(row.shops)
    : shopDisplayLabel(row.shop, row.billing?.shopName ?? row.shop.shopName);
}

function serviceProduct(key: ShopServiceKey): string {
  if (key === "customerService") return GQL.BillableProduct.EcomCustomerService;
  if (key === "inventory") return GQL.BillableProduct.EcomInventory;
  return GQL.BillableProduct.EcomAffiliate;
}

function formatDateTime(value?: string | null): string {
  return formatLocalizedDateTime(value, panelI18n.language, undefined, "-");
}

function formatMoneyFromMinor(amountMinor: number, currency: string): string {
  const amount = amountMinor / 100;
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 2,
  }).format(amount);
}

function subscriptionAmount(subscription: BillingEntitlementStatus["subscription"]): string | null {
  if (subscription?.planId === GQL.BillingPlanId.EcomCustomerServiceAccountMonthly) return panelI18n.t("billing.offlineSettlement");
  return subscription
    ? formatMoneyFromMinor(subscription.amountMinor, subscription.currency)
    : null;
}

function entitlementBadgeClass(entitlement: BillingEntitlementStatus | null): string {
  if (entitlement?.allowed) return "badge badge-active";
  if (entitlement?.code === "PAYMENT_REQUIRED") return "badge badge-warning";
  return "badge badge-muted";
}

function paymentBadgeClass(status: string): string {
  if (status === "SUCCEEDED") return "badge badge-success";
  if (status === "PENDING" || status === "REQUIRES_PAYMENT") return "badge badge-warning";
  if (status === "FAILED" || status === "CANCELED") return "badge badge-danger";
  return "badge badge-muted";
}

function UsageList({ entitlement }: { entitlement: BillingEntitlementStatus | null }) {
  const { t } = useTranslation();
  if (!entitlement?.usage.length) {
    return <span className="billing-muted">{t("billing.noUsage")}</span>;
  }

  return (
    <div className="billing-usage-list">
      {sortUsageWindows(entitlement.usage).map((usage) => (
        <div key={`${usage.metric}:${usage.window}`} className="billing-usage-card">
          <div className="billing-usage-card-head">
            <span className="billing-usage-name">
              {billingEnumLabel(t, "usageMetric", usage.metric)}
            </span>
            <span className="badge badge-muted">
              {billingEnumLabel(t, "usageWindow", usage.window)}
            </span>
          </div>
          <TkProgress
            label={billingEnumLabel(t, "usageMetric", usage.metric)}
            hideLabel
            value={usage.remainingPercent}
            max={100}
            tone={usage.remainingPercent <= 20 ? "danger" : "accent"}
            valueText={t("billing.usageRemainingPercent", {
              percent: usagePercentLabel(usage.remainingPercent),
            })}
          />
          <div className="billing-muted">
            {t("account.quotaRefreshAt", { time: formatDateTime(usage.refreshAt) })}
          </div>
        </div>
      ))}
    </div>
  );
}

function BillingMetaItem({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="billing-meta-item">
      <span className="billing-meta-label">{label}</span>
      <span className="billing-meta-value">{value || "-"}</span>
    </div>
  );
}

function AccountSubscriptionDetailModal({
  isOpen,
  title,
  entitlement,
  onClose,
  onExtendPrepaid,
  onManagePaymentMethod,
  onCancelSubscription,
}: {
  isOpen: boolean;
  title: string;
  entitlement: BillingEntitlementStatus | null;
  onClose: () => void;
  onExtendPrepaid?: () => void;
  onManagePaymentMethod?: () => Promise<void>;
  onCancelSubscription?: () => void;
}) {
  const { t } = useTranslation();
  const subscription = entitlement?.subscription ?? null;
  const [portalPending, setPortalPending] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);

  async function handleManagePaymentMethod() {
    if (!onManagePaymentMethod) return;
    setPortalPending(true);
    setPortalError(null);
    try {
      await onManagePaymentMethod();
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : String(err));
    } finally {
      setPortalPending(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div className="service-detail-body">
        <div className="billing-meta-grid">
          <BillingMetaItem
            label={t("billing.subscriptionStatus")}
            value={entitlementStatusLabel(t, entitlement)}
          />
          <BillingMetaItem
            label={t("billing.source")}
            value={entitlementSourceLabel(t, entitlement)}
          />
          <BillingMetaItem
            label={t("billing.validUntil")}
            value={formatDateTime(entitlement?.validUntil)}
          />
          {subscription && (
            <>
              <BillingMetaItem
                label={t("billing.renewalMode")}
                value={billingEnumLabel(t, "renewalMode", subscription.renewalMode)}
              />
              <BillingMetaItem
                label={t("billing.subscriptionAmount")}
                value={subscriptionAmount(subscription)}
              />
              <BillingMetaItem
                label={t("billing.startsAt")}
                value={formatDateTime(subscription.currentPeriodStart)}
              />
              {subscription.graceUntil && (
                <BillingMetaItem
                  label={t("billing.graceUntil")}
                  value={formatDateTime(subscription.graceUntil)}
                />
              )}
            </>
          )}
        </div>
        {(subscription?.cancelAtPeriodEnd ||
          subscription?.renewalMode === GQL.BillingRenewalMode.NonRenewing) && (
          <div className="billing-renewal-warning">{t("billing.cancelAtPeriodEnd")}</div>
        )}
        {onExtendPrepaid && (
          <div className="billing-action-zone">
            <div>
              <strong>{t("billing.extendPrepaidTitle")}</strong>
              <span>
                {t("billing.renewSubscriptionMessage", {
                  date: formatDateTime(subscription?.currentPeriodEnd),
                })}
              </span>
            </div>
            <TkButton type="button" variant="primary" onClick={onExtendPrepaid}>
              {t("billing.extendPrepaid")}
            </TkButton>
          </div>
        )}
        {onManagePaymentMethod && (
          <div className="billing-action-zone">
            <div>
              <strong>{t("billing.managePaymentMethod")}</strong>
              <span>{t("billing.managePaymentMethodMessage")}</span>
            </div>
            <TkButton
              type="button"
              variant="secondary"
              onClick={() => handleManagePaymentMethod().catch(() => {})}
              disabled={portalPending}
            >
              {portalPending ? t("common.loading") : t("billing.changePaymentMethod")}
            </TkButton>
          </div>
        )}
        {portalError && (
          <TkAlert tone="danger">
            {t("billing.errors.checkoutFailed", { message: portalError })}
          </TkAlert>
        )}
        {onCancelSubscription && (
          <div className="billing-danger-zone">
            <div>
              <strong>{t("billing.cancelSubscriptionTitle")}</strong>
              <span>
                {t("billing.cancelSubscriptionMessage", {
                  date: formatDateTime(subscription?.currentPeriodEnd),
                })}
              </span>
            </div>
            <TkButton type="button" variant="danger" onClick={onCancelSubscription}>
              {t("billing.cancelSubscription")}
            </TkButton>
          </div>
        )}
      </div>
    </Modal>
  );
}

function EntitlementSummary({
  title,
  entitlement,
  accountLlm,
  planDefinitions,
}: {
  title: string;
  entitlement: BillingEntitlementStatus | null;
  accountLlm?: AccountLlmBillingStatus | null;
  planDefinitions?: readonly BillingPlanDefinition[];
}) {
  const { t } = useTranslation();
  const subscription = entitlement?.subscription ?? null;
  const entityStore = useEntityStore();
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [checkoutInitialProvider, setCheckoutInitialProvider] = useState<
    CheckoutProvider | undefined
  >(undefined);
  const [checkoutIsRenewal, setCheckoutIsRenewal] = useState(false);
  const accountScopeId = entitlement?.scopeId || entityStore.currentUser?.userId || null;
  const hasAccountSubscription = !!subscription;
  const showRenewalReminder = shouldShowRenewalReminder(entitlement);
  const currentAccountPlan = findPlanDefinition(
    planDefinitions ?? [],
    accountLlm?.planId,
    entitlement?.product,
  );
  const canResumeAccountSubscription =
    !!subscription &&
    subscription.renewalMode !== GQL.BillingRenewalMode.Prepaid &&
    (subscription.cancelAtPeriodEnd ||
      subscription.renewalMode === GQL.BillingRenewalMode.NonRenewing);
  const canRenewOrResumeAccountPlan =
    !!subscription && (canResumeAccountSubscription || showRenewalReminder);
  const upgradeAccountPlans = upgradeableAccountPlans(planDefinitions ?? [], accountLlm?.planId);
  const accountPlans = [
    ...(canRenewOrResumeAccountPlan && currentAccountPlan ? [currentAccountPlan] : []),
    ...upgradeAccountPlans,
  ].filter(
    (plan, index, plans) => plans.findIndex((item) => item.planId === plan.planId) === index,
  );
  const checkoutPlans =
    checkoutIsRenewal && currentAccountPlan
      ? [currentAccountPlan]
      : hasAccountSubscription
        ? upgradeAccountPlans
        : accountPlans;
  const isHighestPlan = isHighestAccountPlan(accountLlm?.planId);
  const canCancelSubscription =
    !!subscription &&
    subscription.renewalMode === GQL.BillingRenewalMode.AutoRenews &&
    !subscription.cancelAtPeriodEnd;
  const canManagePaymentMethod = canCancelSubscription;
  const canExtendPrepaid =
    !!subscription &&
    subscription.renewalMode === GQL.BillingRenewalMode.Prepaid &&
    !!currentAccountPlan &&
    !!accountScopeId;
  const canOpenAccountPlanPicker =
    !isHighestPlan || canRenewOrResumeAccountPlan || canExtendPrepaid || !hasAccountSubscription;

  async function confirmCancelSubscription() {
    if (!entitlement) return;
    await entityStore.cancelBillingSubscriptionAtPeriodEnd({
      product: entitlement.product,
      scopeType: entitlement.scopeType,
      scopeId: entitlement.scopeId,
    });
    setCancelConfirmOpen(false);
    setDetailModalOpen(false);
  }

  async function manageAccountPaymentMethod() {
    if (!entitlement || !accountScopeId) return;
    const url = await entityStore.createStripeBillingPortalSession({
      product: entitlement.product,
      scopeType: entitlement.scopeType,
      scopeId: accountScopeId,
    });
    if (!url) throw new Error(t("billing.errors.missingBillingPortalUrl"));
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function openAccountCheckout(options?: {
    renewal?: boolean;
    preferredProvider?: CheckoutProvider;
  }) {
    setCheckoutIsRenewal(!!options?.renewal);
    setCheckoutInitialProvider(options?.preferredProvider);
    setCheckoutModalOpen(true);
  }

  return (
    <div
      className={`billing-entitlement-tile${hasAccountSubscription ? "" : " billing-entitlement-tile-compact"}`}
    >
      <div className="billing-tile-head">
        <div className="billing-tile-copy">
          <span className="billing-tile-title">{title}</span>
          <div className="billing-tile-subtitle">
            {subscription?.planId
              ? billingEnumLabel(t, "subscriptionStatus", subscription.status)
              : t("billing.accountAiDescription")}
          </div>
        </div>
        <div className="billing-tile-status">
          <span
            className={
              hasAccountSubscription ? entitlementBadgeClass(entitlement) : "badge badge-muted"
            }
          >
            {hasAccountSubscription
              ? entitlementStatusLabel(t, entitlement)
              : t("billing.notSubscribed")}
          </span>
        </div>
      </div>
      {hasAccountSubscription && (
        <div className="billing-meta-grid">
          <BillingMetaItem
            label={t("billing.source")}
            value={entitlementSourceLabel(t, entitlement)}
          />
          <BillingMetaItem
            label={t("billing.renewalMode")}
            value={billingEnumLabel(t, "renewalMode", subscription.renewalMode)}
          />
          <BillingMetaItem
            label={t("billing.subscriptionAmount")}
            value={subscriptionAmount(subscription)}
          />
          {subscription.graceUntil && (
            <BillingMetaItem
              label={t("billing.graceUntil")}
              value={formatDateTime(subscription.graceUntil)}
            />
          )}
          <BillingMetaItem
            label={t("billing.startsAt")}
            value={formatDateTime(subscription.currentPeriodStart)}
          />
          <BillingMetaItem
            label={t("billing.validUntil")}
            value={formatDateTime(entitlement?.validUntil)}
          />
        </div>
      )}
      {showRenewalReminder && (
        <div className="billing-renewal-warning">
          {t("billing.renewalReminder", {
            date: formatDateTime(subscription?.currentPeriodEnd),
          })}
        </div>
      )}
      {hasAccountSubscription && <UsageList entitlement={entitlement} />}
      {accountLlm && (
        <div className="billing-account-actions">
          {(subscription?.cancelAtPeriodEnd ||
            subscription?.renewalMode === GQL.BillingRenewalMode.NonRenewing) && (
            <span className="billing-warning-text">{t("billing.cancelAtPeriodEnd")}</span>
          )}
          {hasAccountSubscription && !canExtendPrepaid && (
            <TkButton variant="secondary" onClick={() => setDetailModalOpen(true)}>
              {t("billing.manageSubscription")}
            </TkButton>
          )}
          {!canOpenAccountPlanPicker ? (
            <span className="badge badge-muted">{t("billing.highestPlan")}</span>
          ) : (
            <TkButton
              variant="primary"
              onClick={() => {
                if (canResumeAccountSubscription) {
                  openAccountCheckout({
                    renewal: true,
                    preferredProvider: checkoutProviderFromBillingProvider(subscription?.provider),
                  });
                  return;
                }
                if (canExtendPrepaid) {
                  openAccountCheckout({
                    renewal: true,
                    preferredProvider: checkoutProviderFromBillingProvider(subscription?.provider),
                  });
                  return;
                }
                openAccountCheckout();
              }}
              disabled={!accountScopeId}
            >
              {!hasAccountSubscription
                ? t("billing.subscribeAccountPlan")
                : canResumeAccountSubscription
                  ? t("billing.renewSubscription")
                  : canExtendPrepaid
                    ? t("billing.extendPrepaid")
                    : canRenewOrResumeAccountPlan && isHighestPlan
                      ? t("billing.renewSubscription")
                      : t("billing.upgradeAccountPlan")}
            </TkButton>
          )}
          {(canResumeAccountSubscription || canExtendPrepaid) && upgradeAccountPlans.length > 0 && (
            <TkButton variant="secondary" onClick={() => openAccountCheckout()}>
              {t("billing.upgradeAccountPlan")}
            </TkButton>
          )}
        </div>
      )}
      {accountLlm && (
        <>
          <ShopServiceCheckoutModal
            isOpen={checkoutModalOpen}
            onClose={() => setCheckoutModalOpen(false)}
            title={
              checkoutIsRenewal
                ? t("billing.extendPrepaidTitle")
                : hasAccountSubscription
                  ? t("billing.changeAccountPlan")
                  : t("billing.subscribeAccountPlan")
            }
            plans={checkoutPlans}
            shops={[]}
            scopeType={GQL.BillingScopeType.Account}
            scopeId={accountScopeId}
            initialPlanId={checkoutPlans[0]?.planId}
            initialProvider={checkoutInitialProvider}
            planLabel={t("billing.chooseAccountPlan")}
            priceNotice={t("billing.upgradeProrationHint")}
            priceNoticePlanIds={upgradeAccountPlans.map((plan) => plan.planId)}
          />
          <AccountSubscriptionDetailModal
            isOpen={detailModalOpen}
            title={title}
            entitlement={entitlement}
            onClose={() => setDetailModalOpen(false)}
            onManagePaymentMethod={canManagePaymentMethod ? manageAccountPaymentMethod : undefined}
            onCancelSubscription={
              canCancelSubscription ? () => setCancelConfirmOpen(true) : undefined
            }
            onExtendPrepaid={
              canExtendPrepaid || canResumeAccountSubscription
                ? () => {
                    setDetailModalOpen(false);
                    openAccountCheckout({
                      renewal: true,
                      preferredProvider: checkoutProviderFromBillingProvider(
                        subscription?.provider,
                      ),
                    });
                  }
                : undefined
            }
          />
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
      )}
    </div>
  );
}

function ShopServiceDetailModal({
  row,
  serviceKey,
  onClose,
  onExtendPrepaid,
  onManagePaymentMethod,
  onCancelSubscription,
}: {
  row: ShopServiceBillingRow & { shops?: Shop[] };
  serviceKey: ShopServiceKey | null;
  onClose: () => void;
  onExtendPrepaid?: (serviceKey: ShopServiceKey, entitlement: BillingEntitlementStatus) => void;
  onManagePaymentMethod?: (entitlement: BillingEntitlementStatus) => Promise<void>;
  onCancelSubscription?: (entitlement: BillingEntitlementStatus) => void;
}) {
  const { t } = useTranslation();
  const entitlement = serviceKey ? (row.billing?.[serviceKey] ?? null) : null;
  const subscription = entitlement?.subscription ?? null;
  const canCancelSubscription =
    !!entitlement &&
    !!subscription &&
    subscription.renewalMode === GQL.BillingRenewalMode.AutoRenews &&
    !subscription.cancelAtPeriodEnd;
  const canManagePaymentMethod = canCancelSubscription;
  const canExtendPrepaid =
    !!entitlement && !!subscription && subscription.renewalMode === GQL.BillingRenewalMode.Prepaid;
  const canResumeSubscription =
    !!entitlement &&
    !!subscription &&
    subscription.renewalMode !== GQL.BillingRenewalMode.Prepaid &&
    (subscription.cancelAtPeriodEnd ||
      subscription.renewalMode === GQL.BillingRenewalMode.NonRenewing);
  const [portalPending, setPortalPending] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);
  const rowLabel = rowDisplayLabel(row);
  const title = serviceKey
    ? `${rowLabel.text} · ${t(`billing.services.${serviceKey}`)}`
    : t("billing.shopServices");
  // `titleSensitive` masks the whole heading, so the service suffix blurs along
  // with the shop name. Splitting the two would mean a `ReactNode` title, and
  // `title` is also the dialog's accessible label. Without a shop name in it —
  // an alias, an id, or the plain service heading — nothing is sensitive.
  const titleSensitive = serviceKey !== null && rowLabel.sensitive;

  async function handleManagePaymentMethod() {
    if (!entitlement || !onManagePaymentMethod) return;
    setPortalPending(true);
    setPortalError(null);
    try {
      await onManagePaymentMethod(entitlement);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : String(err));
    } finally {
      setPortalPending(false);
    }
  }

  if (entitlement && isAccountServiceEntitlement(entitlement)) {
    return (
      <Modal isOpen={serviceKey !== null} onClose={onClose} title={title} titleSensitive={titleSensitive} size="md">
        <AccountServiceMembershipStatus entitlement={entitlement} />
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={serviceKey !== null}
      onClose={onClose}
      title={title}
      titleSensitive={titleSensitive}
      size="md"
    >
      <div className="service-detail-body">
        <div className="billing-meta-grid">
          <BillingMetaItem
            label={t("billing.subscriptionStatus")}
            value={entitlementStatusLabel(t, entitlement)}
          />
          <BillingMetaItem
            label={t("billing.source")}
            value={entitlementSourceLabel(t, entitlement)}
          />
          <BillingMetaItem
            label={t("billing.validUntil")}
            value={formatDateTime(entitlement?.validUntil)}
          />
          {subscription && (
            <>
              <BillingMetaItem
                label={t("billing.renewalMode")}
                value={billingEnumLabel(t, "renewalMode", subscription.renewalMode)}
              />
              <BillingMetaItem
                label={t("billing.subscriptionAmount")}
                value={subscriptionAmount(subscription)}
              />
              <BillingMetaItem
                label={t("billing.startsAt")}
                value={formatDateTime(subscription.currentPeriodStart)}
              />
              <BillingMetaItem
                label={t("billing.subscriptionStatus")}
                value={billingEnumLabel(t, "subscriptionStatus", subscription.status)}
              />
              {subscription.graceUntil && (
                <BillingMetaItem
                  label={t("billing.graceUntil")}
                  value={formatDateTime(subscription.graceUntil)}
                />
              )}
            </>
          )}
        </div>
        {(subscription?.cancelAtPeriodEnd ||
          subscription?.renewalMode === GQL.BillingRenewalMode.NonRenewing) && (
          <div className="billing-renewal-warning">{t("billing.cancelAtPeriodEnd")}</div>
        )}
        {(canExtendPrepaid || canResumeSubscription) &&
          serviceKey &&
          entitlement &&
          onExtendPrepaid && (
            <div className="billing-action-zone">
              <div>
                <strong>{t("billing.extendPrepaidTitle")}</strong>
                <span>
                  {t("billing.renewSubscriptionMessage", {
                    date: formatDateTime(subscription.currentPeriodEnd),
                  })}
                </span>
              </div>
              <TkButton
                type="button"
                variant="primary"
                onClick={() => onExtendPrepaid(serviceKey, entitlement)}
              >
                {t("billing.extendPrepaid")}
              </TkButton>
            </div>
          )}
        {canManagePaymentMethod && onManagePaymentMethod && (
          <div className="billing-action-zone">
            <div>
              <strong>{t("billing.managePaymentMethod")}</strong>
              <span>{t("billing.managePaymentMethodMessage")}</span>
            </div>
            <TkButton
              type="button"
              variant="secondary"
              onClick={() => handleManagePaymentMethod().catch(() => {})}
              disabled={portalPending}
            >
              {portalPending ? t("common.loading") : t("billing.changePaymentMethod")}
            </TkButton>
          </div>
        )}
        {portalError && (
          <TkAlert tone="danger">
            {t("billing.errors.checkoutFailed", { message: portalError })}
          </TkAlert>
        )}
        {canCancelSubscription && onCancelSubscription && (
          <div className="billing-danger-zone">
            <div>
              <strong>{t("billing.cancelSubscriptionTitle")}</strong>
              <span>
                {t("billing.cancelSubscriptionMessage", {
                  date: formatDateTime(subscription.currentPeriodEnd),
                })}
              </span>
            </div>
            <TkButton
              type="button"
              variant="danger"
              onClick={() => onCancelSubscription(entitlement)}
            >
              {t("billing.cancelSubscription")}
            </TkButton>
          </div>
        )}
      </div>
    </Modal>
  );
}

function ShopServiceRow({
  row,
  planDefinitions,
  serviceKeys: serviceKeysProp,
  className,
  nameAccessory,
  emptyServicesMessageKey = "billing.noEnabledShopServices",
}: {
  row: ShopServiceBillingRow & { shops?: Shop[] };
  planDefinitions: readonly BillingPlanDefinition[];
  serviceKeys?: readonly ShopServiceKey[];
  className?: string;
  nameAccessory?: ReactNode;
  emptyServicesMessageKey?: string;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const [cancelTarget, setCancelTarget] = useState<BillingCancelTarget | null>(null);
  const [detailServiceKey, setDetailServiceKey] = useState<ShopServiceKey | null>(null);
  const [checkoutServiceKey, setCheckoutServiceKey] = useState<ShopServiceKey | null>(null);
  const [checkoutProviderOptions, setCheckoutProviderOptions] = useState<
    readonly CheckoutProvider[] | undefined
  >(undefined);
  const [checkoutInitialProvider, setCheckoutInitialProvider] = useState<
    CheckoutProvider | undefined
  >(undefined);
  const [checkoutIsRenewal, setCheckoutIsRenewal] = useState(false);
  const serviceKeys = serviceKeysProp ?? SHOP_SERVICE_KEYS;

  async function confirmCancelService() {
    if (!cancelTarget) return;
    await entityStore.cancelBillingSubscriptionAtPeriodEnd({
      product: cancelTarget.product,
      scopeType: cancelTarget.scopeType,
      scopeId: cancelTarget.scopeId,
    });
    setCancelTarget(null);
    setDetailServiceKey(null);
  }

  async function manageServicePaymentMethod(target: BillingEntitlementStatus) {
    const url = await entityStore.createStripeBillingPortalSession({
      product: target.product,
      scopeType: target.scopeType,
      scopeId: target.scopeId,
    });
    if (!url) throw new Error(t("billing.errors.missingBillingPortalUrl"));
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function servicePlans(key: ShopServiceKey): BillingPlanDefinition[] {
    return planDefinitions.filter((plan) => plan.product === serviceProduct(key));
  }

  function handleServiceClick(key: ShopServiceKey, entitlement: BillingEntitlementStatus | null) {
    if (entitlement?.allowed || isAccountServiceEntitlement(entitlement)) {
      setDetailServiceKey(key);
      return;
    }
    if (servicePlans(key).length) {
      setCheckoutIsRenewal(false);
      setCheckoutProviderOptions(undefined);
      setCheckoutInitialProvider(undefined);
      setCheckoutServiceKey(key);
      return;
    }
    setDetailServiceKey(key);
  }

  function openPrepaidExtension(key: ShopServiceKey) {
    setDetailServiceKey(null);
    setCheckoutIsRenewal(true);
    setCheckoutProviderOptions(undefined);
    setCheckoutInitialProvider(
      checkoutProviderFromBillingProvider(row.billing?.[key]?.subscription?.provider),
    );
    setCheckoutServiceKey(key);
  }

  const checkoutPlans = checkoutServiceKey ? servicePlans(checkoutServiceKey) : [];
  const checkoutInitialPlanId = checkoutServiceKey
    ? (row.billing?.[checkoutServiceKey]?.subscription?.planId ?? checkoutPlans[0]?.planId)
    : checkoutPlans[0]?.planId;
  const rowLabel = rowDisplayLabel(row);
  // Checkout targets the single shop the row was built from, so it carries that
  // shop's own label rather than the collection label the header may show.
  const checkoutShopLabel = shopDisplayLabel(row.shop, row.billing?.shopName ?? row.shop.shopName);

  return (
    <>
      <div className={`billing-shop-row${className ? ` ${className}` : ""}`}>
        <div className="billing-shop-name">
          <TkPrivate className="billing-shop-name-text" sensitive={rowLabel.sensitive}>
            {rowLabel.text}
          </TkPrivate>
          {row.shops && row.shops.length > 1 && (
            <span className="billing-shop-count">{row.shops.length}</span>
          )}
          {nameAccessory}
        </div>
        <div className="billing-shop-services">
          {serviceKeys.length ? (
            serviceKeys.map((key) => {
              const entitlement = row.billing?.[key] ?? null;
              const subscription = entitlement?.subscription ?? null;
              const serviceValidUntil =
                entitlement?.validUntil ?? subscription?.currentPeriodEnd ?? null;
              const showLimitedTimeFree = !!entitlement?.allowed && !serviceValidUntil;
              const showRenewalReminder = shouldShowRenewalReminder(entitlement);
              return (
                <div
                  key={key}
                  className={`billing-shop-service billing-shop-service-clickable ${entitlement?.allowed ? "billing-shop-service-active" : "billing-shop-service-action"}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleServiceClick(key, entitlement)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleServiceClick(key, entitlement);
                    }
                  }}
                >
                  <div className="billing-shop-service-main">
                    <span className="billing-shop-service-label">
                      {t(`billing.services.${key}`)}
                    </span>
                    <span className={entitlementBadgeClass(entitlement)}>
                      {entitlementStatusLabel(t, entitlement)}
                    </span>
                  </div>
                  {(serviceValidUntil || showLimitedTimeFree || subscription) && (
                    <div className="billing-shop-service-foot">
                      {serviceValidUntil && (
                        <span className="billing-shop-service-date">
                          {t("billing.validUntil")}: {formatDateTime(serviceValidUntil)}
                        </span>
                      )}
                      {showLimitedTimeFree && (
                        <span className="billing-shop-service-promo">
                          {t("billing.limitedTimeFree")}
                        </span>
                      )}
                      {subscription && showRenewalReminder && (
                        <span className="billing-warning-text">
                          {t("billing.renewBefore", {
                            date: formatDateTime(subscription.currentPeriodEnd),
                          })}
                        </span>
                      )}
                      {subscription && !isAccountServiceEntitlement(entitlement) &&
                      (subscription.cancelAtPeriodEnd ||
                        subscription.renewalMode === GQL.BillingRenewalMode.NonRenewing) ? (
                        <span className="billing-warning-text">
                          {t("billing.cancelAtPeriodEnd")}
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <span className="billing-muted">{t(emptyServicesMessageKey)}</span>
          )}
        </div>
      </div>
      <ShopServiceDetailModal
        row={row}
        serviceKey={detailServiceKey}
        onClose={() => setDetailServiceKey(null)}
        onExtendPrepaid={(key) => openPrepaidExtension(key)}
        onManagePaymentMethod={manageServicePaymentMethod}
        onCancelSubscription={(target) => setCancelTarget(billingCancelTarget(target))}
      />
      <ShopServiceCheckoutModal
        isOpen={checkoutServiceKey !== null}
        onClose={() => setCheckoutServiceKey(null)}
        title={
          checkoutIsRenewal
            ? t("billing.extendPrepaidTitle")
            : checkoutServiceKey
              ? t(`billing.subscribeService.${checkoutServiceKey}`)
              : t("billing.subscribeShopServices")
        }
        plans={checkoutPlans}
        shops={[
          {
            shopId: row.shop.id,
            shopName: checkoutShopLabel.text,
            shopNameSensitive: checkoutShopLabel.sensitive,
            shopSearchTerms: shopSelectSearchTerms(row.shop, row.shop.id),
          },
        ]}
        initialShopId={row.shop.id}
        initialPlanId={checkoutInitialPlanId}
        providerOptions={checkoutProviderOptions}
        initialProvider={checkoutInitialProvider}
      />
      <ConfirmDialog
        isOpen={cancelTarget !== null}
        title={t("billing.cancelSubscriptionTitle")}
        message={t("billing.cancelSubscriptionMessage", {
          date: formatDateTime(cancelTarget?.currentPeriodEnd),
        })}
        confirmLabel={t("billing.cancelSubscriptionConfirm")}
        cancelLabel={t("common.cancel")}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          confirmCancelService().catch(() => setCancelTarget(null));
        }}
      />
    </>
  );
}

function BillingShopServiceGroup({
  group,
  planDefinitions,
}: {
  group: ShopServiceBillingGroup;
  planDefinitions: readonly BillingPlanDefinition[];
}) {
  const { t } = useTranslation();
  const [childrenVisible, setChildrenVisible] = useState(false);
  const isCollection = group.shops.length > 1;

  if (!isCollection) {
    return (
      <div className="billing-shop-collection">
        {group.rows.map((row) => (
          <ShopServiceRow key={row.shop.id} row={row} planDefinitions={planDefinitions} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`billing-shop-collection${childrenVisible ? " billing-shop-collection-open" : ""}`}
    >
      {group.customerServiceRow && (
        <ShopServiceRow
          row={group.customerServiceRow}
          planDefinitions={planDefinitions}
          serviceKeys={["customerService"]}
          className="billing-shop-collection-header"
          nameAccessory={
            <button
              type="button"
              className={`billing-shop-collection-toggle${childrenVisible ? " billing-shop-collection-toggle-open" : ""}`}
              onClick={() => setChildrenVisible((value) => !value)}
              aria-expanded={childrenVisible}
              title={childrenVisible ? t("common.collapseMessage") : t("common.expandMessage")}
            >
              <ChevronRightIcon />
            </button>
          }
        />
      )}
      {childrenVisible && (
        <div className="billing-shop-collection-children">
          {group.rows.map((row) => (
            <ShopServiceRow
              key={row.shop.id}
              row={row}
              planDefinitions={planDefinitions}
              serviceKeys={STANDALONE_SHOP_SERVICE_KEYS}
              className="billing-shop-collection-child"
              emptyServicesMessageKey="billing.noStandaloneShopServices"
            />
          ))}
        </div>
      )}
    </div>
  );
}

const ShopServiceSubscriptionFlow = observer(function ShopServiceSubscriptionFlow({
  groups,
  planDefinitions,
}: {
  groups: readonly ShopServiceBillingGroup[];
  planDefinitions: readonly BillingPlanDefinition[];
}) {
  const { t } = useTranslation();
  const servicePlans = planDefinitions.filter(
    (plan) => plan.product === GQL.BillableProduct.EcomCustomerService,
  );
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const candidateShops = groups
    .map((group) => group.customerServiceRow)
    .filter(
      (row): row is NonNullable<ShopServiceBillingGroup["customerServiceRow"]> =>
        !!row &&
        !isAccountServiceEntitlement(row.billing?.customerService) &&
        (!row.billing?.customerService.allowed ||
          shouldShowRenewalReminder(row.billing.customerService)),
    )
    .map((row) => {
      const label = rowDisplayLabel(row);
      return {
        shopId: row.shop.id,
        shopName: label.text,
        shopNameSensitive: label.sensitive,
        shopSearchTerms: [
          ...new Set(row.shops.flatMap((shop) => shopSelectSearchTerms(shop, shop.id))),
        ],
      };
    });

  return (
    <div className="billing-shop-subscribe-flow" data-tutorial-id="billing-subscribe-flow">
      <div className="billing-flow-head">
        <div>
          <h5>{t("billing.subscribeShopServices")}</h5>
          <p>{t("billing.shopSubscriptionHint")}</p>
        </div>
      </div>

      {!servicePlans.length ? (
        <TkAlert tone="danger">{t("billing.planDefinitionsUnavailable")}</TkAlert>
      ) : !candidateShops.length ? (
        <div className="billing-empty">{t("billing.noShopsNeedService")}</div>
      ) : (
        <div className="billing-flow-cta">
          <TkButton
            type="button"
            variant="primary"
            onClick={() => setCheckoutModalOpen(true)}
          >
            {t("billing.openServiceCheckout")}
          </TkButton>
        </div>
      )}
      <ShopServiceCheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        title={t("billing.subscribeCustomerService")}
        plans={servicePlans}
        shops={candidateShops}
        initialPlanId={servicePlans[0]?.planId}
      />
    </div>
  );
});

/**
 * Reads `payments` from the store itself rather than taking the array as a
 * prop. Payment history arrives incrementally - Desktop ingests the
 * `readPayments` response and the Panel applies the resulting `entity-patch`
 * frames - and the items are what change, never the array reference the parent
 * would hand down. A plain child dereferencing a passed-in array is outside any
 * observer's tracking, so on the first visit to the billing page it kept
 * rendering the empty state while the store already held the rows.
 */
const PaymentRecords = observer(function PaymentRecords() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();

  const displayPayments = entityStore.payments
    .filter(
      (payment) =>
        payment.status === GQL.PaymentStatus.Succeeded ||
        payment.status === GQL.PaymentStatus.Failed ||
        payment.status === GQL.PaymentStatus.Canceled,
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (!displayPayments.length) {
    return <div className="billing-empty">{t("billing.noCompletedPayments")}</div>;
  }

  return (
    <TkTableFrame>
      <table className="billing-table">
        <thead>
          <tr>
            <th className="tk-v1-table-cell-shrink">{t("billing.payment.provider")}</th>
            <th className="tk-v1-table-cell-shrink">{t("billing.payment.method")}</th>
            <th className="tk-v1-table-cell-shrink">{t("billing.payment.status")}</th>
            <th className="tk-v1-table-cell-shrink">{t("billing.payment.currency")}</th>
            <th className="tk-v1-table-cell-numeric">{t("billing.payment.amount")}</th>
            <th>{t("billing.payment.subject")}</th>
            <th className="tk-v1-table-cell-shrink">{t("billing.payment.createdUpdated")}</th>
            <th className="tk-v1-table-cell-shrink">{t("billing.payment.paidAt")}</th>
          </tr>
        </thead>
        <tbody>
          {displayPayments.map((payment) => (
            <tr key={payment.id}>
              <td className="tk-v1-table-cell-shrink">
                {billingEnumLabel(t, "provider", payment.provider)}
              </td>
              <td className="tk-v1-table-cell-shrink">
                {billingEnumLabel(t, "paymentMethod", payment.method)}
              </td>
              <td className="tk-v1-table-cell-shrink">
                <span className={paymentBadgeClass(payment.status)}>
                  {billingEnumLabel(t, "paymentStatus", payment.status)}
                </span>
              </td>
              <td className="tk-v1-table-cell-shrink">{payment.currency}</td>
              <td className="tk-v1-table-cell-numeric">
                {formatMoneyFromMinor(payment.amountMinor, payment.currency)}
              </td>
              <td>{payment.subject}</td>
              <td className="tk-v1-table-cell-shrink">
                <div>{formatDateTime(payment.createdAt)}</div>
                <div className="billing-muted">{formatDateTime(payment.updatedAt)}</div>
              </td>
              <td className="tk-v1-table-cell-shrink">{formatDateTime(payment.paidAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </TkTableFrame>
  );
});

export const AccountBillingSection = observer(function AccountBillingSection() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const billingOverview = entityStore.billingOverview;
  const planDefinitions = entityStore.billingPlanDefinitions;
  const accountLlm = billingOverview?.accountLlm ?? null;
  const accountPlan = findPlanDefinition(
    planDefinitions,
    accountLlm?.planId,
    accountLlm?.entitlement.product,
  );
  const shopBillingGroups = buildShopServiceBillingGroups(
    entityStore.shops,
    billingOverview?.shops ?? [],
  );

  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      className="section-card account-billing-section"
      data-tutorial-id="billing-overview"
    >
      <TkPanelHeader
        headingLevel={2}
        title={t("billing.title")}
        description={t("billing.description")}
      />

      <TkPanelBody>
        <div className="billing-dashboard-grid" data-tutorial-id="billing-account-plan">
          {(billingOverview?.accountServices ?? []).filter(item => item.entitlement.subscription).map(item => (
            <AccountServiceMembershipStatus key={item.product} entitlement={item.entitlement} />
          ))}
          <EntitlementSummary
            title={accountPlan ? billingPlanDisplayName(t, accountPlan) : t("billing.accountAi")}
            entitlement={accountLlm?.entitlement ?? null}
            accountLlm={accountLlm}
            planDefinitions={planDefinitions}
          />
        </div>

        <div className="billing-subsection" data-tutorial-id="billing-shop-services">
          <h3>{t("billing.shopServices")}</h3>
          <ShopServiceSubscriptionFlow
            groups={shopBillingGroups}
            planDefinitions={planDefinitions}
          />
          <div className="billing-shop-list" data-tutorial-id="billing-shop-list">
            {shopBillingGroups.length ? (
              shopBillingGroups.map((group) => (
                <BillingShopServiceGroup
                  key={group.key}
                  group={group}
                  planDefinitions={planDefinitions}
                />
              ))
            ) : (
              <div className="billing-empty">{t("billing.noShopBilling")}</div>
            )}
          </div>
        </div>

        <div className="billing-subsection" data-tutorial-id="billing-payments">
          <h3>{t("billing.paymentRecords")}</h3>
          <PaymentRecords />
        </div>
      </TkPanelBody>
    </TkPanel>
  );
});
