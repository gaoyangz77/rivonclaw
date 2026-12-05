import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPlanRow,
  TkSegmented,
  TkTableFrame,
  type TkPlanRowState,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  formatCnyMinor,
  formatCredits,
  type CopilotCheckoutKind,
  type CopilotInterval,
} from "../../../lib/copilot-plan.js";
import { buildPlanRows, type PlanRowView } from "../billing-utils.js";
import { useCopilotPlanTable } from "../hooks/useCopilotPlanTable.js";
import "../billing-plan.css";

export const PLAN_CATALOG_ANCHOR = "billing-plan-catalog";

interface PlanCatalogPanelProps {
  canManage: boolean;
  selectedInterval: CopilotInterval;
  onIntervalChange: (interval: CopilotInterval) => void;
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
  onChoose,
}: PlanCatalogPanelProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const plans = entityStore.copilotPlan;
  const status = plans.accountStatus;

  const { error } = useCopilotPlanTable(
    selectedInterval,
    {
      planId: status?.plan.planId ?? "",
      validUntil: status?.plan.validUntil ?? null,
      billingInterval: status?.plan.billingInterval ?? null,
    },
    plans.catalog.length,
  );
  if (!status) return null;

  const locale = i18n.language;
  const rows = buildPlanRows(plans.catalog, status, selectedInterval, (planId, interval) =>
    plans.quoteFor(planId, interval),
  );
  const quotesPending = rows.some((row) => row.checkout && !row.quote);
  const currentInterval: CopilotInterval = status.plan.billingInterval === "YEAR" ? "YEAR" : "MONTH";
  const onPaidPlan = rows.some((row) => row.offer.state === "current" && row.offer.checkout);
  const upgradeKeepsInterval = onPaidPlan && selectedInterval !== currentInterval;

  function price(row: PlanRowView): string {
    if (row.monthlyPriceMinor === 0) return t("copilotPlan.free");
    const minor = selectedInterval === "YEAR" ? row.annualPriceMinor : row.monthlyPriceMinor;
    return t(`copilotPlan.perInterval.${selectedInterval}`, { price: formatCnyMinor(minor, locale) });
  }

  function payNow(row: PlanRowView): string {
    if (!row.quote) return t("copilotPlan.catalog.quoteLoading");
    return t("copilotPlan.catalog.payNow", { amount: formatCnyMinor(row.quote.amountMinor, locale) });
  }

  function actionLabel(kind: CopilotCheckoutKind): string {
    if (kind === "START") return t("copilotPlan.catalog.buy");
    return kind === "UPGRADE" ? t("copilotPlan.catalog.upgrade") : t("copilotPlan.catalog.renew");
  }

  function actionCell(row: PlanRowView) {
    const { offer } = row;
    if (offer.state === "contract") return t("copilotPlan.catalog.contract");
    if (offer.state === "later") return t("copilotPlan.catalog.later");
    if (offer.state === "current") {
      const renewal = offer.checkout;
      return (
        <div className="billing-plan-action-cell">
          <TkBadge tone="accent">{t("copilotPlan.catalog.currentBadge")}</TkBadge>
          {renewal && canManage && (
            <>
              <TkButton variant="secondary" size="sm" onClick={() => onChoose(row.planId, renewal)}>
                {actionLabel(renewal)}
              </TkButton>
              <span>{payNow(row)}</span>
            </>
          )}
        </div>
      );
    }
    if (!canManage) return null;
    const purchase = offer.checkout;
    return (
      <div className="billing-plan-action-cell">
        <TkButton variant="primary" size="sm" onClick={() => onChoose(row.planId, purchase)}>
          {actionLabel(purchase)}
        </TkButton>
        <span>{payNow(row)}</span>
      </div>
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
          <TkSegmented
            label={t("copilotPlan.catalog.intervalLabel")}
            value={selectedInterval}
            onChange={(value) => onIntervalChange(value as CopilotInterval)}
            items={[
              { id: "MONTH", label: t("copilotPlan.intervals.MONTH") },
              { id: "YEAR", label: t("copilotPlan.intervals.YEAR") },
            ]}
          />
        }
      />
      <TkPanelBody>
        <div className="billing-plan-stack">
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
          <TkTableFrame>
            <table aria-busy={quotesPending || undefined}>
              <thead>
                <tr>
                  <th>{t("copilotPlan.catalog.columns.plan")}</th>
                  <th>{t("copilotPlan.catalog.columns.featureGroup")}</th>
                  <th className="tk-v1-table-cell-numeric">{t("copilotPlan.catalog.columns.credits")}</th>
                  <th className="tk-v1-table-cell-numeric">{t("copilotPlan.catalog.columns.price")}</th>
                  <th className="tk-v1-table-cell-numeric">{t("copilotPlan.catalog.columns.subAccounts")}</th>
                  <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">{t("copilotPlan.catalog.columns.action")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <TkPlanRow key={row.planId} state={rowState(row)}>
                    <td>
                      <strong>{t(`copilotPlan.plans.${row.planId}`)}</strong>
                    </td>
                    <td>{t(`copilotPlan.featureGroups.${row.featureGroup}`)}</td>
                    <td className="tk-v1-table-cell-numeric">{formatCredits(row.monthlyCredits, locale)}</td>
                    <td className="tk-v1-table-cell-numeric">{price(row)}</td>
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
        </div>
      </TkPanelBody>
    </TkPanel>
  );
});

