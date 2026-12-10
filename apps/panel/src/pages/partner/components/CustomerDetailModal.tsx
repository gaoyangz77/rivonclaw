import { useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { AGENT_CUSTOMER_QUERY } from "../../../api/partner-queries.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkEmptyState,
  TkKeyValueList,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkSection,
  TkStack,
  TkTableFrame,
  TkText,
} from "../../../components/design-system/index.js";
import { formatLocalizedDate, formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import {
  customerLabel,
  customerSubline,
  formatPartnerMoney,
  formatRate,
  planEnd,
  planLabel,
} from "../partner-utils.js";
import { CustomerName, PlanCell, PlanEndBadge, PriceValue } from "./PartnerCells.js";

/**
 * One customer's record: their facts, their plan payments and the commission booked for each, in a
 * dialog. Mounted per customer (keyed by the caller) and given only the id: the record is read
 * fresh, so a name saved from here shows at once.
 */
export function CustomerDetailModal({
  customerUserId,
  now,
  onClose,
  onEditAlias,
}: {
  customerUserId: string;
  now: number;
  onClose: () => void;
  onEditAlias: () => void;
}) {
  const { t, i18n } = useTranslation();
  const query = useQuery<{ agentCustomer: GQL.AgentCustomerDetail }, { customerUserId: string }>(
    AGENT_CUSTOMER_QUERY,
    { variables: { customerUserId }, fetchPolicy: "cache-and-network" },
  );
  const detail = query.data?.agentCustomer;
  const row = detail?.customer;
  const money = (minor: number, currency: string) => formatPartnerMoney(minor, currency, i18n.language);

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={row ? customerLabel(row) : t("partner.title")}
      size="xl"
      padding="none"
      hideHeader
      closeLabel={t("common.close")}
    >
      <TkModalHeader
        title={row ? <CustomerName row={row} onEditAlias={onEditAlias} /> : t("partner.title")}
        description={row ? customerSubline(row) : undefined}
      />
      <TkModalBody scroll>
        {query.error && !detail ? (
          <TkAlert
            tone="danger"
            actions={
              <TkButton size="sm" variant="secondary" onClick={() => void query.refetch()}>
                {t("partner.retry")}
              </TkButton>
            }
          >
            {t("partner.loadFailed")}
          </TkAlert>
        ) : !detail || !row ? (
          <TkLoadingState size="inline" label={t("common.loading")} />
        ) : (
          <TkStack>
            <TkKeyValueList
              items={[
                {
                  id: "signedUp",
                  label: t("partner.detail.signedUp"),
                  value: formatLocalizedDate(row.referredAt, i18n.language),
                },
                {
                  id: "shops",
                  label: t("partner.detail.shops"),
                  value: row.shopNames.length
                    ? row.shopNames.join(", ")
                    : t("partner.customers.noShops"),
                },
                {
                  id: "ai",
                  label: t("partner.detail.ai"),
                  value:
                    row.aiCustomerServiceOn || row.aiAffiliateOn ? (
                      <span className="partner-badges">
                        {row.aiCustomerServiceOn ? (
                          <TkBadge tone="accent">{t("partner.detail.aiCustomerService")}</TkBadge>
                        ) : null}
                        {row.aiAffiliateOn ? (
                          <TkBadge tone="accent">{t("partner.detail.aiAffiliate")}</TkBadge>
                        ) : null}
                      </span>
                    ) : (
                      t("partner.detail.aiOff")
                    ),
                },
                { id: "plan", label: t("partner.detail.plan"), value: <PlanCell row={row} /> },
                { id: "price", label: t("partner.detail.price"), value: <PriceValue row={row} /> },
                {
                  id: "ends",
                  label: t("partner.detail.ends"),
                  value: row.currentPeriodEnd ? (
                    <span className="partner-badges">
                      <span>{formatLocalizedDate(row.currentPeriodEnd, i18n.language)}</span>
                      <PlanEndBadge end={planEnd(row, now)} />
                    </span>
                  ) : (
                    "—"
                  ),
                },
                {
                  id: "rate",
                  label: t("partner.detail.rate"),
                  value: formatRate(detail.currentRate.rateBps, i18n.language),
                },
              ]}
            />
            <TkSection title={t("partner.detail.payments")}>
              {detail.payments.length === 0 ? (
                <TkEmptyState size="compact" title={t("partner.detail.noPayments")} headingLevel={4} />
              ) : (
                <TkTableFrame>
                  <table>
                    <thead>
                      <tr>
                        <th>{t("partner.detail.paidAt")}</th>
                        <th>{t("partner.detail.planColumn")}</th>
                        <th className="tk-v1-table-cell-numeric">{t("partner.detail.listPrice")}</th>
                        <th className="tk-v1-table-cell-numeric">{t("partner.detail.paid")}</th>
                        <th className="tk-v1-table-cell-numeric">{t("partner.detail.commission")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.payments.flatMap((payment) => {
                        const earned = payment.commissions.filter(
                          (entry) => entry.kind === GQL.AgentCommissionKind.Earned,
                        );
                        const refunds = payment.commissions.filter(
                          (entry) => entry.kind === GQL.AgentCommissionKind.Reversed,
                        );
                        return [
                          <tr key={payment.paymentId}>
                            <td>{formatLocalizedDateTime(payment.paidAt, i18n.language)}</td>
                            <td>{planLabel(t, payment.planId, payment.billingInterval)}</td>
                            <td className="tk-v1-table-cell-numeric">
                              {payment.listAmountMinor == null
                                ? "—"
                                : money(payment.listAmountMinor, payment.currency)}
                            </td>
                            <td className="tk-v1-table-cell-numeric">
                              {money(payment.paidAmountMinor, payment.currency)}
                            </td>
                            <td className="tk-v1-table-cell-numeric">
                              {earned.length === 0
                                ? "—"
                                : money(
                                    earned.reduce((sum, entry) => sum + entry.amountMinor, 0),
                                    payment.currency,
                                  )}
                            </td>
                          </tr>,
                          ...refunds.map((entry) => (
                            <tr key={entry.id}>
                              <td>{formatLocalizedDateTime(entry.createdAt, i18n.language)}</td>
                              <td>
                                <TkBadge tone="danger">{t("partner.detail.refund")}</TkBadge>
                              </td>
                              <td className="tk-v1-table-cell-numeric">{"—"}</td>
                              <td className="tk-v1-table-cell-numeric">
                                {t("partner.commissions.refundAmount", {
                                  amount: money(entry.baseAmountMinor, entry.currency),
                                })}
                              </td>
                              <td className="tk-v1-table-cell-numeric">
                                {money(entry.amountMinor, entry.currency)}
                              </td>
                            </tr>
                          )),
                        ];
                      })}
                    </tbody>
                  </table>
                </TkTableFrame>
              )}
            </TkSection>
          </TkStack>
        )}
      </TkModalBody>
      {row ? (
        <TkModalFooter
          start={
            <TkText strong>
              {t("partner.detail.total", {
                amount:
                  row.commissionNet.length === 0
                    ? "—"
                    : row.commissionNet
                        .map((net) => money(net.amountMinor, net.currency))
                        .join(" / "),
              })}
            </TkText>
          }
        />
      ) : null}
    </TkModal>
  );
}
