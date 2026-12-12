import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { UserPlusIcon } from "../../../components/icons.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkInteractiveTableRow,
  TkLoadingState,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkSelect,
  TkTableFrame,
} from "../../../components/design-system/index.js";
import { filterBarLabels, paginationLabels, paginationSummary } from "../../../lib/pattern-labels.js";
import {
  CUSTOMER_PAGE_SIZE,
  type EndsFilter,
  type ProgressFilter,
  type usePartnerCustomers,
} from "../hooks/usePartnerCustomers.js";
import { PROGRESS_KEY, PROGRESS_STEPS, PROGRESS_TONE } from "../partner-utils.js";
import {
  CustomerCell,
  EndValue,
  MoneyLines,
  PlanCell,
  PriceValue,
  ShopsCell,
} from "./PartnerCells.js";

/** The customers tab, a list page: filter bar, table, pagination. A row opens the customer's detail. */
export function CustomersPanel({
  customers,
  now,
  onOpen,
  onEditAlias,
}: {
  customers: ReturnType<typeof usePartnerCustomers>;
  /** The time the page read, so every row measures "ends in" from the same moment. */
  now: number;
  onOpen: (customerUserId: string) => void;
  onEditAlias: (customerUserId: string) => void;
}) {
  const { t } = useTranslation();
  const filterLabels = filterBarLabels(t);
  const { rows, total, page, loading, error } = customers;
  const pageCount = Math.max(1, Math.ceil(total / CUSTOMER_PAGE_SIZE));

  return (
    <TkPanel as="section" padding="none" clip>
      <TkFilterBar
        label={filterLabels.label}
        search={
          <TkField
            type="search"
            width="lg"
            label={filterLabels.search}
            placeholder={t("partner.customers.searchPlaceholder")}
            value={customers.search}
            onChange={(event) => customers.setSearch(event.target.value)}
          />
        }
        filters={
          <>
            <TkSelect
              label={t("partner.customers.progressFilter")}
              width="sm"
              value={customers.progress}
              onChange={(event) => customers.setProgress(event.target.value as ProgressFilter)}
            >
              <option value="ALL">{t("partner.customers.progressAll")}</option>
              {PROGRESS_STEPS.map((step) => (
                <option key={step} value={step}>
                  {step === GQL.AgentCustomerProgress.SignedUp
                    ? t("partner.customers.progressSignedUp")
                    : t(`partner.progress.${PROGRESS_KEY[step]}`)}
                </option>
              ))}
            </TkSelect>
            <TkSelect
              label={t("partner.customers.endsFilter")}
              width="sm"
              value={customers.ends}
              onChange={(event) => customers.setEnds(event.target.value as EndsFilter)}
            >
              <option value="ALL">{t("partner.customers.endsAll")}</option>
              <option value={GQL.AgentCustomerEnds.Within_30Days}>
                {t("partner.customers.endsSoon")}
              </option>
              <option value={GQL.AgentCustomerEnds.Ended}>{t("partner.customers.endsEnded")}</option>
            </TkSelect>
          </>
        }
        reset={{ label: filterLabels.reset, disabled: !customers.filtersSet, onClick: customers.reset }}
        refresh={{
          label: filterLabels.refresh,
          loading,
          onClick: () => void customers.refetch(),
        }}
      />

      {error ? (
        <TkPanelBody>
          <TkAlert
            tone="danger"
            actions={
              <TkButton size="sm" variant="secondary" onClick={() => void customers.refetch()}>
                {t("partner.retry")}
              </TkButton>
            }
          >
            {t("partner.loadFailed")}
          </TkAlert>
        </TkPanelBody>
      ) : rows.length === 0 ? (
        <TkPanelBody>
          {loading ? (
            <TkLoadingState size="inline" label={t("common.loading")} />
          ) : (
            <TkEmptyState
              icon={<UserPlusIcon size={20} />}
              title={t("partner.noMatch.title")}
              description={t("partner.noMatch.description")}
            />
          )}
        </TkPanelBody>
      ) : (
        <>
          <TkTableFrame variant="embedded" busy={loading}>
            <table>
              <thead>
                <tr>
                  <th>{t("partner.customers.columns.customer")}</th>
                  <th>{t("partner.customers.columns.shops")}</th>
                  <th>{t("partner.customers.columns.plan")}</th>
                  <th className="tk-v1-table-cell-numeric">{t("partner.customers.columns.price")}</th>
                  <th>{t("partner.customers.columns.ends")}</th>
                  <th className="tk-v1-table-cell-numeric">
                    {t("partner.customers.columns.commission")}
                  </th>
                  <th className="tk-v1-table-cell-shrink">{t("partner.customers.columns.progress")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <TkInteractiveTableRow
                    key={row.customerUserId}
                    onActivate={() => onOpen(row.customerUserId)}
                  >
                    <td>
                      <CustomerCell row={row} onEditAlias={() => onEditAlias(row.customerUserId)} />
                    </td>
                    <td>
                      <ShopsCell shopNames={row.shopNames} />
                    </td>
                    <td>
                      <PlanCell row={row} />
                    </td>
                    <td className="tk-v1-table-cell-numeric">
                      <PriceValue row={row} trailing />
                    </td>
                    <td>
                      <EndValue row={row} now={now} />
                    </td>
                    <td className="tk-v1-table-cell-numeric">
                      <MoneyLines amounts={row.commissionNet} />
                    </td>
                    <td className="tk-v1-table-cell-shrink">
                      <TkBadge tone={PROGRESS_TONE[row.progress]}>
                        {t(`partner.progress.${PROGRESS_KEY[row.progress]}`)}
                      </TkBadge>
                    </td>
                  </TkInteractiveTableRow>
                ))}
              </tbody>
            </table>
          </TkTableFrame>
          <TkPanelFooter>
            <TkPagination
              {...paginationLabels(t)}
              summary={paginationSummary(t, {
                page,
                pageSize: CUSTOMER_PAGE_SIZE,
                shown: rows.length,
                total,
              })}
              page={page}
              pageCount={pageCount}
              loading={loading}
              onPageChange={customers.setPage}
            />
          </TkPanelFooter>
        </>
      )}
    </TkPanel>
  );
}
