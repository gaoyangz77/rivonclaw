import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkButton,
  TkFormStack,
  TkLoadingState,
  TkMetric,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkText,
} from "../../../components/design-system/index.js";
import { PlanGateAlert } from "../../../components/billing/PlanGateAlert.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  formatMoneyMinor,
  type CopilotCurrency,
  type CopilotInterval,
} from "../../../lib/copilot-plan.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import { readPlanGateError } from "../../../lib/plan-gate-error.js";
import type { CheckoutTarget } from "../billing-utils.js";
import { checkoutReturnUrl } from "../hooks/useCheckoutReturn.js";

interface PlanCheckoutDialogProps {
  target: CheckoutTarget | null;
  /** The interval the purchase is paid in (an upgrade keeps the subscription's). */
  interval: CopilotInterval;
  /** The currency the purchase is paid in: CNY scans a code, USD pays by card in a new tab. */
  currency: CopilotCurrency;
  onClose: () => void;
}

/**
 * Confirms one purchase: re-quotes it so the seller confirms today's price, says what is paid now
 * and why, and starts the checkout. The payment itself (QR code, or the card page opened in a new
 * tab, then polling) is the shared pending-payment modal, which opens from the store's active checkout.
 */
export const PlanCheckoutDialog = observer(function PlanCheckoutDialog({
  target,
  interval,
  currency,
  onClose,
}: PlanCheckoutDialogProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const [quoteError, setQuoteError] = useState<unknown>(null);
  const [startError, setStartError] = useState<unknown>(null);

  const planId = target?.planId ?? null;
  useEffect(() => {
    setQuoteError(null);
    setStartError(null);
    if (!planId) return;
    let cancelled = false;
    entityStore.copilotPlan.refreshQuote(planId, interval, currency).catch((err: unknown) => {
      if (!cancelled) setQuoteError(err);
    });
    return () => {
      cancelled = true;
    };
  }, [entityStore, planId, interval, currency]);

  if (!target) return null;

  const locale = i18n.language;
  const quote = entityStore.copilotPlan.quoteFor(target.planId, interval, currency);
  const planName = t(`copilotPlan.plans.${target.planId}`);
  const error = quoteError ?? startError;

  function start() {
    setStartError(null);
    const { planId } = target!;
    entityStore
      .startCopilotPlanCheckout({
        planId,
        interval,
        currency,
        ...(currency === "USD"
          ? { successUrl: checkoutReturnUrl("success"), cancelUrl: checkoutReturnUrl("cancel") }
          : {}),
      })
      .then((payment) => {
        if (currency === "USD") {
          if (!payment.checkoutUrl) throw new Error(t("billing.errors.missingCheckoutUrl"));
          window.open(payment.checkoutUrl, "_blank", "noopener,noreferrer");
        }
        onClose();
      })
      .catch((err: unknown) => {
        setStartError(err);
      });
  }

  const periodEnd = quote ? formatLocalizedDate(quote.periodEnd, locale) : "";
  const reason = quote
    ? target.kind === "UPGRADE"
      ? t("copilotPlan.confirm.periodUpgrade", { date: periodEnd })
      : target.kind === "RENEWAL"
        ? t("copilotPlan.confirm.periodRenewal", { plan: planName, date: periodEnd })
        : t("copilotPlan.confirm.periodStart", {
            plan: planName,
            interval: t(`copilotPlan.confirm.intervalWord.${interval}`),
            date: periodEnd,
          })
    : null;

  const title = t(`copilotPlan.confirm.title.${target.kind}`, { plan: planName });

  return (
    <TkModal isOpen onClose={onClose} title={title} hideHeader size="md" padding="none">
      <TkModalHeader title={title} />
      <TkModalBody scroll>
        <TkFormStack>
          {!quote && !error && (
            <TkLoadingState size="inline" label={t("copilotPlan.catalog.quoteLoading")} />
          )}
          {quote && (
            <>
              <TkMetric
                label={t("copilotPlan.confirm.payNow")}
                value={formatMoneyMinor(quote.amountMinor, currency, locale)}
              />
              {quote.discount !== "NONE" && (
                <TkAlert tone="info">
                  {t("copilotPlan.confirm.listPrice")}:{" "}
                  {formatMoneyMinor(quote.listAmountMinor, currency, locale)}.{" "}
                  {quote.discount === "COUPON"
                    ? `${t("copilotPlan.confirm.percentOfList", { percent: quote.couponPercentOfList })}. ${t("copilotPlan.confirm.couponApplied")}`
                    : t("copilotPlan.confirm.annualApplied")}
                </TkAlert>
              )}
              <TkText as="p">{reason}</TkText>
            </>
          )}
          {error !== null &&
            (readPlanGateError(error) ? (
              <PlanGateAlert error={error} />
            ) : (
              <TkAlert tone="danger">
                {t("copilotPlan.confirm.failed", {
                  message: error instanceof Error ? error.message : String(error),
                })}
              </TkAlert>
            ))}
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onClose}>
            {t("copilotPlan.confirm.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            loading={entityStore.paymentInFlight}
            disabled={!quote}
            onClick={start}
          >
            {t("copilotPlan.confirm.proceed")}
          </TkButton>
        }
      />
    </TkModal>
  );
});
