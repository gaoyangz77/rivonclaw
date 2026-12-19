import { useEffect, useMemo, useState } from "react";
import { NetworkStatus } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import type { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ECOMMERCE_GET_SPS_ANALYTICS_QUERY } from "../../api/sps-analytics-query.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkFilterBar,
  TkKeyValueList,
  TkLoadingState,
  TkMetric,
  TkNumberTicker,
  TkSkeleton,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPrivate,
  TkSection,
  TkSegmented,
  TkStatGrid,
  TkText,
  TK_CHART_COLOR,
  TkChartKey,
  TkChartTooltip,
  TkDisclosure,
  tkChartSeriesColor,
  type TkBadgeTone,
  type TkKeyValueItem,
} from "../../components/design-system/index.js";
import { filterBarLabels } from "../../lib/pattern-labels.js";
import { formatLocalizedDateTime, formatLocalizedMonthDay } from "../../lib/format-datetime.js";
import { shopDisplayLabel } from "../../lib/shop-display.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useWorkspaceViewParam } from "../../lib/workspace-tab-context.js";
import { SpsShopScopeControl } from "./components/SpsShopScopeControl.js";
import { SpsRiskGuidePanel } from "./components/SpsRiskGuidePanel.js";
import {
  SPS_CHART_SERIES_LIMIT,
  SPS_LIVE_SHOP_LIMIT,
  buildSpsMarketChart,
  buildSpsQueryShopIds,
  buildSpsYAxisDomain,
  defaultSpsShopSelection,
  formatSpsValue,
  isSpsLiveCandidate,
  isSpsShopSelectionError,
  reconcileSpsShopSelection,
  type SpsScopeShop,
} from "./sps-analytics.js";
import "./ShopAnalyticsPage.css";

/**
 * The analytics view carries the alias and the platform name as separate
 * fields, so it resolves through the same rule as an MST shop: the operator's
 * alias is never masked, the platform name always is.
 */
function spsShopLabel(shop: Pick<GQL.SpsAnalyticsShopView, "shopAlias" | "shopName">) {
  return shopDisplayLabel({ alias: shop.shopAlias, shopName: shop.shopName });
}

const METRICS: Array<{
  code: GQL.SpsAnalyticsMetricCode;
  shortLabel: string;
}> = [
  { code: "OTDR", shortLabel: "OTDR" },
  { code: "NRR", shortLabel: "NRR" },
  { code: "NBFR", shortLabel: "NBFR" },
  { code: "SFCR", shortLabel: "SFCR" },
  { code: "AHT", shortLabel: "AHT" },
  { code: "IM_DSAT", shortLabel: "IM DSAT" },
];

const METRIC_CODES = METRICS.map((metric) => metric.code);

interface ChartTooltipEntry {
  dataKey?: string | number;
  name?: string | number;
  value?: string | number;
}

function SpsChartTooltip({
  active,
  label,
  payload,
  unit,
  sensitiveByShopId,
}: {
  active?: boolean;
  label?: string | number;
  payload?: readonly ChartTooltipEntry[];
  unit?: string | null;
  /**
   * Whether each series name is a platform shop name. Recharts hands the
   * tooltip only the resolved `name`, so the caller — which still has the shop
   * views — passes the verdict down keyed by the series `dataKey` (the shop id).
   */
  sensitiveByShopId?: ReadonlyMap<string, boolean>;
}) {
  const { i18n } = useTranslation();
  if (!active || !payload?.length) return null;
  return (
    <TkChartTooltip
      title={formatChartDate(String(label ?? ""), i18n.language)}
      rows={payload.map((entry) => ({
        key: String(entry.dataKey ?? entry.name),
        label: (
          <TkPrivate sensitive={sensitiveByShopId?.get(String(entry.dataKey)) ?? true}>
            {entry.name}
          </TkPrivate>
        ),
        value: formatSpsValue(Number(entry.value), unit, i18n.language),
      }))}
    />
  );
}

function formatChartDate(value: string, locale: string): string {
  const date = new Date(`${value}T00:00:00`);
  return formatLocalizedMonthDay(date, locale, undefined, value);
}

function formatTimestamp(value: string | null | undefined, locale: string): string {
  return formatLocalizedDateTime(value, locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function marketName(market: string, locale: string): string {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(market) ?? market;
  } catch {
    return market;
  }
}

/** The SPS score's band, told by the tier badge's tone: good, to watch, at risk. */
function scoreTone(value?: number | null): TkBadgeTone {
  if (value == null) return "neutral";
  if (value >= 4) return "success";
  if (value >= 3) return "warning";
  return "danger";
}

function ShopDiagnosisCard({ shop }: { shop: GQL.SpsAnalyticsShopView }) {
  const { t, i18n } = useTranslation();
  const available = shop.availability === "AVAILABLE";
  const issueCodes = shop.topIssueCodes.length
    ? shop.topIssueCodes.join(" · ")
    : t("shopAnalytics.shop.noTopIssue");
  const unavailableReason = t(`shopAnalytics.unavailableReasons.${shop.availability}`, {
    defaultValue: shop.unavailableReason || t("shopAnalytics.unavailableReasons.PLATFORM_ERROR"),
  });
  const nameLabel = spsShopLabel(shop);
  const tierText = shop.spsTierText || shop.spsTier || t("shopAnalytics.shop.currentTier");
  const peerLine =
    shop.peerPercentile == null
      ? shop.primaryCategoryName || t("shopAnalytics.shop.defaultCategory")
      : t("shopAnalytics.shop.aheadOfPeers", {
          percent: shop.peerPercentile.toLocaleString(i18n.language, {
            maximumFractionDigits: 1,
          }),
        });

  const findings: TkKeyValueItem[] = [
    {
      id: "issues",
      label: t("shopAnalytics.shop.topIssues"),
      value: (
        <>
          <strong>{issueCodes}</strong>
          {shop.topIssueSummary && (
            <TkText as="p" tone="secondary">
              {shop.topIssueSummary}
            </TkText>
          )}
        </>
      ),
    },
  ];
  if (shop.diagnosisSummaries.length > 0 || shop.diagnosisDetails.length > 0) {
    findings.push({
      id: "diagnosis",
      label: t("shopAnalytics.shop.diagnosis"),
      value: (
        <>
          {shop.diagnosisSummaries.map((summary) => (
            <strong key={summary} className="sps-diagnosis-line">
              {summary}
            </strong>
          ))}
          {shop.diagnosisDetails.map((detail) => (
            <TkText key={detail} as="p" tone="secondary">
              {detail}
            </TkText>
          ))}
        </>
      ),
    });
  }

  const method: TkKeyValueItem[] = [
    {
      id: "numerator",
      label: shop.calculationNumeratorLabel || t("shopAnalytics.shop.numerator"),
      value: formatSpsValue(shop.calculationNumeratorValue, undefined, i18n.language),
    },
    {
      id: "denominator",
      label: shop.calculationDenominatorLabel || t("shopAnalytics.shop.denominator"),
      value: formatSpsValue(shop.calculationDenominatorValue, undefined, i18n.language),
    },
    {
      id: "excellent",
      label: t("shopAnalytics.shop.excellentThreshold"),
      value: formatSpsValue(shop.excellentThreshold, shop.metricValueUnit, i18n.language),
    },
    {
      id: "poor",
      label: t("shopAnalytics.shop.poorThreshold"),
      value: formatSpsValue(shop.poorThreshold, shop.metricValueUnit, i18n.language),
    },
    ...shop.distributionDetails.map((detail, index) => ({
      id: `range-${index}`,
      label: detail.name || t("shopAnalytics.shop.range"),
      value: `${detail.count?.toLocaleString(i18n.language) ?? "—"}${
        detail.percent == null
          ? ""
          : ` · ${detail.percent.toLocaleString(i18n.language, {
              maximumFractionDigits: 1,
            })}%`
      }`,
    })),
  ];

  return (
    <TkPanel as="article" padding="none">
      <TkPanelHeader
        title={<TkPrivate sensitive={nameLabel.sensitive}>{nameLabel.text}</TkPrivate>}
        description={shop.shopAlias ? <TkPrivate>{shop.shopName}</TkPrivate> : undefined}
        actions={
          <TkCluster>
            {available && <TkBadge tone={scoreTone(shop.spsScore)}>{tierText}</TkBadge>}
            <TkBadge tone={available ? "success" : "warning"}>
              {t(`shopAnalytics.availability.${shop.availability}`)}
            </TkBadge>
          </TkCluster>
        }
      />
      <TkPanelBody className="sps-shop-body">
        {!available ? (
          <TkText as="p" tone="secondary">
            {unavailableReason}
          </TkText>
        ) : (
          <>
            <TkStatGrid minItemWidth="sm">
              <TkMetric
                label="SPS"
                value={formatSpsValue(shop.spsScore, undefined, i18n.language)}
                note={peerLine}
              />
              <TkMetric
                label={t("shopAnalytics.shop.metricValue")}
                value={formatSpsValue(shop.metricValue, shop.metricValueUnit, i18n.language)}
              />
              <TkMetric
                label={t("shopAnalytics.shop.metricScore")}
                value={formatSpsValue(shop.metricScore, undefined, i18n.language)}
              />
              <TkMetric
                label={t("shopAnalytics.shop.status")}
                value={shop.metricStatusText || shop.metricStatus || "—"}
              />
            </TkStatGrid>
            <TkText as="p" tone="muted" size="supporting">
              {t("shopAnalytics.shop.observed", {
                date: formatTimestamp(shop.observedAt, i18n.language),
              })}
            </TkText>
            <TkKeyValueList items={findings} labelWidth="sm" />
            <TkDisclosure label={t("shopAnalytics.shop.method")}>
              <TkKeyValueList className="sps-method-kv" items={method} labelWidth="md" columns="single" />
            </TkDisclosure>
          </>
        )}
      </TkPanelBody>
    </TkPanel>
  );
}

function MarketSection({ market }: { market: GQL.SpsAnalyticsMarketView }) {
  const { t, i18n } = useTranslation();
  const chart = buildSpsMarketChart(market.shops, SPS_CHART_SERIES_LIMIT);
  const trendShopCount = market.shops.filter(
    (shop) => shop.availability === "AVAILABLE" && shop.trend.length > 0,
  ).length;
  const unit = market.shops.find((shop) => shop.availability === "AVAILABLE")?.metricValueUnit;
  const yAxisValues = chart.rows.flatMap((row) =>
    chart.series
      .map((series) => row[series.shopId])
      .filter((value): value is number => typeof value === "number"),
  );
  const yAxisDomain = buildSpsYAxisDomain(yAxisValues, unit);
  const sensitiveByShopId = new Map(
    market.shops.map((shop) => [shop.shopId, spsShopLabel(shop).sensitive]),
  );

  const chartTitle = market.apiSupported
    ? t("shopAnalytics.chart.latestObservations", { days: 90 })
    : t("shopAnalytics.chart.unsupportedTitle");
  const chartNotes = [
    market.apiSupported ? t("shopAnalytics.chart.autoScale") : null,
    trendShopCount > SPS_CHART_SERIES_LIMIT
      ? t("shopAnalytics.chart.seriesLimit", { max: SPS_CHART_SERIES_LIMIT })
      : null,
  ].filter((note): note is string => Boolean(note));

  return (
    <TkSection
      headingLevel={2}
      title={marketName(market.market, i18n.language)}
      description={
        market.shops.length === 1
          ? t("shopAnalytics.market.oneShop")
          : t("shopAnalytics.market.shops", { count: market.shops.length })
      }
      action={
        <TkCluster>
          <TkBadge tone="neutral">{market.market}</TkBadge>
          <TkBadge tone={market.apiSupported ? "success" : "warning"}>
            {market.apiSupported
              ? t("shopAnalytics.market.live")
              : t("shopAnalytics.market.unavailable")}
          </TkBadge>
        </TkCluster>
      }
      data-tutorial-id="analytics-market"
    >
      <div className="sps-market-body">
        <TkPanel as="section" padding="none">
          <TkPanelHeader
            headingLevel={3}
            eyebrow={t("shopAnalytics.chart.trendByShop")}
            title={chartTitle}
            description={
              chartNotes.length > 0
                ? chartNotes.map((note) => (
                    <span key={note} className="sps-chart-note">
                      {note}
                    </span>
                  ))
                : undefined
            }
          />
          <TkPanelBody>
            {chart.rows.length > 0 ? (
              <>
                {chart.series.length > 0 ? (
                  <TkCluster className="sps-chart-legend" aria-label={t("shopAnalytics.chart.seriesAria")}>
                    {chart.series.map((series, index) => (
                      <TkChartKey key={series.shopId} color={tkChartSeriesColor(index)}>
                        <TkPrivate
                          sensitive={sensitiveByShopId.get(series.shopId) ?? true}
                          title={series.shopName}
                        >
                          {series.shopName}
                        </TkPrivate>
                      </TkChartKey>
                    ))}
                  </TkCluster>
                ) : null}
                <div className="sps-chart">
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={chart.rows}>
                    <CartesianGrid
                      stroke={TK_CHART_COLOR.grid}
                      strokeDasharray="2 6"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="recordDate"
                      tickFormatter={(value) => formatChartDate(value, i18n.language)}
                      minTickGap={36}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis
                      domain={yAxisDomain}
                      padding={{ top: 12, bottom: 12 }}
                      tickFormatter={(value) => formatSpsValue(Number(value), unit, i18n.language)}
                      tick={{ fontSize: 11 }}
                      width={68}
                    />
                    <Tooltip
                      content={
                        <SpsChartTooltip unit={unit} sensitiveByShopId={sensitiveByShopId} />
                      }
                    />
                    {chart.series.map((series, index) => (
                      <Line
                        key={series.shopId}
                        type="monotone"
                        dataKey={series.shopId}
                        name={series.shopName}
                        stroke={tkChartSeriesColor(index)}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                        connectNulls
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
                </div>
              </>
            ) : (
              <TkEmptyState
                title={
                  market.apiSupported
                    ? t("shopAnalytics.chart.noTrendTitle")
                    : t("shopAnalytics.chart.usOnlyTitle")
                }
                description={
                  market.apiSupported
                    ? t("shopAnalytics.chart.noTrendBody")
                    : t("shopAnalytics.chart.unsupportedBody")
                }
              />
            )}
          </TkPanelBody>
        </TkPanel>

        <div className="sps-shop-grid" data-tutorial-id="analytics-shops">
          {market.shops.map((shop) => (
            <ShopDiagnosisCard key={shop.shopId} shop={shop} />
          ))}
        </div>
      </div>
    </TkSection>
  );
}

export const ShopAnalyticsPage = observer(function ShopAnalyticsPage() {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const userId = user?.userId;
  const authChecking =
    (entityStore as unknown as { authBootstrap?: { status?: string } }).authBootstrap?.status ===
    "loading";
  const [metricCode, setMetricCode] = useWorkspaceViewParam("metric", METRIC_CODES, "OTDR");
  const [scopeReady, setScopeReady] = useState(false);
  const [scopeLoadError, setScopeLoadError] = useState(false);
  const [scopeReload, setScopeReload] = useState(0);
  const [selectionOwnerId, setSelectionOwnerId] = useState<string | null>(null);
  const [selectedShopIds, setSelectedShopIds] = useState<string[]>([]);

  const scopeShops: SpsScopeShop[] = entityStore.shops
    .filter((shop) => shop.platform === "TIKTOK_SHOP" && shop.authStatus !== "DISCONNECTED")
    .map((shop) => ({
      id: shop.id,
      shopName: shop.shopName,
      alias: shop.alias,
      region: shop.region,
      platform: shop.platform,
      authStatus: shop.authStatus,
    }));
  const liveScopeShops = scopeShops.filter(isSpsLiveCandidate);
  const liveScopeSignature = liveScopeShops
    .map((shop) => shop.id)
    .sort()
    .join("|");

  useEffect(() => {
    let cancelled = false;
    if (!userId) {
      setScopeReady(false);
      setScopeLoadError(false);
      setSelectionOwnerId(null);
      setSelectedShopIds([]);
      return;
    }

    setScopeReady(false);
    setScopeLoadError(false);
    void entityStore.ensureShopsLoaded().then(
      () => {
        if (!cancelled) setScopeReady(true);
      },
      () => {
        if (!cancelled) setScopeLoadError(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [entityStore, scopeReload, userId]);

  useEffect(() => {
    if (!scopeReady || !userId) return;
    setSelectedShopIds((current) =>
      selectionOwnerId === userId
        ? reconcileSpsShopSelection(current, liveScopeShops)
        : defaultSpsShopSelection(liveScopeShops),
    );
    setSelectionOwnerId(userId);
  }, [liveScopeSignature, scopeReady, selectionOwnerId, userId]);

  const noEligibleShops = scopeReady && liveScopeShops.length === 0;
  const selectionRequired = scopeReady && liveScopeShops.length > 0 && selectedShopIds.length === 0;
  const queryShopIds = buildSpsQueryShopIds(scopeShops, selectedShopIds);

  const query = useQuery<
    { ecommerceGetSpsAnalytics: GQL.SpsAnalyticsView },
    { input: GQL.SpsAnalyticsInput }
  >(ECOMMERCE_GET_SPS_ANALYTICS_QUERY, {
    variables: { input: { metricCode, shopIds: queryShopIds } },
    skip: !user || !scopeReady || noEligibleShops || selectionRequired,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });
  const selectionQueryError = isSpsShopSelectionError(query.error);
  const report =
    selectionRequired || selectionQueryError ? undefined : query.data?.ecommerceGetSpsAnalytics;
  const orderedMarkets = report
    ? [...report.markets].sort(
        (left, right) =>
          Number(right.apiSupported) - Number(left.apiSupported) ||
          left.market.localeCompare(right.market),
      )
    : [];
  const shops = report?.markets.flatMap((market) => market.shops) ?? [];
  const availableShops = shops.filter((shop) => shop.availability === "AVAILABLE");
  const currentScores = availableShops
    .map((shop) => shop.spsScore)
    .filter((value): value is number => value != null);
  const averageScore = currentScores.length
    ? currentScores.reduce((sum, value) => sum + value, 0) / currentScores.length
    : null;
  const selectedMetric = METRICS.find((metric) => metric.code === metricCode) ?? METRICS[0];
  const refreshing = query.networkStatus === NetworkStatus.refetch;
  const loading =
    (!scopeReady && !scopeLoadError) || (query.loading && !report && !noEligibleShops);
  const latestObservation = useMemo(() => {
    return availableShops
      .map((shop) => shop.observedAt)
      .filter((value): value is string => Boolean(value))
      .sort()
      .at(-1);
  }, [availableShops]);

  if (authChecking) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkLoadingState size="inline" label={t("shopAnalytics.loadingPage")} />
        </TkPanel>
      </TkPageFrame>
    );
  }

  if (!user) {
    return (
      <TkPageFrame>
        <TkPanel>
          <TkEmptyState
            title={t("shopAnalytics.signInTitle")}
            description={t("shopAnalytics.signInBody")}
          />
        </TkPanel>
      </TkPageFrame>
    );
  }

  const refreshDisabled =
    refreshing || !scopeReady || scopeLoadError || noEligibleShops || selectionRequired;

  return (
    <TkPageFrame>
      <TkPageHeader
        eyebrow={t("shopAnalytics.eyebrow")}
        title={t("shopAnalytics.title")}
        description={t("shopAnalytics.subtitle")}
        data-tutorial-id="analytics-header"
        actions={
          <TkBadge tone="success" dot>
            {t("shopAnalytics.liveApi")}
          </TkBadge>
        }
      />

      <TkFilterBar
        variant="standalone"
        label={filterBarLabels(t).label}
        filters={
          <>
            {scopeReady && liveScopeShops.length > 0 && (
              <SpsShopScopeControl
                shops={liveScopeShops}
                selectedIds={selectedShopIds}
                onChange={setSelectedShopIds}
              />
            )}
            <div className="tk-v1-field" data-tutorial-id="analytics-metrics">
              <span className="tk-v1-label">{t("shopAnalytics.diagnosisLens")}</span>
              <TkSegmented
                size="sm"
                items={METRICS.map((metric) => ({ id: metric.code, label: metric.shortLabel }))}
                value={metricCode}
                onChange={(value) => setMetricCode(value as GQL.SpsAnalyticsMetricCode)}
                label={t("shopAnalytics.metricSelectorAria")}
              />
              <div className="tk-v1-field-support">
                {t(`shopAnalytics.metrics.${selectedMetric.code}`)}
              </div>
            </div>
          </>
        }
        refresh={{
          label: refreshing ? t("shopAnalytics.refreshing") : t("shopAnalytics.refresh"),
          onClick: () => void query.refetch(),
          disabled: refreshDisabled,
          loading: refreshing,
        }}
      />

      <SpsRiskGuidePanel
        metricCode={selectedMetric.code}
        metricShortLabel={selectedMetric.shortLabel}
        scopeShops={liveScopeShops.length > 0 ? liveScopeShops : scopeShops}
        selectedShopIds={selectedShopIds}
      />

      {!scopeLoadError && !noEligibleShops && !selectionRequired && loading && !report ? (
        // First load: the summary's own shape, so the numbers land without moving anything.
        <TkStatGrid data-tutorial-id="analytics-summary">
          {[0, 1, 2, 3].map((index) => (
            <TkSkeleton key={index} variant="metric" />
          ))}
        </TkStatGrid>
      ) : !scopeLoadError && !noEligibleShops && !selectionRequired && (
        <TkStatGrid data-tutorial-id="analytics-summary">
          <TkMetric
            label={t("shopAnalytics.summary.markets")}
            value={report ? <TkNumberTicker value={report.markets.length} /> : "—"}
            note={t("shopAnalytics.summary.marketsHint")}
          />
          <TkMetric
            label={t("shopAnalytics.summary.liveShops")}
            value={report ? <TkNumberTicker value={availableShops.length} /> : "—"}
            note={t("shopAnalytics.summary.liveShopsHint")}
          />
          <TkMetric
            label={t("shopAnalytics.summary.averageSps")}
            value={
              averageScore === null ? (
                formatSpsValue(averageScore, undefined, i18n.language)
              ) : (
                <TkNumberTicker
                  value={averageScore}
                  format={(value) => formatSpsValue(value, undefined, i18n.language)}
                />
              )
            }
            note={t("shopAnalytics.summary.averageSpsHint")}
          />
          <TkMetric
            label={t("shopAnalytics.summary.lastObserved")}
            value={formatTimestamp(latestObservation, i18n.language)}
            note={t("shopAnalytics.summary.trendWindow", {
              days: report?.trendDurationDays ?? 90,
            })}
          />
        </TkStatGrid>
      )}

      <TkAlert
        tone="info"
        title={t("shopAnalytics.timeline.title")}
        data-tutorial-id="analytics-timeline"
      >
        {t("shopAnalytics.timeline.body")}
      </TkAlert>

      {loading && <TkSkeleton variant="card" label={t("shopAnalytics.states.loading")} />}

      {scopeLoadError && (
        <TkAlert
          tone="danger"
          title={t("shopAnalytics.states.errorTitle")}
          actions={
            <TkButton size="sm" onClick={() => setScopeReload((value) => value + 1)}>
              {t("shopAnalytics.states.retry")}
            </TkButton>
          }
        >
          {t("shopAnalytics.scope.loadError")}
        </TkAlert>
      )}

      {(selectionRequired || selectionQueryError) && (
        <TkAlert tone="warning" title={t("shopAnalytics.scope.requiredTitle")}>
          {t("shopAnalytics.scope.selectionRequired", {
            total: liveScopeShops.length,
            max: SPS_LIVE_SHOP_LIMIT,
          })}
        </TkAlert>
      )}

      {query.error && !selectionQueryError && !scopeLoadError && !selectionRequired && (
        <TkAlert
          tone="danger"
          title={t("shopAnalytics.states.errorTitle")}
          actions={
            <TkButton size="sm" onClick={() => void query.refetch()}>
              {t("shopAnalytics.states.retry")}
            </TkButton>
          }
        >
          {query.error.message}
        </TkAlert>
      )}

      {!loading && !scopeLoadError && noEligibleShops && (
        <TkPanel>
          <TkEmptyState
            title={t("shopAnalytics.states.noEligibleShopsTitle")}
            description={t("shopAnalytics.states.noEligibleShopsBody")}
          />
        </TkPanel>
      )}

      {!loading &&
        !scopeLoadError &&
        !noEligibleShops &&
        !query.error &&
        report?.markets.length === 0 && (
          <TkPanel>
            <TkEmptyState
              title={t("shopAnalytics.states.noShopsTitle")}
              description={t("shopAnalytics.states.noShopsBody")}
            />
          </TkPanel>
        )}

      {!scopeLoadError &&
        !noEligibleShops &&
        !query.error &&
        !selectionRequired &&
        orderedMarkets.map((market) => <MarketSection key={market.market} market={market} />)}
    </TkPageFrame>
  );
});
