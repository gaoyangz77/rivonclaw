import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, RefreshCw } from "lucide-react";
import {
  KpiStatCard,
  PageHeader,
  SectionCard,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { SegmentedTabs, ShopSelect } from "../../components/ui/Controls";
import { TK_COLORS } from "../../design/tokens";
import {
  ANALYTICS_FUNNEL_DATA,
  ANALYTICS_TOP_CREATORS,
  ANALYTICS_TREND_30D,
  INITIAL_HISTORY_RECORDS,
} from "./affiliateData";

type AnalyticsTab = "OVERVIEW" | "EXPLORE" | "DETAILS";
type WindowDays = "7" | "30" | "90";

export function AffiliateAnalyticsV2({ onNotify, onNavigate }: PageProps) {
  const [activeTab, setActiveTab] = useState<AnalyticsTab>("OVERVIEW");
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [windowDays, setWindowDays] = useState<WindowDays>("30");
  const [exploreMetric, setExploreMetric] = useState<"gmv" | "approval">("gmv");
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const scaleFactor = windowDays === "7" ? 0.32 : windowDays === "90" ? 2.45 : 1;

  const trendSeries = useMemo(
    () =>
      ANALYTICS_TREND_30D.map((pt) => ({
        ...pt,
        gmv: Math.round(pt.gmv * scaleFactor),
        invited: Math.round(pt.invited * scaleFactor),
        replied: Math.round(pt.replied * scaleFactor),
        samples: Math.round(pt.samples * scaleFactor),
        aiApproved: Math.round(pt.aiApproved * scaleFactor),
        manualApproved: Math.round(pt.manualApproved * scaleFactor),
      })),
    [scaleFactor]
  );

  const funnelSeries = useMemo(
    () =>
      ANALYTICS_FUNNEL_DATA.map((pt) => ({
        ...pt,
        count: Math.round(pt.count * scaleFactor),
      })),
    [scaleFactor]
  );

  const filteredTopCreators = useMemo(
    () =>
      selectedShop === "all"
        ? ANALYTICS_TOP_CREATORS
        : ANALYTICS_TOP_CREATORS.filter((c) => c.shop === selectedShop),
    [selectedShop]
  );

  const totalGmvVal = Math.round(83660 * scaleFactor);

  function handleRefresh() {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      onNotify("已刷新达人联盟 BI 统计视图");
    }, 300);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="达人数据分析"
        subtitle="追踪达人建联回复率、AI 审样效率、样品履约漏斗与带货 GMV 投产比"
        filters={
          <>
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <SegmentedTabs
              id="affiliate-analytics-window"
              value={windowDays}
              onChange={(v) => setWindowDays(v as WindowDays)}
              options={[
                { value: "7", label: "近 7 天" },
                { value: "30", label: "近 30 天" },
                { value: "90", label: "近 90 天" },
              ]}
            />
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : "text-slate-500"}`}
              />
              <span>刷新</span>
            </button>
            <button
              type="button"
              onClick={() => onNotify(`已导出近 ${windowDays} 天达人联盟分析报表 (.xlsx)`)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出报表</span>
            </button>
          </>
        }
      />

      {/* KPI 卡片 */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <KpiStatCard
          label="邀约回复率"
          value="18.7%"
          delta="+2.4%"
          tone="blue"
          sublabel="同期平均 16.3% · 含 AI 自动跟进"
        />
        <KpiStatCard
          label="寄样履约率"
          value="84.9%"
          delta="+4.1%"
          tone="teal"
          sublabel="签收后 14 天内挂车成片占比"
        />
        <KpiStatCard
          label="达人带货 GMV"
          value={`$${totalGmvVal.toLocaleString()}`}
          delta="+31.8%"
          tone="emerald"
          sublabel={`近 ${windowDays} 天有效联盟成交额`}
        />
        <KpiStatCard
          label="寄样综合 ROI"
          value="15.4x"
          delta="+2.1x"
          tone="blue"
          sublabel="GMV / (样品货值 + 国际物流成本)"
        />
      </div>

      {/* 三段视图切换（对标 rivonclaw OVERVIEW / EXPLORE / DETAILS） */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="affiliate-analytics-main-tabs"
          value={activeTab}
          onChange={(v) => setActiveTab(v as AnalyticsTab)}
          tabs={[
            { value: "OVERVIEW", label: "核心漏斗总览" },
            { value: "EXPLORE", label: "自定义趋势探索" },
            { value: "DETAILS", label: "审样与履约明细", count: INITIAL_HISTORY_RECORDS.length },
          ]}
          rightSlot={
            <span className="text-[13px] text-slate-500 tabular-nums">
              当前活跃计划 3 · 定向合作 142 · 公开计划 18
            </span>
          }
        />

        {activeTab === "OVERVIEW" && (
          <div className="space-y-4 p-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {/* 趋势图：GMV + 寄样量 */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1F2329]">
                      达人带货 GMV 与寄样趋势
                    </h3>
                    <p className="text-[13px] text-slate-500">
                      按统计窗口观察 GMV 增长与寄样放量节奏
                    </p>
                  </div>
                  <StatusBadge label={`近 ${windowDays} 天`} tone="blue" />
                </div>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={trendSeries}
                      margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 13, fill: "#64748B" }} />
                      <YAxis
                        yAxisId="left"
                        tick={{ fontSize: 13, fill: "#64748B" }}
                        tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tick={{ fontSize: 13, fill: "#64748B" }}
                      />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: "13px" }} />
                      <Bar
                        yAxisId="right"
                        dataKey="samples"
                        name="审批寄样数"
                        fill={TK_COLORS.brand.accentCyan}
                        radius={[4, 4, 0, 0]}
                        barSize={20}
                        isAnimationActive={false}
                      />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="gmv"
                        name="带货 GMV ($)"
                        stroke={TK_COLORS.brand.primary}
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: TK_COLORS.brand.primary }}
                        isAnimationActive={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 建联转化漏斗 */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1F2329]">
                      建联全链路转化漏斗
                    </h3>
                    <p className="text-[13px] text-slate-500">
                      邀约触达至最终出单的各阶段转化人数
                    </p>
                  </div>
                  <StatusBadge label="AI 审样占比 81.4%" tone="teal" />
                </div>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={funnelSeries}
                      layout="vertical"
                      margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 13, fill: "#64748B" }} />
                      <YAxis
                        type="category"
                        dataKey="stage"
                        width={84}
                        tick={{ fontSize: 13, fill: "#1F2329" }}
                      />
                      <Tooltip />
                      <Bar
                        dataKey="count"
                        name="达人数"
                        fill={TK_COLORS.brand.aiTeal}
                        radius={[0, 6, 6, 0]}
                        barSize={22}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 高产出达人排行榜 */}
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2329]">高产带货达人 TOP 榜</h3>
                  <p className="text-[13px] text-slate-500">
                    按近 {windowDays} 天联盟 GMV 与寄样 ROI 排序，点击可直达达人档案
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("/commerce/affiliate/creators")}
                  className="cursor-pointer text-[13px] font-medium text-[#0754AD] hover:underline"
                >
                  前往达人库查看全部
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                      <th className="py-2.5 pr-3 pl-4">达人</th>
                      <th className="px-3 py-2.5">合作店铺</th>
                      <th className="px-3 py-2.5 text-right">成片数</th>
                      <th className="px-3 py-2.5 text-right">带货订单</th>
                      <th className="px-3 py-2.5 text-right">带货 GMV</th>
                      <th className="px-3 py-2.5 text-right">样品成本</th>
                      <th className="px-3 py-2.5 text-right">寄样 ROI</th>
                      <th className="py-2.5 pr-4 pl-3 text-right">负责 BD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[13px] tabular-nums">
                    {filteredTopCreators.map((row, index) => (
                      <tr
                        key={row.id}
                        onClick={() => onNavigate("/commerce/affiliate/creators")}
                        className="cursor-pointer bg-white transition-colors hover:bg-[#F7F9FC]"
                      >
                        <td className="py-2.5 pr-3 pl-4">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-[13px] font-semibold text-slate-600">
                              {index + 1}
                            </span>
                            <div>
                              <span className="font-semibold text-[#1F2329]">{row.name}</span>
                              <span className="ml-1.5 text-slate-500">{row.handle}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{row.shop}</td>
                        <td className="px-3 py-2.5 text-right">{row.videos}</td>
                        <td className="px-3 py-2.5 text-right font-medium text-[#1F2329]">
                          {row.orders}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-[#0754AD]">
                          {row.gmv}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-500">{row.sampleCost}</td>
                        <td className="px-3 py-2.5 text-right">
                          <StatusBadge label={row.roi} tone="emerald" />
                        </td>
                        <td className="py-2.5 pr-4 pl-3 text-right text-slate-600">{row.bd}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "EXPLORE" && (
          <div className="space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] px-4 py-3">
              <div className="text-[13px] text-slate-600">
                自定义探索维度：对比每日邀约回复走势，或对比 AI 自动审样与人工审样的日度占比
              </div>
              <SegmentedTabs
                id="affiliate-explore-metric"
                value={exploreMetric}
                onChange={(v) => setExploreMetric(v as "gmv" | "approval")}
                options={[
                  { value: "gmv", label: "邀约与回复量" },
                  { value: "approval", label: "AI vs 人工审样量" },
                ]}
              />
            </div>

            <div className="h-[320px] w-full rounded-xl border border-slate-200/80 bg-white p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 13, fill: "#64748B" }} />
                  <YAxis tick={{ fontSize: 13, fill: "#64748B" }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "13px" }} />
                  {exploreMetric === "gmv" ? (
                    <>
                      <Bar
                        dataKey="invited"
                        name="每日发出邀约"
                        fill={TK_COLORS.brand.primary}
                        radius={[4, 4, 0, 0]}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="replied"
                        name="达人回复数"
                        fill={TK_COLORS.brand.accentCyan}
                        radius={[4, 4, 0, 0]}
                        isAnimationActive={false}
                      />
                    </>
                  ) : (
                    <>
                      <Bar
                        dataKey="aiApproved"
                        name="AI 自动审批通过"
                        stackId="ap"
                        fill={TK_COLORS.brand.aiTeal}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="manualApproved"
                        name="人工复核通过"
                        stackId="ap"
                        fill={TK_COLORS.brand.primary}
                        radius={[4, 4, 0, 0]}
                        isAnimationActive={false}
                      />
                    </>
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === "DETAILS" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                  <th className="py-2.5 pr-3 pl-4">合作编号与达人</th>
                  <th className="px-3 py-2.5">店铺</th>
                  <th className="px-3 py-2.5">申样商品</th>
                  <th className="px-3 py-2.5">物流状态</th>
                  <th className="px-3 py-2.5 text-right">出单量</th>
                  <th className="py-2.5 pr-4 pl-3 text-right">归因 GMV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px] tabular-nums">
                {INITIAL_HISTORY_RECORDS.map((row) => (
                  <tr key={row.id} className="bg-white hover:bg-[#F7F9FC]">
                    <td className="py-3 pr-3 pl-4">
                      <div className="font-semibold text-[#1F2329]">{row.creatorName}</div>
                      <div className="text-slate-500">{row.collaborationName}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{row.shopName}</td>
                    <td className="px-3 py-3 text-[#1F2329]">{row.productTitle}</td>
                    <td className="px-3 py-3 text-slate-600">{row.deliveryStatus ?? "待寄样"}</td>
                    <td className="px-3 py-3 text-right font-medium">{row.ordersCount}</td>
                    <td className="py-3 pr-4 pl-3 text-right font-semibold text-[#0754AD]">
                      ${row.gmvAmount.toLocaleString()}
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
