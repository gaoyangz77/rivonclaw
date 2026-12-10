import { useEffect, useMemo, useRef, useState } from "react";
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
import { GQL } from "@rivonclaw/core";
import {
  ECOMMERCE_GET_CS_EXPERIMENT_PAGE,
  ECOMMERCE_GET_CS_EXPERIMENT_WORKSPACE,
} from "../../api/cs-experiment-queries.js";
import { shopDisplayLabel, shopSelectSearchTerms } from "../../lib/shop-display.js";
import { TkModal as Modal, tkChartLegendText } from "../../components/design-system/index.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkCluster,
  TkEmptyState,
  TkFilterBar,
  TkItemList,
  TkItemListRow,
  TkLoadingState,
  TkMetric,
  TkModalBody,
  TkModalHeader,
  TkPageFrame,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSegmented,
  TkStatGrid,
  TkTableFrame,
  TkTabs,
  TkText,
  TkTextPreview,
  TkToolbar,
} from "../../components/design-system/index.js";
import { filterBarLabels } from "../../lib/pattern-labels.js";
import {
  TK_CHART_COLOR,
  TkChartShareBar,
  TkChartSwatch,
} from "../../components/design-system/index.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useWorkspaceTab, useWorkspaceViewWriter } from "../../lib/workspace-tab-context.js";
import { ExperimentPaymentProgressChart } from "./ExperimentPaymentProgressChart.js";
import { formatLocalizedDate, formatLocalizedDateTime } from "../../lib/format-datetime.js";
import {
  appendCursorPageBuffer,
  emptyCursorPageBuffer,
  replaceCursorPageBufferFirstPage,
} from "../../lib/cursor-page-buffer.js";
import { experimentSeriesColor } from "./experiment-chart-colors.js";

type View = "REALTIME" | "HISTORY";
type SignalView = "PAYMENT_PROGRESS" | "METRIC_TREND";
const REALTIME_REFRESH_INTERVAL_MS = 5 * 60_000;

interface ExperimentWorkspaceData {
  ecommerceGetCSExperimentDetail: GQL.CsExperimentDetailView;
  ecommerceGetCSExperimentTimeToEventCurve?: GQL.CsExperimentTimeToEventCurveView;
  ecommerceGetCSExperimentTrend?: GQL.CsExperimentTrendView;
}

interface ExperimentWorkspaceVariables {
  experimentId: string;
  curveInput: GQL.CsExperimentTimeToEventCurveInput;
  trendInput: GQL.CsExperimentTrendInput;
  includeCurve: boolean;
  includeTrend: boolean;
}
const METRICS: GQL.CsExperimentMetricKey[] = [
  "PAYMENT_WITHIN_WINDOW",
  "GMV_PER_ASSIGNED_ORDER",
  "UNITS_PER_ASSIGNED_ORDER",
  "PAYMENT_LATENCY",
  "MESSAGE_SEND_FAILURE_RATE",
];

function readUrlState(params: URLSearchParams) {
  const view: View = params.get("view") === "history" ? "HISTORY" : "REALTIME";
  return {
    view,
    experimentId: params.get("experimentId") ?? "",
    metric: (METRICS.includes(params.get("metric") as GQL.CsExperimentMetricKey)
      ? params.get("metric")
      : "PAYMENT_WITHIN_WINDOW") as GQL.CsExperimentMetricKey,
    range: params.get("range") ?? (view === "REALTIME" ? "REALTIME_24H" : "DAILY_30D"),
  };
}

function usePageVisibility(active: boolean): boolean {
  const [visible, setVisible] = useState(active && !document.hidden);
  useEffect(() => {
    const update = () => setVisible(active && !document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [active]);
  return visible;
}

function formatDate(value?: string | null, includeTime = true, locale?: string): string {
  const resolvedLocale = locale ?? "en";
  return includeTime
    ? formatLocalizedDateTime(
        value,
        resolvedLocale,
        { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" },
        value ?? "—",
      )
    : formatLocalizedDate(value, resolvedLocale, undefined, value ?? "—");
}
function formatMetric(metric: GQL.CsExperimentMetricKey, value?: number | null): string {
  if (value == null || Number.isNaN(value)) return "—";
  if (metric === "PAYMENT_WITHIN_WINDOW" || metric === "MESSAGE_SEND_FAILURE_RATE")
    return `${(value * 100).toFixed(2)}%`;
  if (metric === "PAYMENT_LATENCY")
    return value >= 3_600 ? `${(value / 3_600).toFixed(1)}h` : `${(value / 60).toFixed(1)}m`;
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}
function formatLift(value?: number | null): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${value >= 0 ? "+" : ""}${(value * 100).toFixed(2)}%`;
}

export const CustomerServiceExperimentsPage = observer(function CustomerServiceExperimentsPage() {
  const { t, i18n } = useTranslation();
  const workspaceTab = useWorkspaceTab();
  const writeView = useWorkspaceViewWriter();
  const locale = i18n.resolvedLanguage || i18n.language;
  const entityStore = useEntityStore();
  const initial = useMemo(() => readUrlState(new URLSearchParams(workspaceTab.view)), []);
  const [view, setView] = useState<View>(initial.view);
  const [experimentId, setExperimentId] = useState(initial.experimentId);
  const [metric, setMetric] = useState<GQL.CsExperimentMetricKey>(initial.metric);
  const [range, setRange] = useState(initial.range);
  useEffect(() => {
    const next = readUrlState(new URLSearchParams(workspaceTab.view));
    setView(next.view);
    setExperimentId(next.experimentId);
    setMetric(next.metric);
    setRange(next.range);
  }, [
    workspaceTab.view.view,
    workspaceTab.view.experimentId,
    workspaceTab.view.metric,
    workspaceTab.view.range,
  ]); // eslint-disable-line react-hooks/exhaustive-deps
  const [typeFilter, setTypeFilter] = useState("");
  const [shopId, setShopId] = useState("");
  const [signalView, setSignalView] = useState<SignalView>("PAYMENT_PROGRESS");
  const [curveEstimator, setCurveEstimator] = useState<GQL.CsExperimentCurveEstimator>(
    GQL.CsExperimentCurveEstimator.SharedShapeConstrainedHazard,
  );
  const [configurationVariantKey, setConfigurationVariantKey] = useState<string | null>(null);
  const experimentPageQueryKey = JSON.stringify([view, typeFilter, shopId]);
  const [experimentPageBuffer, setExperimentPageBuffer] = useState(() =>
    emptyCursorPageBuffer<GQL.CsExperimentListItemView>(experimentPageQueryKey),
  );
  const loadMoreExperimentsInFlightRef = useRef(false);
  const visible = usePageVisibility(workspaceTab.active);
  const variantDisplayLabel = (variantKey: string, label?: string | null): string => {
    const key = variantKey.trim().toUpperCase();
    const normalizedLabel = label?.trim().toUpperCase();
    if (key === "CONTROL" || normalizedLabel === "CONTROL")
      return t("ecommerce.customerServiceExperiments.terms.control");
    if (key === "PRODUCTION_CONFIG" || normalizedLabel === "PRODUCTION_CONFIG")
      return t("ecommerce.customerServiceExperiments.terms.productionConfig");
    if (key === "CONFIG_EXPLORATION" || normalizedLabel === "CONFIG_EXPLORATION")
      return t("ecommerce.customerServiceExperiments.terms.configExploration");
    if (key === "TREATMENT" || normalizedLabel === "TREATMENT")
      return t("ecommerce.customerServiceExperiments.terms.treatment");
    return label?.trim() || variantKey;
  };
  const formatDuration = (minutes: number): string => {
    if (minutes >= 1440 && minutes % 1440 === 0)
      return t("ecommerce.customerServiceExperiments.duration.day", { count: minutes / 1440 });
    if (minutes >= 60 && minutes % 60 === 0)
      return t("ecommerce.customerServiceExperiments.duration.hour", { count: minutes / 60 });
    return t("ecommerce.customerServiceExperiments.duration.minute", { count: minutes });
  };
  const formatMetricValue = (
    metricKey: GQL.CsExperimentMetricKey,
    value?: number | null,
  ): string => {
    if (metricKey !== "PAYMENT_LATENCY") return formatMetric(metricKey, value);
    if (value == null || Number.isNaN(value)) return "—";
    return value >= 3_600
      ? t("ecommerce.customerServiceExperiments.duration.hour", {
          count: Number((value / 3_600).toFixed(1)),
        })
      : t("ecommerce.customerServiceExperiments.duration.minute", {
          count: Number((value / 60).toFixed(1)),
        });
  };

  useEffect(() => {
    setCurveEstimator(GQL.CsExperimentCurveEstimator.SharedShapeConstrainedHazard);
    setConfigurationVariantKey(null);
  }, [experimentId]);

  useEffect(() => {
    if (entityStore.currentUser) entityStore.ensureShopsLoaded().catch(() => {});
  }, [entityStore, entityStore.currentUser]);

  useEffect(() => {
    writeView({
      view: view === "REALTIME" ? null : view.toLowerCase(),
      experimentId: experimentId || null,
      metric: metric === "PAYMENT_WITHIN_WINDOW" ? null : metric,
      range: range === (view === "REALTIME" ? "REALTIME_24H" : "DAILY_30D") ? null : range,
    });
  }, [view, experimentId, metric, range, workspaceTab.tabId]); // eslint-disable-line react-hooks/exhaustive-deps

  const pageQuery = useQuery<{ ecommerceGetCSExperimentPage: GQL.CsExperimentPageResult }>(
    ECOMMERCE_GET_CS_EXPERIMENT_PAGE,
    {
      variables: {
        input: { view, experimentType: typeFilter || null, shopId: shopId || null, limit: 20 },
      },
      skip: !entityStore.currentUser,
      fetchPolicy: "cache-and-network",
      pollInterval: view === "REALTIME" && visible ? REALTIME_REFRESH_INTERVAL_MS : 0,
      notifyOnNetworkStatusChange: true,
    },
  );
  const firstExperimentPage = pageQuery.data?.ecommerceGetCSExperimentPage;
  const activeExperimentPageBuffer =
    experimentPageBuffer.queryKey === experimentPageQueryKey
      ? experimentPageBuffer
      : emptyCursorPageBuffer<GQL.CsExperimentListItemView>(experimentPageQueryKey);
  const items = activeExperimentPageBuffer.items;
  const nextExperimentCursor = activeExperimentPageBuffer.nextCursor;

  useEffect(() => {
    if (!firstExperimentPage) return;
    setExperimentPageBuffer((current) =>
      replaceCursorPageBufferFirstPage(
        current,
        experimentPageQueryKey,
        firstExperimentPage,
        (item) => item.id,
      ),
    );
  }, [experimentPageQueryKey, firstExperimentPage]);

  useEffect(() => {
    if (!items.length) {
      if (!pageQuery.loading) setExperimentId("");
      return;
    }
    if (!experimentId || !items.some((item) => item.id === experimentId))
      setExperimentId(items[0]!.id);
  }, [items, experimentId, pageQuery.loading]);

  const validRanges =
    view === "REALTIME"
      ? ["REALTIME_6H", "REALTIME_24H", "REALTIME_72H"]
      : ["DAILY_30D", "DAILY_90D"];
  const effectiveRange = (
    validRanges.includes(range) ? range : view === "REALTIME" ? "REALTIME_24H" : "DAILY_30D"
  ) as GQL.CsExperimentTrendRange;
  useEffect(() => {
    if (range !== effectiveRange) setRange(effectiveRange);
  }, [view, range]);
  const workspaceQuery = useQuery<ExperimentWorkspaceData, ExperimentWorkspaceVariables>(
    ECOMMERCE_GET_CS_EXPERIMENT_WORKSPACE,
    {
      variables: {
        experimentId,
        curveInput: {
          experimentId,
          eventKey: GQL.CsExperimentOutcomeEventKey.CsUnpaidPayment,
          estimator: curveEstimator,
        },
        trendInput: { experimentId, metricKey: metric, range: effectiveRange },
        includeCurve: signalView === "PAYMENT_PROGRESS",
        includeTrend: signalView === "METRIC_TREND",
      },
      skip: !experimentId,
      fetchPolicy: "cache-and-network",
      errorPolicy: "all",
      notifyOnNetworkStatusChange: true,
      pollInterval: view === "REALTIME" && visible ? REALTIME_REFRESH_INTERVAL_MS : 0,
    },
  );
  const workspaceData =
    workspaceQuery.data?.ecommerceGetCSExperimentDetail.id === experimentId
      ? workspaceQuery.data
      : workspaceQuery.previousData?.ecommerceGetCSExperimentDetail.id === experimentId
        ? workspaceQuery.previousData
        : undefined;
  const detail = workspaceData?.ecommerceGetCSExperimentDetail;
  const allocationItems = useMemo(() => {
    if (!detail) return [];
    if (detail.experimentType !== "HOLDOUT" || !detail.analysisPopulation.length) {
      return detail.variants.map((variant) => ({
        variantKey: variant.variantKey,
        weightBps: variant.weightBps,
        assignedUnits: undefined,
        includedInPrimaryAnalysis: true,
        variant,
      }));
    }
    return detail.analysisPopulation.map((population) => ({
      variantKey: population.variantKey,
      weightBps: population.actualWeightBps,
      assignedUnits: population.assignedUnits,
      includedInPrimaryAnalysis: population.includedInPrimaryAnalysis,
      variant:
        detail.variants.find((variant) => variant.variantKey === population.variantKey) ??
        (population.variantKey === "PRODUCTION_CONFIG"
          ? detail.variants.find((variant) => variant.variantKey === "TREATMENT")
          : undefined),
    }));
  }, [detail]);
  const configurationVariant = detail?.variants.find(
    (variant) => variant.variantKey === configurationVariantKey,
  );
  const trend = workspaceData?.ecommerceGetCSExperimentTrend;
  const curveCandidate = workspaceData?.ecommerceGetCSExperimentTimeToEventCurve;
  const curve = curveCandidate?.estimator === curveEstimator ? curveCandidate : undefined;

  const chart = useMemo(() => {
    const rows = new Map<string, Record<string, string | number | null>>();
    const series = new Set<string>();
    for (const point of trend?.points ?? []) {
      const key = point.bucketStart;
      const seriesKey = `${variantDisplayLabel(point.variantKey)}${point.dimensionValue ? ` · ${point.dimensionValue}` : ""}`;
      series.add(seriesKey);
      const row: Record<string, string | number | null> = rows.get(key) ?? {
        bucketStart: key,
        label: formatDate(key, true, locale),
      };
      row[seriesKey] = point.value ?? null;
      rows.set(key, row);
    }
    return { rows: [...rows.values()], series: [...series] };
  }, [trend, t, locale]);

  const metricRows = detail?.metrics.filter((item) => item.metricKey === metric) ?? [];
  const comparisons = detail?.comparisons.filter((item) => item.metricKey === metric) ?? [];
  const shopSortCollator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base",
  });
  const sortedShops = [...entityStore.shops].sort((left, right) => {
    const leftLabel = left.alias?.trim() || left.shopName || left.platformShopId || left.id;
    const rightLabel = right.alias?.trim() || right.shopName || right.platformShopId || right.id;
    return (
      shopSortCollator.compare(leftLabel, rightLabel) ||
      shopSortCollator.compare(left.shopName || "", right.shopName || "") ||
      left.id.localeCompare(right.id)
    );
  });
  const shops = [
    { value: "", label: t("ecommerce.customerServiceExperiments.filters.allShops") },
    ...sortedShops.map((shop) => {
      const label = shopDisplayLabel(shop, shop.id);
      return {
        value: shop.id,
        label: label.text,
        sensitive: label.sensitive,
        searchTerms: shopSelectSearchTerms(shop, shop.id),
      };
    }),
  ];
  const shopById = new Map(entityStore.shops.map((shop) => [shop.id, shop]));
  const formatTargetLabel = (target: GQL.CsExperimentTargetView) => {
    const shop = shopById.get(target.id);
    const parts = [shop?.alias, target.name || shop?.shopName];
    const uniqueParts = parts
      .map((part) => part?.trim())
      .filter(
        (part, index, values): part is string => Boolean(part) && values.indexOf(part) === index,
      );
    return uniqueParts.join(" · ") || target.id;
  };
  const selectedListItem = items.find((item) => item.id === experimentId);
  const selectedContext = detail?.id === experimentId ? detail : selectedListItem;
  const maturity =
    selectedContext?.quality && selectedContext.quality.assignedUnits > 0
      ? selectedContext.quality.maturedUnits / selectedContext.quality.assignedUnits
      : 0;
  const experimentOptions = items.map((item) => {
    const targetLabel =
      item.targets.map((target) => formatTargetLabel(target)).join(", ") ||
      t("ecommerce.customerServiceExperiments.unknownShop");
    const typeLabel =
      item.experimentType === "HOLDOUT"
        ? t("ecommerce.customerServiceExperiments.types.holdout")
        : t("ecommerce.customerServiceExperiments.types.config");
    return {
      value: item.id,
      label: `${targetLabel} · ${typeLabel}`,
      description: `${formatDate(item.startedAt, true, locale)} · v${item.version}`,
      badge: t(`ecommerce.customerServiceExperiments.status.${item.displayStatus}`),
      badgeTone:
        item.displayStatus === "RUNNING"
          ? ("success" as const)
          : item.displayStatus === "FINAL"
            ? ("info" as const)
            : ("neutral" as const),
    };
  });

  const switchView = (next: View) => {
    setView(next);
    setExperimentId("");
    setRange(next === "REALTIME" ? "REALTIME_24H" : "DAILY_30D");
  };
  const loadMore = async () => {
    if (!nextExperimentCursor || loadMoreExperimentsInFlightRef.current) return;
    const requestQueryKey = experimentPageQueryKey;
    loadMoreExperimentsInFlightRef.current = true;
    try {
      const result = await pageQuery.fetchMore({
        variables: {
          input: {
            view,
            experimentType: typeFilter || null,
            shopId: shopId || null,
            cursor: nextExperimentCursor,
            limit: 20,
          },
        },
        updateQuery: (current) => current,
      });
      const nextPage = result.data?.ecommerceGetCSExperimentPage;
      if (!nextPage) return;
      setExperimentPageBuffer((current) =>
        appendCursorPageBuffer(current, requestQueryKey, nextPage, (item) => item.id),
      );
    } finally {
      loadMoreExperimentsInFlightRef.current = false;
    }
  };
  const refreshActiveView = () => {
    void Promise.all([
      pageQuery.refetch(),
      experimentId ? workspaceQuery.refetch() : Promise.resolve(undefined),
    ]);
  };

  if (!entityStore.currentUser)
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

  const typeLabel = (experimentType: string) =>
    experimentType === "HOLDOUT"
      ? t("ecommerce.customerServiceExperiments.types.holdout")
      : t("ecommerce.customerServiceExperiments.types.config");
  const awaitingMaturity = detail?.quality?.maturedUnits === 0 ? detail.quality : null;

  return (
    <TkPageFrame>
      <TkSegmented
        label={t("ecommerce.customerServiceExperiments.tabs.label")}
        value={view}
        onChange={(value) => switchView(value as View)}
        items={(["REALTIME", "HISTORY"] as const).map((item) => ({
          id: item,
          label: t(`ecommerce.customerServiceExperiments.tabs.${item.toLowerCase()}`),
        }))}
        data-tutorial-id="cs-experiments-tabs"
      />

      <TkFilterBar
        variant="standalone"
        label={filterBarLabels(t).label}
        data-tutorial-id="cs-experiments-filters"
        filters={[
          <TkChoiceSelect
            key="shop"
            label={t("ecommerce.customerServiceExperiments.filters.shop")}
            width="md"
            value={shopId}
            onChange={setShopId}
            options={shops}
            searchable
            searchPlaceholder={t("ecommerce.customerServiceExperiments.filters.searchShops")}
          />,
          <TkChoiceSelect
            key="type"
            label={t("ecommerce.customerServiceExperiments.filters.type")}
            width="md"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: "", label: t("ecommerce.customerServiceExperiments.filters.allTypes") },
              { value: "HOLDOUT", label: t("ecommerce.customerServiceExperiments.types.holdout") },
              { value: "CONFIG", label: t("ecommerce.customerServiceExperiments.types.config") },
            ]}
          />,
        ]}
        refresh={{
          label: filterBarLabels(t).refresh,
          onClick: refreshActiveView,
          loading: pageQuery.loading,
        }}
      />

      {pageQuery.error ? (
        <TkAlert
          tone="danger"
          title={t("ecommerce.customerServiceExperiments.loadFailed")}
          actions={
            <TkButton size="sm" onClick={refreshActiveView}>
              {t("ecommerce.customerServiceExperiments.curve.retry")}
            </TkButton>
          }
        >
          {pageQuery.error.message}
        </TkAlert>
      ) : null}
      {!pageQuery.loading && !items.length ? (
        <TkPanel padding="none">
          <TkPanelBody>
            <TkEmptyState
              title={t("ecommerce.customerServiceExperiments.emptyTitle")}
              description={t("ecommerce.customerServiceExperiments.emptyBody")}
            />
          </TkPanelBody>
        </TkPanel>
      ) : null}

      {items.length ? (
        <>
          <TkPanel as="section" padding="none" data-tutorial-id="cs-experiment-picker">
            <TkPanelHeader
              title={`${
                view === "REALTIME"
                  ? t("ecommerce.customerServiceExperiments.liveQueue")
                  : t("ecommerce.customerServiceExperiments.archive")
              } · ${items.length}`}
              description={t("ecommerce.customerServiceExperiments.asOf", {
                time: formatDate(pageQuery.data?.ecommerceGetCSExperimentPage.asOf, true, locale),
              })}
              actions={
                nextExperimentCursor ? (
                  <TkButton size="sm" onClick={() => void loadMore()} disabled={pageQuery.loading}>
                    {t("ecommerce.customerServiceExperiments.loadMore")}
                  </TkButton>
                ) : null
              }
            />
            <TkPanelBody className="cs-experiment-picker-body">
              <TkChoiceSelect
                label={t("ecommerce.customerServiceExperiments.experimentList")}
                width="lg"
                value={experimentId}
                onChange={setExperimentId}
                options={experimentOptions}
                searchable
                searchPlaceholder={t(
                  "ecommerce.customerServiceExperiments.filters.searchExperiments",
                )}
                hint={selectedContext?.id ?? "—"}
              />
              <TkStatGrid minItemWidth="sm">
                <TkMetric
                  label={t("ecommerce.customerServiceExperiments.filters.type")}
                  value={selectedContext ? typeLabel(selectedContext.experimentType) : "—"}
                  note={
                    selectedContext
                      ? t(
                          `ecommerce.customerServiceExperiments.status.${selectedContext.displayStatus}`,
                        )
                      : undefined
                  }
                />
                <TkMetric
                  label={t("ecommerce.customerServiceExperiments.kpis.started")}
                  value={formatDate(selectedContext?.startedAt, true, locale)}
                  note={`v${selectedContext?.version ?? "—"} · ${selectedContext?.variantCount ?? "—"} ${t("ecommerce.customerServiceExperiments.variants")}`}
                />
                <TkMetric
                  label={t("ecommerce.customerServiceExperiments.kpis.assigned")}
                  value={selectedContext?.quality?.assignedUnits.toLocaleString() ?? "—"}
                  note={`${t("ecommerce.customerServiceExperiments.kpis.matured")} ${Math.round(maturity * 100)}%`}
                />
                <TkMetric
                  label={t("ecommerce.customerServiceExperiments.kpis.srm")}
                  value={
                    selectedContext?.quality?.srmPValue == null
                      ? "—"
                      : selectedContext.quality.srmPValue.toFixed(3)
                  }
                  note={
                    selectedContext?.quality?.srmPValue != null &&
                    selectedContext.quality.srmPValue < 0.01
                      ? t("ecommerce.customerServiceExperiments.kpis.review")
                      : t("ecommerce.customerServiceExperiments.kpis.healthy")
                  }
                />
              </TkStatGrid>
            </TkPanelBody>
          </TkPanel>

          {workspaceQuery.error && !detail ? (
            <TkAlert
              tone="danger"
              actions={
                <TkButton size="sm" onClick={() => void workspaceQuery.refetch()}>
                  {t("ecommerce.customerServiceExperiments.curve.retry")}
                </TkButton>
              }
            >
              {workspaceQuery.error.message}
            </TkAlert>
          ) : null}
          {!detail && workspaceQuery.loading ? <TkLoadingState label={t("common.loading")} /> : null}
          {detail ? (
            <>
              <TkPanel as="section" padding="none" data-tutorial-id="cs-experiment-variants">
                <TkPanelHeader
                  eyebrow="01"
                  title={t("ecommerce.customerServiceExperiments.allocation")}
                  description={t(
                    detail.experimentType === "HOLDOUT" && detail.analysisPopulation.length
                      ? "ecommerce.customerServiceExperiments.actualAllocationHint"
                      : "ecommerce.customerServiceExperiments.allocationHint",
                  )}
                />
                <TkPanelBody className="cs-experiment-allocation">
                  <TkChartShareBar
                    segments={allocationItems.map((item, index) => ({
                      key: item.variantKey,
                      share: item.weightBps / 100,
                      color: experimentSeriesColor(index),
                      title: `${variantDisplayLabel(item.variantKey, item.variant?.label)}: ${(item.weightBps / 100).toFixed(2)}%`,
                    }))}
                  />
                  <TkItemList>
                    {allocationItems.map((item, index) => (
                      <TkItemListRow
                        key={item.variantKey}
                        title={
                          <TkCluster>
                            <TkChartSwatch color={experimentSeriesColor(index)} />
                            {variantDisplayLabel(item.variantKey, item.variant?.label)}
                            <TkBadge tone="neutral">{(item.weightBps / 100).toFixed(2)}%</TkBadge>
                          </TkCluster>
                        }
                        description={
                          <>
                            <div>
                              {item.assignedUnits == null
                                ? variantDisplayLabel(item.variantKey)
                                : t("ecommerce.customerServiceExperiments.actualAssignedOrders", {
                                    count: item.assignedUnits,
                                  })}
                              {item.variant
                                ? ` · ${t(`ecommerce.customerServiceExperiments.actions.${item.variant.action}`)}`
                                : null}
                            </div>
                            {item.variant?.stages.length ? (
                              <TkCluster>
                                {item.variant.stages.map((stage) => (
                                  <TkBadge key={stage.stageId} tone={stage.enabled ? "info" : "neutral"}>
                                    {stage.enabled
                                      ? formatDuration(stage.delayMinutes)
                                      : `${formatDuration(stage.delayMinutes)} · ${t("ecommerce.customerServiceExperiments.disabledStage")}`}
                                  </TkBadge>
                                ))}
                              </TkCluster>
                            ) : (
                              <div>
                                {!item.includedInPrimaryAnalysis
                                  ? t("ecommerce.customerServiceExperiments.excludedFromIncrementality")
                                  : item.variant?.action === "CONTINUE"
                                    ? t("ecommerce.customerServiceExperiments.usesBaseConfiguration")
                                    : t("ecommerce.customerServiceExperiments.noReachout")}
                              </div>
                            )}
                          </>
                        }
                        action={
                          item.variant &&
                          item.variant.action !== "NO_REACHOUT" &&
                          item.includedInPrimaryAnalysis ? (
                            <TkButton
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfigurationVariantKey(item.variant!.variantKey)}
                            >
                              {t("ecommerce.customerServiceExperiments.viewConfiguration")}
                            </TkButton>
                          ) : undefined
                        }
                      />
                    ))}
                  </TkItemList>
                </TkPanelBody>
              </TkPanel>

              <TkPanel as="section" padding="none" data-tutorial-id="cs-experiment-analysis">
                <TkPanelHeader
                  eyebrow="02"
                  title={t("ecommerce.customerServiceExperiments.analysis")}
                  actions={
                    <TkBadge tone={detail.dataStatus === "FINAL" ? "success" : "warning"}>
                      {t(`ecommerce.customerServiceExperiments.dataStatus.${detail.dataStatus}`)}
                    </TkBadge>
                  }
                />
                <TkPanelBody className="cs-experiment-analysis-body">
                  <TkTabs
                    items={[
                      {
                        id: "PAYMENT_PROGRESS",
                        label: t("ecommerce.customerServiceExperiments.curve.paymentProgress"),
                      },
                      {
                        id: "METRIC_TREND",
                        label: t("ecommerce.customerServiceExperiments.curve.metricTrend"),
                      },
                    ]}
                    value={signalView}
                    onChange={(value) => setSignalView(value as SignalView)}
                    label={t("ecommerce.customerServiceExperiments.analysis")}
                  />
                  {signalView === "PAYMENT_PROGRESS" ? (
                    <>
                      <TkSegmented
                        items={[
                          {
                            id: GQL.CsExperimentCurveEstimator.SharedShapeConstrainedHazard,
                            label: t("ecommerce.customerServiceExperiments.curve.modelEstimator"),
                          },
                          {
                            id: GQL.CsExperimentCurveEstimator.AalenJohansen,
                            label: t("ecommerce.customerServiceExperiments.curve.rawEstimator"),
                          },
                        ]}
                        value={curveEstimator}
                        onChange={(value) =>
                          setCurveEstimator(value as GQL.CsExperimentCurveEstimator)
                        }
                        label={t("ecommerce.customerServiceExperiments.curve.estimatorLabel")}
                      />
                      <TkText as="p" tone="muted" size="supporting">
                        {curveEstimator === GQL.CsExperimentCurveEstimator.AalenJohansen
                          ? t("ecommerce.customerServiceExperiments.curve.rawEstimatorHint")
                          : t("ecommerce.customerServiceExperiments.curve.modelEstimatorHint")}
                      </TkText>
                      <ExperimentPaymentProgressChart
                        experimentId={detail.id}
                        curve={curve}
                        exposedUnits={detail.quality?.exposedUnits ?? 0}
                        loading={workspaceQuery.loading}
                        failed={Boolean(workspaceQuery.error)}
                        onRetry={() => void workspaceQuery.refetch()}
                      />
                    </>
                  ) : (
                    <>
                      <TkToolbar variant="open">
                            <TkChoiceSelect
                              label={t("ecommerce.customerServiceExperiments.curve.metricTrend")}
                              hideLabel
                              width="lg"
                              value={metric}
                              onChange={(value) => setMetric(value as GQL.CsExperimentMetricKey)}
                              options={METRICS.map((value) => ({
                                value,
                                label: t(`ecommerce.customerServiceExperiments.metrics.${value}`),
                              }))}
                            />
                            <TkChoiceSelect
                              label={t("ecommerce.customerServiceExperiments.curve.timeWindow")}
                              hideLabel
                              width="sm"
                              value={range}
                              onChange={setRange}
                              options={validRanges.map((value) => ({
                                value,
                                label: t(`ecommerce.customerServiceExperiments.ranges.${value}`),
                              }))}
                            />
                      </TkToolbar>
                      {metricRows.length ? (
                        <TkStatGrid minItemWidth="sm">
                          {metricRows.map((item) => (
                            <TkMetric
                              key={`${item.variantKey}:${item.dimensionValue}`}
                              label={`${variantDisplayLabel(item.variantKey)}${item.dimensionValue ? ` · ${item.dimensionValue}` : ""}`}
                              value={formatMetricValue(metric, item.value)}
                              note={t("ecommerce.customerServiceExperiments.sampleSize", {
                                value: item.observedUnits.toLocaleString(),
                              })}
                            />
                          ))}
                        </TkStatGrid>
                      ) : null}
                      {workspaceQuery.loading && !trend ? (
                        <TkLoadingState label={t("common.loading")} />
                      ) : awaitingMaturity ? (
                        <TkEmptyState
                          title={t("ecommerce.customerServiceExperiments.awaitingMaturityTitle")}
                          description={t(
                            "ecommerce.customerServiceExperiments.awaitingMaturityBody",
                            {
                              assigned: awaitingMaturity.assignedUnits.toLocaleString(),
                              time: formatDate(awaitingMaturity.nextMaturityAt, true, locale),
                            },
                          )}
                        />
                      ) : chart.rows.length ? (
                        <ResponsiveContainer width="100%" height={280}>
                          <LineChart
                            data={chart.rows}
                            margin={{ top: 12, right: 18, left: 4, bottom: 4 }}
                          >
                            <CartesianGrid
                              strokeDasharray="2 6"
                              vertical={false}
                              stroke={TK_CHART_COLOR.grid}
                            />
                            <XAxis dataKey="label" tick={{ fontSize: 11 }} minTickGap={36} />
                            <YAxis
                              tick={{ fontSize: 11 }}
                              tickFormatter={(value) => formatMetricValue(metric, value)}
                              width={64}
                            />
                            <Tooltip
                              content={({ active, label, payload }) => {
                                if (!active || !payload?.length) return null;
                                return (
                                  <TkPanel variant="raised" padding="sm" className="cs-chart-tooltip">
                                    {label != null ? <strong>{String(label)}</strong> : null}
                                    {payload.map((entry, index) => (
                                      <div
                                        className="cs-chart-tooltip-row"
                                        key={`${String(entry.name ?? "series")}:${index}`}
                                      >
                                        <TkText tone="secondary" size="supporting">
                                          {String(entry.name ?? "")}
                                        </TkText>
                                        <strong>{formatMetricValue(metric, Number(entry.value))}</strong>
                                      </div>
                                    ))}
                                  </TkPanel>
                                );
                              }}
                            />
                            <Legend formatter={tkChartLegendText} />
                            {chart.series.map((series, index) => (
                              <Line
                                key={series}
                                type="monotone"
                                dataKey={series}
                                stroke={experimentSeriesColor(index)}
                                strokeWidth={2}
                                dot={false}
                                connectNulls
                                isAnimationActive={false}
                              />
                            ))}
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <TkEmptyState title={t("ecommerce.customerServiceExperiments.noTrend")} />
                      )}
                    </>
                  )}
                </TkPanelBody>
              </TkPanel>

              <TkPanel
                as="section"
                padding="none"
                clip
                data-tutorial-id="cs-experiment-comparisons"
              >
                <TkPanelHeader
                  eyebrow="03"
                  title={t("ecommerce.customerServiceExperiments.comparisons")}
                  description={t("ecommerce.customerServiceExperiments.comparisonHint")}
                />
                {comparisons.length ? (
                  <TkTableFrame variant="embedded">
                    <table className="cs-performance-table">
                      <thead>
                        <tr>
                          <th>{t("ecommerce.customerServiceExperiments.table.comparison")}</th>
                          <th className="tk-v1-table-cell-numeric">
                            {t("ecommerce.customerServiceExperiments.table.rate")}
                          </th>
                          <th className="tk-v1-table-cell-numeric">
                            {t("ecommerce.customerServiceExperiments.table.lift")}
                          </th>
                          <th className="tk-v1-table-cell-numeric">
                            {t("ecommerce.customerServiceExperiments.table.confidenceInterval")}
                          </th>
                          <th className="tk-v1-table-cell-numeric">
                            {t("ecommerce.customerServiceExperiments.table.pValue")}
                          </th>
                          <th className="tk-v1-table-cell-shrink">
                            {t("ecommerce.customerServiceExperiments.table.signal")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparisons.map((item) => (
                          <tr key={`${item.baselineVariantKey}:${item.variantKey}`}>
                            <td className="cs-experiments-comparison-cell">
                              <div>{variantDisplayLabel(item.variantKey)}</div>
                              <TkText as="div" tone="muted" size="supporting">
                                {t("ecommerce.customerServiceExperiments.table.versus", {
                                  baseline: variantDisplayLabel(item.baselineVariantKey),
                                })}
                              </TkText>
                            </td>
                            <td className="tk-v1-table-cell-numeric">
                              {formatMetricValue(metric, item.variantValue)}
                            </td>
                            <td className="tk-v1-table-cell-numeric">
                              {formatLift(item.relativeEffect)}
                            </td>
                            <td className="tk-v1-table-cell-numeric">
                              {item.confidenceIntervalLow == null
                                ? "—"
                                : `${formatLift(item.confidenceIntervalLow)} – ${formatLift(item.confidenceIntervalHigh)}`}
                            </td>
                            <td className="tk-v1-table-cell-numeric">
                              {item.adjustedPValue?.toFixed(4) ?? item.pValue?.toFixed(4) ?? "—"}
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              <TkBadge tone={item.insufficientSample ? "warning" : "success"}>
                                {item.insufficientSample
                                  ? t("ecommerce.customerServiceExperiments.insufficient")
                                  : t("ecommerce.customerServiceExperiments.ready")}
                              </TkBadge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </TkTableFrame>
                ) : (
                  <TkPanelBody>
                    {awaitingMaturity ? (
                      <TkEmptyState
                        title={t("ecommerce.customerServiceExperiments.comparisonAwaitingTitle")}
                        description={t(
                          "ecommerce.customerServiceExperiments.comparisonAwaitingBody",
                          { time: formatDate(awaitingMaturity.nextMaturityAt, true, locale) },
                        )}
                      />
                    ) : (
                      <TkEmptyState title={t("ecommerce.customerServiceExperiments.noComparison")} />
                    )}
                  </TkPanelBody>
                )}
              </TkPanel>
            </>
          ) : null}
        </>
      ) : null}
      <Modal
        isOpen={Boolean(configurationVariant)}
        onClose={() => setConfigurationVariantKey(null)}
        title={t("ecommerce.customerServiceExperiments.configurationTitle", {
          variant: configurationVariant
            ? variantDisplayLabel(configurationVariant.variantKey, configurationVariant.label)
            : "",
        })}
        closeLabel={t("common.close")}
        size="lg"
        padding="none"
        hideHeader
        portal
      >
        {configurationVariant ? (
          <>
            <TkModalHeader
              title={t("ecommerce.customerServiceExperiments.configurationTitle", {
                variant: variantDisplayLabel(
                  configurationVariant.variantKey,
                  configurationVariant.label,
                ),
              })}
              meta={
                <>
                  {variantDisplayLabel(configurationVariant.variantKey) !==
                  variantDisplayLabel(
                    configurationVariant.variantKey,
                    configurationVariant.label,
                  ) ? (
                    <TkBadge tone="neutral">
                      {variantDisplayLabel(configurationVariant.variantKey)}
                    </TkBadge>
                  ) : null}
                  <TkBadge tone="accent">{(configurationVariant.weightBps / 100).toFixed(0)}%</TkBadge>
                </>
              }
            />
            <TkModalBody scroll className="cs-experiment-config-body">
            <TkText as="p" tone="secondary" measure>
              {t("ecommerce.customerServiceExperiments.configurationSubtitle")}
            </TkText>
            {configurationVariant.stages.length ? (
              <TkTextPreview
                label={t("ecommerce.customerServiceExperiments.messageTemplate")}
                emptyText={t("ecommerce.customerServiceExperiments.configurationUnavailable")}
                sections={[...configurationVariant.stages]
                  .sort((left, right) => left.delayMinutes - right.delayMinutes)
                  .map((stage, index) => ({
                    id: `${stage.stageId}:${stage.stageIndex}`,
                    label: t("ecommerce.customerServiceExperiments.stageLabel", {
                      index: index + 1,
                    }),
                    hint: `${formatDuration(stage.delayMinutes)} · ${t(
                      "ecommerce.customerServiceExperiments.afterOrder",
                      { minutes: stage.delayMinutes },
                    )} · ${t(
                      stage.enabled
                        ? "ecommerce.customerServiceExperiments.enabledStage"
                        : "ecommerce.customerServiceExperiments.disabledStage",
                    )}`,
                    text: stage.messageTemplate ?? "",
                  }))}
              />
            ) : (
              <TkEmptyState
                title={t("ecommerce.customerServiceExperiments.configurationUnavailable")}
              />
            )}
            </TkModalBody>
          </>
        ) : null}
      </Modal>
    </TkPageFrame>
  );
});
