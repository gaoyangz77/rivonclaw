import { useMemo, useState } from "react";
import * as Select from "@radix-ui/react-select";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  RefreshCw,
} from "lucide-react";
import {
  KpiStatCard,
  PageHeader,
  SectionCard,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { ShopSelect } from "../../components/ui/Controls";
import { CountryFlag } from "../../components/Visuals";
import {
  PERF_DAILY_14D,
  PERF_REALTIME_6H,
  PERF_SHOP_BREAKDOWN,
  PERF_UNPAID_DAILY,
  PERF_UNPAID_STAGES,
} from "./mockCsSuiteData";

type PerformanceTab = "history" | "realtime" | "unpaid";

export function CsPerformanceV2({ onNotify, onNavigate }: PageProps) {
  const [activeTab, setActiveTab] = useState<PerformanceTab>("history");
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [timeRange, setTimeRange] = useState<"7d" | "14d" | "30d">("14d");
  const [realtimeRange, setRealtimeRange] = useState<"1" | "6" | "12" | "24">("6");
  const [refreshing, setRefreshing] = useState(false);

  const scaleFactor = useMemo(() => {
    if (selectedShop === "all") return 1;
    if (selectedShop === "Brightloom US") return 0.42;
    if (selectedShop === "Lumen Home DE") return 0.24;
    if (selectedShop === "Nordic Nest UK") return 0.19;
    return 0.15;
  }, [selectedShop]);

  const dailyRows = useMemo(() => {
    const sliceCount = timeRange === "7d" ? 7 : PERF_DAILY_14D.length;
    const base = PERF_DAILY_14D.slice(-sliceCount);
    return base.map((row) => ({
      ...row,
      newSessions: Math.max(12, Math.round(row.newSessions * scaleFactor)),
      endedSessions: Math.max(11, Math.round(row.endedSessions * scaleFactor)),
      escalated: Math.max(1, Math.round(row.escalated * scaleFactor)),
      resolved: Math.max(1, Math.round(row.resolved * scaleFactor)),
      guidedGmv: Math.round(row.guidedGmv * scaleFactor),
      guidedGmv7d: Math.round(row.guidedGmv7d * scaleFactor),
    }));
  }, [timeRange, scaleFactor]);

  const realtimeRows = useMemo(
    () =>
      PERF_REALTIME_6H.map((pt) => ({
        ...pt,
        active: Math.max(4, Math.round(pt.active * scaleFactor)),
        pending: Math.max(1, Math.round(pt.pending * scaleFactor)),
        escalated: Math.max(0, Math.round(pt.escalated * scaleFactor)),
        agentRounds: Math.max(12, Math.round(pt.agentRounds * scaleFactor)),
        endedSessions: Math.max(4, Math.round(pt.endedSessions * scaleFactor)),
      })),
    [scaleFactor]
  );

  const shopRows = useMemo(() => {
    if (selectedShop === "all") return PERF_SHOP_BREAKDOWN;
    return PERF_SHOP_BREAKDOWN.filter((s) => s.shopName === selectedShop);
  }, [selectedShop]);

  const unpaidDaily = useMemo(
    () =>
      PERF_UNPAID_DAILY.map((row) => ({
        ...row,
        eligible: Math.max(15, Math.round(row.eligible * scaleFactor)),
        reached: Math.max(12, Math.round(row.reached * scaleFactor)),
        paid: Math.max(3, Math.round(row.paid * scaleFactor)),
      })),
    [scaleFactor]
  );

  const unpaidStages = useMemo(
    () =>
      PERF_UNPAID_STAGES.map((st) => ({
        ...st,
        eligible: Math.max(20, Math.round(st.eligible * scaleFactor)),
        sent: Math.max(18, Math.round(st.sent * scaleFactor)),
        paid: Math.max(4, Math.round(st.paid * scaleFactor)),
        units: Math.max(5, Math.round(st.units * scaleFactor)),
        gmv: Math.round(st.gmv * scaleFactor),
      })),
    [scaleFactor]
  );

  const historySummary = useMemo(() => {
    const totalNew = dailyRows.reduce((acc, r) => acc + r.newSessions, 0);
    const totalEsc = dailyRows.reduce((acc, r) => acc + r.escalated, 0);
    const totalGmv = dailyRows.reduce((acc, r) => acc + r.guidedGmv, 0);
    const avgAiResolve =
      dailyRows.reduce((acc, r) => acc + r.aiResolvedRate, 0) / Math.max(1, dailyRows.length);
    const avgSat =
      dailyRows.reduce((acc, r) => acc + r.satisfaction, 0) / Math.max(1, dailyRows.length);
    const avgFrt =
      dailyRows.reduce((acc, r) => acc + r.firstResponseSec, 0) / Math.max(1, dailyRows.length);
    const escRate = totalNew > 0 ? (totalEsc / totalNew) * 100 : 0;
    return {
      totalNew,
      totalEsc,
      totalGmv,
      avgAiResolve: avgAiResolve.toFixed(1),
      avgSat: avgSat.toFixed(1),
      avgFrt: Math.round(avgFrt),
      escRate: escRate.toFixed(1),
    };
  }, [dailyRows]);

  const latestRealtime = realtimeRows[realtimeRows.length - 1];

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已刷新客服绩效指标与最新统计快照");
    }, 350);
  }

  return (
    <div className="flex flex-col gap-4 p-4 text-[14px] text-[#1F2329]">
      <PageHeader
        title="客服绩效"
        subtitle="监控 AI 自动解决率、首响耗时、人工升级趋势及未支付订单催付转化表现"
        filters={
          <>
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            {activeTab === "realtime" ? (
              <Select.Root
                value={realtimeRange}
                onValueChange={(v) => setRealtimeRange(v as "1" | "6" | "12" | "24")}
              >
                <Select.Trigger className="inline-flex h-8.5 min-w-[116px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:border-slate-300 focus:outline-none">
                  <Select.Value />
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content
                    position="popper"
                    sideOffset={4}
                    className="z-50 min-w-[126px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                  >
                    <Select.Viewport>
                      {[
                        { value: "1", label: "近 1 小时" },
                        { value: "6", label: "近 6 小时" },
                        { value: "12", label: "近 12 小时" },
                        { value: "24", label: "近 24 小时" },
                      ].map((opt) => (
                        <Select.Item
                          key={opt.value}
                          value={opt.value}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                        >
                          <Select.ItemText>{opt.label}</Select.ItemText>
                          <Select.ItemIndicator>
                            <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                          </Select.ItemIndicator>
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            ) : (
              <Select.Root
                value={timeRange}
                onValueChange={(v) => setTimeRange(v as "7d" | "14d" | "30d")}
              >
                <Select.Trigger className="inline-flex h-8.5 min-w-[116px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:border-slate-300 focus:outline-none">
                  <Select.Value />
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content
                    position="popper"
                    sideOffset={4}
                    className="z-50 min-w-[126px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                  >
                    <Select.Viewport>
                      {[
                        { value: "7d", label: "近 7 天" },
                        { value: "14d", label: "近 14 天" },
                        { value: "30d", label: "近 30 天" },
                      ].map((opt) => (
                        <Select.Item
                          key={opt.value}
                          value={opt.value}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                        >
                          <Select.ItemText>{opt.label}</Select.ItemText>
                          <Select.ItemIndicator>
                            <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                          </Select.ItemIndicator>
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            )}
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : ""}`} />
              <span>刷新</span>
            </button>
            <button
              type="button"
              onClick={() => onNotify(`已导出客服绩效报表 (cs-performance-${timeRange}.csv)`)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出 CSV</span>
            </button>
          </>
        }
      />

      {/* 视图切换 Tab */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <UnderlineTabs
          id="cs-perf-tabs"
          className="border-b-0"
          tabs={[
            { value: "history", label: "历史趋势与店铺榜" },
            { value: "realtime", label: "实时队列监控" },
            { value: "unpaid", label: "未支付订单催付" },
          ]}
          value={activeTab}
          onChange={(v) => setActiveTab(v as PerformanceTab)}
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate("/commerce/customer-service/experiments")}
              className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#0754AD] hover:underline"
            >
              <span>查看 A/B 催付实验分析</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        />
      </div>

      {activeTab === "history" && (
        <>
          {/* 5 核心 KPI */}
          <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-5">
            <KpiStatCard
              label="AI 自动解决率"
              value={`${historySummary.avgAiResolve}%`}
              delta="+3.4%"
              tone="teal"
              sublabel={`共承接 ${historySummary.totalNew.toLocaleString()} 条会话`}
            />
            <KpiStatCard
              label="平均首响 P50"
              value={`${historySummary.avgFrt}s`}
              delta="-4s 提速"
              tone="blue"
              sublabel="7x24h 秒级自动应答"
            />
            <KpiStatCard
              label="人工升级率"
              value={`${historySummary.escRate}%`}
              delta="95.8% 已结案"
              tone="amber"
              sublabel={`升级工单 ${historySummary.totalEsc.toLocaleString()} 条`}
            />
            <KpiStatCard
              label="买家满意度"
              value={`${historySummary.avgSat}%`}
              delta="+1.8%"
              tone="emerald"
              sublabel="7 日加权满意度稳步提升"
            />
            <KpiStatCard
              label="客服引导 GMV"
              value={`$${historySummary.totalGmv.toLocaleString()}`}
              delta="+16.2%"
              tone="blue"
              sublabel="售前咨询与催付归因成交"
            />
          </div>

          {/* 2x2 图表区 */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard title="会话量与完结趋势" subtitle="每日新增咨询会话与已闭环会话数">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyRows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="dateLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <YAxis tickLine={false} width={44} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={32} iconType="line" />
                    <Line
                      type="monotone"
                      dataKey="newSessions"
                      name="新增会话"
                      stroke="#0754AD"
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="endedSessions"
                      name="已结束会话"
                      stroke="#20C4D4"
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>

            <SectionCard title="AI 解决率与满意度走势" subtitle="自动化解决率与买家 7 日加权满意度（%）">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyRows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="dateLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <YAxis
                      domain={[80, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tickLine={false}
                      width={46}
                      tick={{ fontSize: 12, fill: "#64748B" }}
                    />
                    <Tooltip formatter={(value) => `${value}%`} />
                    <Legend verticalAlign="bottom" height={32} iconType="line" />
                    <Line
                      type="monotone"
                      dataKey="aiResolvedRate"
                      name="AI 自动解决率"
                      stroke="#086B74"
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="satisfaction7d"
                      name="7 日加权满意度"
                      stroke="#0754AD"
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>

            <SectionCard title="人工升级与解决量" subtitle="超出 AI 授权红线转人工的工单闭环情况">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyRows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="dateLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <YAxis tickLine={false} width={40} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={32} iconType="line" />
                    <Line
                      type="monotone"
                      dataKey="escalated"
                      name="新增人工升级"
                      stroke="#DC2626"
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="resolved"
                      name="人工已解决"
                      stroke="#086B74"
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>

            <SectionCard title="客服引导 GMV 趋势" subtitle="每日归因成交额与 7 日滚动均值（USD）">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyRows} margin={{ top: 8, right: 16, left: 6, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="dateLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <YAxis
                      tickFormatter={(v) => `$${v}`}
                      tickLine={false}
                      width={56}
                      tick={{ fontSize: 12, fill: "#64748B" }}
                    />
                    <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
                    <Legend verticalAlign="bottom" height={32} iconType="line" />
                    <Area
                      type="monotone"
                      dataKey="guidedGmv"
                      name="当日引导 GMV"
                      stroke="#0754AD"
                      fill="#EBF2FC"
                      strokeWidth={2}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="guidedGmv7d"
                      name="7 日均值"
                      stroke="#086B74"
                      strokeWidth={2.2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>
          </div>

          {/* 店铺绩效对比表 */}
          <SectionCard
            title="各店铺客服绩效对比"
            subtitle="按授权店铺拆解 AI 解决率、首响速度、升级率与引导成交额"
            noPadding
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">授权店铺</th>
                    <th className="px-3 py-2.5 text-right font-semibold">累计会话数</th>
                    <th className="px-3 py-2.5 text-right font-semibold">AI 自动解决率</th>
                    <th className="px-3 py-2.5 text-right font-semibold">平均首响 P50</th>
                    <th className="px-3 py-2.5 text-right font-semibold">人工升级率</th>
                    <th className="px-3 py-2.5 text-right font-semibold">买家满意度</th>
                    <th className="px-4 py-2.5 text-right font-semibold">客服引导 GMV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shopRows.map((row) => (
                    <tr key={row.shopName} className="hover:bg-[#F7FAFE]">
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-2 font-medium text-[#1F2329]">
                          <CountryFlag code={row.market} />
                          <span>{row.shopName}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-slate-700 tabular-nums">
                        {row.sessions.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        <StatusBadge label={`${row.aiResolutionRate.toFixed(1)}%`} tone="teal" />
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-slate-700 tabular-nums">
                        {row.firstResponseSec}s
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-slate-700 tabular-nums">
                        {row.escalationRate.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-emerald-700 tabular-nums">
                        {row.satisfactionRate.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#0754AD] tabular-nums">
                        ${row.guidedGmv.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* 每日明细表 */}
          <SectionCard
            title="每日绩效明细"
            subtitle={`统计范围：${dailyRows[0]?.dateKey} 至 ${dailyRows[dailyRows.length - 1]?.dateKey}`}
            noPadding
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">日期</th>
                    <th className="px-3 py-2.5 text-right font-semibold">新增会话</th>
                    <th className="px-3 py-2.5 text-right font-semibold">完结会话</th>
                    <th className="px-3 py-2.5 text-right font-semibold">升级 / 解决</th>
                    <th className="px-3 py-2.5 text-right font-semibold">AI 解决率</th>
                    <th className="px-3 py-2.5 text-right font-semibold">满意度</th>
                    <th className="px-3 py-2.5 text-right font-semibold">首响 P50</th>
                    <th className="px-4 py-2.5 text-right font-semibold">引导 GMV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...dailyRows].reverse().slice(0, 7).map((row) => (
                    <tr key={row.dateKey} className="hover:bg-[#F7FAFE]">
                      <td className="px-4 py-2.5 font-medium text-[#1F2329] tabular-nums">{row.dateKey}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{row.newSessions}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{row.endedSessions}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {row.escalated} / {row.resolved}
                      </td>
                      <td className="px-3 py-2.5 text-right font-medium text-[#086B74] tabular-nums">
                        {row.aiResolvedRate.toFixed(1)}%
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{row.satisfaction.toFixed(1)}%</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{row.firstResponseSec}s</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-[#1F2329] tabular-nums">
                        ${row.guidedGmv.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}

      {activeTab === "realtime" && (
        <>
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <KpiStatCard
              label="当前活跃会话"
              value={latestRealtime.active}
              delta="实时采样"
              tone="blue"
              sublabel="每 60 秒自动同步一次"
            />
            <KpiStatCard
              label="待回复队列"
              value={latestRealtime.pending}
              delta="正常水位"
              tone="teal"
              sublabel="AI 正在实时排队应答"
            />
            <KpiStatCard
              label="升级待处理"
              value={latestRealtime.escalated}
              delta="需人工介入"
              tone="rose"
              sublabel="可直达客服对话优先处理"
            />
            <KpiStatCard
              label="超 15 分钟未响应"
              value={latestRealtime.sla15m}
              delta={`超 30m: ${latestRealtime.sla30m}`}
              tone={latestRealtime.sla15m > 2 ? "amber" : "emerald"}
              sublabel="平台 SLA 红线预警桶"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SectionCard title="实时会话状态分布" subtitle={`近 ${realtimeRange} 小时活跃、待回复与升级趋势`}>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={realtimeRows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="timeLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <YAxis tickLine={false} width={40} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={32} iconType="line" />
                    <Line type="monotone" dataKey="active" name="活跃会话" stroke="#0754AD" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="pending" name="待回复" stroke="#D97706" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="escalated" name="升级中" stroke="#DC2626" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>

            <SectionCard title="SLA 等待时长分桶" subtitle="超过 5m / 15m / 30m 尚未响应的会话数">
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={realtimeRows} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="timeLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <YAxis tickLine={false} width={40} tick={{ fontSize: 12, fill: "#64748B" }} />
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={32} iconType="line" />
                    <Line type="monotone" dataKey="sla5m" name="等待 >5m" stroke="#20C4D4" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="sla15m" name="等待 >15m" stroke="#D97706" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="sla30m" name="等待 >30m" stroke="#DC2626" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>
          </div>
        </>
      )}

      {activeTab === "unpaid" && (
        <>
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <KpiStatCard
              label="符合催付条件订单"
              value={unpaidStages[0].eligible.toLocaleString()}
              delta="机会池"
              tone="neutral"
              sublabel="下单 15 分钟未支付订单"
            />
            <KpiStatCard
              label="已成功触达订单"
              value={unpaidStages[0].sent.toLocaleString()}
              delta="92.3% 触达率"
              tone="blue"
              sublabel="自动避开买家免打扰时段"
            />
            <KpiStatCard
              label="关联支付转化订单"
              value={unpaidStages.reduce((a, b) => a + b.paid, 0).toLocaleString()}
              delta="28.6% 关联转化"
              tone="teal"
              sublabel="不含留出对照基线扣除"
            />
            <KpiStatCard
              label="关联成交 GMV"
              value={`$${unpaidStages.reduce((a, b) => a + b.gmv, 0).toLocaleString()}`}
              delta="+22.4%"
              tone="emerald"
              sublabel="查看「实验分析」验证净增量"
            />
          </div>

          <SectionCard title="未支付订单催付队列趋势" subtitle="每日符合条件、已触达与关联支付订单量">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={unpaidDaily} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="dateLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                  <YAxis tickLine={false} width={44} tick={{ fontSize: 12, fill: "#64748B" }} />
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={32} iconType="line" />
                  <Line type="monotone" dataKey="eligible" name="符合条件" stroke="#64748B" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="reached" name="已触达" stroke="#0754AD" strokeWidth={2.2} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="paid" name="关联成交" stroke="#086B74" strokeWidth={2.4} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <SectionCard title="各触达阶段转化对比" subtitle="关联转化不直接等同净增量，因果增量请以 A/B 实验页为准" noPadding>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">触达阶段</th>
                    <th className="px-3 py-2.5 font-semibold">触发延迟</th>
                    <th className="px-3 py-2.5 text-right font-semibold">符合订单</th>
                    <th className="px-3 py-2.5 text-right font-semibold">实际发送</th>
                    <th className="px-3 py-2.5 text-right font-semibold">关联成交单</th>
                    <th className="px-3 py-2.5 text-right font-semibold">关联件数</th>
                    <th className="px-4 py-2.5 text-right font-semibold">关联 GMV</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {unpaidStages.map((st) => (
                    <tr key={st.stage} className="hover:bg-[#F7FAFE]">
                      <td className="px-4 py-3 font-medium text-[#1F2329]">{st.stage}</td>
                      <td className="px-3 py-3 text-slate-600">{st.delay}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{st.eligible.toLocaleString()}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{st.sent.toLocaleString()}</td>
                      <td className="px-3 py-3 text-right font-semibold text-[#086B74] tabular-nums">
                        {st.paid.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">{st.units.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#0754AD] tabular-nums">
                        ${st.gmv.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
}
