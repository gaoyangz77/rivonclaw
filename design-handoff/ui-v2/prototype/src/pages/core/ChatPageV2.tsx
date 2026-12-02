import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import {
  Archive,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Edit3,
  MessageSquarePlus,
  Paperclip,
  Pin,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import {
  EmptyState,
  SearchInput,
  StatusBadge,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { SegmentedTabs, ShopSelect } from "../../components/ui/Controls";
import {
  INITIAL_CHAT_EXAMPLES,
  INITIAL_CHAT_SESSIONS,
  RUN_PROFILES,
  type ChatChannelType,
  type ChatMessage,
  type ChatQuickExample,
  type ChatSession,
} from "./coreData";

const CHANNEL_BADGE_MAP: Record<ChatChannelType, { label: string; tone: "neutral" | "blue" | "teal" }> = {
  desktop: { label: "桌面会话", tone: "neutral" },
  feishu: { label: "飞书同步", tone: "blue" },
  wecom: { label: "企微同步", tone: "teal" },
};

const THINKING_OPTIONS: Array<{ value: ChatSession["thinkingLevel"]; label: string }> = [
  { value: "none", label: "思考：关闭" },
  { value: "low", label: "思考：低" },
  { value: "medium", label: "思考：中" },
  { value: "high", label: "思考：高" },
];

function formatTokenShort(tokens: number): string {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`;
  return String(tokens);
}

export function ChatPageV2({ onNotify, onNavigate }: PageProps) {
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_CHAT_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>(INITIAL_CHAT_SESSIONS[0].id);
  const [sessionFilter, setSessionFilter] = useState<"active" | "archived">("active");
  const [sessionSearch, setSessionSearch] = useState<string>("");
  const [examplesExpanded, setExamplesExpanded] = useState<boolean>(true);
  const [examples, setExamples] = useState<ChatQuickExample[]>(INITIAL_CHAT_EXAMPLES);
  const [composerText, setComposerText] = useState<string>("");
  const [isResponding, setIsResponding] = useState<boolean>(false);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [pendingAttachments, setPendingAttachments] = useState<string[]>([]);

  // Dialogs
  const [resetDialogOpen, setResetDialogOpen] = useState<boolean>(false);
  const [renamingSession, setRenamingSession] = useState<{ id: string; title: string } | null>(null);
  const [editingExample, setEditingExample] = useState<{ key: string; prompt: string } | null>(null);

  const streamEndRef = useRef<HTMLDivElement | null>(null);

  const visibleSessions = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    return sessions
      .filter((s) => (sessionFilter === "archived" ? s.archived : !s.archived))
      .filter((s) => !q || s.title.toLowerCase().includes(q) || s.shopScope.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [sessions, sessionFilter, sessionSearch]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? visibleSessions[0] ?? sessions[0] ?? null,
    [sessions, activeSessionId, visibleSessions]
  );

  const activeCounts = useMemo(
    () => ({
      active: sessions.filter((s) => !s.archived).length,
      archived: sessions.filter((s) => s.archived).length,
    }),
    [sessions]
  );

  function updateSession(id: string, updater: (prev: ChatSession) => ChatSession) {
    setSessions((prev) => prev.map((s) => (s.id === id ? updater(s) : s)));
  }

  function handleNewChat() {
    const newId = `sess_${Date.now()}`;
    const nowTime = new Date().toTimeString().slice(0, 5);
    const created: ChatSession = {
      id: newId,
      title: "新运营协作对话",
      pinned: false,
      archived: false,
      channel: "desktop",
      shopScope: "all",
      updatedAt: nowTime,
      thinkingLevel: "medium",
      runProfileId: "ecommerce_copilot",
      totalTokens: 0,
      contextWindow: 128000,
      messages: [],
    };
    setSessions((prev) => [created, ...prev]);
    setSessionFilter("active");
    setActiveSessionId(newId);
    setExamplesExpanded(true);
    onNotify("已新建本地运营对话");
  }

  function handleTogglePin(id: string) {
    const target = sessions.find((s) => s.id === id);
    if (!target) return;
    updateSession(id, (s) => ({ ...s, pinned: !s.pinned }));
    onNotify(target.pinned ? "已取消会话置顶" : "已置顶该会话");
  }

  function handleToggleArchive(id: string) {
    const target = sessions.find((s) => s.id === id);
    if (!target) return;
    updateSession(id, (s) => ({ ...s, archived: !s.archived, pinned: false }));
    onNotify(target.archived ? "已恢复会话至进行中" : "已归档该会话");
  }

  function handleDeleteSession(id: string) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      const next = sessions.find((s) => s.id !== id);
      if (next) setActiveSessionId(next.id);
    }
    onNotify("已删除该会话记录");
  }

  function handleSendMessage(overrideText?: string) {
    if (!activeSession || isResponding) return;
    const raw = (overrideText ?? composerText).trim();
    if (!raw) return;

    const nowTime = new Date().toTimeString().slice(0, 5);
    const attachmentNote =
      pendingAttachments.length > 0 ? `\n[附件：${pendingAttachments.join("、")}]` : "";
    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: "user",
      timestamp: nowTime,
      content: `${raw}${attachmentNote}`,
    };

    const sessionId = activeSession.id;
    const nextTitle =
      activeSession.messages.length === 0 ? raw.slice(0, 18) : activeSession.title;

    updateSession(sessionId, (s) => ({
      ...s,
      title: nextTitle,
      updatedAt: nowTime,
      unread: false,
      totalTokens: s.totalTokens + 420,
      messages: [...s.messages, userMsg],
    }));

    setComposerText("");
    setPendingAttachments([]);
    setIsResponding(true);

    setTimeout(() => {
      const shopLabel = activeSession.shopScope === "all" ? "全部 6 家授权店铺" : activeSession.shopScope;
      const isReport = raw.includes("简报") || raw.includes("飞书");
      const isKnowledge = raw.includes("知识") || raw.includes("FAQ") || raw.includes("尺码");
      const replyMsg: ChatMessage = {
        id: `msg_a_${Date.now()}`,
        role: "assistant",
        timestamp: new Date().toTimeString().slice(0, 5),
        content: isReport
          ? `【今日 TK匠 多店巡检简报】\n范围：${shopLabel}\n1. 整体表现：AI 客服自动解决率 88.4%，今日已处理 214 通买家会话。\n2. 待人工拍板：Brightloom US 破损退款升级 1 笔（$134.97）；Lumen Home DE DHL 退件待放款 1 笔（€24.98，已超时 40 分钟）。\n3. 风险提醒：Kova Living US 授权令牌已过期，需今日续期；英国站无线台灯可售天数余 9 天。`
          : isKnowledge
          ? `已结合「${shopLabel}」商品知识库与近 14 天买家咨询记录，为你补全可直接同步给 AI 客服与达人建联的 FAQ 条目：\n\n• 承重与尺码说明：11.5 英寸托盘单层实测承重 12 lbs，可放 8 瓶常规玻璃酱料瓶；2 件组建议分别摆放台面与冰箱，不建议叠放承重。\n• 清洗建议：透明 PET 材质请使用温水手洗，勿放入 60°C 以上高温洗碗机。\n\n你可以点击下方按钮直接前往商品知识库保存并同步。`
          : `已围绕「${shopLabel}」调用多店数据工具完成核查：\n\n1. 核心数据状态：当前 4 家主力店平均 SPS 为 4.62（美区 4.78 / 英区 4.71 / 德区 4.34），整体健康。\n2. 优先行动建议：建议优先处理 Lumen Home DE 超时退件核验以稳住 OTDR 与 IM DSAT，随后在店铺管理页完成 Kova Living US 续授权。\n3. 自动化同步：AI 客服与达人建联规则均正常运行中。`,
        toolCalls: [
          {
            id: `tc_live_${Date.now()}`,
            toolName: isKnowledge ? "knowledge.search_and_draft" : "workspace.diagnose_shops",
            label: isKnowledge ? "检索商品知识库与退货归因" : "聚合店铺实时指标与工单",
            status: "done",
            durationMs: 360,
            summary: `已基于 ${shopLabel} 返回结构化诊断结果`,
            paramsPreview: `{ "shopScope": "${activeSession.shopScope}", "profile": "${activeSession.runProfileId}" }`,
            outputPreview: '{ "status": "ok", "matchedRecords": 14, "confidence": 0.96 }',
            navigatePath: isKnowledge ? "/commerce/product-knowledge" : "/commerce/shop-analytics",
            navigateLabel: isKnowledge ? "前往商品知识库" : "查看店铺分析",
          },
        ],
      };

      updateSession(sessionId, (s) => ({
        ...s,
        totalTokens: s.totalTokens + 980,
        messages: [...s.messages, replyMsg],
      }));
      setIsResponding(false);
      setTimeout(() => streamEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }, 450);
  }

  function handleKeyDown(e: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  }

  function handleConfirmReset() {
    if (!activeSession) return;
    updateSession(activeSession.id, (s) => ({
      ...s,
      totalTokens: 0,
      messages: [],
      updatedAt: new Date().toTimeString().slice(0, 5),
    }));
    setResetDialogOpen(false);
    setExamplesExpanded(true);
    onNotify("已清空当前会话上下文并重置 Token 计数");
  }

  const contextRatio = activeSession
    ? Math.min(100, Math.round((activeSession.totalTokens / activeSession.contextWindow) * 100))
    : 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3.5">
      <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        {/* Left Session Sidebar */}
        <aside className="flex w-[276px] shrink-0 flex-col border-r border-slate-200/80 bg-[#F7F9FC]">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 px-3.5 py-3">
            <div className="min-w-0">
              <h2 className="truncate text-[15px] font-semibold text-[#1F2329]">对话会话</h2>
              <p className="text-[13px] text-slate-500">本地 Agent 与渠道同步</p>
            </div>
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>新建</span>
            </button>
          </div>

          <div className="shrink-0 space-y-2.5 border-b border-slate-200/70 p-3">
            <SearchInput
              value={sessionSearch}
              onChange={setSessionSearch}
              placeholder="搜索会话标题或店铺"
              className="w-full"
            />
            <SegmentedTabs
              id="chat-session-filter"
              value={sessionFilter}
              onChange={(val) => setSessionFilter(val as "active" | "archived")}
              options={[
                { value: "active", label: "进行中", count: activeCounts.active },
                { value: "archived", label: "已归档", count: activeCounts.archived },
              ]}
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {visibleSessions.length === 0 ? (
              <EmptyState
                title={sessionFilter === "archived" ? "暂无归档会话" : "未找到匹配会话"}
                description="点击右上角「新建」发起新的多店运营或客服诊断对话。"
                className="py-10"
              />
            ) : (
              <div className="space-y-1">
                {visibleSessions.map((sess) => {
                  const isActive = activeSession?.id === sess.id;
                  const channelInfo = CHANNEL_BADGE_MAP[sess.channel];
                  return (
                    <div
                      key={sess.id}
                      onClick={() => {
                        setActiveSessionId(sess.id);
                        if (sess.unread) {
                          updateSession(sess.id, (s) => ({ ...s, unread: false }));
                        }
                      }}
                      className={`group relative cursor-pointer rounded-lg border px-3 py-2.5 transition-colors ${
                        isActive
                          ? "border-[#0754AD]/30 bg-white shadow-2xs"
                          : "border-transparent bg-transparent hover:border-slate-200/70 hover:bg-white/75"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-r-full bg-[#20C4D4]" />
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          {sess.pinned && <Pin className="h-3.5 w-3.5 shrink-0 text-[#0754AD]" />}
                          <span
                            className={`truncate text-[13px] font-semibold ${
                              isActive ? "text-[#0754AD]" : "text-[#1F2329]"
                            }`}
                          >
                            {sess.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-[13px] text-slate-400 tabular-nums">
                          {sess.updatedAt}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          {sess.channel !== "desktop" && (
                            <StatusBadge label={channelInfo.label} tone={channelInfo.tone} />
                          )}
                          <span className="truncate text-[13px] text-slate-500">
                            {sess.shopScope === "all" ? "全部店铺" : sess.shopScope}
                          </span>
                        </div>
                        {sess.unread && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#20C4D4]" />
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRenamingSession({ id: sess.id, title: sess.title });
                          }}
                          title="重命名"
                          className="inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTogglePin(sess.id);
                          }}
                          title={sess.pinned ? "取消置顶" : "置顶"}
                          className="inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-[#0754AD]"
                        >
                          <Pin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleArchive(sess.id);
                          }}
                          title={sess.archived ? "恢复" : "归档"}
                          className="inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSession(sess.id);
                          }}
                          title="删除"
                          className="inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Main Chat Panel */}
        <div className="flex min-w-0 flex-1 flex-col bg-[#F4F6FA]">
          {/* Context Top Bar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-5 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F4F5] text-[#086B74]">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-[15px] font-semibold text-[#1F2329]">
                    {activeSession?.title ?? "TK匠 AI 运营助手"}
                  </h1>
                  {activeSession && (
                    <StatusBadge
                      label={CHANNEL_BADGE_MAP[activeSession.channel].label}
                      tone={CHANNEL_BADGE_MAP[activeSession.channel].tone}
                    />
                  )}
                </div>
                <p className="text-[13px] text-slate-500">
                  自动挂载店铺数据、客服工单、达人库与商品知识库工具
                </p>
              </div>
            </div>

            {activeSession && (
              <div className="flex flex-wrap items-center gap-2">
                <ShopSelect
                  value={activeSession.shopScope}
                  onValueChange={(val) => {
                    updateSession(activeSession.id, (s) => ({ ...s, shopScope: val }));
                    onNotify(`对话上下文已切换至：${val === "all" ? "全部授权店铺" : val}`);
                  }}
                />
                <button
                  type="button"
                  onClick={() => onNavigate("/commerce/shop-analytics")}
                  className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <span>店铺分析</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            )}
          </div>

          {/* Scrollable Message Stream */}
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {!activeSession || activeSession.messages.length === 0 ? (
              <div className="mx-auto flex max-w-[760px] flex-col items-center py-8 text-center">
                <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4F5] text-[#086B74]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="text-[18px] font-semibold text-[#1F2329]">
                  TK匠 AI 运营工作台已就绪
                </h2>
                <p className="mt-1 max-w-[520px] text-[13px] text-slate-500">
                  直接用中文下达多店巡检、差评归因、达人初筛或商品知识库起草指令，Agent 将自动调用实时店铺工具并返回可执行的处理入口。
                </p>
                <div className="mt-5 grid w-full grid-cols-1 gap-2.5 text-left md:grid-cols-3">
                  {examples
                    .filter((ex) => ex.category === "diagnosis")
                    .map((ex) => (
                      <button
                        key={ex.key}
                        type="button"
                        onClick={() => handleSendMessage(ex.prompt)}
                        className="cursor-pointer rounded-xl border border-slate-200/80 bg-white p-3.5 text-left transition-colors hover:border-[#0754AD]/40 hover:bg-[#F7FAFF]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[#0754AD]">
                            {ex.title}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                        </div>
                        <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-slate-600">
                          {ex.prompt}
                        </p>
                      </button>
                    ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-[860px] space-y-4">
                {activeSession.messages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div className="mb-1 flex items-center gap-2 text-[13px] text-slate-500">
                        <span className="font-medium text-slate-600">
                          {isUser ? "Golden（运营负责人）" : "TK匠 AI Agent"}
                        </span>
                        <span className="tabular-nums">{msg.timestamp}</span>
                      </div>

                      {isUser ? (
                        <div className="max-w-[78%] rounded-2xl rounded-tr-sm bg-[#0754AD] px-4 py-3 text-[14px] leading-relaxed whitespace-pre-wrap text-white shadow-2xs">
                          {msg.content}
                        </div>
                      ) : (
                        <div className="w-full max-w-[92%] space-y-3 rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white p-4 shadow-2xs">
                          {/* Tool Call Cards */}
                          {msg.toolCalls && msg.toolCalls.length > 0 && (
                            <div className="space-y-2">
                              {msg.toolCalls.map((tc) => {
                                const isOpen = Boolean(expandedTools[tc.id]);
                                return (
                                  <div
                                    key={tc.id}
                                    className="overflow-hidden rounded-lg border border-slate-200/80 bg-[#F8FAFC]"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setExpandedTools((prev) => ({
                                            ...prev,
                                            [tc.id]: !prev[tc.id],
                                          }))
                                        }
                                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                                      >
                                        {isOpen ? (
                                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                                        ) : (
                                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                                        )}
                                        <Wrench className="h-3.5 w-3.5 shrink-0 text-[#086B74]" />
                                        <span className="truncate text-[13px] font-semibold text-[#1F2329]">
                                          {tc.label}
                                        </span>
                                        <code className="hidden rounded bg-slate-200/70 px-1.5 py-0.5 text-[13px] text-slate-600 sm:inline">
                                          {tc.toolName}
                                        </code>
                                      </button>

                                      <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700 tabular-nums">
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                          {tc.durationMs}ms
                                        </span>
                                        {tc.navigatePath && (
                                          <button
                                            type="button"
                                            onClick={() => onNavigate(tc.navigatePath!)}
                                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#0754AD]/25 bg-[#EBF2FC] px-2 py-0.5 text-[13px] font-medium text-[#0754AD] transition-colors hover:bg-[#DCE9FA]"
                                          >
                                            <span>{tc.navigateLabel ?? "查看详情"}</span>
                                            <ArrowUpRight className="h-3.5 w-3.5" />
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    <div className="border-t border-slate-200/60 px-3 py-1.5 text-[13px] text-slate-600">
                                      {tc.summary}
                                    </div>

                                    {isOpen && (
                                      <div className="grid grid-cols-1 gap-2 border-t border-slate-200/70 bg-white px-3 py-2.5 md:grid-cols-2">
                                        <div>
                                          <div className="text-[13px] font-medium text-slate-500">
                                            调用参数
                                          </div>
                                          <pre className="mt-1 overflow-x-auto rounded-md bg-slate-50 p-2 text-[13px] text-slate-700">
                                            {tc.paramsPreview}
                                          </pre>
                                        </div>
                                        <div>
                                          <div className="text-[13px] font-medium text-slate-500">
                                            返回摘要
                                          </div>
                                          <pre className="mt-1 overflow-x-auto rounded-md bg-slate-50 p-2 text-[13px] text-slate-700">
                                            {tc.outputPreview}
                                          </pre>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Main Message Copy */}
                          <div className="text-[14px] leading-relaxed whitespace-pre-wrap text-[#1F2329]">
                            {msg.content}
                          </div>

                          {/* Embedded Metrics Row */}
                          {msg.metrics && msg.metrics.length > 0 && (
                            <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                              {msg.metrics.map((metric) => (
                                <div
                                  key={metric.label}
                                  className="rounded-lg border border-slate-200/80 bg-[#F8FAFC] px-3 py-2"
                                >
                                  <div className="text-[13px] text-slate-500">{metric.label}</div>
                                  <div className="mt-0.5 text-[16px] font-semibold text-[#1F2329] tabular-nums">
                                    {metric.value}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Suggested Follow-up Actions */}
                          {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
                              {msg.suggestedActions.map((act) => (
                                <button
                                  key={act.label}
                                  type="button"
                                  onClick={() => {
                                    if (act.path) {
                                      onNavigate(act.path);
                                    } else if (act.prompt) {
                                      handleSendMessage(act.prompt);
                                    }
                                  }}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-[#0754AD]/35 hover:bg-[#EBF2FC] hover:text-[#0754AD]"
                                >
                                  <span>{act.label}</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isResponding && (
                  <div className="flex items-start">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-[#086B74]/25 bg-[#E6F4F5] px-3.5 py-2.5 text-[13px] font-medium text-[#086B74]">
                      <Cpu className="h-4 w-4 animate-pulse" />
                      <span>正在调用多店实时数据工具并生成结论...</span>
                    </div>
                  </div>
                )}
                <div ref={streamEndRef} />
              </div>
            )}
          </div>

          {/* Collapsible Quick Prompts Strip */}
          <div className="shrink-0 border-t border-slate-200/80 bg-white/95 px-5 py-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setExamplesExpanded((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-slate-600 hover:text-[#0754AD]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#086B74]" />
                <span>常用运营提示词与店铺诊断</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                    examplesExpanded ? "rotate-0" : "-rotate-90"
                  }`}
                />
              </button>
              <span className="text-[13px] text-slate-400">点击填入输入框，右侧图标可自定义</span>
            </div>

            {examplesExpanded && (
              <div className="mt-2 flex flex-wrap gap-2 pb-1">
                {examples
                  .filter((ex) => ex.category === "quick")
                  .map((ex) => (
                    <div
                      key={ex.key}
                      className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC] text-[13px]"
                    >
                      <button
                        type="button"
                        onClick={() => setComposerText(ex.prompt)}
                        className="cursor-pointer px-2.5 py-1 font-medium text-slate-700 transition-colors hover:bg-[#EBF2FC] hover:text-[#0754AD]"
                      >
                        {ex.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingExample({ key: ex.key, prompt: ex.prompt })}
                        title="编辑此快捷提示词"
                        className="cursor-pointer border-l border-slate-200 px-1.5 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Chat Status & Model Control Bar */}
          {activeSession && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-[#F7F9FC] px-5 py-2 text-[13px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>OpenClaw 运行时 · 已连接</span>
                </span>

                {/* Thinking Level Select */}
                <Select.Root
                  value={activeSession.thinkingLevel}
                  onValueChange={(val) =>
                    updateSession(activeSession.id, (s) => ({
                      ...s,
                      thinkingLevel: val as ChatSession["thinkingLevel"],
                    }))
                  }
                >
                  <Select.Trigger className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 focus:outline-none">
                    <Select.Value />
                    <Select.Icon>
                      <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content
                      position="popper"
                      sideOffset={4}
                      className="z-50 overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
                    >
                      <Select.Viewport>
                        {THINKING_OPTIONS.map((opt) => (
                          <Select.Item
                            key={opt.value}
                            value={opt.value}
                            className="flex cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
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

                {/* Context Window Meter */}
                <div className="inline-flex items-center gap-2 text-slate-500 tabular-nums">
                  <span>
                    上下文 {formatTokenShort(activeSession.totalTokens)} /{" "}
                    {formatTokenShort(activeSession.contextWindow)}
                  </span>
                  <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#086B74]"
                      style={{ width: `${Math.max(4, contextRatio)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Run Profile Select */}
                <Select.Root
                  value={activeSession.runProfileId}
                  onValueChange={(val) => {
                    updateSession(activeSession.id, (s) => ({ ...s, runProfileId: val }));
                    const found = RUN_PROFILES.find((p) => p.id === val);
                    onNotify(`已切换运行模式：${found?.label ?? val}`);
                  }}
                >
                  <Select.Trigger className="inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50 focus:outline-none">
                    <Select.Value />
                    <Select.Icon>
                      <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content
                      position="popper"
                      sideOffset={4}
                      className="z-50 overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
                    >
                      <Select.Viewport>
                        {RUN_PROFILES.map((profile) => (
                          <Select.Item
                            key={profile.id}
                            value={profile.id}
                            className="flex cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                          >
                            <Select.ItemText>{profile.label}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Viewport>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>

                <button
                  type="button"
                  onClick={() => setResetDialogOpen(true)}
                  className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>重置会话</span>
                </button>
              </div>
            </div>
          )}

          {/* Composer Area */}
          <div className="shrink-0 border-t border-slate-200/80 bg-white px-5 py-3">
            {pendingAttachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {pendingAttachments.map((file) => (
                  <span
                    key={file}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[13px] text-slate-700"
                  >
                    <span>{file}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAttachments((prev) => prev.filter((item) => item !== file))
                      }
                      className="cursor-pointer text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-2.5 focus-within:border-[#0754AD] focus-within:bg-white">
              <button
                type="button"
                onClick={() => {
                  const mockFile = `店铺截图_${new Date().getMinutes()}.png`;
                  setPendingAttachments((prev) => [...prev, mockFile]);
                  onNotify(`已添加附件：${mockFile}`);
                }}
                title="附加截图或表格"
                className="inline-flex h-8.5 w-8.5 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <textarea
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={2}
                placeholder="输入运营问题或指令（例如：排查德国站近 7 天 OTDR 下降原因，Cmd/Ctrl + Enter 发送）"
                className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent py-1 text-[14px] leading-relaxed text-[#1F2329] placeholder:text-slate-400 focus:outline-none"
              />

              {isResponding ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsResponding(false);
                    onNotify("已停止当前生成");
                  }}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-rose-700"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>停止</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!composerText.trim()}
                  onClick={() => handleSendMessage()}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>发送</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reset Session Confirm Dialog */}
      <Dialog.Root open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[440px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              重置当前对话上下文？
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
              将清空本会话的消息流与上下文 Token 缓存，不会影响已保存的店铺配置、知识库或客服记录。
            </Dialog.Description>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetDialogOpen(false)}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794]"
              >
                确认重置
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Rename Session Dialog */}
      <Dialog.Root open={renamingSession !== null} onOpenChange={(o) => !o && setRenamingSession(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[420px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              重命名会话
            </Dialog.Title>
            {renamingSession && (
              <>
                <input
                  value={renamingSession.title}
                  onChange={(e) =>
                    setRenamingSession({ ...renamingSession, title: e.target.value })
                  }
                  className="mt-3 h-9.5 w-full rounded-lg border border-slate-200 px-3 text-[14px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRenamingSession(null)}
                    className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    disabled={!renamingSession.title.trim()}
                    onClick={() => {
                      updateSession(renamingSession.id, (s) => ({
                        ...s,
                        title: renamingSession.title.trim(),
                      }));
                      setRenamingSession(null);
                      onNotify("已更新会话标题");
                    }}
                    className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794] disabled:opacity-45"
                  >
                    保存
                  </button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Edit Quick Prompt Dialog */}
      <Dialog.Root open={editingExample !== null} onOpenChange={(o) => !o && setEditingExample(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[480px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              编辑常用提示词
            </Dialog.Title>
            {editingExample && (
              <>
                <textarea
                  rows={4}
                  value={editingExample.prompt}
                  onChange={(e) =>
                    setEditingExample({ ...editingExample, prompt: e.target.value })
                  }
                  className="mt-3 w-full rounded-lg border border-slate-200 p-3 text-[13px] leading-relaxed text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />
                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingExample(null)}
                    className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    disabled={!editingExample.prompt.trim()}
                    onClick={() => {
                      setExamples((prev) =>
                        prev.map((item) =>
                          item.key === editingExample.key
                            ? { ...item, prompt: editingExample.prompt.trim() }
                            : item
                        )
                      );
                      setEditingExample(null);
                      onNotify("已保存自定义提示词");
                    }}
                    className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794] disabled:opacity-45"
                  >
                    保存
                  </button>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
