import { useMemo, useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import * as Select from "@radix-ui/react-select";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Clock,
  FileClock,
  Pencil,
  Play,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import {
  EmptyState,
  KpiStatCard,
  PageHeader,
  SearchInput,
  SectionCard,
  SimpleModal,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox, SegmentedTabs } from "../../components/ui/Controls";
import {
  INITIAL_CRON_TASKS,
  type CronRunStatus,
  type CronRuntimeType,
  type CronTaskItem,
} from "./mockOpsData";

function runStatusMeta(status: CronRunStatus | null): {
  label: string;
  tone: "emerald" | "rose" | "amber" | "blue" | "neutral";
} {
  if (status === "running") return { label: "运行中", tone: "blue" };
  if (status === "ok") return { label: "成功", tone: "emerald" };
  if (status === "error") return { label: "失败", tone: "rose" };
  if (status === "skipped") return { label: "已跳过", tone: "amber" };
  return { label: "从未运行", tone: "neutral" };
}

function deliveryStatusMeta(status: "delivered" | "not_delivered" | "not_requested"): {
  label: string;
  tone: "emerald" | "rose" | "neutral";
} {
  if (status === "delivered") return { label: "已投递", tone: "emerald" };
  if (status === "not_delivered") return { label: "投递失败", tone: "rose" };
  return { label: "仅留档", tone: "neutral" };
}

const CRON_PRESETS = [
  { label: "每天 09:00", expr: "0 9 * * *" },
  { label: "每 2 小时", expr: "0 */2 * * *" },
  { label: "工作日 10:30", expr: "30 10 * * 1-5" },
  { label: "每周一 08:00", expr: "0 8 * * 1" },
];

interface TaskDraftForm {
  name: string;
  description: string;
  runtime: CronRuntimeType;
  payloadKind: "agentTurn" | "systemEvent";
  scheduleExpr: string;
  scheduleReadable: string;
  timezone: string;
  deliveryChannel: string;
  deliveryRecipient: string;
  prompt: string;
  enabled: boolean;
  deleteAfterRun: boolean;
}

const DEFAULT_DRAFT: TaskDraftForm = {
  name: "",
  description: "",
  runtime: "backend_runner",
  payloadKind: "agentTurn",
  scheduleExpr: "0 9 * * *",
  scheduleReadable: "每天 09:00",
  timezone: "Asia/Shanghai",
  deliveryChannel: "飞书机器人",
  deliveryRecipient: "运营核心群",
  prompt: "",
  enabled: true,
  deleteAfterRun: false,
};

export function CronsPageV2({ onNotify, onNavigate }: PageProps) {
  const [tasks, setTasks] = useState<CronTaskItem[]>(INITIAL_CRON_TASKS);
  const [enabledTab, setEnabledTab] = useState<"all" | "enabled" | "disabled">("all");
  const [runtimeFilter, setRuntimeFilter] = useState<"all" | CronRuntimeType>("all");
  const [sortBy, setSortBy] = useState<"nextRun" | "updated" | "name">("nextRun");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [runningId, setRunningId] = useState<string | null>(null);

  // Execution Log Drawer state
  const [historyTaskId, setHistoryTaskId] = useState<string | null>(null);

  // Create / Edit Modal state
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [draft, setDraft] = useState<TaskDraftForm>(DEFAULT_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);

  const tabCounts = useMemo(
    () => ({
      all: tasks.length,
      enabled: tasks.filter((t) => t.enabled).length,
      disabled: tasks.filter((t) => !t.enabled).length,
    }),
    [tasks]
  );

  const visibleTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((item) => {
      if (enabledTab === "enabled" && !item.enabled) return false;
      if (enabledTab === "disabled" && item.enabled) return false;
      if (runtimeFilter !== "all" && item.runtime !== runtimeFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.scheduleExpr.toLowerCase().includes(q) ||
        item.deliveryChannel.toLowerCase().includes(q)
      );
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name, "zh-CN");
      if (sortBy === "updated") return b.updatedAt.localeCompare(a.updatedAt);
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      return a.id.localeCompare(b.id);
    });
  }, [tasks, enabledTab, runtimeFilter, sortBy, searchQuery]);

  const errorTaskCount = tasks.filter((t) => t.lastRunStatus === "error").length;
  const totalRunCount = tasks.reduce((sum, t) => sum + t.runs.length, 0);
  const okRunCount = tasks.reduce(
    (sum, t) => sum + t.runs.filter((r) => r.status === "ok").length,
    0
  );
  const successRate = totalRunCount > 0 ? Math.round((okRunCount / totalRunCount) * 100) : 100;

  const historyTask = useMemo(
    () => tasks.find((t) => t.id === historyTaskId) ?? null,
    [tasks, historyTaskId]
  );

  function handleToggleTask(id: string, next: boolean) {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              enabled: next,
              nextRunRelative: next ? "按计划触发" : "-",
              nextRunExact: next ? "下个调度窗口生效" : "已暂停调度",
              updatedAt: "刚刚",
            }
          : item
      )
    );
    const target = tasks.find((t) => t.id === id);
    onNotify(`${next ? "已启用" : "已停用"}定时任务：${target?.name ?? id}`);
  }

  function handleRunNow(id: string) {
    setRunningId(id);
    setTimeout(() => {
      setTasks((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const newRun = {
            id: `run-${Date.now()}`,
            timestamp: "刚刚 (手动触发)",
            status: "ok" as const,
            durationText: "6.8s",
            deliveryStatus:
              item.deliveryChannel === "仅会话留档"
                ? ("not_requested" as const)
                : ("delivered" as const),
            deliveryTarget: `${item.deliveryChannel} · ${item.deliveryRecipient}`,
            summary: "手动立即执行已完成：已校验最新店铺/指标状态并按规则生成结果摘要。",
          };
          return {
            ...item,
            lastRunStatus: "ok",
            lastRunRelative: "刚刚",
            lastRunExact: "刚刚 (手动触发)",
            runs: [newRun, ...item.runs],
          };
        })
      );
      setRunningId(null);
      const target = tasks.find((t) => t.id === id);
      onNotify(`定时任务「${target?.name ?? id}」执行完成并已记录日志`);
    }, 450);
  }

  function handleDeleteTask(id: string) {
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (historyTaskId === id) setHistoryTaskId(null);
    onNotify(`已删除定时任务：${target?.name ?? id}`);
  }

  function openCreateModal() {
    setEditingTaskId(null);
    setDraft(DEFAULT_DRAFT);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditModal(task: CronTaskItem) {
    setEditingTaskId(task.id);
    setDraft({
      name: task.name,
      description: task.description,
      runtime: task.runtime,
      payloadKind: task.payloadKind,
      scheduleExpr: task.scheduleExpr,
      scheduleReadable: task.scheduleReadable,
      timezone: task.timezone,
      deliveryChannel: task.deliveryChannel,
      deliveryRecipient: task.deliveryRecipient,
      prompt: task.prompt,
      enabled: task.enabled,
      deleteAfterRun: task.deleteAfterRun,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function handleSaveTask() {
    if (!draft.name.trim()) {
      setFormError("请填写任务名称");
      return;
    }
    if (!draft.scheduleExpr.trim()) {
      setFormError("请填写 Cron 调度表达式");
      return;
    }
    if (!draft.prompt.trim()) {
      setFormError("请填写 Agent 执行提示词或巡检指令");
      return;
    }

    if (editingTaskId) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingTaskId
            ? {
                ...item,
                ...draft,
                name: draft.name.trim(),
                description: draft.description.trim(),
                prompt: draft.prompt.trim(),
                updatedAt: "刚刚",
              }
            : item
        )
      );
      onNotify(`已保存定时任务「${draft.name.trim()}」`);
    } else {
      const created: CronTaskItem = {
        id: `cron-${Date.now()}`,
        name: draft.name.trim(),
        description: draft.description.trim() || "自定义自动化巡检与推送任务",
        runtime: draft.runtime,
        payloadKind: draft.payloadKind,
        scheduleExpr: draft.scheduleExpr.trim(),
        scheduleReadable: draft.scheduleReadable || draft.scheduleExpr.trim(),
        timezone: draft.timezone,
        enabled: draft.enabled,
        deleteAfterRun: draft.deleteAfterRun,
        lastRunStatus: null,
        lastRunRelative: "未运行",
        lastRunExact: "待首次调度",
        nextRunRelative: draft.enabled ? "已排入队列" : "-",
        nextRunExact: draft.enabled ? "下个调度窗口生效" : "已暂停调度",
        deliveryChannel: draft.deliveryChannel,
        deliveryRecipient: draft.deliveryRecipient || "默认接收组",
        prompt: draft.prompt.trim(),
        updatedAt: "刚刚",
        runs: [],
      };
      setTasks((prev) => [created, ...prev]);
      onNotify(`已新建定时任务「${created.name}」`);
    }
    setFormOpen(false);
    setEditingTaskId(null);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="定时任务"
        subtitle="管理本地 OpenClaw 与云端 Agent Runner 周期巡检、日报汇总与主动告警"
        actions={
          <>
            <span className="inline-flex h-8.5 items-center gap-2 rounded-lg border border-slate-200/80 bg-[#F7F9FC] px-3 text-[13px] font-medium text-slate-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              调度网关已连接 · 共 <strong className="tabular-nums">{tasks.length}</strong> 项
            </span>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Plus className="h-4 w-4" />
              新建定时任务
            </button>
          </>
        }
      />

      {/* 状态总览 KPI */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatCard
          label="启用中任务"
          value={`${tabCounts.enabled} / ${tasks.length}`}
          delta="云端 + 本地协同"
          tone="blue"
          sublabel="支持按店铺时区自动错峰触发"
        />
        <KpiStatCard
          label="近 7 日历史执行"
          value={`${totalRunCount} 次`}
          delta={`成功率 ${successRate}%`}
          tone="emerald"
          sublabel="结果自动归档至对应会话与通知群"
        />
        <KpiStatCard
          label="最近异常任务"
          value={`${errorTaskCount} 项`}
          delta={errorTaskCount > 0 ? "建议检查接口限流" : "运行全部正常"}
          tone={errorTaskCount > 0 ? "rose" : "teal"}
          sublabel="支持一键重试与失败详情回溯"
        />
        <KpiStatCard
          label="已绑定通知渠道"
          value="3 个通道"
          delta="飞书 / 企微 / 微信"
          tone="teal"
          sublabel="前往消息渠道可管理推送白名单"
        />
      </div>

      {/* 任务主列表 */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="crons-enabled-tabs"
          value={enabledTab}
          onChange={(v) => setEnabledTab(v as "all" | "enabled" | "disabled")}
          tabs={[
            { value: "all", label: "全部任务", count: tabCounts.all },
            { value: "enabled", label: "已启用", count: tabCounts.enabled },
            { value: "disabled", label: "已停用", count: tabCounts.disabled },
          ]}
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="搜索任务名、Cron 或通道"
              />
              <SegmentedTabs
                id="crons-runtime-filter"
                value={runtimeFilter}
                onChange={(v) => setRuntimeFilter(v as "all" | CronRuntimeType)}
                options={[
                  { value: "all", label: "全部引擎" },
                  { value: "backend_runner", label: "云端 Runner" },
                  { value: "local_openclaw", label: "本地 OpenClaw" },
                ]}
              />
              <Select.Root
                value={sortBy}
                onValueChange={(v) => setSortBy(v as "nextRun" | "updated" | "name")}
              >
                <Select.Trigger
                  aria-label="排序方式"
                  className="inline-flex h-8.5 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none"
                >
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content
                    position="popper"
                    sideOffset={6}
                    className="z-50 min-w-[140px] overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1 shadow-xl"
                  >
                    <Select.Viewport>
                      {[
                        { value: "nextRun", label: "按下次运行排序" },
                        { value: "updated", label: "按最近更新排序" },
                        { value: "name", label: "按任务名称排序" },
                      ].map((opt) => (
                        <Select.Item
                          key={opt.value}
                          value={opt.value}
                          className="relative flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-700 outline-none select-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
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
            </div>
          }
        />

        <div className="overflow-x-auto">
          {visibleTasks.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-5 w-5" />}
              title="暂无匹配的定时任务"
              description="可以新建定时巡检任务，让 TK匠 按时汇总日报或监控异常指标。"
              actionLabel="新建定时任务"
              onAction={openCreateModal}
            />
          ) : (
            <table className="w-full min-w-[1060px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-semibold text-slate-600">
                  <th className="w-[290px] px-4 py-2.5 whitespace-nowrap">任务名称与执行引擎</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">调度表达式 / 时区</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">推送渠道</th>
                  <th className="w-[64px] px-3 py-2.5 whitespace-nowrap">启用</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">最近运行</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">下次触发</th>
                  <th className="px-4 py-2.5 text-right whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTasks.map((task) => {
                  const isRunning = runningId === task.id;
                  const lastMeta = runStatusMeta(isRunning ? "running" : task.lastRunStatus);
                  return (
                    <tr key={task.id} className="transition-colors hover:bg-[#F7F9FC]">
                      <td className="max-w-[290px] px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(task)}
                            className="cursor-pointer text-left text-[14px] font-semibold text-[#1F2329] transition-colors hover:text-[#0754AD]"
                          >
                            {task.name}
                          </button>
                          <StatusBadge
                            label={task.runtime === "backend_runner" ? "云端 Runner" : "本地 OpenClaw"}
                            tone={task.runtime === "backend_runner" ? "teal" : "neutral"}
                          />
                        </div>
                        <p className="mt-1 line-clamp-1 text-[13px] text-slate-500">
                          {task.description}
                        </p>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <code className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-[#1F2329]">
                            {task.scheduleExpr}
                          </code>
                          <span className="text-[13px] whitespace-nowrap text-slate-700">
                            {task.scheduleReadable}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[13px] whitespace-nowrap text-slate-500">
                          {task.timezone}
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onNavigate("/connections/channels")}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-left text-[13px] font-medium whitespace-nowrap text-[#1F2329] transition-colors hover:text-[#0754AD]"
                        >
                          <Send className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="whitespace-nowrap">{task.deliveryChannel}</span>
                        </button>
                        <div className="mt-0.5 text-[13px] whitespace-nowrap text-slate-500">
                          {task.deliveryRecipient}
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Switch.Root
                          checked={task.enabled}
                          onCheckedChange={(checked) => handleToggleTask(task.id, checked)}
                          aria-label={`启用任务 ${task.name}`}
                          className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74] focus:outline-none focus:ring-2 focus:ring-[#086B74]/30"
                        >
                          <Switch.Thumb className="block h-4 w-4 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-4" />
                        </Switch.Root>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <StatusBadge label={lastMeta.label} tone={lastMeta.tone} />
                          <span className="shrink-0 text-[13px] whitespace-nowrap text-slate-500">
                            {task.lastRunRelative}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                        <div className="font-medium whitespace-nowrap text-[#1F2329]">
                          {task.nextRunRelative}
                        </div>
                        <div className="text-[13px] whitespace-nowrap text-slate-500">
                          {task.nextRunExact}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex shrink-0 items-center justify-end gap-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() => handleRunNow(task.id)}
                            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium whitespace-nowrap text-[#0754AD] transition-colors hover:border-[#0754AD]/40 hover:bg-[#EBF2FC]"
                          >
                            <Play className="h-3.5 w-3.5 shrink-0" />
                            <span>{isRunning ? "执行中" : "立即运行"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setHistoryTaskId(task.id)}
                            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50"
                          >
                            <FileClock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                            <span>日志</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(task)}
                            aria-label={`编辑 ${task.name}`}
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            aria-label={`删除 ${task.name}`}
                            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </SectionCard>

      {/* 执行日志弹窗 */}
      <SimpleModal
        open={Boolean(historyTask)}
        onOpenChange={(open) => {
          if (!open) setHistoryTaskId(null);
        }}
        title={historyTask ? `执行日志 · ${historyTask.name}` : "执行日志"}
        subtitle={
          historyTask
            ? `${historyTask.scheduleExpr} (${historyTask.timezone}) · 投递至 ${historyTask.deliveryChannel}`
            : undefined
        }
        size="lg"
        footer={
          historyTask ? (
            <>
              <button
                type="button"
                onClick={() => setHistoryTaskId(null)}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                关闭
              </button>
              <button
                type="button"
                disabled={runningId === historyTask.id}
                onClick={() => handleRunNow(historyTask.id)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
              >
                <Play className="h-3.5 w-3.5" />
                {runningId === historyTask.id ? "执行中..." : "立即运行一次"}
              </button>
            </>
          ) : undefined
        }
      >
        {historyTask && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
              <div className="text-[13px] font-semibold text-slate-700">Agent 执行指令</div>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{historyTask.prompt}</p>
            </div>

            {historyTask.runs.length === 0 ? (
              <EmptyState
                title="尚无执行记录"
                description="该任务还未触发过运行，可以点击右下角按钮立即手动验证一次。"
              />
            ) : (
              <div className="space-y-3">
                {historyTask.runs.map((run) => {
                  const statusInfo = runStatusMeta(run.status);
                  const deliveryInfo = deliveryStatusMeta(run.deliveryStatus);
                  return (
                    <div
                      key={run.id}
                      className="rounded-xl border border-slate-200/80 bg-white p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <StatusBadge label={statusInfo.label} tone={statusInfo.tone} />
                          <span className="text-[13px] font-semibold text-[#1F2329] tabular-nums">
                            {run.timestamp}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[13px] text-slate-500 tabular-nums">
                          <span>耗时 {run.durationText}</span>
                          <StatusBadge label={deliveryInfo.label} tone={deliveryInfo.tone} />
                        </div>
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-slate-700">{run.summary}</p>
                      <div className="mt-1.5 text-[13px] text-slate-500">
                        投递目标：{run.deliveryTarget}
                      </div>
                      {run.errorDetail && (
                        <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                          <code className="break-all text-[13px]">{run.errorDetail}</code>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </SimpleModal>

      {/* 新建 / 编辑定时任务弹窗 */}
      <SimpleModal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editingTaskId ? "编辑定时任务" : "新建定时任务"}
        subtitle="配置周期触发规则、执行提示词与消息投递通道"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveTask}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              {editingTaskId ? "保存修改" : "创建定时任务"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
              {formError && (
                <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[13px] font-semibold text-[#1F2329]">
                    任务名称 <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="例如：每日晚 8 点美区库存与差评速报"
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#1F2329]">执行引擎</label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {[
                      { id: "backend_runner" as const, label: "云端 Runner" },
                      { id: "local_openclaw" as const, label: "本地 OpenClaw" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, runtime: item.id }))}
                        className={`h-9 cursor-pointer rounded-lg border text-[13px] font-medium transition-colors ${
                          draft.runtime === item.id
                            ? "border-[#0754AD] bg-[#EBF2FC] text-[#0754AD]"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#1F2329]">任务描述</label>
                  <input
                    type="text"
                    value={draft.description}
                    onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                    placeholder="简述业务用途与覆盖店铺"
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#1F2329]">触发周期与 Cron 表达式</span>
                  <div className="flex flex-wrap gap-1.5">
                    {CRON_PRESETS.map((preset) => (
                      <button
                        key={preset.expr}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            scheduleExpr: preset.expr,
                            scheduleReadable: preset.label,
                          }))
                        }
                        className={`cursor-pointer rounded-md px-2 py-0.5 text-[13px] font-medium transition-colors ${
                          draft.scheduleExpr === preset.expr
                            ? "bg-[#0754AD] text-white"
                            : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] text-slate-600">Cron 表达式 (5位)</label>
                    <input
                      type="text"
                      value={draft.scheduleExpr}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          scheduleExpr: e.target.value,
                          scheduleReadable: e.target.value,
                        }))
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] text-slate-600">执行时区</label>
                    <select
                      value={draft.timezone}
                      onChange={(e) => setDraft((d) => ({ ...d, timezone: e.target.value }))}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                    >
                      <option value="Asia/Shanghai">Asia/Shanghai (北京时间)</option>
                      <option value="America/Los_Angeles">America/Los_Angeles (美西时间)</option>
                      <option value="Europe/London">Europe/London (英国时间)</option>
                      <option value="Europe/Berlin">Europe/Berlin (德国时间)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[13px] font-semibold text-[#1F2329]">结果投递通道</label>
                  <select
                    value={draft.deliveryChannel}
                    onChange={(e) => setDraft((d) => ({ ...d, deliveryChannel: e.target.value }))}
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                  >
                    <option value="飞书机器人">飞书机器人</option>
                    <option value="企业微信">企业微信</option>
                    <option value="微信小助理">微信小助理</option>
                    <option value="仅会话留档">仅会话留档</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#1F2329]">目标群聊 / 接收人</label>
                  <input
                    type="text"
                    value={draft.deliveryRecipient}
                    onChange={(e) => setDraft((d) => ({ ...d, deliveryRecipient: e.target.value }))}
                    placeholder="例如：运营核心群"
                    className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">
                  Agent 执行提示词 <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={draft.prompt}
                  onChange={(e) => setDraft((d) => ({ ...d, prompt: e.target.value }))}
                  placeholder="明确需要查询的店铺指标、阈值判断逻辑及期望输出格式..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3 text-[13px] leading-relaxed text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-slate-700">
                  <NiceCheckbox
                    checked={draft.enabled}
                    onCheckedChange={(checked) => setDraft((d) => ({ ...d, enabled: checked }))}
                    ariaLabel="保存后立即启用"
                  />
                  保存后立即启用调度
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-slate-700">
                  <NiceCheckbox
                    checked={draft.deleteAfterRun}
                    onCheckedChange={(checked) =>
                      setDraft((d) => ({ ...d, deleteAfterRun: checked }))
                    }
                    ariaLabel="仅执行一次后自动删除"
                  />
                  单次任务（运行后自动移除）
                </label>
              </div>
        </div>
      </SimpleModal>
    </div>
  );
}
