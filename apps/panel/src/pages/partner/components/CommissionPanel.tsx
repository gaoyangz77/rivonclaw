import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkEmptyState,
  TkFilterBar,
  TkKeyValueList,
  TkLoadingState,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkSelect,
  TkTableFrame,
} from "../../../components/design-system/index.js";
import { UsageIcon } from "../../../components/icons.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { filterBarLabels, paginationLabels, paginationSummary } from "../../../lib/pattern-labels.js";
import type { DirectoryCustomer } from "../hooks/useCustomerDirectory.js";
import {
  COMMISSION_PAGE_SIZE,
  type KindFilter,
  type usePartnerCommissions,
} from "../hooks/usePartnerCommissions.js";
import { customerLabel, formatPartnerMoney, formatRate, planLabel } from "../partner-utils.js";

/** The commission tab, a list page: the totals per currency, filter bar, ledger table, pagination. */
export function CommissionPanel({
  commissions,
  directory,
}: {
  commissions: ReturnType<typeof usePartnerCommissions>;
  directory: readonly DirectoryCustomer[];
}) {
  const { t, i18n } = useTranslation();
  const filterLabels = filterBarLabels(t);
  const { entries, total, page, loading, error, totals } = commissions;
  const pageCount = Math.max(1, Math.ceil(total / COMMISSION_PAGE_SIZE));
  const money = (minor: number, currency: string) => formatPartnerMoney(minor, currency, i18n.language);

  return (
    <TkPanel as="section" padding="none" clip>
      {totals && totals.length > 0 ? (
        <TkPanelBody>
          <TkKeyValueList
            columns="single"
            labelWidth="sm"
            aria-label={t("partner.commissions.totalsLabel")}
            items={totals.map((entry) => ({
              id: entry.currency,
              label: t(`partner.currency.${entry.currency}`),
              value: (
                <span className="partner-totals">
                  <span>
                    {t("partner.commissions.summaryEarned", {
                      amount: money(entry.earnedMinor, entry.currency),
                    })}
                  </span>
                  <span>
                    {t("partner.commissions.summaryReversed", {
                      amount: money(-entry.reversedMinor, entry.currency),
                    })}
                  </span>
                  <strong>
                    {t("partner.commissions.summaryNet", {
                      amount: money(entry.netMinor, entry.currency),
                    })}
                  </strong>
                </span>
              ),
            }))}
          />
        </TkPanelBody>
      ) : null}

      <TkFilterBar
        label={filterLabels.label}
        filters={
          <>
            <TkSelect
              label={t("partner.commissions.customerFilter")}
              width="md"
              value={commissions.customerUserId ?? "ALL"}
              onChange={(event) =>
                commissions.setCustomer(event.target.value === "ALL" ? null : event.target.value)
              }
            >
              <option value="ALL">{t("partner.commissions.allCustomers")}</option>
              {directory.map((customer) => (
                <option key={customer.customerUserId} value={customer.customerUserId}>
                  {customerLabel(customer)}
                </option>
              ))}
            </TkSelect>
            <TkSelect
              label={t("partner.commissions.kindFilter")}
              width="sm"
              value={commissions.kind}
              onChange={(event) => commissions.setKind(event.target.value as KindFilter)}
            >
              <option value="ALL">{t("partner.commissions.kindAll")}</option>
              <option value={GQL.AgentCommissionKind.Earned}>
                {t("partner.commissions.kindEarned")}
              </option>
              <option value={GQL.AgentCommissionKind.Reversed}>
                {t("partner.commissions.kindReversed")}
              </option>
            </TkSelect>
          </>
        }
        reset={{
          label: filterLabels.reset,
          disabled: !commissions.filtersSet,
          onClick: commissions.reset,
        }}
        refresh={{ label: filterLabels.refresh, loading, onClick: () => void commissions.refetch() }}
      />

      {error ? (
        <TkPanelBody>
          <TkAlert
            tone="danger"
            actions={
              <TkButton size="sm" variant="secondary" onClick={() => void commissions.refetch()}>
                {t("partner.retry")}
              </TkButton>
            }
          >
            {t("partner.loadFailed")}
          </TkAlert>
        </TkPanelBody>
      ) : entries.length === 0 ? (
        <TkPanelBody>
          {loading ? (
            <TkLoadingState size="inline" label={t("common.loading")} />
          ) : commissions.filtersSet ? (
            <TkEmptyState
              icon={<UsageIcon size={20} />}
              title={t("partner.noMatch.title")}
              description={t("partner.noMatch.description")}
            />
          ) : (
            <TkEmptyState
              icon={<UsageIcon size={20} />}
              title={t("partner.commissions.emptyTitle")}
              description={t("partner.commissions.emptyDescription")}
            />
          )}
        </TkPanelBody>
      ) : (
        <>
          <TkTableFrame variant="embedded" busy={loading}>
            <table>
              <thead>
                <tr>
                  <th>{t("partner.commissions.columns.time")}</th>
                  <th>{t("partner.commissions.columns.customer")}</th>
                  <th className="tk-v1-table-cell-shrink">{t("partner.commissions.columns.kind")}</th>
                  <th>{t("partner.commissions.columns.plan")}</th>
                  <th className="tk-v1-table-cell-numeric">
                    {t("partner.commissions.columns.payment")}
                  </th>
                  <th className="tk-v1-table-cell-numeric">{t("partner.commissions.columns.rate")}</th>
                  <th className="tk-v1-table-cell-numeric">
                    {t("partner.commissions.columns.commission")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const reversed = entry.kind === GQL.AgentCommissionKind.Reversed;
                  return (
                    <tr key={entry.id}>
                      <td>
                        {formatLocalizedDateTime(reversed ? entry.createdAt : entry.paidAt, i18n.language)}
                      </td>
                      <td>{entry.customerAlias || entry.customerAccountName || ""}</td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkBadge tone={reversed ? "danger" : "success"}>
                          {t(
                            reversed
                              ? "partner.commissions.kindReversed"
                              : "partner.commissions.kindEarned",
                          )}
                        </TkBadge>
                      </td>
                      <td>{planLabel(t, entry.planId, entry.interval)}</td>
                      <td className="tk-v1-table-cell-numeric">
                        {reversed
                          ? t("partner.commissions.refundAmount", {
                              amount: money(entry.baseAmountMinor, entry.currency),
                            })
                          : money(entry.baseAmountMinor, entry.currency)}
                      </td>
                      <td className="tk-v1-table-cell-numeric">
                        {formatRate(entry.rateBps, i18n.language)}
                      </td>
                      <td className="tk-v1-table-cell-numeric">
                        {money(entry.amountMinor, entry.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TkTableFrame>
          <TkPanelFooter>
            <TkPagination
              {...paginationLabels(t)}
              summary={paginationSummary(t, {
                page,
                pageSize: COMMISSION_PAGE_SIZE,
                shown: entries.length,
                total,
              })}
              page={page}
              pageCount={pageCount}
              loading={loading}
              onPageChange={commissions.setPage}
            />
          </TkPanelFooter>
        </>
      )}
    </TkPanel>
  );
}
