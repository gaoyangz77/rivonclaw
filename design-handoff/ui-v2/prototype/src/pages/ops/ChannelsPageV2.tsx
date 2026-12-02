import { useMemo, useState } from "react";
import * as Select from "@radix-ui/react-select";
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Settings2,
  ShieldCheck,
  Users,
  Webhook,
} from "lucide-react";
import {
  EmptyState,
  KpiStatCard,
  PageHeader,
  SectionCard,
  SimpleModal,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox } from "../../components/ui/Controls";
import {
  INITIAL_CHANNEL_ACCOUNTS,
  type ChannelAccountItem,
  type ChannelHealthState,
  type ChannelPlatform,
  type DmPolicyType,
} from "./mockOpsData";

const ALL_NOTIFICATION_SCOPES = [
  "差评升级告警",
  "每日经营日报",
  "广告 ROAS 告警",
  "库存预警",
  "达人寄样催播",
  "大额退款审批",
  "定时任务摘要",
];

function healthMeta(health: ChannelHealthState): {
  label: string;
  tone: "emerald" | "amber" | "rose";
} {
  if (health === "running") return { label: "运行中", tone: "emerald" };
  if (health === "warning") return { label: "待激活", tone: "amber" };
  return { label: "连接异常", tone: "rose" };
}

function dmPolicyLabel(policy: DmPolicyType): string {
  if (policy === "approval") return "需人工审批";
  if (policy === "allowlist") return "仅白名单";
  return "开放接收";
}

function platformAccent(platform: ChannelPlatform): {
  bg: string;
  text: string;
  icon: typeof Bot;
} {
  if (platform === "feishu") return { bg: "bg-[#EBF2FC]", text: "text-[#0754AD]", icon: Bot };
  if (platform === "wecom") return { bg: "bg-[#E6F4F5]", text: "text-[#086B74]", icon: Users };
  if (platform === "wechat") return { bg: "bg-emerald-50", text: "text-emerald-700", icon: MessageSquare };
  return { bg: "bg-slate-100", text: "text-slate-700", icon: Webhook };
}

export function ChannelsPageV2({ onNotify, onNavigate }: PageProps) {
  const [channels, setChannels] = useState<ChannelAccountItem[]>(INITIAL_CHANNEL_ACCOUNTS);
  const [newChannelType, setNewChannelType] = useState<ChannelPlatform>("feishu");
  const [refreshing, setRefreshing] = useState(false);
  const [recipientTab, setRecipientTab] = useState<string>("all");
  const [testingChannelId, setTestingChannelId] = useState<string | null>(null);

  // Config & Test-Push Drawer state
  const [configChannelId, setConfigChannelId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState<string>("");
  const [draftEndpoint, setDraftEndpoint] = useState<string>("");
  const [draftPolicy, setDraftPolicy] = useState<DmPolicyType>("approval");
  const [draftScopes, setDraftScopes] = useState<string[]>([]);
  const [testPayloadText, setTestPayloadText] = useState<string>(
    "【TK匠 连通性测试】消息渠道推送链路正常，可接收差评、库存与日报提醒。"
  );
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    latencyMs: number;
    message: string;
    timestamp: string;
  } | null>(null);

  const stats = useMemo(() => {
    const healthyCount = channels.filter((c) => c.health === "running").length;
    const totalMessages = channels.reduce((sum, c) => sum + c.messages24h, 0);
    const pendingCount = channels.reduce((sum, c) => sum + c.pendingRequests.length, 0);
    const avgRate =
      channels.length > 0
        ? channels.reduce((sum, c) => sum + c.deliveryRate24h, 0) / channels.length
        : 100;
    return { healthyCount, totalMessages, pendingCount, avgRate };
  }, [channels]);

  const activeConfigChannel = useMemo(
    () => channels.find((c) => c.id === configChannelId) ?? null,
    [channels, configChannelId]
  );

  const visiblePending = useMemo(() => {
    return channels
      .filter((c) => recipientTab === "all" || c.id === recipientTab)
      .flatMap((c) =>
        c.pendingRequests.map((req) => ({
          channelId: c.id,
          channelName: c.accountName,
          platformLabel: c.platformLabel,
          ...req,
        }))
      );
  }, [channels, recipientTab]);

  const visibleAllowlist = useMemo(() => {
    return channels
      .filter((c) => recipientTab === "all" || c.id === recipientTab)
      .flatMap((c) =>
        c.allowlist.map((rec) => ({
          channelId: c.id,
          channelName: c.accountName,
          platformLabel: c.platformLabel,
          ...rec,
        }))
      );
  }, [channels, recipientTab]);

  function openConfigDrawer(ch: ChannelAccountItem) {
    setConfigChannelId(ch.id);
    setDraftName(ch.accountName);
    setDraftEndpoint(ch.endpointOrAppId);
    setDraftPolicy(ch.dmPolicy);
    setDraftScopes(ch.subscribedScopes);
    setTestResult(null);
  }

  function handleQuickTestPush(ch: ChannelAccountItem) {
    setTestingChannelId(ch.id);
    setTimeout(() => {
      setTestingChannelId(null);
      if (ch.health === "offline") {
        onNotify(`渠道「${ch.accountName}」测试推送返回 HTTP 401，请打开配置检查签名密钥`);
      } else {
        onNotify(`已向「${ch.accountName}」发送测试消息，投递成功 (138ms)`);
      }
    }, 400);
  }

  function handleDrawerTestPush() {
    if (!activeConfigChannel) return;
    const isOffline = activeConfigChannel.health === "offline";
    const latencyMs = isOffline ? 312 : 124 + Math.floor(Math.random() * 60);
    setTestResult({
      ok: !isOffline,
      latencyMs,
      timestamp: "刚刚",
      message: isOffline
        ? "HTTP 401 Unauthorized · 签名校验未通过，建议核对 Webhook Signing Secret 并保存重试"
        : `HTTP 200 OK · 已投递至 ${activeConfigChannel.platformLabel}，回执 ID: msg_${Date.now().toString().slice(-6)}`,
    });
    onNotify(isOffline ? "测试推送失败：请检查 Webhook 密钥" : "测试消息已成功投递");
  }

  function handleSaveConfig() {
    if (!activeConfigChannel) return;
    setChannels((prev) =>
      prev.map((c) =>
        c.id === activeConfigChannel.id
          ? {
              ...c,
              accountName: draftName.trim() || c.accountName,
              endpointOrAppId: draftEndpoint.trim() || c.endpointOrAppId,
              dmPolicy: draftPolicy,
              subscribedScopes: draftScopes,
              health: c.health === "offline" ? "running" : c.health,
              statusNote:
                c.health === "offline"
                  ? "配置已更新并重新通过签名校验，通道恢复正常"
                  : c.statusNote,
              deliveryRate24h: c.health === "offline" ? 99.0 : c.deliveryRate24h,
            }
          : c
      )
    );
    setConfigChannelId(null);
    onNotify(`已保存渠道「${draftName.trim() || activeConfigChannel.accountName}」配置`);
  }

  function handleApprovePairing(channelId: string, code: string) {
    setChannels((prev) =>
      prev.map((c) => {
        if (c.id !== channelId) return c;
        const target = c.pendingRequests.find((r) => r.code === code);
        if (!target) return c;
        return {
          ...c,
          pendingRequests: c.pendingRequests.filter((r) => r.code !== code),
          allowlist: [
            {
              id: `rec-${Date.now()}`,
              userId: target.userId,
              alias: target.displayName,
              isOwner: false,
              addedAt: "刚刚",
            },
            ...c.allowlist,
          ],
        };
      })
    );
    onNotify(`已批准配对申请 ${code}，联系人已加入推送白名单`);
  }

  function handleRejectPairing(channelId: string, code: string) {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === channelId
          ? { ...c, pendingRequests: c.pendingRequests.filter((r) => r.code !== code) }
          : c
      )
    );
    onNotify(`已忽略配对请求 ${code}`);
  }

  function handleToggleOwner(channelId: string, recipientId: string, isOwner: boolean) {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === channelId
          ? {
              ...c,
              allowlist: c.allowlist.map((r) => (r.id === recipientId ? { ...r, isOwner } : r)),
            }
          : c
      )
    );
    onNotify(`已更新接收人权限为：${isOwner ? "管理员" : "普通成员"}`);
  }

  function handleRemoveRecipient(channelId: string, recipientId: string) {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === channelId
          ? { ...c, allowlist: c.allowlist.filter((r) => r.id !== recipientId) }
          : c
      )
    );
    onNotify("已从白名单移除该接收人");
  }

  function handleAddChannel() {
    const labels: Record<ChannelPlatform, string> = {
      feishu: "飞书机器人扫码创建",
      wecom: "企业微信自建应用接入",
      wechat: "个人微信小助理扫码登录",
      webhook: "自定义 Webhook 签名通道",
    };
    onNotify(`已启动「${labels[newChannelType]}」配置向导`);
  }

  function handleRefreshStatus() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已完成全部消息渠道连通性与健康状态探测");
    }, 360);
  }

  function toggleScope(scope: string, checked: boolean) {
    setDraftScopes((prev) =>
      checked ? [...new Set([...prev, scope])] : prev.filter((s) => s !== scope)
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="消息渠道"
        subtitle="连接飞书、企业微信、微信小助理与 Webhook，接收经营日报、差评预警与审批通知"
        filters={
          <Select.Root
            value={newChannelType}
            onValueChange={(v) => setNewChannelType(v as ChannelPlatform)}
          >
            <Select.Trigger
              aria-label="选择要接入的消息渠道"
              className="inline-flex h-8.5 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus:outline-none"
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
                className="z-50 min-w-[200px] overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl"
              >
                <Select.Viewport>
                  {[
                    { value: "feishu", label: "飞书机器人（推荐扫码）" },
                    { value: "wecom", label: "企业微信自建应用" },
                    { value: "wechat", label: "个人微信小助理" },
                    { value: "webhook", label: "自定义 Webhook" },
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
        }
        actions={
          <>
            <button
              type="button"
              onClick={handleAddChannel}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Plus className="h-4 w-4" />
              接入渠道
            </button>
            <button
              type="button"
              disabled={refreshing}
              onClick={handleRefreshStatus}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : "text-slate-500"}`} />
              {refreshing ? "探测中" : "刷新状态"}
            </button>
          </>
        }
      />

      {/* 渠道健康指标 */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatCard
          label="健康在线渠道"
          value={`${stats.healthyCount} / ${channels.length}`}
          delta={stats.healthyCount === channels.length ? "全部健康" : "含待排查通道"}
          tone={stats.healthyCount === channels.length ? "emerald" : "amber"}
          sublabel="涵盖云端事件订阅与本地网关通道"
        />
        <KpiStatCard
          label="近 24h 推送消息"
          value={`${stats.totalMessages} 条`}
          delta="含日报与告警"
          tone="blue"
          sublabel="支持卡片按钮交互与一键跳转"
        />
        <KpiStatCard
          label="平均投递成功率"
          value={`${stats.avgRate.toFixed(1)}%`}
          delta="飞书 99.6%"
          tone="teal"
          sublabel="失败消息支持签名校验与手动重试"
        />
        <KpiStatCard
          label="待审批配对请求"
          value={`${stats.pendingCount} 条`}
          delta={stats.pendingCount > 0 ? "等待管理员确认" : "已全部清空"}
          tone={stats.pendingCount > 0 ? "amber" : "emerald"}
          sublabel="审批通过后自动加入白名单"
        />
      </div>

      {/* 渠道卡片网格 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {channels.map((ch) => {
          const hMeta = healthMeta(ch.health);
          const accent = platformAccent(ch.platform);
          const Icon = accent.icon;
          const isTesting = testingChannelId === ch.id;

          return (
            <section
              key={ch.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent.bg} ${accent.text}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-[15px] font-semibold text-[#1F2329]">
                          {ch.accountName}
                        </h2>
                        <StatusBadge label={ch.runtimeScope} tone="neutral" />
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
                        <span>{ch.platformLabel}</span>
                        <span>·</span>
                        <code className="truncate text-[13px] text-slate-600">{ch.accountId}</code>
                      </div>
                    </div>
                  </div>
                  <StatusBadge label={hMeta.label} tone={hMeta.tone} />
                </div>

                {/* 状态提示条 */}
                <div
                  className={`mt-3 flex items-start gap-2 rounded-lg px-3 py-2 text-[13px] ${
                    ch.health === "running"
                      ? "bg-[#F7F9FC] text-slate-600"
                      : ch.health === "warning"
                      ? "border border-amber-200 bg-amber-50 text-amber-900"
                      : "border border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {ch.health === "running" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        ch.health === "warning" ? "text-amber-600" : "text-rose-600"
                      }`}
                    />
                  )}
                  <span>{ch.statusNote}</span>
                </div>

                {/* 核心运行指标 */}
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-100 bg-[#F7F9FC]/60 px-3 py-2.5 text-[13px]">
                  <div>
                    <div className="text-slate-500">私聊权限策略</div>
                    <div className="mt-0.5 font-semibold text-[#1F2329]">
                      {dmPolicyLabel(ch.dmPolicy)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">24h 投递 / 成功率</div>
                    <div className="mt-0.5 font-semibold text-[#1F2329] tabular-nums">
                      {ch.messages24h} 条 · {ch.deliveryRate24h}%
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">最近推送</div>
                    <div className="mt-0.5 font-medium text-slate-700 tabular-nums">
                      {ch.lastOutboundAt}
                    </div>
                  </div>
                </div>

                {/* 订阅范围 */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {ch.subscribedScopes.map((scope) => (
                    <span
                      key={scope}
                      className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[13px] text-slate-600"
                    >
                      {scope}
                    </span>
                  ))}
                  {ch.pendingRequests.length > 0 && (
                    <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[13px] font-semibold text-amber-800">
                      {ch.pendingRequests.length} 条待审批
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[13px] text-slate-500 tabular-nums">
                  白名单 {ch.allowlist.length} 个接收人
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isTesting}
                    onClick={() => handleQuickTestPush(ch)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-[#086B74]/40 hover:bg-[#E6F4F5] hover:text-[#086B74]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {isTesting ? "发送中" : "测试推送"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openConfigDrawer(ch)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#EBF2FC] px-3 text-[13px] font-medium text-[#0754AD] transition-colors hover:bg-[#DCE9FB]"
                  >
                    <Settings2 className="h-3.5 w-3.5" />
                    配置与测试
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* 配对审批与接收人白名单管理 */}
      <SectionCard
        title="配对审批与推送白名单"
        subtitle="审批新员工或群聊绑定请求，配置管理员权限与备注别名"
        noPadding
        actions={
          <button
            type="button"
            onClick={() => onNavigate("/automation/crons")}
            className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            管理关联定时推送任务
          </button>
        }
      >
        <UnderlineTabs
          id="channels-recipient-tabs"
          value={recipientTab}
          onChange={setRecipientTab}
          tabs={[
            {
              value: "all",
              label: "全部渠道",
              count: stats.pendingCount + channels.reduce((s, c) => s + c.allowlist.length, 0),
            },
            ...channels.map((c) => ({
              value: c.id,
              label: c.platformLabel,
              count: c.pendingRequests.length + c.allowlist.length,
              highlight: c.pendingRequests.length > 0,
            })),
          ]}
        />

        <div className="space-y-4 p-4">
          {visiblePending.length > 0 && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5">
              <div className="mb-2.5 flex items-center gap-2 text-[14px] font-semibold text-amber-900">
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                待审批配对申请 ({visiblePending.length})
              </div>
              <div className="space-y-2">
                {visiblePending.map((req) => (
                  <div
                    key={`${req.channelId}-${req.code}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200/70 bg-white px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[13px]">
                        <code className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-900 tabular-nums">
                          {req.code}
                        </code>
                        <span className="font-semibold text-[#1F2329]">{req.displayName}</span>
                        <StatusBadge label={req.platformLabel} tone="neutral" />
                        <span className="text-slate-500 tabular-nums">{req.requestedAt}</span>
                      </div>
                      <p className="mt-1 text-[13px] text-slate-600">{req.previewText}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRejectPairing(req.channelId, req.code)}
                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50"
                      >
                        忽略
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApprovePairing(req.channelId, req.code)}
                        className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                      >
                        批准加入
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {visibleAllowlist.length === 0 ? (
            <EmptyState
              title="当前渠道暂无白名单接收人"
              description="当团队成员向机器人发送绑定口令后，可在此一键审批并授权。"
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200/80">
              <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-semibold text-slate-600">
                    <th className="px-4 py-2.5">接收人 / 群聊名称</th>
                    <th className="px-3 py-2.5">所属渠道</th>
                    <th className="px-3 py-2.5">平台标识 ID</th>
                    <th className="px-3 py-2.5">角色权限</th>
                    <th className="px-3 py-2.5">加入日期</th>
                    <th className="px-4 py-2.5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {visibleAllowlist.map((rec) => (
                    <tr key={rec.id} className="transition-colors hover:bg-[#F7F9FC]">
                      <td className="px-4 py-2.5 font-semibold text-[#1F2329]">{rec.alias}</td>
                      <td className="px-3 py-2.5">
                        <StatusBadge label={rec.platformLabel} tone="neutral" />
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-600 tabular-nums">
                          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px]">
                            {rec.userId}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              if (navigator.clipboard?.writeText) {
                                navigator.clipboard.writeText(rec.userId).catch(() => undefined);
                              }
                              onNotify(`已复制接收人 ID：${rec.userId}`);
                            }}
                            aria-label={`复制 ${rec.userId}`}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                          <button
                            type="button"
                            onClick={() => handleToggleOwner(rec.channelId, rec.id, true)}
                            className={`cursor-pointer rounded-md px-2.5 py-1 text-[13px] font-medium transition-colors ${
                              rec.isOwner
                                ? "bg-white text-[#0754AD] shadow-2xs"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            管理员
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleOwner(rec.channelId, rec.id, false)}
                            className={`cursor-pointer rounded-md px-2.5 py-1 text-[13px] font-medium transition-colors ${
                              !rec.isOwner
                                ? "bg-white text-[#1F2329] shadow-2xs"
                                : "text-slate-500 hover:text-slate-800"
                            }`}
                          >
                            成员
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 tabular-nums">{rec.addedAt}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveRecipient(rec.channelId, rec.id)}
                          className="inline-flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-[13px] font-medium text-rose-600 transition-colors hover:bg-rose-50"
                        >
                          移除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SectionCard>

      {/* 配置与测试推送弹窗 */}
      <SimpleModal
        open={Boolean(activeConfigChannel)}
        onOpenChange={(open) => {
          if (!open) setConfigChannelId(null);
        }}
        title={activeConfigChannel ? `渠道配置 · ${activeConfigChannel.platformLabel}` : "渠道配置"}
        subtitle={activeConfigChannel ? `${activeConfigChannel.accountName} (${activeConfigChannel.runtimeScope})` : undefined}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfigChannelId(null)}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveConfig}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              保存配置并生效
            </button>
          </>
        }
      >
        {activeConfigChannel && (
          <div className="space-y-4">
            <div className="space-y-3">
              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">渠道显示名称</label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">
                  {activeConfigChannel.platform === "webhook"
                    ? "Webhook 回调地址 (HTTPS)"
                    : "App ID / 机器人标识"}
                </label>
                <input
                  type="text"
                  value={draftEndpoint}
                  onChange={(e) => setDraftEndpoint(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">签名凭证（脱敏）</label>
                <div className="mt-1.5 flex items-center justify-between rounded-lg border border-slate-200 bg-[#F7F9FC] px-3 py-2 text-[13px]">
                  <code className="text-slate-700">{activeConfigChannel.secretMasked}</code>
                  <button
                    type="button"
                    onClick={() => onNotify("已触发密钥轮换向导，旧密钥将在 10 分钟后失效")}
                    className="cursor-pointer text-[13px] font-medium text-[#0754AD] hover:underline"
                  >
                    轮换密钥
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">私聊与配对访问策略</label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: "approval", label: "需人工审批" },
                      { value: "allowlist", label: "仅白名单" },
                      { value: "open", label: "开放接收" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDraftPolicy(opt.value)}
                      className={`h-9 cursor-pointer rounded-lg border text-[13px] font-medium transition-colors ${
                        draftPolicy === opt.value
                          ? "border-[#0754AD] bg-[#EBF2FC] text-[#0754AD]"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">订阅推送业务事件</label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {ALL_NOTIFICATION_SCOPES.map((scope) => {
                    const checked = draftScopes.includes(scope);
                    return (
                      <label
                        key={scope}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 text-[13px] text-slate-700 transition-colors hover:bg-[#F7F9FC]"
                      >
                        <NiceCheckbox
                          checked={checked}
                          onCheckedChange={(v) => toggleScope(scope, v)}
                          ariaLabel={`订阅 ${scope}`}
                        />
                        <span>{scope}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 实时测试推送面板 */}
            <div className="rounded-xl border border-[#086B74]/20 bg-[#E6F4F5]/55 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#086B74]">实时连通性测试推送</span>
                <StatusBadge
                  label={healthMeta(activeConfigChannel.health).label}
                  tone={healthMeta(activeConfigChannel.health).tone}
                />
              </div>
              <textarea
                rows={2}
                value={testPayloadText}
                onChange={(e) => setTestPayloadText(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-[13px] text-[#1F2329] focus:border-[#086B74] focus:outline-none"
              />
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[13px] text-slate-500">
                  将立即向当前渠道发送一条测试卡片消息
                </span>
                <button
                  type="button"
                  onClick={handleDrawerTestPush}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#086B74] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#065860]"
                >
                  <Send className="h-3.5 w-3.5" />
                  发送测试消息
                </button>
              </div>

              {testResult && (
                <div
                  className={`mt-2.5 rounded-lg border px-3 py-2 text-[13px] tabular-nums ${
                    testResult.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  <div className="font-semibold">
                    {testResult.ok ? "推送成功" : "推送失败"} · 延迟 {testResult.latencyMs}ms · {testResult.timestamp}
                  </div>
                  <div className="mt-0.5 text-[13px]">{testResult.message}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
