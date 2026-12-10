import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkFormStack,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPlanRow,
  TkSegmented,
  TkTableFrame,
  TkText,
  type TkPlanRowState,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  COPILOT_CURRENCIES,
  formatCredits,
  formatMoneyMinor,
  offeredCheckout,
  type CopilotCheckoutKind,
  type CopilotCurrency,
  type CopilotInterval,
} from "../../../lib/copilot-plan.js";
import { buildPlanRows, type PlanRowView } from "../billing-utils.js";
import { useCopilotPlanTable } from "../hooks/useCopilotPlanTable.js";

export const PLAN_CATALOG_ANCHOR = "billing-plan-catalog";

interface PlanCatalogPanelProps {
  canManage: boolean;
  selectedInterval: CopilotInterval;
  onIntervalChange: (interval: CopilotInterval) => void;
  selectedCurrency: CopilotCurrency;
  onCurrencyChange: (currency: CopilotCurrency) => void;
  onChoose: (planId: string, kind: CopilotCheckoutKind) => void;
}

function rowState(row: PlanRowView): TkPlanRowState {
  if (row.offer.state === "current") return "current";
  return row.offer.state === "purchasable" ? "default" : "unavailable";
}

/** The plan table: every level with what the account may do with it, and the monthly / annual switch. */
export const PlanCatalogPanel = observer(function PlanCatalogPanel({
  canManage,
  selectedInterval,
  onIntervalChange,
  selectedCurrency,
  onCurrencyChange,
  onChoose,
}: PlanCatalogPanelProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const plans = entityStore.copilotPlan;
  const status = plans.accountStatus;

  const { error } = useCopilotPlanTable(
    selectedInterval,
    selectedCurrency,
    {
      planId: status?.plan.planId ?? "",
      validUntil: status?.plan.validUntil ?? null,
      billingInterval: status?.plan.billingInterval ?? null,
    },
    plans.catalog.length,
  );
  if (!status) return null;

  const locale = i18n.language;
  const rows = buildPlanRows(plans.catalog, status, selectedInterval, selectedCurrency, (planId, interval) =>
    plans.quoteFor(planId, interval, selectedCurrency),
  );
  const quotesPending = rows.some((row) => row.checkout && !row.quote);
  const currentInterval: CopilotInterval = status.plan.billingInterval === "YEAR" ? "YEAR" : "MONTH";
  const onPaidPlan = rows.some((row) => row.offer.state === "current" && row.offer.checkout);
  const upgradeKeepsInterval = onPaidPlan && selectedInterval !== currentInterval;

  function price(row: PlanRowView): string {
    if (row.monthlyPriceMinor === 0) return t("copilotPlan.free");
    const minor = selectedInterval === "YEAR" ? row.annualPriceMinor : row.monthlyPriceMinor;
    return t(`copilotPlan.perInterval.${selectedInterval}`, { price: formatMoneyMinor(minor, selectedCurrency, locale) });
  }

  function payNow(row: PlanRowView): string {
    if (!row.quote) return t("copilotPlan.catalog.quoteLoading");
    return t("copilotPlan.catalog.payNow", { amount: formatMoneyMinor(row.quote.amountMinor, selectedCurrency, locale) });
  }

  function actionLabel(kind: CopilotCheckoutKind): string {
    if (kind === "START") return t("copilotPlan.catalog.buy");
    return kind === "UPGRADE" ? t("copilotPlan.catalog.upgrade") : t("copilotPlan.catalog.renew");
  }

  /** The checkout this row offers to the signed-in user, or null. */
  function rowCheckout(row: PlanRowView): CopilotCheckoutKind | null {
    return canManage ? offeredCheckout(row.offer) : null;
  }

  /** The trailing action: the purchase button, or the reason there is none. */
  function actionCell(row: PlanRowView) {
    const { offer } = row;
    if (offer.state === "contract") return t("copilotPlan.catalog.contract");
    if (offer.state === "later") return t("copilotPlan.catalog.later");
    const checkout = rowCheckout(row);
    if (!checkout) return null;
    return (
      <TkButton
        variant={offer.state === "current" ? "secondary" : "primary"}
        size="sm"
        onClick={() => onChoose(row.planId, checkout)}
      >
        {actionLabel(checkout)}
      </TkButton>
    );
  }

  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      id={PLAN_CATALOG_ANCHOR}
      data-tutorial-id="billing-plan-catalog"
      aria-label={t("copilotPlan.catalog.title")}
    >
      <TkPanelHeader
        title={t("copilotPlan.catalog.title")}
        description={t("copilotPlan.catalog.description")}
        actions={
          <TkCluster gap="sm">
            <TkSegmented
              label={t("copilotPlan.catalog.currencyLabel")}
              value={selectedCurrency}
              onChange={(value) => onCurrencyChange(value as CopilotCurrency)}
              items={COPILOT_CURRENCIES.map((currency) => ({
                id: currency,
                label: t(`copilotPlan.currencies.${currency}`),
              }))}
            />
            <TkSegmented
              label={t("copilotPlan.catalog.intervalLabel")}
              value={selectedInterval}
              onChange={(value) => onIntervalChange(value as CopilotInterval)}
              items={[
                { id: "MONTH", label: t("copilotPlan.intervals.MONTH") },
                { id: "YEAR", label: t("copilotPlan.intervals.YEAR") },
              ]}
            />
          </TkCluster>
        }
      />
      {(error || selectedInterval === "YEAR" || upgradeKeepsInterval) && (
        <TkPanelBody>
          <TkFormStack>
            {error && (
              <TkAlert tone="danger">{t("copilotPlan.loadFailed", { message: error })}</TkAlert>
            )}
            {selectedInterval === "YEAR" && (
              <TkAlert tone="info">{t("copilotPlan.catalog.annualNote")}</TkAlert>
            )}
            {upgradeKeepsInterval && (
              <TkAlert tone="info">
                {t("copilotPlan.catalog.upgradeKeepsInterval", {
                  interval: t(`copilotPlan.intervals.${currentInterval}`),
                })}
              </TkAlert>
            )}
          </TkFormStack>
        </TkPanelBody>
      )}
      <TkTableFrame variant="embedded" busy={quotesPending}>
        <table>
          <thead>
            <tr>
              <th>{t("copilotPlan.catalog.columns.plan")}</th>
              <th>{t("copilotPlan.catalog.columns.featureGroup")}</th>
              <th className="tk-v1-table-cell-numeric">{t("copilotPlan.catalog.columns.credits")}</th>
              <th className="tk-v1-table-cell-numeric">{t("copilotPlan.catalog.columns.price")}</th>
              <th className="tk-v1-table-cell-numeric">{t("copilotPlan.catalog.columns.subAccounts")}</th>
              <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                {t("copilotPlan.catalog.columns.action")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <TkPlanRow key={row.planId} state={rowState(row)}>
                <td>
                  <TkCluster gap="sm">
                    <strong>{t(`copilotPlan.plans.${row.planId}`)}</strong>
                    {row.offer.state === "current" && (
                      <TkBadge tone="accent">{t("copilotPlan.catalog.currentBadge")}</TkBadge>
                    )}
                  </TkCluster>
                </td>
                <td>{t(`copilotPlan.featureGroups.${row.featureGroup}`)}</td>
                <td className="tk-v1-table-cell-numeric">{formatCredits(row.monthlyCredits, locale)}</td>
                <td className="tk-v1-table-cell-numeric">
                  {price(row)}
                  {rowCheckout(row) && (
                    <>
                      <br />
                      <TkText tone="muted" size="supporting">
                        {payNow(row)}
                      </TkText>
                    </>
                  )}
                </td>
                <td className="tk-v1-table-cell-numeric">
                  {row.subAccountLimit === 0
                    ? t("copilotPlan.catalog.noSubAccounts")
                    : row.subAccountLimit}
                </td>
                <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">{actionCell(row)}</td>
              </TkPlanRow>
            ))}
          </tbody>
        </table>
      </TkTableFrame>
    </TkPanel>
  );
});

