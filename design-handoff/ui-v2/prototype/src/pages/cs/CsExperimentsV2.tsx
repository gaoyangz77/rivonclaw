import { useMemo, useState } from "react";
import * as Select from "@radix-ui/react-select";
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
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  FlaskConical,
  RefreshCw,
} from "lucide-react";
import {
  EmptyState,
  PageHeader,
  SectionCard,
  SimpleModal,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { SegmentedTabs, ShopSelect } from "../../components/ui/Controls";
import {
  CS_EXPERIMENTS_DATA,
  type ExperimentMetricKey,
  type ExperimentType,
  type ExperimentVariant,
  type ExperimentView,
} from "./mockCsSuiteData";

const METRIC_LABELS: Record<ExperimentMetricKey, { label: string; unit: "pct" | "money" | "num" | "min" }> = {
  PAYMENT_WITHIN_WINDOW: { label: "24h 窗口内支付率", unit: "pct" },
  GMV_PER_ASSIGNED_ORDER: { label: "单均分配 GMV", unit: "money" },
  UNITS_PER_ASSIGNED_ORDER: { label: "单均成交件数", unit: "num" },
  PAYMENT_LATENCY: { label: "平均支付耗时（分钟）", unit: "min" },
  MESSAGE_SEND_FAILURE_RATE: { label: "消息发送失败率", unit: "pct" },
};

function formatDurationLabel(minutes: number): string {
  if (minutes >= 60 && minutes % 60 === 0) return `${minutes / 60} 小时`;
  return `${minutes} 分钟`;
}

export function CsExperimentsV2({ onNotify }: PageProps) {
  const [view, setView] = useState<ExperimentView>("REALTIME");
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<"ALL" | ExperimentType>("ALL");
  const [selectedExpId, setSelectedExpId] = useState<string>(CS_EXPERIMENTS_DATA[0].id);
  const [signalView, setSignalView] = useState<"PAYMENT_PROGRESS" | "METRIC_TREND">("PAYMENT_PROGRESS");
  const [estimator, setEstimator] = useState<"MODEL" | "RAW">("MODEL");
  const [metricKey, setMetricKey] = useState<ExperimentMetricKey>("PAYMENT_WITHIN_WINDOW");
  const [configVariant, setConfigVariant] = useState<ExperimentVariant | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const filteredExperiments = useMemo(() => {
    return CS_EXPERIMENTS_DATA.filter((exp) => {
      if (exp.view !== view) return false;
      if (selectedShop !== "all" && exp.shopName !== selectedShop) return false;
      if (typeFilter !== "ALL" && exp.experimentType !== typeFilter) return false;
      return true;
    });
  }, [view, selectedShop, typeFilter]);

  const activeExperiment = useMemo(() => {
    return (
      filteredExperiments.find((e) => e.id === selectedExpId) ??
      filteredExperiments[0] ??
      null
    );
  }, [filteredExperiments, selectedExpId]);

  const metricComparisons = useMemo(() => {
    if (!activeExperiment) return [];
    const exact = activeExperiment.comparisons.filter((c) => c.metricKey === metricKey);
    return exact.length > 0 ? exact : activeExperiment.comparisons;
  }, [activeExperiment, metricKey]);

  const trendSeries = useMemo(() => {
    if (!activeExperiment) return [];
    return activeExperiment.trendPoints[metricKey] ?? activeExperiment.trendPoints.PAYMENT_WITHIN_WINDOW;
  }, [activeExperiment, metricKey]);

  const maturityPct = activeExperiment
    ? Math.round((activeExperiment.maturedUnits / Math.max(1, activeExperiment.assignedUnits)) * 100)
    : 0;

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已更新实验样本量与显著性检验快照");
    }, 350);
  }

  function formatYAxis(val: number): string {
    const unit = METRIC_LABELS[metricKey].unit;
    if (unit === "pct") return `${val}%`;
    if (unit === "money") return `$${val}`;
    if (unit === "min") return `${val}m`;
    return String(val);
  }

  return (
    <div className="flex flex-col gap-4 p-4 text-[14px] text-[#1F2329]">
      <PageHeader
        title="实验分析"
        subtitle="以随机分流与留出对照（Holdout）评估 AI 催付节奏、话术模板与券策略的真实因果增量"
        filters={
          <>
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <Select.Root
              value={typeFilter}
              onValueChange={(v) => setTypeFilter(v as "ALL" | ExperimentType)}
            >
              <Select.Trigger className="inline-flex h-8.5 min-w-[134px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:border-slate-300 focus:outline-none">
                <Select.Value />
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </Select.Trigger>
              <Select.Portal>
                <Select.Content
                  position="popper"
                  sideOffset={4}
                  className="z-50 min-w-[152px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                >
                  <Select.Viewport>
                    {[
                      { value: "ALL", label: "全部实验类型" },
                      { value: "CONFIG", label: "策略配置实验" },
                      { value: "HOLDOUT", label: "留出增量验证" },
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
          </>
        }
        actions={
          <>
            {activeExperiment && (
              <StatusBadge label={`数据截至 ${activeExperiment.asOf}`} tone="teal" />
            )}
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : ""}`} />
              <span>刷新</span>
            </button>
          </>
        }
      />

      {/* 运行中 / 历史归档 Tab */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <UnderlineTabs
          id="cs-exp-view-tabs"
          className="border-b-0"
          tabs={[
            {
              value: "REALTIME",
              label: "运行中实验",
              count: CS_EXPERIMENTS_DATA.filter((e) => e.view === "REALTIME").length,
            },
            {
              value: "HISTORY",
              label: "历史归档",
              count: CS_EXPERIMENTS_DATA.filter((e) => e.view === "HISTORY").length,
            },
          ]}
          value={view}
          onChange={(v) => setView(v as ExperimentView)}
        />
      </div>

      {!activeExperiment ? (
        <SectionCard>
          <EmptyState
            icon={<FlaskConical className="h-5 w-5 text-[#0754AD]" />}
            title="当前筛选条件下没有匹配实验"
            description="可以切换店铺范围、实验类型，或查看「历史归档」中的已结案实验。"
            actionLabel="重置筛选"
            onAction={() => {
              setSelectedShop("all");
              setTypeFilter("ALL");
              setView("REALTIME");
            }}
          />
        </SectionCard>
      ) : (
        <>
          {/* 实验选择器与健康状态总览 */}
          <SectionCard>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="text-[13px] font-medium text-slate-500">当前查看实验</span>
                <div className="mt-1.5">
                  <Select.Root
                    value={activeExperiment.id}
                    onValueChange={setSelectedExpId}
                  >
                    <Select.Trigger className="inline-flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-left text-[13px] font-semibold text-[#1F2329] hover:border-[#0754AD]/50 focus:outline-none">
                      <span className="truncate">
                        {activeExperiment.shopName} · {activeExperiment.title}
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Content
                        position="popper"
                        sideOffset={4}
                        className="z-50 max-w-[480px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                      >
                        <Select.Viewport>
                          {filteredExperiments.map((exp) => (
                            <Select.Item
                              key={exp.id}
                              value={exp.id}
                              className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                            >
                              <div className="min-w-0">
                                <Select.ItemText>
                                  {exp.shopName} · {exp.title}
                                </Select.ItemText>
                                <p className="text-[13px] text-slate-400">
                                  v{exp.version} · 启动于 {exp.startedAt}
                                </p>
                              </div>
                              <Select.ItemIndicator>
                                <Check className="h-4 w-4 text-[#0754AD]" />
                              </Select.ItemIndicator>
                            </Select.Item>
                          ))}
                        </Select.Viewport>
                      </Select.Content>
                    </Select.Portal>
                  </Select.Root>
                </div>
                <p className="mt-1.5 font-mono text-[13px] text-slate-400">
                  ID: {activeExperiment.id} · v{activeExperiment.version}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
                <div className="rounded-xl bg-[#F7F9FC] px-3.5 py-2.5">
                  <span className="text-[13px] text-slate-500">实验类型与状态</span>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <StatusBadge
                      label={activeExperiment.experimentType === "HOLDOUT" ? "Holdout 留出" : "策略配置"}
                      tone="blue"
                    />
                    <StatusBadge
                      label={activeExperiment.displayStatus === "RUNNING" ? "运行中" : "已结案"}
                      tone={activeExperiment.displayStatus === "RUNNING" ? "emerald" : "neutral"}
                    />
                  </div>
                </div>
                <div className="rounded-xl bg-[#F7F9FC] px-3.5 py-2.5">
                  <span className="text-[13px] text-slate-500">启动时间</span>
                  <p className="mt-1 text-[14px] font-semibold text-[#1F2329] tabular-nums">
                    {activeExperiment.startedAt}
                  </p>
                  <p className="text-[13px] text-slate-500 tabular-nums">
                    {activeExperiment.variants.length} 个分组
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7F9FC] px-3.5 py-2.5">
                  <span className="text-[13px] text-slate-500">分配样本 / 成熟度</span>
                  <p className="mt-1 text-[16px] font-semibold text-[#1F2329] tabular-nums">
                    {activeExperiment.assignedUnits.toLocaleString()}
                  </p>
                  <p className="text-[13px] text-[#086B74] tabular-nums">已成熟 {maturityPct}%</p>
                </div>
                <div className="rounded-xl bg-[#F7F9FC] px-3.5 py-2.5">
                  <span className="text-[13px] text-slate-500">SRM 流量均衡</span>
                  <p className="mt-1 text-[16px] font-semibold text-[#1F2329] tabular-nums">
                    p = {activeExperiment.srmPValue.toFixed(3)}
                  </p>
                  <p className="text-[13px] font-medium text-emerald-700">分流健康</p>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* 01 流量分配与策略组配置 */}
          <SectionCard
            title="01 · 流量分配与策略组配置"
            subtitle="按实际分流订单占比展示，点击任意策略组可查看完整催付阶段与外语话术模板"
          >
            {/* 分流比例条 */}
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              {activeExperiment.variants.map((v) => (
                <div
                  key={v.key}
                  style={{ width: `${v.weightPct}%`, backgroundColor: v.color }}
                  title={`${v.label}: ${v.weightPct}%`}
                  className="h-full border-r border-white last:border-r-0"
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {activeExperiment.variants.map((variant) => (
                <div
                  key={variant.key}
                  className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-3.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: variant.color }}
                        />
                        <h4 className="text-[14px] font-semibold text-[#1F2329]">{variant.label}</h4>
                      </div>
                      <span className="shrink-0 font-semibold text-[#0754AD] tabular-nums">
                        {variant.weightPct}%
                      </span>
                    </div>

                    <p className="mt-1.5 text-[13px] text-slate-500 tabular-nums">
                      已分配 {variant.assignedUnits.toLocaleString()} 单 · {variant.actionLabel}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {variant.stages.length > 0 ? (
                        variant.stages.map((st) => (
                          <span
                            key={st.stageIndex}
                            className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[13px] font-medium text-slate-700 tabular-nums"
                          >
                            阶段 {st.stageIndex} · {formatDurationLabel(st.delayMinutes)}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[13px] text-slate-500">
                          空白对照（不发送触达消息）
                        </span>
                      )}
                    </div>
                  </div>

                  {variant.stages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setConfigVariant(variant)}
                      className="mt-3 inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#0754AD] hover:underline"
                    >
                      <span>查看话术与触达配置</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          {/* 02 支付进度曲线 / 指标趋势分析 */}
          <SectionCard
            title="02 · 实验信号与曲线趋势"
            subtitle="对比实验组与基准组在时间窗口内的累计支付转化进度或日级核心指标走势"
            actions={
              <SegmentedTabs
                id="exp-signal-view"
                value={signalView}
                onChange={(v) => setSignalView(v as "PAYMENT_PROGRESS" | "METRIC_TREND")}
                options={[
                  { value: "PAYMENT_PROGRESS", label: "支付进度曲线" },
                  { value: "METRIC_TREND", label: "核心指标趋势" },
                ]}
              />
            }
          >
            {signalView === "PAYMENT_PROGRESS" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SegmentedTabs
                    id="exp-estimator"
                    value={estimator}
                    onChange={(v) => setEstimator(v as "MODEL" | "RAW")}
                    options={[
                      { value: "MODEL", label: "模型平滑估计（推荐）" },
                      { value: "RAW", label: "原始 Aalen-Johansen 估计" },
                    ]}
                  />
                  <span className="text-[13px] text-slate-500">
                    虚线代表基准对照组，实线代表实验策略组（X 轴为订单创建后流逝时长）
                  </span>
                </div>

                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={activeExperiment.curvePoints}
                      margin={{ top: 10, right: 20, left: 0, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="label" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                      <YAxis
                        tickFormatter={(v) => `${v}%`}
                        tickLine={false}
                        width={46}
                        tick={{ fontSize: 12, fill: "#64748B" }}
                      />
                      <Tooltip formatter={(val) => `${val}%`} />
                      <Legend verticalAlign="bottom" height={34} iconType="line" />
                      <Line
                        type={estimator === "RAW" ? "stepAfter" : "monotone"}
                        dataKey="control"
                        name={activeExperiment.variants[0]?.label ?? "对照组"}
                        stroke="#475569"
                        strokeWidth={2.4}
                        strokeDasharray="6 4"
                        dot={false}
                        isAnimationActive={false}
                      />
                      <Line
                        type={estimator === "RAW" ? "stepAfter" : "monotone"}
                        dataKey="treatmentA"
                        name={activeExperiment.variants[1]?.label ?? "实验组 A"}
                        stroke="#0754AD"
                        strokeWidth={2.4}
                        dot={false}
                        isAnimationActive={false}
                      />
                      {activeExperiment.variants[2] && (
                        <Line
                          type={estimator === "RAW" ? "stepAfter" : "monotone"}
                          dataKey="treatmentB"
                          name={activeExperiment.variants[2].label}
                          stroke="#086B74"
                          strokeWidth={2.4}
                          dot={false}
                          isAnimationActive={false}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-slate-600">观察指标</span>
                    <Select.Root
                      value={metricKey}
                      onValueChange={(v) => setMetricKey(v as ExperimentMetricKey)}
                    >
                      <Select.Trigger className="inline-flex h-8.5 min-w-[200px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-800 hover:border-slate-300 focus:outline-none">
                        <Select.Value />
                        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                      </Select.Trigger>
                      <Select.Portal>
                        <Select.Content
                          position="popper"
                          sideOffset={4}
                          className="z-50 min-w-[210px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                        >
                          <Select.Viewport>
                            {(Object.keys(METRIC_LABELS) as ExperimentMetricKey[]).map((key) => (
                              <Select.Item
                                key={key}
                                value={key}
                                className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                              >
                                <Select.ItemText>{METRIC_LABELS[key].label}</Select.ItemText>
                                <Select.ItemIndicator>
                                  <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                                </Select.ItemIndicator>
                              </Select.Item>
                            ))}
                          </Select.Viewport>
                        </Select.Content>
                      </Select.Portal>
                    </Select.Root>
                  </div>
                </div>

                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendSeries} margin={{ top: 10, right: 20, left: 6, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="bucketLabel" tickLine={false} tick={{ fontSize: 12, fill: "#64748B" }} />
                      <YAxis
                        tickFormatter={formatYAxis}
                        tickLine={false}
                        width={54}
                        tick={{ fontSize: 12, fill: "#64748B" }}
                      />
                      <Tooltip formatter={(val) => formatYAxis(Number(val))} />
                      <Legend verticalAlign="bottom" height={34} iconType="line" />
                      <Line
                        type="monotone"
                        dataKey="control"
                        name={activeExperiment.variants[0]?.label ?? "对照组"}
                        stroke="#475569"
                        strokeWidth={2.2}
                        strokeDasharray="6 4"
                        dot={false}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="treatmentA"
                        name={activeExperiment.variants[1]?.label ?? "实验组 A"}
                        stroke="#0754AD"
                        strokeWidth={2.2}
                        dot={false}
                        isAnimationActive={false}
                      />
                      {activeExperiment.variants[2] && (
                        <Line
                          type="monotone"
                          dataKey="treatmentB"
                          name={activeExperiment.variants[2].label}
                          stroke="#086B74"
                          strokeWidth={2.2}
                          dot={false}
                          isAnimationActive={false}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </SectionCard>

          {/* 03 统计显著性与增量对比表 */}
          <SectionCard
            title="03 · 统计显著性与增量对比"
            subtitle="当前指标各实验组相对于基准对照组的因果提升（Lift）与 95% 置信区间"
            noPadding
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">实验组对比</th>
                    <th className="px-3 py-2.5 text-right font-semibold">实验组指标值</th>
                    <th className="px-3 py-2.5 text-right font-semibold">相对提升 (Lift)</th>
                    <th className="px-3 py-2.5 font-semibold">95% 置信区间</th>
                    <th className="px-3 py-2.5 text-right font-semibold">校正 p 值</th>
                    <th className="px-4 py-2.5 text-right font-semibold">统计信号</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metricComparisons.map((row) => {
                    const isPositiveGood =
                      row.metricKey === "PAYMENT_LATENCY" ||
                      row.metricKey === "MESSAGE_SEND_FAILURE_RATE"
                        ? row.liftValue < 0
                        : row.liftValue > 0;
                    return (
                      <tr key={`${row.metricKey}:${row.variantKey}`} className="hover:bg-[#F7FAFE]">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#1F2329]">{row.variantLabel}</p>
                          <p className="text-slate-400">对比基准：{row.baselineLabel}</p>
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-[#1F2329] tabular-nums">
                          {row.rateText}
                        </td>
                        <td
                          className={`px-3 py-3 text-right font-semibold tabular-nums ${
                            isPositiveGood ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {row.liftText}
                        </td>
                        <td className="px-3 py-3 text-slate-600 tabular-nums">{row.ciText}</td>
                        <td className="px-3 py-3 text-right font-mono text-slate-700 tabular-nums">
                          {row.pValue}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <StatusBadge
                            label={row.ready ? "统计显著" : "样本积累中"}
                            tone={row.ready ? "emerald" : "amber"}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}

      {/* 居中策略组配置详情弹窗（对齐 rivonclaw CustomerServiceExperimentsPage config Modal） */}
      <SimpleModal
        open={configVariant !== null}
        onOpenChange={(open) => {
          if (!open) setConfigVariant(null);
        }}
        size="lg"
        title={configVariant ? `策略配置详情 · ${configVariant.label}` : "策略配置详情"}
        subtitle={
          configVariant
            ? `已分配 ${configVariant.assignedUnits.toLocaleString()} 单 · ${configVariant.actionLabel}`
            : undefined
        }
        headerSlot={
          configVariant ? (
            <StatusBadge label={`流量权重 ${configVariant.weightPct}%`} tone="blue" />
          ) : null
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfigVariant(null)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              关闭
            </button>
            <button
              type="button"
              onClick={() => {
                if (configVariant) {
                  onNotify(`已将「${configVariant.label}」标记为候选全量推线策略`);
                }
                setConfigVariant(null);
              }}
              className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-semibold text-white hover:bg-[#064794]"
            >
              设为候选推线方案
            </button>
          </>
        }
      >
        {configVariant && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] px-4 py-3">
              <div>
                <span className="text-[13px] text-slate-500">
                  {configVariant.role === "CONTROL" ? "基准对照组" : "实验策略组"}
                </span>
                <p className="text-[15px] font-semibold text-[#1F2329]">{configVariant.label}</p>
              </div>
              <div className="text-right tabular-nums">
                <p className="text-[18px] font-semibold text-[#0754AD]">{configVariant.weightPct}%</p>
                <p className="text-[13px] text-slate-500">
                  共 {configVariant.stages.length} 个触达阶段
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              {configVariant.stages.map((st, idx) => (
                <div key={st.stageIndex} className="flex gap-3.5">
                  <div className="flex flex-col items-center pt-1">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0754AD] text-[13px] font-semibold text-white tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {idx < configVariant.stages.length - 1 && (
                      <span className="mt-1.5 w-[2px] flex-1 bg-slate-200" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <strong className="text-[14px] text-[#1F2329]">
                          第 {st.stageIndex} 阶段触达
                        </strong>
                        <StatusBadge
                          label={st.enabled ? "已启用" : "已停用"}
                          tone={st.enabled ? "emerald" : "neutral"}
                        />
                      </div>
                      <span className="text-[13px] font-semibold text-[#086B74] tabular-nums">
                        下单后 {formatDurationLabel(st.delayMinutes)}（{st.delayMinutes} 分钟）
                      </span>
                    </div>
                    <p className="mt-2.5 text-[13px] font-medium text-slate-500">发送话术模板</p>
                    <pre className="mt-1.5 rounded-lg border border-slate-200/80 bg-white p-3 font-sans text-[13px] leading-relaxed whitespace-pre-wrap text-[#1F2329]">
                      {st.template}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
