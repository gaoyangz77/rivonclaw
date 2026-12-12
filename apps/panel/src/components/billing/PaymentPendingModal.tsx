import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkModal as Modal, TkModalBody, TkModalFooter } from "../design-system/Overlays.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { billingEnumLabel } from "./billing-labels.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkQrImage,
  TkText,
  type TkBadgeTone,
} from "../design-system/index.js";

interface PaymentPendingModalProps {
  paymentId: string | null;
  onClose: () => void;
  onSuccessComplete?: () => void;
}

function paymentBadgeTone(status: string): TkBadgeTone {
  if (status === "SUCCEEDED") return "success";
  if (status === "PENDING" || status === "REQUIRES_PAYMENT") return "warning";
  if (status === "FAILED" || status === "CANCELED") return "danger";
  return "neutral";
}

export const PaymentPendingModal = observer(function PaymentPendingModal({
  paymentId,
  onClose,
  onSuccessComplete,
}: PaymentPendingModalProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [finalizing, setFinalizing] = useState(false);
  const [autoCloseSeconds, setAutoCloseSeconds] = useState<number | null>(null);
  const pollStartedAtRef = useRef<number | null>(null);
  const finalizedPaymentIdRef = useRef<string | null>(null);
  const successClosedPaymentIdRef = useRef<string | null>(null);
  const autoCloseTimerRef = useRef<number | null>(null);
  const autoCloseIntervalRef = useRef<number | null>(null);

  const payment =
    paymentId && entityStore.activeCheckout?.id === paymentId ? entityStore.activeCheckout : null;
  const qrSource = payment?.qrCode ?? null;
  const billingScopeId = payment?.billingScopeId ?? null;
  const provider = payment?.provider ?? null;
  const status = payment?.status ?? null;
  const subject = payment?.subject ?? "";
  const isLakala = provider === "LAKALA";
  const isStripe = provider === "STRIPE";
  const succeeded = status === "SUCCEEDED";
  const pollable = status === "PENDING" || status === "REQUIRES_PAYMENT";
  const checkoutError = entityStore.checkoutError;

  useEffect(() => {
    if (autoCloseTimerRef.current !== null) {
      window.clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    pollStartedAtRef.current = paymentId ? Date.now() : null;
    finalizedPaymentIdRef.current = null;
    successClosedPaymentIdRef.current = null;
    setFinalizing(false);
    setAutoCloseSeconds(null);
  }, [paymentId]);

  useEffect(
    () => () => {
      if (autoCloseTimerRef.current !== null) {
        window.clearTimeout(autoCloseTimerRef.current);
      }
      if (autoCloseIntervalRef.current !== null) {
        window.clearInterval(autoCloseIntervalRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    setQrDataUrl(null);
    if (!isLakala || !qrSource) return;
    QRCode.toDataURL(qrSource, { width: 260, margin: 1 })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isLakala, qrSource]);

  const closeModal = useCallback(() => {
    if (autoCloseTimerRef.current !== null) {
      window.clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    if (autoCloseIntervalRef.current !== null) {
      window.clearInterval(autoCloseIntervalRef.current);
      autoCloseIntervalRef.current = null;
    }
    setFinalizing(false);
    setAutoCloseSeconds(null);
    onClose();
    if (succeeded && paymentId && successClosedPaymentIdRef.current !== paymentId) {
      successClosedPaymentIdRef.current = paymentId;
      onSuccessComplete?.();
    }
  }, [onClose, onSuccessComplete, paymentId, succeeded]);

  const finalizeSuccess = useCallback(async () => {
    if (!paymentId || finalizedPaymentIdRef.current === paymentId) return;
    finalizedPaymentIdRef.current = paymentId;
    setFinalizing(true);
    setAutoCloseSeconds(5);
    if (autoCloseIntervalRef.current !== null) {
      window.clearInterval(autoCloseIntervalRef.current);
    }
    autoCloseIntervalRef.current = window.setInterval(() => {
      setAutoCloseSeconds((seconds) => {
        if (seconds === null) return seconds;
        return Math.max(0, seconds - 1);
      });
    }, 1000);
    try {
      await entityStore.refreshBillingAfterPayment();
    } finally {
      autoCloseTimerRef.current = window.setTimeout(() => {
        closeModal();
      }, 5000);
    }
  }, [closeModal, entityStore, paymentId]);

  useEffect(() => {
    if (succeeded) {
      finalizeSuccess().catch(() => {});
    }
  }, [finalizeSuccess, succeeded]);

  useEffect(() => {
    if (!paymentId || (!isLakala && !isStripe) || !pollable || succeeded) return;
    if (!pollStartedAtRef.current) pollStartedAtRef.current = Date.now();
    const timer = window.setInterval(() => {
      const startedAt = pollStartedAtRef.current ?? Date.now();
      if (Date.now() - startedAt > 5 * 60 * 1000) {
        window.clearInterval(timer);
        entityStore.setCheckoutError(t("billing.errors.pollingExpired"), billingScopeId);
        return;
      }
      entityStore
        .refreshPayment(paymentId)
        .then((updated) => {
          if (updated?.status === "SUCCEEDED") {
            return finalizeSuccess();
          }
          return undefined;
        })
        .catch(() => {});
    }, 4000);
    return () => window.clearInterval(timer);
  }, [
    billingScopeId,
    entityStore,
    finalizeSuccess,
    isLakala,
    isStripe,
    paymentId,
    pollable,
    succeeded,
    t,
  ]);

  return (
    <Modal
      isOpen={payment !== null}
      onClose={closeModal}
      title={t("billing.paymentPending.title")}
      size="md"
      padding="none"
    >
      {payment && (
        <>
          <TkModalBody className="payment-pending-body">
            <div className="payment-pending-summary">
              <TkBadge tone={paymentBadgeTone(status ?? "")}>
                {billingEnumLabel(t, "paymentStatus", status)}
              </TkBadge>
              <TkText strong>{subject}</TkText>
            </div>

            {isStripe && (
              <TkText as="div" tone="secondary" size="supporting">
                {t("billing.paymentPending.stripeHelp")}
              </TkText>
            )}

            {isLakala && (
              <div className="payment-qr-wrap">
                <TkQrImage
                  src={qrDataUrl}
                  alt={t("billing.paymentPending.qrAlt")}
                  placeholder={
                    qrSource ? t("common.loading") : t("billing.paymentPending.qrUnavailable")
                  }
                />
                {!qrSource && <TkAlert tone="danger">{t("billing.errors.missingQrCode")}</TkAlert>}
                <TkText as="div" tone="secondary" size="supporting">
                  {t("billing.paymentPending.lakalaHelp")}
                </TkText>
              </div>
            )}

            {checkoutError && (
              <TkAlert tone="danger">
                {t("billing.errors.checkoutFailed", { message: checkoutError })}
              </TkAlert>
            )}

            {succeeded && (
              <TkAlert tone="success" title={t("billing.paymentPending.success")}>
                {finalizing
                  ? t("billing.paymentPending.successCountdown", { count: autoCloseSeconds ?? 5 })
                  : t("billing.paymentPending.successClosing")}
              </TkAlert>
            )}
          </TkModalBody>
          <TkModalFooter
            cancel={
              <TkButton variant="secondary" onClick={closeModal}>
                {t("common.close")}
              </TkButton>
            }
          />
        </>
      )}
    </Modal>
  );
});
