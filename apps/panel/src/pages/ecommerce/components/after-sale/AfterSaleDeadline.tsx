import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { TkText } from "../../../../components/design-system/index.js";
import { afterSaleDeadlineState, type AfterSaleDuration } from "../../../../lib/after-sale.js";

export function formatAfterSaleDuration(t: TFunction, duration: AfterSaleDuration): string {
  return t(`ecommerce.afterSale.duration.${duration.format}`, {
    days: duration.days,
    hours: duration.hours,
    minutes: duration.minutes,
  });
}

/** Time left until the platform deadline, or the request's age when the platform sets none. */
export function AfterSaleDeadline({
  sellerActionDeadline,
  createTime,
  nowMs,
}: {
  sellerActionDeadline: string | null;
  createTime: string;
  nowMs: number;
}) {
  const { t } = useTranslation();
  const state = afterSaleDeadlineState({ sellerActionDeadline, createTime }, nowMs);
  if (state.state === "overdue") {
    return (
      <TkText tone="danger" strong numeric>
        {t("ecommerce.afterSale.timeLeft.overdue")}
      </TkText>
    );
  }
  if (state.state === "left") {
    return (
      <TkText tone={state.urgent ? "danger" : "default"} strong={state.urgent} numeric>
        {formatAfterSaleDuration(t, state.duration)}
      </TkText>
    );
  }
  return (
    <span className="after-sale-deadline-none">
      <TkText tone="muted">{t("ecommerce.afterSale.timeLeft.noDeadline")}</TkText>
      <TkText as="small" tone="muted" size="supporting" numeric>
        {t("ecommerce.afterSale.timeLeft.waiting", {
          duration: formatAfterSaleDuration(t, state.age),
        })}
      </TkText>
    </span>
  );
}
