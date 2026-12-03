import { useMemo, useState } from "react";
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
import { Clock, RefreshCw } from "lucide-react";
import {
  KpiStatCard,
  PageHeader,
  SectionCard,
  StatusBadge,
  UnderlineTabs,
} from "../../components/shell/PagePrimitives";
import { TK_CHART_PALETTE } from "../../design/tokens";
import {
  USAGE_MODEL_ROWS,
  USAGE_TIMESERIES_30D,
  type SystemPageProps,
  type UsageModelRow,
} from "./systemMockData";

type TimeRange = "7d" | "30d" | "all";

const SERIES_KEYS = [
  "claude-sonnet-4",
  "gpt-4.1-mini",
  "gpt-4.1",
  "deepseek-v3",
] as const;

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function formatCny(usd: number): string {
  const cny = usd * 7.2;
  return `¥${cny.toFixed(2)}`;
}

interface ProviderGroup {
  provider: string;
  keyLabel: string;
  totalCostUsd: number;
  rows: {
    model: string;
    isActive: boolean;
    inputTokens: number;
    outputTokens: number;
    costUsd: number;
  }[];
}

function groupRows(
  rows: UsageModelRow[],
  mode: "today" | TimeRange,
): ProviderGroup[] {
  const map = new Map<string, ProviderGroup>();
  for (const r of rows) {
    const k = `${r.provider}::${r.keyLabel}`;
    const inputTokens =
      mode === "today"
        ? r.todayInput
        : mode === "7d"
        ? r.d7Input
        : mode === "30d"
        ? r.d30Input
        : r.allInput;
    const outputTokens =
      mode === "today"
        ? r.todayOutput
        : mode === "7d"
        ? r.d7Output
        : mode === "30d"
        ? r.d30Output
        : r.allOutput;
    const costUsd =
      mode === "today"
        ? r.todayCostUsd
        : mode === "7d"
        ? r.d7CostUsd
        : mode === "30d"
        ? r.d30CostUsd
        : r.allCostUsd;

    const existing = map.get(k);
    if (existing) {
      existing.totalCostUsd += costUsd;
      existing.rows.push({
        model: r.model,
        isActive: r.isActive,
        inputTokens,
        outputTokens,
        costUsd,
      });
    } else {
      map.set(k, {
        provider: r.provider,
        keyLabel: r.keyLabel,
        totalCostUsd: costUsd,
        rows: [
          {
            model: r.model,
            isActive: r.isActive,
            inputTokens,
            outputTokens,
            costUsd,
          },
        ],
      });
    }
  }
  return Array.from(map.values());
}

function GroupedUsageBlocks({ groups }: { groups: ProviderGroup[] }) {
  return (
    <div className="flex flex-col gap-3 p-4">
      {groups.map((group) => (
        <div
          key={`${group.provider}-${group.keyLabel}`}
          className="overflow-hidden rounded-xl border border-slate-200/80 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-[#F7F9FC] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-[#1F2329]">{group.provider}</span>
              <span className="font-mono text-[13px] text-slate-500">{group.keyLabel}</span>
            </div>
            <span className="text-[14px] font-semibold text-[#0754AD] tabular-nums">
              {formatCny(group.totalCostUsd)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="px-4 py-2.5 font-medium">模型名称</th>
                  <th className="px-4 py-2.5 text-right font-medium">输入 Tokens</th>
                  <th className="px-4 py-2.5 text-right font-medium">输出 Tokens</th>
                  <th className="px-4 py-2.5 text-right font-medium">预估费用（CNY）</th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map((row) => (
                  <tr
                    key={row.model}
                    className="border-b border-slate-100 last:border-b-0 transition-colors hover:bg-[#F7F9FC]"
                  >
                    <td className="px-4 py-2.5 font-medium text-[#1F2329]">
                      <div className="inline-flex items-center gap-2">
                        <span className="font-mono">{row.model}</span>
                        {row.isActive && <StatusBadge label="当前主力" tone="teal" />}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700 tabular-nums">
                      {formatTokens(row.inputTokens)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-700 tabular-nums">
                      {formatTokens(row.outputTokens)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#1F2329] tabular-nums">
                      {formatCny(row.costUsd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

export function UsagePageV2({ onNotify, onNavigate }: SystemPageProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(new Set());
  const [lastRefreshed, setLastRefreshed] = useState("2026-12-01 21:02:18");

  const todayGroups = useMemo(() => groupRows(USAGE_MODEL_ROWS, "today"), []);
  const historyGroups = useMemo(
    () => groupRows(USAGE_MODEL_ROWS, timeRange),
    [timeRange],
  );

  const todayTotalTokens = useMemo(
    () => USAGE_MODEL_ROWS.reduce((acc, r) => acc + r.todayInput + r.todayOutput, 0),
    [],
  );
  const todayTotalCost = useMemo(
    () => USAGE_MODEL_ROWS.reduce((acc, r) => acc + r.todayCostUsd, 0),
    [],
  );
  const periodTotalTokens = useMemo(() => {
    return USAGE_MODEL_ROWS.reduce((acc, r) => {
      if (timeRange === "7d") return acc + r.d7Input + r.d7Output;
      if (timeRange === "30d") return acc + r.d30Input + r.d30Output;
      return acc + r.allInput + r.allOutput;
    }, 0);
  }, [timeRange]);
  const periodTotalCost = useMemo(() => {
    return USAGE_MODEL_ROWS.reduce((acc, r) => {
      if (timeRange === "7d") return acc + r.d7CostUsd;
      if (timeRange === "30d") return acc + r.d30CostUsd;
      return acc + r.allCostUsd;
    }, 0);
  }, [timeRange]);

  const chartData = useMemo(() => {
    if (timeRange === "7d") return USAGE_TIMESERIES_30D.slice(-7);
    return USAGE_TIMESERIES_30D;
  }, [timeRange]);

  function handleLegendClick(dataKey: string) {
    setHiddenSeries((prev) => {
      const allOthersHidden = SERIES_KEYS.every((k) => k === dataKey || prev.has(k));
      if (allOthersHidden) return new Set();
      return new Set(SERIES_KEYS.filter((k) => k !== dataKey));
    });
  }

  function handleRefresh() {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    setLastRefreshed(
      `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
    );
    onNotify("已同步最新模型用量与费用统计");
  }

  const rangeLabel: Record<TimeRange, string> = {
    "7d": "近 7 天",
    "30d": "近 30 天",
    all: "全部历史",
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="模型用量"
        subtitle="实时追踪各模型通道的输入输出 Token 消耗与成本构成，支持按时间窗口与单模型隔离查看。"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("/account/billing")}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              查看套餐额度
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              刷新统计
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiStatCard
          label="今日总消耗 Tokens"
          value={formatTokens(todayTotalTokens)}
          delta="+9.2%"
          tone="blue"
          sublabel="输入 2.96M / 输出 896.6K"
        />
        <KpiStatCard
          label="今日预估成本"
          value={formatCny(todayTotalCost)}
          delta="托管额度占比 77%"
          tone="teal"
          sublabel="按当前汇率实时折算"
        />
        <KpiStatCard
          label={`${rangeLabel[timeRange]}累计 Tokens`}
          value={formatTokens(periodTotalTokens)}
          delta={formatCny(periodTotalCost)}
          tone="emerald"
          sublabel="含全部托管模型与自有密钥"
        />
        <KpiStatCard
          label="当前主力模型"
          value="claude-sonnet-4"
          delta="响应 1.3s"
          tone="neutral"
          sublabel="客服与达人写手默认通道"
        />
      </div>

      {/* Today's Usage Table */}
      <SectionCard
        title="今日模型用量明细"
        subtitle="按模型服务商与密钥分组统计今日实时 Token 消耗"
        noPadding
      >
        <GroupedUsageBlocks groups={todayGroups} />
      </SectionCard>

      {/* Historical Range Selector + Chart + Breakdown */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <UnderlineTabs
          id="usage-range-tabs"
          value={timeRange}
          onChange={(val) => setTimeRange(val as TimeRange)}
          tabs={[
            { value: "7d", label: "近 7 天" },
            { value: "30d", label: "近 30 天" },
            { value: "all", label: "全部历史" },
          ]}
          rightSlot={
            <span className="text-[13px] text-slate-500">
              点击图例可单独聚焦某一个模型曲线
            </span>
          }
        />

        <div className="border-b border-slate-100 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-[#1F2329]">
                每日 Token 消耗趋势（{rangeLabel[timeRange]}）
              </h3>
              <p className="text-[13px] text-slate-500">
                统计口径为输入与输出 Token 之和，自动同步客服、达人建联与定时任务消耗
              </p>
            </div>
            {hiddenSeries.size > 0 && (
              <button
                type="button"
                onClick={() => setHiddenSeries(new Set())}
                className="h-7.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-[#0754AD] hover:bg-[#F2F7FD]"
              >
                显示全部模型
              </button>
            )}
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" stroke="#64748B" fontSize={13} tickMargin={8} />
                <YAxis
                  stroke="#64748B"
                  fontSize={13}
                  tickFormatter={(v) => formatTokens(Number(v))}
                  width={64}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "10px",
                    fontSize: "13px",
                    color: "#1F2329",
                  }}
                  formatter={(value) => [formatTokens(Number(value)), "Tokens"]}
                  labelFormatter={(label) => `日期：${label}`}
                />
                <Legend
                  onClick={(e) => {
                    if (typeof e.dataKey === "string") {
                      handleLegendClick(e.dataKey);
                    }
                  }}
                  wrapperStyle={{ cursor: "pointer", fontSize: "13px", paddingTop: "8px" }}
                />
                {SERIES_KEYS.map((key, idx) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={TK_CHART_PALETTE[idx % TK_CHART_PALETTE.length]}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                    hide={hiddenSeries.has(key)}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border-b border-slate-100 px-4 pt-3.5 pb-1">
          <h3 className="text-[15px] font-semibold text-[#1F2329]">
            历史模型明细汇总（{rangeLabel[timeRange]}）
          </h3>
        </div>
        <GroupedUsageBlocks groups={historyGroups} />
      </div>

      <div className="flex items-center justify-end gap-1.5 text-[13px] text-slate-500 tabular-nums">
        <Clock className="h-3.5 w-3.5" />
        <span>最后更新时间：{lastRefreshed}</span>
      </div>
    </div>
  );
}
