import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GQL } from "@rivonclaw/core";
import {
  ECOMMERCE_GET_CS_PERFORMANCE_QUERY,
  ECOMMERCE_GET_CS_REALTIME_PERFORMANCE_QUERY,
  ECOMMERCE_GET_CS_UNPAID_REACHOUT_PERFORMANCE_QUERY,
} from "../../api/cs-performance-queries.js";
import { DownloadIcon } from "../../components/icons.js";
import { filterBarLabels } from "../../lib/pattern-labels.js";
import { TK_CHART_SERIES, TK_CHART_STATUS, tkChartLegendText } from "../../components/design-system/index.js";
import { shopDisplayLabel, shopSelectSearchTerms } from "../../lib/shop-display.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useWorkspaceTab, useWorkspaceViewParam } from "../../lib/workspace-tab-context.js";
import panelI18n from "../../i18n/index.js";
import { formatLocalizedTime } from "../../lib/format-datetime.js";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkEmptyState,
  TkFilterBar,
  TkLoadingState,
  TkMetric,
  TkPageFrame,
  TkInfoTip,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkStatGrid,
  TkTableFrame,
  TkText,
} from "../../components/design-system/index.js";

const PERFORMANCE_TABS = ["history", "realtime", "unpaid"] as const;
/** Translations of the 催付 (unpaid-order reminder) tab. */
const UNPAID = "ecommerce.customerServicePerformance.unpaid";
type TimeRange = "7d" | "30d" | "90d";
type RealtimeRange = "1" | "6" | "12" | "24";

type ChartRow = GQL.CustomerServicePerformanceDailyRow & {
  dateLabel: string;
  satisfaction7dWeighted: number | null;
  guidedGmv7dAverageValue: number | null;
};

type RealtimeChartRow = GQL.CustomerServiceRealtimePerformancePoint & {
  timeLabel: string;
};

const RANGE_DAYS: Record<TimeRange, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

function isoDateDaysAgo(daysAgo: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function todayIsoDate(): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
}

function formatCount(value: number | null | undefined): string {
  return Number(value ?? 0).toLocaleString();
}

function formatRate(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "--";
  return `${(value * 100).toFixed(1)}%`;
}

function formatSeconds(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "--";
  if (value < 60) {
    return panelI18n.t("ecommerce.customerServicePerformance.units.seconds", {
      value: Math.round(value),
    });
  }
  return panelI18n.t("ecommerce.customerServicePerformance.units.minutes", {
    value: (value / 60).toFixed(value >= 600 ? 0 : 1),
  });
}

function formatRealtimeLabel(value: string): string {
  return formatLocalizedTime(
    value,
    panelI18n.language,
    { hour: "2-digit", minute: "2-digit" },
    value.slice(11, 16),
  );
}

function formatDecimal(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "--";
  return value.toFixed(value >= 10 ? 0 : 2);
}

function formatMoney(
  value: string | number | null | undefined,
  currency: string | null | undefined,
  locale?: string,
): string {
  if (value == null || currency == null) return "--";
  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) return "--";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(numericValue);
  } catch {
    return `${currency} ${numericValue.toLocaleString(locale)}`;
  }
}

function formatCompactMoney(
  value: number | null | undefined,
  currency: string | null | undefined,
  locale?: string,
): string {
  if (value == null || currency == null || Number.isNaN(value)) return "--";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  } catch {
    return formatMoney(value, currency, locale);
  }
}

function metricNumber(value: number | null | undefined): number {
  return Number(value ?? 0);
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export const CustomerServicePerformancePage = observer(function CustomerServicePerformancePage() {
  const workspaceTab = useWorkspaceTab();
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const shops = entityStore.shops;
  // The tab row is the data page's: it writes this same parameter.
  const [activeTab] = useWorkspaceViewParam("view", PERFORMANCE_TABS, "realtime");
  const [shopId, setShopId] = useState("");
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const [realtimeRange, setRealtimeRange] = useState<RealtimeRange>("6");

  useEffect(() => {
    if (user) entityStore.ensureShopsLoaded().catch(() => {});
  }, [entityStore, user]);

  const range = useMemo(
    () => ({
      startTime: isoDateDaysAgo(RANGE_DAYS[timeRange]),
      endTime: todayIsoDate(),
    }),
    [timeRange],
  );

  const historyQuery = useQuery<{
    ecommerceGetCSPerformance: GQL.CustomerServicePerformanceReport;
  }>(ECOMMERCE_GET_CS_PERFORMANCE_QUERY, {
    variables: {
      shopId: shopId || null,
      startTime: range.startTime,
      endTime: range.endTime,
    },
    skip: !user || activeTab !== "history",
    fetchPolicy: "cache-and-network",
  });

  const realtimeQuery = useQuery<{
    ecommerceGetCSRealtimePerformance: GQL.CustomerServiceRealtimePerformanceReport;
  }>(ECOMMERCE_GET_CS_REALTIME_PERFORMANCE_QUERY, {
    variables: {
      shopId: shopId || null,
      hours: Number(realtimeRange),
    },
    skip: !user || activeTab !== "realtime",
    fetchPolicy: "cache-and-network",
    pollInterval: workspaceTab.active && activeTab === "realtime" ? 60_000 : 0,
  });

  const unpaidQuery = useQuery<{ ecommerceGetCSUnpaidOrderReachoutPerformance: any }>(
    ECOMMERCE_GET_CS_UNPAID_REACHOUT_PERFORMANCE_QUERY,
    {
      variables: { shopId: shopId || null, startTime: range.startTime, endTime: range.endTime },
      skip: !user || activeTab !== "unpaid",
      fetchPolicy: "cache-and-network",
    },
  );

  const loading =
    activeTab === "realtime"
      ? realtimeQuery.loading
      : activeTab === "unpaid"
        ? unpaidQuery.loading
        : historyQuery.loading;
  const error =
    activeTab === "realtime"
      ? realtimeQuery.error
      : activeTab === "unpaid"
        ? unpaidQuery.error
        : historyQuery.error;
  const report = historyQuery.data?.ecommerceGetCSPerformance ?? null;
  const realtimeReport = realtimeQuery.data?.ecommerceGetCSRealtimePerformance ?? null;
  const unpaidReport = unpaidQuery.data?.ecommerceGetCSUnpaidOrderReachoutPerformance ?? null;
  const summary = report?.summary;
  const chartRows: ChartRow[] = useMemo(() => {
    const rows = (report?.byDate ?? []).map((row) => ({
      ...row,
      dateLabel: row.dateKey.slice(5),
      guidedGmv7dAverageValue:
        row.csGuidedGmv7dAverage == null || Number.isNaN(Number(row.csGuidedGmv7dAverage))
          ? null
          : Number(row.csGuidedGmv7dAverage),
    }));

    return rows.map((row, index) => {
      const windowRows = rows.slice(Math.max(0, index - 6), index + 1);
      const ratedSessions = windowRows.reduce(
        (sum, item) => sum + metricNumber(item.ratedSessions),
        0,
      );
      const satisfiedSessions = windowRows.reduce(
        (sum, item) => sum + metricNumber(item.satisfiedSessions),
        0,
      );
      return {
        ...row,
        satisfaction7dWeighted: ratedSessions > 0 ? satisfiedSessions / ratedSessions : null,
      };
    });
  }, [report]);

  const latestGuidedGmvAverageRow = [...chartRows]
    .reverse()
    .find((row) => row.guidedGmv7dAverageValue != null);
  const guidedGmvCurrency = latestGuidedGmvAverageRow?.csGuidedGmv7dAverageCurrency ?? null;
  const hasGuidedGmvAverage = latestGuidedGmvAverageRow != null;

  const realtimeRows: RealtimeChartRow[] = useMemo(
    () =>
      (realtimeReport?.points ?? []).map((point) => ({
        ...point,
        timeLabel: formatRealtimeLabel(point.sampledAt),
      })),
    [realtimeReport],
  );

  const tableRows = useMemo(() => [...chartRows].reverse(), [chartRows]);

  const shopOptions = useMemo(
    () => [
      { value: "", label: t("ecommerce.customerServicePerformance.allShops") },
      // ADR-141: every connected shop has conversations, whether or not its AI answers them.
      ...shops
        .map((shop) => {
          const label = shopDisplayLabel(shop, shop.id);
          return {
            value: shop.id,
            label: label.text,
            sensitive: label.sensitive,
            searchTerms: shopSelectSearchTerms(shop, shop.id),
          };
        }),
    ],
    [shops, t],
  );

  const rangeOptions = useMemo(
    () => [
      { value: "7d", label: t("ecommerce.customerServicePerformance.ranges.7d") },
      { value: "30d", label: t("ecommerce.customerServicePerformance.ranges.30d") },
      { value: "90d", label: t("ecommerce.customerServicePerformance.ranges.90d") },
    ],
    [t],
  );

  const realtimeRangeOptions = useMemo(
    () => [
      { value: "1", label: t("ecommerce.customerServicePerformance.realtimeRanges.1h") },
      { value: "6", label: t("ecommerce.customerServicePerformance.realtimeRanges.6h") },
      { value: "12", label: t("ecommerce.customerServicePerformance.realtimeRanges.12h") },
      { value: "24", label: t("ecommerce.customerServicePerformance.realtimeRanges.24h") },
    ],
    [t],
  );

  const downloadCsv = () => {
    const headers = [
      t("ecommerce.customerServicePerformance.table.date"),
      t("ecommerce.customerServicePerformance.table.newSessions"),
      t("ecommerce.customerServicePerformance.table.endedSessions"),
      t("ecommerce.customerServicePerformance.table.escalated"),
      t("ecommerce.customerServicePerformance.table.resolved"),
      t("ecommerce.customerServicePerformance.table.resolveRate"),
      t("ecommerce.customerServicePerformance.table.satisfaction"),
      t("ecommerce.customerServicePerformance.table.satisfaction7dWeighted"),
      t("ecommerce.customerServicePerformance.table.firstResponse"),
      t("ecommerce.customerServicePerformance.table.errors"),
      t("ecommerce.customerServicePerformance.table.guidedGmv"),
    ];
    const rows = tableRows.map((row) => [
      row.dateKey,
      metricNumber(row.newSessionCount),
      metricNumber(row.supportSessionCount),
      metricNumber(row.escalateConversations),
      metricNumber(row.escalationResolved),
      formatRate(row.escalationResolveRate),
      formatRate(row.satisfactionRate),
      formatRate(row.satisfaction7dWeighted),
      formatSeconds(row.firstResponseP50Secs),
      formatDecimal(row.errorsPerConversation),
      formatMoney(row.csGuidedGmv, row.csGuidedGmvCurrency, i18n.resolvedLanguage),
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cs-performance-${range.startTime}-${range.endTime}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  /** A/B group names the backend sends as keys; known ones read in the seller's words. */
  const armLabel = (assignment: string): string => {
    const key = assignment.trim().toUpperCase();
    if (key === "CONTROL") return t("ecommerce.customerServiceExperiments.terms.control");
    if (key === "TREATMENT") return t("ecommerce.customerServiceExperiments.terms.treatment");
    if (key === "PRODUCTION_CONFIG")
      return t("ecommerce.customerServiceExperiments.terms.productionConfig");
    if (key === "CONFIG_EXPLORATION")
      return t("ecommerce.customerServiceExperiments.terms.configExploration");
    return assignment;
  };

  if (authChecking) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkLoadingState label={t("common.loading")} />
        </TkPanel>
      </TkPageFrame>
    );
  }

  if (!user) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkEmptyState
            title={t("auth.loginRequired")}
            description={t("auth.loginFromSidebar")}
          />
        </TkPanel>
      </TkPageFrame>
    );
  }

  const refetchActive = () => {
    void (activeTab === "realtime"
      ? realtimeQuery.refetch()
      : activeTab === "unpaid"
        ? unpaidQuery.refetch()
        : historyQuery.refetch());
  };

  return (
    <TkPageFrame>
      <TkFilterBar
        variant="standalone"
        label={filterBarLabels(t).label}
        data-tutorial-id="cs-performance-filters"
        filters={[
          <TkChoiceSelect
            key="shop"
            label={t("ecommerce.customerServicePerformance.shopFilter")}
            width="md"
            options={shopOptions}
            value={shopId}
            onChange={setShopId}
            searchable
            searchPlaceholder={t("common.searchShops")}
          />,
          activeTab !== "realtime" ? (
            <TkChoiceSelect
              key="range"
              label={t("ecommerce.customerServicePerformance.timeRange")}
              width="sm"
              options={rangeOptions}
              value={timeRange}
              onChange={(value) => setTimeRange(value as TimeRange)}
            />
          ) : (
            <TkChoiceSelect
              key="realtime-range"
              label={t("ecommerce.customerServicePerformance.timeRange")}
              width="sm"
              options={realtimeRangeOptions}
              value={realtimeRange}
              onChange={(value) => setRealtimeRange(value as RealtimeRange)}
            />
          ),
        ]}
        refresh={{
          label: filterBarLabels(t).refresh,
          loading,
          onClick: refetchActive,
        }}
      />

      {error && (
        <TkAlert
          tone="danger"
          title={t("ecommerce.customerServicePerformance.loadFailed")}
          actions={
            <TkButton size="sm" variant="secondary" onClick={refetchActive}>
              {t("ecommerce.customerServiceWorkspace.orderRetry")}
            </TkButton>
          }
        >
          {error.message}
        </TkAlert>
      )}

      {activeTab === "unpaid" ? (
        <>
          <TkStatGrid data-tutorial-id="cs-performance-kpis">
            <TkMetric
              label={t(`${UNPAID}.metrics.eligible`)}
              value={formatCount(unpaidReport?.summary.eligible)}
              note={t(`${UNPAID}.metrics.eligibleNote`)}
            />
            <TkMetric
              label={t(`${UNPAID}.metrics.reached`)}
              value={formatCount(unpaidReport?.summary.reached)}
              note={t(`${UNPAID}.metrics.reachedNote`, {
                value: formatCount(unpaidReport?.summary.sentMessages),
              })}
            />
            <TkMetric
              label={t(`${UNPAID}.metrics.paid`)}
              value={formatCount(unpaidReport?.summary.associatedPaidOrders)}
              note={t(`${UNPAID}.metrics.paidNote`, {
                rate: formatRate(unpaidReport?.summary.associatedConversionRate),
              })}
            />
            <TkMetric
              label={t(`${UNPAID}.metrics.units`)}
              value={formatCount(unpaidReport?.summary.associatedSalesUnits)}
              note={
                (unpaidReport?.summary.associatedGmv ?? [])
                  .map((item: any) => formatMoney(item.amount, item.currency, i18n.language))
                  .join(" · ") || t(`${UNPAID}.metrics.noSales`)
              }
            />
          </TkStatGrid>
          <TkPanel as="section" padding="none" data-tutorial-id="cs-performance-unpaid-funnel">
            <TkPanelHeader
              title={t(`${UNPAID}.funnel.title`)}
              description={t(`${UNPAID}.caveat`)}
            />
            <TkPanelBody>
              <TkStatGrid minItemWidth="sm">
                <TkMetric
                  label={t(`${UNPAID}.funnel.eligible`)}
                  value={formatCount(unpaidReport?.summary.eligible)}
                />
                <TkMetric
                  label={t(`${UNPAID}.funnel.reached`)}
                  value={formatCount(unpaidReport?.summary.reached)}
                />
                <TkMetric
                  label={t(`${UNPAID}.funnel.paid`)}
                  value={formatCount(unpaidReport?.summary.associatedPaidOrders)}
                />
              </TkStatGrid>
            </TkPanelBody>
          </TkPanel>
          <ChartPanel
            title={t(`${UNPAID}.trend.title`)}
            loading={loading}
            empty={!unpaidReport?.byDate?.length}
            loadingLabel={t("common.loading")}
            emptyLabel={t("ecommerce.customerServicePerformance.noData")}
          >
            <ResponsiveContainer width="100%" height={280}>
              <LineChart
                data={unpaidReport?.byDate ?? []}
                margin={{ top: 12, right: 18, bottom: 4, left: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="cohortDate" tickFormatter={(value) => String(value).slice(5)} />
                <YAxis allowDecimals={false} />
                <Tooltip content={<CsChartTooltip formatValue={(value) => formatCount(Number(value))} />} />
                <Legend formatter={tkChartLegendText} />
                <Line
                  type="monotone"
                  dataKey="eligible"
                  name={t(`${UNPAID}.funnel.eligible`)}
                  stroke={TK_CHART_SERIES[0]}
                  strokeWidth={2.4}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="reached"
                  name={t(`${UNPAID}.funnel.reached`)}
                  stroke={TK_CHART_SERIES[1]}
                  strokeWidth={2.4}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="associatedPaidOrders"
                  name={t(`${UNPAID}.funnel.paid`)}
                  stroke={TK_CHART_SERIES[2]}
                  strokeWidth={2.4}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>
          <TkPanel as="section" padding="none" clip>
            <TkPanelHeader title={t(`${UNPAID}.stages.title`)} />
            {!loading && !unpaidReport?.byStage?.length ? (
              <TkPanelBody>
                <TkEmptyState title={t("ecommerce.customerServicePerformance.noData")} />
              </TkPanelBody>
            ) : (
              <TkTableFrame variant="embedded">
                <table className="cs-performance-table">
                  <thead>
                    <tr>
                      <th>{t(`${UNPAID}.stages.stage`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.stages.delay`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.stages.eligible`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.stages.sent`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.stages.payments`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.stages.units`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.stages.gmv`)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(unpaidReport?.byStage ?? []).map((row: any) => (
                      <tr key={row.stageId}>
                        <td className="tk-v1-table-cell-shrink">
                          {t(`${UNPAID}.stages.stageValue`, { index: row.stageIndex + 1 })}
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          {t(`${UNPAID}.stages.delayValue`, { value: row.delayMinutes })}
                        </td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.eligible)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.sent)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.associatedPayments)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.associatedSalesUnits)}</td>
                        <td className="tk-v1-table-cell-numeric">
                          {row.associatedGmv
                            .map((item: any) =>
                              formatMoney(item.amount, item.currency, i18n.language),
                            )
                            .join(" · ") || "--"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TkTableFrame>
            )}
          </TkPanel>
          {unpaidReport?.experiment?.experimentId && (
            <TkPanel as="section" padding="none" clip>
              <TkPanelHeader
                title={t(`${UNPAID}.experiment.title`)}
                description={
                  unpaidReport.experiment.insufficientSample
                    ? t(`${UNPAID}.experiment.insufficient`)
                    : t(`${UNPAID}.experiment.interval`, {
                        low: formatRate(unpaidReport.experiment.confidenceIntervalLow),
                        high: formatRate(unpaidReport.experiment.confidenceIntervalHigh),
                      })
                }
              />
              <TkTableFrame variant="embedded">
                <table className="cs-performance-table">
                  <thead>
                    <tr>
                      <th>{t(`${UNPAID}.experiment.arm`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.experiment.eligible`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.experiment.paid`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.experiment.paymentRate`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.experiment.gmvPerOrder`)}</th>
                      <th className="tk-v1-table-cell-numeric">{t(`${UNPAID}.experiment.unitsPerOrder`)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unpaidReport.experiment.arms.map((arm: any) => (
                      <tr key={arm.assignment}>
                        <td className="tk-v1-table-cell-shrink">{armLabel(arm.assignment)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(arm.eligible)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(arm.paidOrders)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatRate(arm.paymentRate)}</td>
                        <td className="tk-v1-table-cell-numeric">
                          {arm.gmvPerEligible
                            .map((item: any) =>
                              formatMoney(item.amount, item.currency, i18n.language),
                            )
                            .join(" · ") || "--"}
                        </td>
                        <td className="tk-v1-table-cell-numeric">{formatDecimal(arm.unitsPerEligible)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TkTableFrame>
            </TkPanel>
          )}
        </>
      ) : activeTab === "history" ? (
        <>
          <TkStatGrid>
            <TkMetric
              label={t("ecommerce.customerServicePerformance.metrics.sessionFlow")}
              value={formatCount(summary?.supportSessionCount)}
              note={t("ecommerce.customerServicePerformance.metrics.newSessions", {
                value: formatCount(summary?.newSessionCount),
                defaultValue: "{{value}} new sessions",
              })}
            />
            <TkMetric
              label={t("ecommerce.customerServicePerformance.metrics.escalations")}
              value={formatCount(summary?.escalateConversations)}
              note={t("ecommerce.customerServicePerformance.metrics.resolvedWithRate", {
                value: formatCount(summary?.escalationResolved),
                rate: formatRate(summary?.escalationResolveRate),
                defaultValue: "{{value}} resolved · {{rate}} resolve rate",
              })}
            />
            <TkMetric
              label={t("ecommerce.customerServicePerformance.metrics.satisfaction")}
              value={formatRate(summary?.satisfactionRate)}
              note={t("ecommerce.customerServicePerformance.metrics.ratedSessions", {
                value: formatCount(summary?.ratedSessions),
                defaultValue: "{{value}} rated sessions",
              })}
            />
            <TkMetric
              label={t("ecommerce.customerServicePerformance.metrics.firstResponse")}
              value={formatSeconds(summary?.firstResponseP50Secs)}
              note={t("ecommerce.customerServicePerformance.metrics.firstResponseSamples", {
                value: formatCount(summary?.firstResponseCount),
                defaultValue: "{{value}} measured conversations",
              })}
            />
            <TkMetric
              label={t("ecommerce.customerServicePerformance.metrics.guidedGmv")}
              value={formatMoney(
                latestGuidedGmvAverageRow?.guidedGmv7dAverageValue,
                guidedGmvCurrency,
                i18n.resolvedLanguage,
              )}
              note={t("ecommerce.customerServicePerformance.metrics.guidedGmvMaturity")}
            />
          </TkStatGrid>

          <div className="cs-performance-chart-grid" data-tutorial-id="cs-performance-charts">
            <ChartPanel
              title={t("ecommerce.customerServicePerformance.charts.volume")}
              loading={loading}
              empty={!chartRows.length}
              loadingLabel={t("common.loading")}
              emptyLabel={t("ecommerce.customerServicePerformance.noData")}
            >
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartRows}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dateLabel" tickLine={false} />
                  <YAxis tickLine={false} width={44} />
                  <Tooltip content={<CsChartTooltip formatValue={(value) => formatCount(Number(value))} />} />
                  <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                  <Line
                    type="monotone"
                    dataKey="newSessionCount"
                    name={t("ecommerce.customerServicePerformance.series.newSessions")}
                    stroke={TK_CHART_SERIES[1]}
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="supportSessionCount"
                    name={t("ecommerce.customerServicePerformance.series.endedSessions")}
                    stroke={TK_CHART_SERIES[0]}
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel
              title={t("ecommerce.customerServicePerformance.charts.escalation")}
              tooltip={t("ecommerce.customerServicePerformance.charts.escalationTooltip")}
              loading={loading}
              empty={!chartRows.length}
              loadingLabel={t("common.loading")}
              emptyLabel={t("ecommerce.customerServicePerformance.noData")}
            >
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartRows}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dateLabel" tickLine={false} />
                  <YAxis tickLine={false} width={44} />
                  <Tooltip content={<CsChartTooltip formatValue={(value) => formatCount(Number(value))} />} />
                  <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                  <Line
                    type="monotone"
                    dataKey="escalateConversations"
                    name={t("ecommerce.customerServicePerformance.series.escalated")}
                    stroke={TK_CHART_STATUS.danger}
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="escalationResolved"
                    name={t("ecommerce.customerServicePerformance.series.resolved")}
                    stroke={TK_CHART_STATUS.success}
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel
              title={t("ecommerce.customerServicePerformance.charts.satisfaction")}
              loading={loading}
              empty={!chartRows.length}
              loadingLabel={t("common.loading")}
              emptyLabel={t("ecommerce.customerServicePerformance.noData")}
            >
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartRows}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dateLabel" tickLine={false} />
                  <YAxis
                    tickFormatter={(value) => `${Math.round(Number(value) * 100)}%`}
                    tickLine={false}
                    width={44}
                  />
                  <Tooltip content={<CsChartTooltip formatValue={(value) => formatRate(Number(value))} />} />
                  <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                  <Line
                    type="monotone"
                    dataKey="satisfactionRate"
                    name={t("ecommerce.customerServicePerformance.series.satisfaction")}
                    stroke={TK_CHART_SERIES[0]}
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="satisfaction7dWeighted"
                    name={t("ecommerce.customerServicePerformance.series.satisfaction7dWeighted")}
                    stroke={TK_CHART_SERIES[1]}
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel
              title={t("ecommerce.customerServicePerformance.charts.firstResponse")}
              loading={loading}
              empty={!chartRows.length}
              loadingLabel={t("common.loading")}
              emptyLabel={t("ecommerce.customerServicePerformance.noData")}
            >
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartRows}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dateLabel" tickLine={false} />
                  <YAxis
                    tickFormatter={(value) => formatSeconds(Number(value))}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip content={<CsChartTooltip formatValue={(value) => formatSeconds(Number(value))} />} />
                  <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                  <Line
                    type="monotone"
                    dataKey="firstResponseP50Secs"
                    name={t("ecommerce.customerServicePerformance.series.firstResponseP50")}
                    stroke={TK_CHART_SERIES[0]}
                    strokeWidth={2.4}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartPanel>
          </div>
        </>
      ) : (
        <div className="cs-performance-chart-grid" data-tutorial-id="cs-performance-charts">
          <ChartPanel
            title={t("ecommerce.customerServicePerformance.realtimeCharts.state")}
            loading={loading}
            empty={!realtimeRows.length}
            loadingLabel={t("common.loading")}
            emptyLabel={t("ecommerce.customerServicePerformance.noData")}
          >
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={realtimeRows}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="timeLabel" tickLine={false} />
                <YAxis tickLine={false} width={44} />
                <Tooltip content={<CsChartTooltip formatValue={(value) => formatCount(Number(value))} />} />
                <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                <Line
                  type="monotone"
                  dataKey="activeConversations"
                  name={t("ecommerce.customerServicePerformance.series.active")}
                  stroke={TK_CHART_SERIES[0]}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="pendingConversations"
                  name={t("ecommerce.customerServicePerformance.series.pending")}
                  stroke={TK_CHART_STATUS.warning}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="escalatedConversations"
                  name={t("ecommerce.customerServicePerformance.series.escalated")}
                  stroke={TK_CHART_STATUS.danger}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel
            title={t("ecommerce.customerServicePerformance.realtimeCharts.escalationActivity")}
            tooltip={t(
              "ecommerce.customerServicePerformance.realtimeCharts.escalationActivityTooltip",
            )}
            loading={loading}
            empty={!realtimeRows.length}
            loadingLabel={t("common.loading")}
            emptyLabel={t("ecommerce.customerServicePerformance.noData")}
          >
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={realtimeRows}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="timeLabel" tickLine={false} />
                <YAxis tickLine={false} width={44} />
                <Tooltip content={<CsChartTooltip formatValue={(value) => formatCount(Number(value))} />} />
                <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                <Line
                  type="monotone"
                  dataKey="escalationCreatedCount"
                  name={t("ecommerce.customerServicePerformance.series.escalationCreated")}
                  stroke={TK_CHART_STATUS.danger}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="escalationResolvedCount"
                  name={t("ecommerce.customerServicePerformance.series.escalationResolved")}
                  stroke={TK_CHART_STATUS.success}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel
            title={t("ecommerce.customerServicePerformance.realtimeCharts.slaBuckets")}
            loading={loading}
            empty={!realtimeRows.length}
            loadingLabel={t("common.loading")}
            emptyLabel={t("ecommerce.customerServicePerformance.noData")}
          >
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={realtimeRows}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="timeLabel" tickLine={false} />
                <YAxis tickLine={false} width={44} />
                <Tooltip content={<CsChartTooltip formatValue={(value) => formatCount(Number(value))} />} />
                <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                <Line
                  type="monotone"
                  dataKey="pendingOver5m"
                  name={t("ecommerce.customerServicePerformance.series.pendingOver5m")}
                  stroke={TK_CHART_SERIES[0]}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="pendingOver15m"
                  name={t("ecommerce.customerServicePerformance.series.pendingOver15m")}
                  stroke={TK_CHART_STATUS.warning}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="pendingOver30m"
                  name={t("ecommerce.customerServicePerformance.series.pendingOver30m")}
                  stroke={TK_CHART_STATUS.danger}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel
            title={t("ecommerce.customerServicePerformance.realtimeCharts.sessionFlow")}
            tooltip={t("ecommerce.customerServicePerformance.realtimeCharts.sessionFlowTooltip")}
            loading={loading}
            empty={!realtimeRows.length}
            loadingLabel={t("common.loading")}
            emptyLabel={t("ecommerce.customerServicePerformance.noData")}
          >
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={realtimeRows}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="timeLabel" tickLine={false} />
                <YAxis tickLine={false} width={44} />
                <Tooltip content={<CsChartTooltip formatValue={(value) => formatCount(Number(value))} />} />
                <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                <Line
                  type="monotone"
                  dataKey="agentRoundCount"
                  name={t("ecommerce.customerServicePerformance.series.agentRounds")}
                  stroke={TK_CHART_SERIES[1]}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="endedSessionCount"
                  name={t("ecommerce.customerServicePerformance.series.endedSessions")}
                  stroke={TK_CHART_SERIES[0]}
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>
      )}

      {activeTab === "history" && (
        <>
          <ChartPanel
            title={t("ecommerce.customerServicePerformance.charts.guidedGmv")}
            tooltip={t("ecommerce.customerServicePerformance.charts.guidedGmvTooltip")}
            loading={loading}
            empty={!hasGuidedGmvAverage}
            loadingLabel={t("common.loading")}
            emptyLabel={t("ecommerce.customerServicePerformance.guidedGmvNoMatureData")}
          >
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartRows}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="dateLabel" tickLine={false} />
                <YAxis
                  tickFormatter={(value) =>
                    formatCompactMoney(Number(value), guidedGmvCurrency, i18n.resolvedLanguage)
                  }
                  tickLine={false}
                  width={72}
                />
                <Tooltip
                  content={
                    <CsChartTooltip
                      formatValue={(value) =>
                        formatMoney(Number(value), guidedGmvCurrency, i18n.resolvedLanguage)
                      }
                    />
                  }
                />
                <Legend formatter={tkChartLegendText} verticalAlign="bottom" height={36} iconType="line" />
                <Line
                  type="monotone"
                  dataKey="guidedGmv7dAverageValue"
                  name={t("ecommerce.customerServicePerformance.series.guidedGmv")}
                  stroke={TK_CHART_SERIES[0]}
                  strokeWidth={2.6}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          <TkPanel as="section" padding="none" clip data-tutorial-id="cs-performance-daily-table">
            <TkPanelHeader
              title={t("ecommerce.customerServicePerformance.dailyTable")}
              description={t("ecommerce.customerServicePerformance.scopeSummary", {
                start: report?.scope.startDate ?? range.startTime,
                end: report?.scope.endDate ?? range.endTime,
                shops: formatCount(report?.scope.shopCount),
              })}
              actions={
                <TkButton
                  size="sm"
                  leadingIcon={<DownloadIcon aria-hidden="true" />}
                  onClick={downloadCsv}
                  disabled={!tableRows.length}
                >
                  {t("ecommerce.customerServicePerformance.downloadCsv")}
                </TkButton>
              }
            />
            {!loading && tableRows.length === 0 ? (
              <TkPanelBody>
                <TkEmptyState title={t("ecommerce.customerServicePerformance.noData")} />
              </TkPanelBody>
            ) : loading && tableRows.length === 0 ? (
              <TkPanelBody>
                <TkLoadingState label={t("common.loading")} size="inline" />
              </TkPanelBody>
            ) : (
              <TkTableFrame variant="embedded">
                <table className="cs-performance-table">
                  <thead>
                    <tr>
                      <th>{t("ecommerce.customerServicePerformance.table.date")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.newSessions")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.endedSessions")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.escalated")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.resolved")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.resolveRate")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.satisfaction")}</th>
                      <th className="tk-v1-table-cell-numeric">
                        {t("ecommerce.customerServicePerformance.table.satisfaction7dWeighted")}
                      </th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.firstResponse")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.errors")}</th>
                      <th className="tk-v1-table-cell-numeric">{t("ecommerce.customerServicePerformance.table.guidedGmv")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((row) => (
                      <tr key={row.dateKey}>
                        <td className="tk-v1-table-cell-shrink">{row.dateKey}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.newSessionCount)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.supportSessionCount)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.escalateConversations)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatCount(row.escalationResolved)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatRate(row.escalationResolveRate)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatRate(row.satisfactionRate)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatRate(row.satisfaction7dWeighted)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatSeconds(row.firstResponseP50Secs)}</td>
                        <td className="tk-v1-table-cell-numeric">{formatDecimal(row.errorsPerConversation)}</td>
                        <td className="tk-v1-table-cell-numeric">
                          {formatMoney(
                            row.csGuidedGmv,
                            row.csGuidedGmvCurrency,
                            i18n.resolvedLanguage,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TkTableFrame>
            )}
          </TkPanel>
        </>
      )}
    </TkPageFrame>
  );
});

function CsChartTooltip({
  active,
  label,
  payload,
  formatValue,
}: {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{ name?: string; value?: unknown; color?: string }>;
  formatValue: (value: unknown) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <TkPanel variant="raised" padding="sm" className="cs-chart-tooltip">
      {label != null ? <strong>{String(label)}</strong> : null}
      {payload.map((entry, index) => (
        <div className="cs-chart-tooltip-row" key={`${entry.name ?? "series"}:${index}`}>
          <TkText tone="secondary" size="supporting">
            {entry.name}
          </TkText>
          <strong>{formatValue(entry.value)}</strong>
        </div>
      ))}
    </TkPanel>
  );
}

function ChartPanel({
  title,
  tooltip,
  loading,
  empty,
  loadingLabel,
  emptyLabel,
  children,
}: {
  title: string;
  tooltip?: string;
  loading: boolean;
  empty: boolean;
  loadingLabel: string;
  emptyLabel: string;
  children: ReactNode;
}) {
  return (
    <TkPanel as="section" padding="none" className="cs-performance-chart">
      <TkPanelHeader
        title={title}
        actions={tooltip ? <TkInfoTip label={tooltip} placement="bottom" /> : undefined}
      />
      <TkPanelBody>
        {empty ? (
          loading ? (
            <TkLoadingState label={loadingLabel} size="inline" />
          ) : (
            <TkEmptyState title={emptyLabel} />
          )
        ) : (
          children
        )}
      </TkPanelBody>
    </TkPanel>
  );
}
