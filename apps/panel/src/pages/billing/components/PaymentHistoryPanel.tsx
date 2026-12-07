import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkEmptyState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkTableFrame,
  type TkBadgeTone,
} from "../../../components/design-system/index.js";
import { billingEnumLabel } from "../../../components/billing/billing-labels.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { formatMoneyMinor } from "../../../lib/copilot-plan.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";

function statusTone(status: string): TkBadgeTone {
  if (status === GQL.PaymentStatus.Succeeded) return "success";
  if (status === GQL.PaymentStatus.Failed || status === GQL.PaymentStatus.Canceled) return "danger";
  return "neutral";
}

/**
 * Finished payments, newest first. Observer on its own: the rows arrive as patches to the store's
 * payment list, and a plain child reading a passed-in array would not track them.
 */
export const PaymentHistoryPanel = observer(function PaymentHistoryPanel() {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const locale = i18n.language;

  const payments = entityStore.payments
    .filter(
      (payment) =>
        payment.status === GQL.PaymentStatus.Succeeded ||
        payment.status === GQL.PaymentStatus.Failed ||
        payment.status === GQL.PaymentStatus.Canceled,
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      data-tutorial-id="billing-payments"
      aria-label={t("copilotPlan.payments.title")}
    >
      <TkPanelHeader title={t("copilotPlan.payments.title")} />
      {payments.length === 0 ? (
        <TkPanelBody>
          <TkEmptyState title={t("billing.noCompletedPayments")} />
        </TkPanelBody>
      ) : (
        <TkTableFrame variant="embedded">
          <table>
            <thead>
              <tr>
                <th>{t("billing.payment.subject")}</th>
                <th className="tk-v1-table-cell-shrink">{t("billing.payment.status")}</th>
                <th className="tk-v1-table-cell-numeric">{t("billing.payment.amount")}</th>
                <th className="tk-v1-table-cell-shrink">{t("billing.payment.createdUpdated")}</th>
                <th className="tk-v1-table-cell-shrink">{t("billing.payment.paidAt")}</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.subject}</td>
                  <td className="tk-v1-table-cell-shrink">
                    <TkBadge tone={statusTone(payment.status)}>
                      {billingEnumLabel(t, "paymentStatus", payment.status)}
                    </TkBadge>
                  </td>
                  <td className="tk-v1-table-cell-numeric">
                    {formatMoneyMinor(payment.amountMinor, payment.currency, locale)}
                  </td>
                  <td className="tk-v1-table-cell-shrink">
                    {formatLocalizedDateTime(payment.createdAt, locale, undefined, "-")}
                  </td>
                  <td className="tk-v1-table-cell-shrink">
                    {formatLocalizedDateTime(payment.paidAt, locale, undefined, "-")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TkTableFrame>
      )}
    </TkPanel>
  );
});
