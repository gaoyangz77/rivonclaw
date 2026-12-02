import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  ChevronDown,
  Info,
  RefreshCw,
  SlidersHorizontal,
  Store,
} from "lucide-react";
import {
  EmptyState,
  KpiStatCard,
  PageHeader,
  SearchInput,
  SectionCard,
  StatusBadge,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox, SegmentedTabs } from "../../components/ui/Controls";
import { CountryFlag, ProductThumb } from "../../components/Visuals";
import {
  ANALYTICS_METRICS,
  ANALYTICS_SHOPS,
  TOP_SKU_ROWS,
  buildAnalyticsTrend,
  type AnalyticsDateRange,
  type AnalyticsMetricKey,
  type AnalyticsShopProfile,
} from "./coreData";

function formatMetricValue(val: number, unit: "$" | "%" | "min"): string {
  if (unit === "$") return `$${Math.round(val).toLocaleString("en-US")}`;
  if (unit === "%") return `${val.toFixed(2)}%`;
  return `${val.toFixed(1)} min`;
}

function spsOrbClasses(score: number): string {
  if (score >= 4.6) return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (score >= 4.2) return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-rose-200 bg-rose-50 text-rose-800";
}

function ShopDiagnosisCard({
  shop,
  metricKey,
  unit,
  onOpenKnowledge,
}: {
  shop: AnalyticsShopProfile;
  metricKey: AnalyticsMetricKey;
  unit: "$" | "%" | "min";
  onOpenKnowledge: () => void;
}) {
  const metricVal = shop.metrics[metricKey];
  const statusText = shop.metricStatusText[metricKey];
  const isRisk =
    statusText.includes("关注") || statusText.includes("临界") || statusText.includes("略低");

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <CountryFlag code={shop.market} />
              <h3 className="truncate text-[15px] font-semibold text-[#1F2329]">{shop.alias}</h3>
            </div>
            <p className="mt-0.5 truncate text-[13px] text-slate-500">
              {shop.shopName} · 更新于 {shop.observedAt}
            </p>
          </div>
          <StatusBadge label="Live 在线" tone="emerald" />
        </div>

        {/* SPS Score Row */}
        <div className="mt-3.5 flex items-center gap-3.5 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3">
          <div
            className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border ${spsOrbClasses(shop.spsScore)}`}
          >
            <span className="text-[13px] font-medium leading-none">SPS</span>
            <strong className="mt-1 text-[17px] font-bold leading-none tabular-nums">
              {shop.spsScore.toFixed(2)}
            </strong>
          </div>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[#1F2329]">{shop.spsTier}</div>
            <div className="mt-0.5 text-[13px] text-slate-600 tabular-nums">
              领先同站点 {shop.peerPercentile.toFixed(1)}% 同类目卖家
            </div>
          </div>
        </div>

        {/* 3-Column Metric Strip */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-slate-200/70 bg-white px-2.5 py-2">
            <div className="text-[13px] text-slate-500">当前指标</div>
            <div className="mt-0.5 text-[15px] font-semibold text-[#1F2329] tabular-nums">
              {formatMetricValue(metricVal, unit)}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200/70 bg-white px-2.5 py-2">
            <div className="text-[13px] text-slate-500">30日单量</div>
            <div className="mt-0.5 text-[15px] font-semibold text-[#1F2329] tabular-nums">
              {shop.orders30d.toLocaleString("en-US")}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200/70 bg-white px-2.5 py-2">
            <div className="text-[13px] text-slate-500">诊断状态</div>
            <div
              className={`mt-0.5 truncate text-[14px] font-semibold ${
                isRisk ? "text-amber-700" : "text-[#086B74]"
              }`}
            >
              {statusText}
            </div>
          </div>
        </div>

        {/* Top Issues & Diagnosis */}
        <div className="mt-3 space-y-2 text-[13px]">
          <div className="rounded-lg bg-slate-50 px-3 py-2">
            <div className="font-semibold text-slate-700">
              主要扣分/客诉聚焦：{shop.topIssues.join(" · ")}
            </div>
            <p className="mt-0.5 leading-relaxed text-slate-600">{shop.topIssueSummary}</p>
          </div>

          <div className="rounded-lg border border-[#086B74]/20 bg-[#E6F4F5]/45 px-3 py-2">
            <div className="font-semibold text-[#086B74]">AI 诊断建议：{shop.diagnosisSummary}</div>
            <p className="mt-0.5 leading-relaxed text-slate-600">{shop.diagnosisDetail}</p>
          </div>
        </div>
      </div>

      {/* Collapsible Calculation Method */}
      <details className="mt-3 rounded-lg border border-slate-200/70 bg-[#F8FAFC] px-3 py-2 text-[13px]">
        <summary className="cursor-pointer font-medium text-slate-700 select-none">
          计算口径与履约分布明细
        </summary>
        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-slate-200/70 pt-2.5 tabular-nums">
          <div>
            <span className="text-slate-500">{shop.numeratorLabel}</span>
            <div className="font-semibold text-[#1F2329]">{shop.numeratorValue}</div>
          </div>
          <div>
            <span className="text-slate-500">{shop.denominatorLabel}</span>
            <div className="font-semibold text-[#1F2329]">{shop.denominatorValue}</div>
          </div>
          <div>
            <span className="text-slate-500">优秀线阈值</span>
            <div className="font-semibold text-emerald-700">{shop.excellentThreshold}</div>
          </div>
          <div>
            <span className="text-slate-500">预警线阈值</span>
            <div className="font-semibold text-rose-700">{shop.poorThreshold}</div>
          </div>
        </div>
        <div className="mt-2 space-y-1 border-t border-slate-200/70 pt-2 tabular-nums">
          {shop.distribution.map((row) => (
            <div key={row.label} className="flex items-center justify-between text-slate-600">
              <span>{row.label}</span>
              <span className="font-medium text-[#1F2329]">
                {row.count.toLocaleString("en-US")} · {row.percent.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenKnowledge}
          className="mt-2.5 inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#0754AD] hover:underline"
        >
          <span>去商品知识库优化对应 SKU 说明</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </details>
    </article>
  );
}

export function ShopAnalyticsPageV2({ onNotify, onNavigate }: PageProps) {
  const [dateRange, setDateRange] = useState<AnalyticsDateRange>("30d");
  const [metricKey, setMetricKey] = useState<AnalyticsMetricKey>("GMV");
  const [selectedShopIds, setSelectedShopIds] = useState<string[]>(
    ANALYTICS_SHOPS.map((s) => s.shopId)
  );
  const [scopePopoverOpen, setScopePopoverOpen] = useState<boolean>(false);
  const [scopeSearch, setScopeSearch] = useState<string>("");
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Top SKU Table Filters
  const [skuSearch, setSkuSearch] = useState<string>("");
  const [skuSortBy, setSkuSortBy] = useState<"gmv" | "units" | "cvr">("gmv");

  const activeMetric = useMemo(
    () => ANALYTICS_METRICS.find((m) => m.key === metricKey) ?? ANALYTICS_METRICS[0],
    [metricKey]
  );

  const selectedShops = useMemo(
    () => ANALYTICS_SHOPS.filter((s) => selectedShopIds.includes(s.shopId)),
    [selectedShopIds]
  );

  const trendData = useMemo(
    () => buildAnalyticsTrend(metricKey, dateRange),
    [metricKey, dateRange]
  );

  const summaryStats = useMemo(() => {
    const scale = dateRange === "7d" ? 0.24 : dateRange === "90d" ? 2.85 : 1;
    const totalGmv = Math.round(
      selectedShops.reduce((acc, s) => acc + s.gmv30d * scale, 0)
    );
    const totalOrders = Math.round(
      selectedShops.reduce((acc, s) => acc + s.orders30d * scale, 0)
    );
    const avgCvr = selectedShops.length
      ? selectedShops.reduce((acc, s) => acc + s.cvr, 0) / selectedShops.length
      : 0;
    const avgSps = selectedShops.length
      ? selectedShops.reduce((acc, s) => acc + s.spsScore, 0) / selectedShops.length
      : 0;
    const markets = new Set(selectedShops.map((s) => s.market)).size;
    return { totalGmv, totalOrders, avgCvr, avgSps, markets };
  }, [selectedShops, dateRange]);

  const filteredSkus = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    return TOP_SKU_ROWS.filter((row) => selectedShopIds.includes(row.shopId))
      .filter(
        (row) =>
          !q ||
          row.title.toLowerCase().includes(q) ||
          row.sku.toLowerCase().includes(q) ||
          row.shopName.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (skuSortBy === "units") return b.unitsSold - a.unitsSold;
        if (skuSortBy === "cvr") return b.conversionRate - a.conversionRate;
        return b.gmvUsd - a.gmvUsd;
      });
  }, [selectedShopIds, skuSearch, skuSortBy]);

  function toggleShopId(id: string) {
    setSelectedShopIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已拉取最新 TikTok Shop 实时 SPS 与经营数据");
    }, 360);
  }

  const visibleScopeShops = ANALYTICS_SHOPS.filter(
    (s) =>
      !scopeSearch.trim() ||
      s.shopName.toLowerCase().includes(scopeSearch.trim().toLowerCase()) ||
      s.alias.toLowerCase().includes(scopeSearch.trim().toLowerCase())
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="店铺分析"
        subtitle="聚合美 / 德 / 英站点实时经营指标、TikTok Shop SPS 绩效评分趋势与热销 SKU 转化拆解"
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 text-[13px] font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>Live API 实时同步</span>
            </span>

            <SegmentedTabs
              id="analytics-date-range"
              value={dateRange}
              onChange={(val) => setDateRange(val as AnalyticsDateRange)}
              options={[
                { value: "7d", label: "近 7 天" },
                { value: "30d", label: "近 30 天" },
                { value: "90d", label: "近 90 天" },
              ]}
            />

            {/* Multi-shop Scope Control */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setScopePopoverOpen((o) => !o)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Store className="h-3.5 w-3.5 text-[#0754AD]" />
                <span className="tabular-nums">
                  已选店铺 {selectedShopIds.length} / {ANALYTICS_SHOPS.length}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {scopePopoverOpen && (
                <div className="absolute right-0 z-30 mt-1.5 w-[280px] rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                  <SearchInput
                    value={scopeSearch}
                    onChange={setScopeSearch}
                    placeholder="筛选店铺范围"
                    className="w-full"
                  />
                  <div className="mt-2 flex items-center justify-between text-[13px]">
                    <button
                      type="button"
                      onClick={() => setSelectedShopIds(ANALYTICS_SHOPS.map((s) => s.shopId))}
                      className="cursor-pointer font-medium text-[#0754AD] hover:underline"
                    >
                      全选全部
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedShopIds([])}
                      className="cursor-pointer font-medium text-slate-500 hover:text-slate-800"
                    >
                      清空选择
                    </button>
                  </div>
                  <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2">
                    {visibleScopeShops.map((shop) => {
                      const checked = selectedShopIds.includes(shop.shopId);
                      return (
                        <label
                          key={shop.shopId}
                          className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <NiceCheckbox
                              checked={checked}
                              onCheckedChange={() => toggleShopId(shop.shopId)}
                              ariaLabel={shop.shopName}
                            />
                            <CountryFlag code={shop.market} />
                            <span className="truncate text-[13px] font-medium text-[#1F2329]">
                              {shop.shopName}
                            </span>
                          </div>
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: shop.color }}
                          />
                        </label>
                      );
                    })}
                  </div>
                  <div className="mt-2.5 flex justify-end border-t border-slate-100 pt-2">
                    <button
                      type="button"
                      onClick={() => setScopePopoverOpen(false)}
                      className="inline-flex h-7.5 cursor-pointer items-center rounded-md bg-[#0754AD] px-3 text-[13px] font-medium text-white hover:bg-[#064794]"
                    >
                      完成
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        }
        actions={
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>刷新数据</span>
          </button>
        }
      />

      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatCard
          label={`选定周期总 GMV (${dateRange === "7d" ? "近 7 天" : dateRange === "30d" ? "近 30 天" : "近 90 天"})`}
          value={`$${summaryStats.totalGmv.toLocaleString("en-US")}`}
          delta="+14.2%"
          tone="blue"
          sublabel={`覆盖 ${summaryStats.markets} 个站点 · ${selectedShops.length} 家在线店`}
        />
        <KpiStatCard
          label="有效支付订单与均值转化"
          value={summaryStats.totalOrders.toLocaleString("en-US")}
          delta={`CVR ${summaryStats.avgCvr.toFixed(2)}%`}
          tone="teal"
          sublabel="AI 售前秒回带动转化稳步提升"
        />
        <KpiStatCard
          label="平均 SPS 店铺绩效分"
          value={selectedShops.length ? summaryStats.avgSps.toFixed(2) : "0.00"}
          delta={summaryStats.avgSps >= 4.5 ? "整体卓越" : "需关注德区"}
          tone={summaryStats.avgSps >= 4.5 ? "emerald" : "amber"}
          sublabel="满分 5.0 · 每日同步平台最新口径"
        />
        <KpiStatCard
          label="最近观测与趋势窗口"
          value="今天 19:30"
          delta="最长 90 天"
          tone="neutral"
          sublabel="OTDR / NRR / NBFR / IM DSAT 全量追踪"
        />
      </div>

      {/* Diagnostic Metric Lens & Recharts Trend Chart */}
      <SectionCard
        title={activeMetric.title}
        subtitle={activeMetric.description}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {ANALYTICS_METRICS.map((m) => {
              const active = m.key === metricKey;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setMetricKey(m.key)}
                  className={`inline-flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#0754AD] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>
        }
      >
        {selectedShops.length === 0 ? (
          <EmptyState
            icon={<SlidersHorizontal className="h-5 w-5" />}
            title="请至少选择 1 家授权店铺"
            description="在右上角「已选店铺」下拉框中勾选需要对比分析的 TikTok Shop 店铺。"
            actionLabel="恢复全选 4 家核心店"
            onAction={() => setSelectedShopIds(ANALYTICS_SHOPS.map((s) => s.shopId))}
          />
        ) : (
          <div>
            {/* Legend Strip */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                {selectedShops.map((shop) => (
                  <span
                    key={shop.shopId}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-700"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: shop.color }}
                    />
                    <span>{shop.shopName}</span>
                    <span className="text-slate-400 tabular-nums">
                      ({formatMetricValue(shop.metrics[metricKey], activeMetric.unit)})
                    </span>
                  </span>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-[13px] text-slate-400">
                <Info className="h-3.5 w-3.5" />
                <span>纵轴自动缩放以凸显多店趋势变化</span>
              </span>
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                  <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 13, fill: "#64748B" }}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 13, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                    width={72}
                    tickFormatter={(val: number) =>
                      activeMetric.unit === "$"
                        ? `$${(val / 1000).toFixed(1)}k`
                        : activeMetric.unit === "%"
                        ? `${val}%`
                        : `${val}m`
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#E2E8F0",
                      fontSize: "13px",
                      boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.1)",
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      formatMetricValue(Number(value), activeMetric.unit),
                      String(name),
                    ]}
                  />
                  {selectedShops.map((shop) => (
                    <Line
                      key={shop.shopId}
                      type="monotone"
                      dataKey={shop.shopId}
                      name={shop.shopName}
                      stroke={shop.color}
                      strokeWidth={2.2}
                      dot={{ r: 3, fill: shop.color }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </SectionCard>

      {/* SPS Shop Diagnosis Cards Grid */}
      {selectedShops.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-[15px] font-semibold text-[#1F2329]">
                分店铺 SPS 绩效诊断卡
              </h2>
              <p className="text-[13px] text-slate-500">
                实时切换上方指标维度，查看每家店铺对应的平台达标状态、主要扣分点与 AI 优化建议
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/commerce/shops")}
              className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#0754AD] hover:underline"
            >
              <span>管理店铺服务配置</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            {selectedShops.map((shop) => (
              <ShopDiagnosisCard
                key={shop.shopId}
                shop={shop}
                metricKey={metricKey}
                unit={activeMetric.unit}
                onOpenKnowledge={() => onNavigate("/commerce/product-knowledge")}
              />
            ))}
          </div>
        </section>
      )}

      {/* Top SKU Breakdown Table */}
      <SectionCard
        title="热销 SKU 经营与退款拆解"
        subtitle="结合销量、转化率、退款率与商品知识库覆盖状态，快速定位需要补齐 AI 客服 FAQ 的重点商品"
        noPadding
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={skuSearch}
              onChange={setSkuSearch}
              placeholder="搜索 SKU 编码或商品名称"
              className="w-[220px]"
            />
            <SegmentedTabs
              id="analytics-sku-sort"
              value={skuSortBy}
              onChange={(val) => setSkuSortBy(val as "gmv" | "units" | "cvr")}
              options={[
                { value: "gmv", label: "按 GMV" },
                { value: "units", label: "按销量" },
                { value: "cvr", label: "按转化率" },
              ]}
            />
          </div>
        }
      >
        {filteredSkus.length === 0 ? (
          <EmptyState
            title="暂无匹配的 SKU 数据"
            description="请调整搜索关键词或勾选更多分析店铺。"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F8FAFC] font-semibold text-slate-600">
                  <th className="px-4 py-3">商品与 Seller SKU</th>
                  <th className="px-4 py-3">所属店铺</th>
                  <th className="px-4 py-3 text-right">周期销量</th>
                  <th className="px-4 py-3 text-right">GMV (USD)</th>
                  <th className="px-4 py-3 text-right">转化率</th>
                  <th className="px-4 py-3 text-right">退款率</th>
                  <th className="px-4 py-3 text-right">知识库状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSkus.map((row) => (
                  <tr key={row.sku} className="transition-colors hover:bg-[#F7FAFF]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductThumb kind={row.thumbKind} />
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#1F2329]">{row.title}</div>
                          <code className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-600">
                            {row.sku}
                          </code>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-2 text-slate-700">
                        <CountryFlag code={row.country} />
                        <span>{row.shopName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[#1F2329] tabular-nums">
                      {row.unitsSold.toLocaleString("en-US")} 件
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#1F2329] tabular-nums">
                      ${row.gmvUsd.toLocaleString("en-US")}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-[#086B74] tabular-nums">
                      {row.conversionRate.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <span
                        className={`font-medium ${
                          row.refundRate >= 1.8 ? "text-amber-700" : "text-slate-700"
                        }`}
                      >
                        {row.refundRate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.knowledgeLinked ? (
                        <button
                          type="button"
                          onClick={() => onNavigate("/commerce/product-knowledge")}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#E6F4F5] px-2.5 py-1 text-[13px] font-medium text-[#086B74] hover:bg-[#D5ECEE]"
                        >
                          <span>已同步知识卡</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onNotify(`已定位至商品知识库，可为 ${row.sku} 一键建卡`);
                            onNavigate("/commerce/product-knowledge");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[13px] font-medium text-amber-800 hover:bg-amber-100"
                        >
                          <span>待补建知识卡</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
