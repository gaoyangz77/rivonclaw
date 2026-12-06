import { useState, useEffect, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@apollo/client/react";
import type { GQL } from "@rivonclaw/core";
import {
  fetchKeyUsage,
  fetchActiveKeyUsage,
  fetchKeyUsageTimeseries,
  type KeyModelUsageSummary,
  type ActiveKeyInfo,
  type KeyUsageDailyBucket,
} from "../../api/index.js";
import { fetchJson } from "../../api/client.js";
import { PRICING_QUERY } from "../../api/pricing-queries.js";
import {
  type TimeRange,
  type PricingMap,
  buildPricingMap,
  buildGroups,
  ensureActiveKey,
  buildChartData,
} from "./usage-utils.js";
import { UsageTable } from "./UsageTable.js";
import { UsageChart } from "./UsageChart.js";
import { formatLocalizedTime } from "../../lib/format-datetime.js";
import { useWorkspaceTab } from "../../lib/workspace-tab-context.js";
import {
  TkAlert,
  TkButton,
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPanel,
  TkPanelHeader,
  TkTabs,
} from "../../components/design-system/index.js";

export function KeyUsagePage() {
  const workspaceTab = useWorkspaceTab();
  const { t, i18n } = useTranslation();
  const isCN = i18n.language === "zh";
  const [rows, setRows] = useState<KeyModelUsageSummary[]>([]);
  const [todayRows, setTodayRows] = useState<KeyModelUsageSummary[]>([]);
  const [timeseries, setTimeseries] = useState<KeyUsageDailyBucket[]>([]);
  const [activeKey, setActiveKey] = useState<ActiveKeyInfo | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState<{ key: string; detail?: string } | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [pricingMap, setPricingMap] = useState<PricingMap>(new Map());
  const [deviceId, setDeviceId] = useState<string | null>(null);

  // Fetch deviceId once on mount (needed for pricing query variables)
  useEffect(() => {
    fetchJson<{ deviceId: string }>("/status")
      .then((s) => setDeviceId(s.deviceId || "unknown"))
      .catch(() => setDeviceId("unknown"));
  }, []);

  const pricingLang = navigator.language?.slice(0, 2) || "en";
  const pricingPlatform = navigator.userAgent.includes("Mac")
    ? "darwin"
    : navigator.userAgent.includes("Win")
      ? "win32"
      : "linux";

  // Fetch pricing via Apollo (skipped until deviceId is known)
  const { data: pricingData } = useQuery<{ pricing: GQL.ProviderPricing[] }>(PRICING_QUERY, {
    variables: {
      deviceId: deviceId ?? "",
      platform: pricingPlatform,
      appVersion: "0.8.0",
      language: pricingLang,
    },
    skip: !deviceId,
    fetchPolicy: "cache-first",
  });

  useEffect(() => {
    if (pricingData?.pricing) {
      setPricingMap(buildPricingMap(pricingData.pricing));
    }
  }, [pricingData]);

  /** Build time-range filter from current timeRange state. */
  const buildFilter = useCallback(() => {
    const filter: { windowStart?: number; windowEnd?: number } = {};
    const now = Date.now();
    if (timeRange === "7d") {
      filter.windowStart = now - 7 * 24 * 60 * 60 * 1000;
      filter.windowEnd = now;
    } else if (timeRange === "30d") {
      filter.windowStart = now - 30 * 24 * 60 * 60 * 1000;
      filter.windowEnd = now;
    }
    return filter;
  }, [timeRange]);

  /** Fetch today's usage + active key (independent of time range). */
  const loadTodayAndActive = useCallback(async () => {
    const now = Date.now();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [activeData, todayData] = await Promise.all([
      fetchActiveKeyUsage(),
      fetchKeyUsage({ windowStart: todayStart.getTime(), windowEnd: now }).catch(
        () => [] as KeyModelUsageSummary[],
      ),
    ]);

    setActiveKey(activeData);
    setTodayRows(todayData);
  }, []);

  /** Fetch historical table + chart (depends on time range). */
  const loadHistorical = useCallback(async () => {
    const filter = buildFilter();

    const [usageData, tsData] = await Promise.all([
      fetchKeyUsage(filter),
      fetchKeyUsageTimeseries(filter).catch(() => [] as KeyUsageDailyBucket[]),
    ]);

    setRows(usageData);
    setTimeseries(tsData);
  }, [buildFilter]);

  /** Full load — initial page load and manual refresh. */
  const loadAll = useCallback(async () => {
    setInitialLoading(true);
    setError(null);
    try {
      await Promise.all([loadTodayAndActive(), loadHistorical()]);
      setLastRefresh(new Date());
    } catch (err) {
      const errMsg = String(err);
      if (errMsg.includes("501")) {
        setRows([]);
        setActiveKey(null);
        setTodayRows([]);
        setTimeseries([]);
        setLastRefresh(new Date());
      } else {
        setError({ key: "keyUsage.failedToLoad", detail: errMsg });
      }
    } finally {
      setInitialLoading(false);
    }
  }, [loadTodayAndActive, loadHistorical]);

  // Initial load
  useEffect(() => {
    loadAll();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // When time range changes, only reload historical data (not today/active)
  const [isFirstRender, setIsFirstRender] = useState(true);
  useEffect(() => {
    if (isFirstRender) {
      setIsFirstRender(false);
      return;
    }
    let cancelled = false;
    setHistoryLoading(true);
    loadHistorical()
      .then(() => {
        if (!cancelled) setLastRefresh(new Date());
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setHistoryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [timeRange]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-refresh every 60 seconds
  useEffect(() => {
    if (!workspaceTab.active) return;
    const interval = setInterval(() => {
      loadAll();
    }, 60_000);
    return () => clearInterval(interval);
  }, [loadAll, workspaceTab.active]);

  // Group rows for historical table (with active key injected)
  const grouped = useMemo(
    () => buildGroups(ensureActiveKey(rows, activeKey), activeKey, pricingMap),
    [rows, activeKey, pricingMap],
  );

  // Group rows for today's table (with active key injected)
  const todayGrouped = useMemo(
    () => buildGroups(ensureActiveKey(todayRows, activeKey), activeKey, pricingMap),
    [todayRows, activeKey, pricingMap],
  );

  // Transform timeseries data for Recharts
  const { chartData, seriesKeys } = useMemo(
    () => buildChartData(timeseries, timeRange),
    [timeseries, timeRange],
  );

  const rangeLabels: Record<TimeRange, string> = {
    "7d": t("keyUsage.timeRange7d"),
    "30d": t("keyUsage.timeRange30d"),
    all: t("keyUsage.timeRangeAll"),
  };

  const loading = initialLoading;
  const hasData = rows.length > 0 || activeKey;
  const hasTodayData = todayRows.length > 0 || activeKey;

  return (
    <TkPageFrame>
      <TkPageHeader
        data-tutorial-id="usage-header"
        title={t("keyUsage.title")}
        actions={
          <TkButton variant="secondary" onClick={loadAll} disabled={loading}>
            {t("keyUsage.refresh")}
          </TkButton>
        }
      />

      {error && (
        <TkAlert tone="danger" title={t(error.key)}>
          {error.detail ?? ""}
        </TkAlert>
      )}

      {loading && <TkLoadingState label={t("keyUsage.loadingData")} />}

      {/* Today's Usage Table */}
      {!loading && !error && hasTodayData && (
        <TkPanel as="section" padding="none" clip data-tutorial-id="usage-today">
          <TkPanelHeader headingLevel={2} title={t("keyUsage.todayTitle")} />
          <UsageTable grouped={todayGrouped} isCN={isCN} t={t} />
        </TkPanel>
      )}

      {/* Time range selector — controls historical table + chart */}
      {!loading && !error && (
        <TkTabs
          label={t("keyUsage.historyTitle")}
          value={timeRange}
          onChange={(value) => !historyLoading && setTimeRange(value as TimeRange)}
          items={(["7d", "30d", "all"] as TimeRange[]).map((range) => ({
            id: range,
            label: rangeLabels[range],
          }))}
          data-tutorial-id="usage-range"
        />
      )}

      {/* Historical Usage Table */}
      {!loading && !error && hasData && (
        <TkPanel as="section" padding="none" clip data-tutorial-id="usage-history">
          <TkPanelHeader headingLevel={2} title={t("keyUsage.historyTitle")} />
          <UsageTable grouped={grouped} isCN={isCN} t={t} />
        </TkPanel>
      )}

      {/* Historical Usage Line Chart */}
      {!loading && !error && chartData.length > 0 && (
        <UsageChart chartData={chartData} seriesKeys={seriesKeys} t={t} />
      )}

      {!loading && !error && !hasData && !hasTodayData && (
        <TkEmptyState title={t("keyUsage.noData")} />
      )}

      <p className="td-meta" data-tutorial-id="usage-updated">
        {t("keyUsage.lastUpdated")}: {formatLocalizedTime(lastRefresh, i18n.language)}
      </p>
    </TkPageFrame>
  );
}
