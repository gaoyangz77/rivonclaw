import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import {
  AlertTriangle,
  BarChart3,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  FlaskConical,
  Home,
  Info,
  Languages,
  MessageSquare,
  MoreHorizontal,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  Settings,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  Store,
  Ticket,
  TrendingUp,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import logoColor from "../assets/logo-color.svg";
import logoIcon from "../assets/logo-icon.svg";
import {
  INITIAL_CS_CONVERSATIONS,
  type ConversationCategory,
  type CsConversation,
  type CsMessageItem,
} from "../data/mockCsConversations";
import { ProductThumb } from "../components/Visuals";
import { NiceCheckbox, NiceSwitch, ShopSelect } from "../components/ui/Controls";

interface CustomerServiceConversationsRedesignProps {
  onNavigateToWorkspace: () => void;
  onOpenCmdk?: () => void;
  onNotify: (msg: string) => void;
}

const PAGE_SIZE = 5;
const QUICK_EMOJIS = ["🙏", "😊", "✅", "📦", "🎁", "✨"];

type ActivePopover = "more" | "orders" | "coupons" | "detail" | null;

export function CustomerServiceConversationsRedesign({
  onNavigateToWorkspace,
  onNotify,
}: CustomerServiceConversationsRedesignProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [csGroupOpen, setCsGroupOpen] = useState(true);
  const [affGroupOpen, setAffGroupOpen] = useState(false);

  const [conversations, setConversations] = useState<CsConversation[]>(INITIAL_CS_CONVERSATIONS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_CS_CONVERSATIONS[0].id);

  // Header & category filters
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);
  const [aiFilter, setAiFilter] = useState<"all" | "enabled" | "disabled">("all");
  const [badReviewFilter, setBadReviewFilter] = useState<"all" | "has_bad_review" | "no_bad_review">("all");
  const [categoryTab, setCategoryTab] = useState<"all" | ConversationCategory>("all");
  const [page, setPage] = useState<number>(1);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Split resizer state
  const [listWidth, setListWidth] = useState<number>(308);
  const draggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartWidthRef = useRef<number>(308);

  // Conversation detail states
  const [showTranslations, setShowTranslations] = useState<boolean>(true);
  const [summaryVisibleById, setSummaryVisibleById] = useState<Record<string, boolean>>({});
  const [activePopover, setActivePopover] = useState<ActivePopover>(null);
  const [emojiMenuOpen, setEmojiMenuOpen] = useState<boolean>(false);
  const popoverContainerRef = useRef<HTMLDivElement | null>(null);

  // Composer state
  const [composerText, setComposerText] = useState<string>("");
  const [autoTranslateSend, setAutoTranslateSend] = useState<boolean>(false);

  // Modals state
  const [escalationModalOpen, setEscalationModalOpen] = useState<boolean>(false);
  const [escalationGuidance, setEscalationGuidance] = useState<string>("");
  const [escalationMarkResolved, setEscalationMarkResolved] = useState<boolean>(true);
  const [dismissConfirmOpen, setDismissConfirmOpen] = useState<boolean>(false);
  const [endSessionConfirmOpen, setEndSessionConfirmOpen] = useState<boolean>(false);

  // Close popovers on Escape or click outside
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (popoverContainerRef.current && !popoverContainerRef.current.contains(e.target as Node)) {
        setActivePopover(null);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActivePopover(null);
        setEmojiMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  // Pointer resizer listener
  useEffect(() => {
    function onPointerMove(e: PointerEvent) {
      if (!draggingRef.current) return;
      const delta = e.clientX - dragStartXRef.current;
      const nextWidth = Math.min(440, Math.max(260, dragStartWidthRef.current + delta));
      setListWidth(nextWidth);
    }
    function onPointerUp() {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  function startResizing(e: ReactPointerEvent<HTMLDivElement>) {
    draggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = listWidth;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  // Base filtered list (excluding category tabs so tab counts stay accurate)
  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((c) => {
      if (selectedShop !== "all" && c.shopName !== selectedShop) return false;
      if (aiFilter === "enabled" && !c.aiEnabled) return false;
      if (aiFilter === "disabled" && c.aiEnabled) return false;
      if (badReviewFilter === "has_bad_review" && !c.badReview.hasBadReview) return false;
      if (badReviewFilter === "no_bad_review" && c.badReview.hasBadReview) return false;
      if (q) {
        const orderMatch = c.orders.some((o) => o.orderId.toLowerCase().includes(q));
        const textMatch =
          c.buyerName.toLowerCase().includes(q) ||
          c.buyerHandle.toLowerCase().includes(q) ||
          c.shopName.toLowerCase().includes(q) ||
          c.previewText.toLowerCase().includes(q) ||
          orderMatch;
        if (!textMatch) return false;
      }
      return true;
    });
  }, [conversations, selectedShop, aiFilter, badReviewFilter, searchQuery]);

  const tabCounts = useMemo(
    () => ({
      all: baseFiltered.length,
      escalated: baseFiltered.filter((c) => c.category === "escalated").length,
      unanswered: baseFiltered.filter((c) => c.category === "unanswered").length,
      replied: baseFiltered.filter((c) => c.category === "replied").length,
    }),
    [baseFiltered]
  );

  const filteredConversations = useMemo(() => {
    if (categoryTab === "all") return baseFiltered;
    return baseFiltered.filter((c) => c.category === categoryTab);
  }, [baseFiltered, categoryTab]);

  const totalPages = Math.max(1, Math.ceil(filteredConversations.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedConversations = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredConversations.slice(start, start + PAGE_SIZE);
  }, [filteredConversations, safePage]);

  const activeConversation = useMemo(
    () =>
      filteredConversations.find((c) => c.id === selectedId) ??
      pagedConversations[0] ??
      conversations[0] ??
      null,
    [filteredConversations, pagedConversations, selectedId, conversations]
  );

  const activeFilterCount = (aiFilter !== "all" ? 1 : 0) + (badReviewFilter !== "all" ? 1 : 0);

  function handleSelectConversation(id: string) {
    setSelectedId(id);
    setActivePopover(null);
    setEmojiMenuOpen(false);
  }

  function handleResetFilters() {
    setSelectedShop("all");
    setSearchQuery("");
    setAiFilter("all");
    setBadReviewFilter("all");
    setCategoryTab("all");
    setPage(1);
    onNotify("已重置筛选条件");
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已同步最新会话状态");
    }, 360);
  }

  function handleCopyText(text: string, label: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    onNotify(`已复制${label}：${text}`);
  }

  function handleToggleAi(next: boolean) {
    if (!activeConversation) return;
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConversation.id ? { ...c, aiEnabled: next } : c))
    );
    onNotify(
      next
        ? `已开启「${activeConversation.buyerName}」的 AI 托管`
        : `已暂停「${activeConversation.buyerName}」的 AI 托管，切换为人工跟进`
    );
  }

  function handleToggleSummary() {
    if (!activeConversation) return;
    const currentlyVisible = Boolean(summaryVisibleById[activeConversation.id]);
    setSummaryVisibleById((prev) => ({
      ...prev,
      [activeConversation.id]: !currentlyVisible,
    }));
    setActivePopover(null);
    if (!currentlyVisible) {
      onNotify("已生成 AI 会话总结");
    }
  }

  function openEscalationModal() {
    if (!activeConversation?.escalation) return;
    setEscalationGuidance(activeConversation.escalation.resolutionNote ?? "");
    setEscalationMarkResolved(true);
    setEscalationModalOpen(true);
  }

  function handleSubmitEscalationModal() {
    if (!activeConversation?.escalation) return;
    const nowTime = new Date().toTimeString().slice(0, 5);
    const note = escalationGuidance.trim();
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConversation.id || !c.escalation) return c;
        const nextStatus = escalationMarkResolved ? "resolved" : c.escalation.status;
        const sysMsg: CsMessageItem = {
          id: `sys_${Date.now()}`,
          role: "system",
          senderName: "升级处理更新",
          timestamp: nowTime,
          content: escalationMarkResolved
            ? `人工已标记升级单 ${c.escalation.id} 为已解决${note ? `（指引：${note}）` : ""}`
            : `已保存升级单 ${c.escalation.id} 的处理备注${note ? `：${note}` : ""}`,
        };
        return {
          ...c,
          category: escalationMarkResolved ? "replied" : c.category,
          slaLabel: escalationMarkResolved ? "升级已处理" : c.slaLabel,
          slaUrgency: escalationMarkResolved ? "normal" : c.slaUrgency,
          escalation: {
            ...c.escalation,
            status: nextStatus,
            resolutionNote: note || c.escalation.resolutionNote,
          },
          messages: [...c.messages, sysMsg],
        };
      })
    );
    setEscalationModalOpen(false);
    onNotify(escalationMarkResolved ? "已解决并关闭该人工升级" : "已保存升级处理备注");
  }

  function handleConfirmDismissEscalation() {
    if (!activeConversation?.escalation) return;
    const nowTime = new Date().toTimeString().slice(0, 5);
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== activeConversation.id || !c.escalation) return c;
        return {
          ...c,
          category: "replied",
          slaLabel: "升级已关闭",
          slaUrgency: "normal",
          escalation: {
            ...c.escalation,
            status: "dismissed",
          },
          messages: [
            ...c.messages,
            {
              id: `sys_dismiss_${Date.now()}`,
              role: "system",
              senderName: "系统记录",
              timestamp: nowTime,
              content: `人工已关闭升级单 ${c.escalation.id}。`,
            },
          ],
        };
      })
    );
    setDismissConfirmOpen(false);
    onNotify("已关闭当前会话的人工升级");
  }

  function handleConfirmEndSession() {
    if (!activeConversation) return;
    const nowTime = new Date().toTimeString().slice(0, 5);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              category: "replied",
              slaLabel: "会话已结束",
              slaUrgency: "normal",
              messages: [
                ...c.messages,
                {
                  id: `sys_end_${Date.now()}`,
                  role: "system",
                  senderName: "会话状态",
                  timestamp: nowTime,
                  content: "人工已结束当前会话，后续买家发消息将自动重新激活。",
                },
              ],
            }
          : c
      )
    );
    setEndSessionConfirmOpen(false);
    onNotify(`已结束与 ${activeConversation.buyerName} 的会话`);
  }

  function handleSendCoupon(couponId: string) {
    if (!activeConversation) return;
    const target = activeConversation.coupons.find((cp) => cp.id === couponId);
    if (!target) return;
    const nowTime = new Date().toTimeString().slice(0, 5);
    const couponMsg: CsMessageItem = {
      id: `msg_cp_${Date.now()}`,
      role: "agent",
      senderName: "Golden（人工客服）",
      timestamp: nowTime,
      content: `Hi ${activeConversation.buyerName}, I just shared a store voucher (${target.code} · ${target.discountText}) for your account. Feel free to apply it at checkout!`,
      translatedContent: `已向买家发送专属优惠券「${target.title}」（券码：${target.code}，${target.discountText}）。`,
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              category: c.category === "unanswered" ? "replied" : c.category,
              lastMessageTimeLabel: nowTime,
              previewText: couponMsg.content,
              coupons: c.coupons.map((cp) => (cp.id === couponId ? { ...cp, sent: true } : cp)),
              messages: [...c.messages, couponMsg],
            }
          : c
      )
    );
    setActivePopover(null);
    onNotify(`已向 ${activeConversation.buyerName} 发送优惠券 ${target.code}`);
  }

  function handleSendReply() {
    if (!activeConversation) return;
    const text = composerText.trim();
    if (!text) return;
    const nowTime = new Date().toTimeString().slice(0, 5);
    const containsChinese = /[\u4e00-\u9fa5]/.test(text);
    const outgoingContent =
      autoTranslateSend && containsChinese
        ? `Hi ${activeConversation.buyerName}, ${text} (Auto-translated to ${activeConversation.sessionDetail.buyerLanguage})`
        : text;
    const outgoingTranslation = autoTranslateSend && containsChinese ? `原文：${text}` : undefined;

    const newMsg: CsMessageItem = {
      id: `msg_send_${Date.now()}`,
      role: "agent",
      senderName: "Golden（人工客服）",
      timestamp: nowTime,
      content: outgoingContent,
      translatedContent: outgoingTranslation,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              category: c.category === "escalated" ? "escalated" : "replied",
              slaLabel: c.category === "escalated" ? c.slaLabel : "人工已回复",
              lastMessageTimeLabel: nowTime,
              previewText: outgoingContent,
              sessionDetail: {
                ...c.sessionDetail,
                totalMessages: c.sessionDetail.totalMessages + 1,
                lastSyncedAt: `${nowTime}:00`,
              },
              messages: [...c.messages, newMsg],
            }
          : c
      )
    );
    setComposerText("");
    onNotify(`回复已发送至 ${activeConversation.buyerName}`);
  }

  function handleComposerKeyDown(e: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSendReply();
    }
  }

  const hasOpenEscalation = activeConversation?.escalation?.status === "open";
  const isSummaryOpen = activeConversation ? Boolean(summaryVisibleById[activeConversation.id]) : false;

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#F4F6FA] text-[14px] text-[#1F2329]">
      {/* 左侧分级侧边栏（保留现行结构，去除冗余徽标） */}
      <aside
        className={`flex shrink-0 flex-col border-r border-slate-200/80 bg-[#F7F9FC] transition-[width] duration-200 ${
          sidebarCollapsed ? "w-[68px]" : "w-[212px]"
        }`}
      >
        <div className="flex h-13 items-center justify-between border-b border-slate-200/60 px-3.5">
          {sidebarCollapsed ? (
            <img src={logoIcon} alt="TK匠" className="mx-auto h-7 w-7" />
          ) : (
            <img src={logoColor} alt="TK匠 TK Copilot" className="h-6 w-auto" />
          )}
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="收起侧栏"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-800"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center py-2">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="展开侧栏"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-800"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
          <button
            type="button"
            onClick={onNavigateToWorkspace}
            className={`flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-200/55 hover:text-slate-900 ${
              sidebarCollapsed ? "justify-center px-0" : ""
            }`}
          >
            <Home className="h-4 w-4 shrink-0 text-slate-500" />
            {!sidebarCollapsed && <span>工作台与对话</span>}
          </button>

          <button
            type="button"
            onClick={() => onNotify("已定位到「店铺授权管理」")}
            className={`flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-200/55 hover:text-slate-900 ${
              sidebarCollapsed ? "justify-center px-0" : ""
            }`}
          >
            <Store className="h-4 w-4 shrink-0 text-slate-500" />
            {!sidebarCollapsed && <span>店铺</span>}
          </button>

          <button
            type="button"
            onClick={() => onNotify("已定位到「店铺分析」")}
            className={`flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-200/55 hover:text-slate-900 ${
              sidebarCollapsed ? "justify-center px-0" : ""
            }`}
          >
            <BarChart3 className="h-4 w-4 shrink-0 text-slate-500" />
            {!sidebarCollapsed && <span>店铺分析</span>}
          </button>

          {/* 客服分组 */}
          <div className="pt-2">
            {!sidebarCollapsed ? (
              <button
                type="button"
                onClick={() => setCsGroupOpen((v) => !v)}
                className="flex h-8 w-full cursor-pointer items-center justify-between rounded-md px-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-200/45"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#0754AD]" />
                  <span>客服</span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                    csGroupOpen ? "rotate-0" : "-rotate-90"
                  }`}
                />
              </button>
            ) : (
              <div className="my-1 border-t border-slate-200/80" />
            )}

            {(csGroupOpen || sidebarCollapsed) && (
              <div className={`mt-1 space-y-0.5 ${!sidebarCollapsed ? "pl-3" : ""}`}>
                <button
                  type="button"
                  className={`relative flex h-9 w-full cursor-pointer items-center justify-between rounded-lg px-2.5 text-[13px] font-semibold bg-white text-[#0754AD] shadow-2xs ring-1 ring-slate-200/80 ${
                    sidebarCollapsed ? "justify-center px-0" : ""
                  }`}
                >
                  <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#20C4D4]" />
                  <span className="inline-flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 shrink-0 text-[#0754AD]" />
                    {!sidebarCollapsed && <span>客服对话</span>}
                  </span>
                  {!sidebarCollapsed && tabCounts.escalated + tabCounts.unanswered > 0 && (
                    <span className="text-[13px] font-medium text-[#0754AD] tabular-nums">
                      {tabCounts.escalated + tabCounts.unanswered}
                    </span>
                  )}
                </button>

                {!sidebarCollapsed && (
                  <>
                    <button
                      type="button"
                      onClick={() => onNotify("已切换至「售后审核」")}
                      className="flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                    >
                      <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                      <span>售后审核</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNotify("已切换至「差评管理」")}
                      className="flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                    >
                      <Star className="h-3.5 w-3.5 text-slate-400" />
                      <span>差评管理</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNotify("已切换至「客服绩效」")}
                      className="flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                    >
                      <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                      <span>客服绩效</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNotify("已切换至「实验分析」")}
                      className="flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                    >
                      <FlaskConical className="h-3.5 w-3.5 text-slate-400" />
                      <span>实验分析</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* 达人联盟分组 */}
          <div className="pt-1">
            {!sidebarCollapsed ? (
              <button
                type="button"
                onClick={() => setAffGroupOpen((v) => !v)}
                className="flex h-8 w-full cursor-pointer items-center justify-between rounded-md px-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-200/45"
              >
                <span className="inline-flex items-center gap-2">
                  <Users className="h-4 w-4 text-slate-500" />
                  <span>达人联盟</span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                    affGroupOpen ? "rotate-0" : "-rotate-90"
                  }`}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNotify("展开侧栏可查看达人联盟模块")}
                className="flex h-9 w-full cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/55"
              >
                <Users className="h-4 w-4" />
              </button>
            )}
            {affGroupOpen && !sidebarCollapsed && (
              <div className="mt-1 space-y-0.5 pl-3">
                <button
                  type="button"
                  onClick={() => onNotify("已切换至「达人建联」")}
                  className="flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                >
                  <span>达人建联</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNotify("已切换至「寄样跟踪」")}
                  className="flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                >
                  <span>寄样跟踪</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* 底部仅保留安静的设置按钮 */}
        <div className="border-t border-slate-200/80 p-2.5">
          <button
            type="button"
            onClick={() => onNotify("已打开店铺客服与 AI 规则设置")}
            className={`flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-200/55 hover:text-slate-900 ${
              sidebarCollapsed ? "justify-center px-0" : ""
            }`}
          >
            <Settings className="h-4 w-4 shrink-0 text-slate-400" />
            {!sidebarCollapsed && <span>客服与 AI 设置</span>}
          </button>
        </div>
      </aside>

      {/* 右侧主工作区 */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* 顶部工作区标签栏（仅保留工作台首页与当前客服对话） */}
        <div className="flex h-9 shrink-0 items-end gap-1.5 border-b border-slate-200/80 bg-[#EFF3F8] px-4">
          <button
            type="button"
            onClick={onNavigateToWorkspace}
            className="mb-1 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-white/70 hover:text-slate-900"
          >
            <Home className="h-3.5 w-3.5 text-slate-400" />
            <span>工作台首页</span>
          </button>
          <div className="inline-flex h-7.5 items-center gap-2 rounded-t-lg border border-b-0 border-slate-200/90 bg-white px-3.5 text-[13px] font-semibold text-[#0754AD]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#20C4D4]" />
            <span>客服对话</span>
          </div>
        </div>

        {/* 主内容容器 */}
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden p-3.5">
          {/* 1. 页头：精简为一标题 + 轻量内联筛选 */}
          <header className="shrink-0 rounded-t-xl border border-b-0 border-slate-200/90 bg-white px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-[18px] font-semibold tracking-tight text-[#1F2329]">客服对话</h1>

              <div className="flex flex-wrap items-center gap-2">
                <ShopSelect
                  value={selectedShop}
                  onValueChange={(v) => {
                    setSelectedShop(v);
                    setPage(1);
                  }}
                />

                {/* 即时搜索框 */}
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="搜索买家或订单号"
                    className="h-8.5 w-[210px] rounded-lg border border-slate-200 bg-white pr-7 pl-8 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setPage(1);
                      }}
                      aria-label="清空搜索"
                      className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* 轻量筛选切换 */}
                <button
                  type="button"
                  onClick={() => setAdvancedOpen((v) => !v)}
                  className={`inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                    advancedOpen || activeFilterCount > 0
                      ? "bg-[#EBF2FC] text-[#0754AD]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>筛选</span>
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-[#0754AD] px-1.5 text-[13px] font-semibold text-white tabular-nums">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {/* 纯图标刷新按钮 */}
                <button
                  type="button"
                  onClick={handleRefresh}
                  aria-label="刷新"
                  title="刷新"
                  className="inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin text-[#0754AD]" : ""}`} />
                </button>
              </div>
            </div>

            {/* 展开后的次级筛选条 */}
            <AnimatePresence initial={false}>
              {advancedOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden"
                >
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F7F9FC] px-3.5 py-2">
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] text-slate-600">AI 状态</span>
                        <Select.Root
                          value={aiFilter}
                          onValueChange={(v) => {
                            setAiFilter(v as "all" | "enabled" | "disabled");
                            setPage(1);
                          }}
                        >
                          <Select.Trigger className="inline-flex h-8 min-w-[132px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-800 hover:border-slate-300 focus:outline-none">
                            <Select.Value />
                            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                          </Select.Trigger>
                          <Select.Portal>
                            <Select.Content
                              position="popper"
                              sideOffset={4}
                              className="z-50 min-w-[144px] rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
                            >
                              <Select.Viewport>
                                {[
                                  { value: "all", label: "全部 AI 状态" },
                                  { value: "enabled", label: "AI 托管中" },
                                  { value: "disabled", label: "仅人工" },
                                ].map((opt) => (
                                  <Select.Item
                                    key={opt.value}
                                    value={opt.value}
                                    className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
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

                      <div className="flex items-center gap-2">
                        <span className="text-[13px] text-slate-600">评价状态</span>
                        <Select.Root
                          value={badReviewFilter}
                          onValueChange={(v) => {
                            setBadReviewFilter(v as "all" | "has_bad_review" | "no_bad_review");
                            setPage(1);
                          }}
                        >
                          <Select.Trigger className="inline-flex h-8 min-w-[132px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-800 hover:border-slate-300 focus:outline-none">
                            <Select.Value />
                            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                          </Select.Trigger>
                          <Select.Portal>
                            <Select.Content
                              position="popper"
                              sideOffset={4}
                              className="z-50 min-w-[144px] rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
                            >
                              <Select.Viewport>
                                {[
                                  { value: "all", label: "全部评价" },
                                  { value: "has_bad_review", label: "含差评预警" },
                                  { value: "no_bad_review", label: "无差评" },
                                ].map((opt) => (
                                  <Select.Item
                                    key={opt.value}
                                    value={opt.value}
                                    className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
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
                    </div>

                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="cursor-pointer rounded-md px-2.5 py-1 text-[13px] font-medium text-slate-600 hover:bg-white hover:text-[#0754AD]"
                    >
                      重置筛选
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          {/* 2. 全宽 4 态分类 Tab 条（去掉右侧多余统计文案） */}
          <div className="flex shrink-0 items-center border border-slate-200/90 bg-white px-3">
            <div className="flex items-center gap-1" role="tablist" aria-label="会话状态分类">
              {(
                [
                  { value: "all", label: "全部", count: tabCounts.all, highlight: false },
                  { value: "escalated", label: "升级待处理", count: tabCounts.escalated, highlight: true },
                  { value: "unanswered", label: "待回复", count: tabCounts.unanswered, highlight: false },
                  { value: "replied", label: "已回复", count: tabCounts.replied, highlight: false },
                ] as const
              ).map((tab) => {
                const isActive = categoryTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setCategoryTab(tab.value);
                      setPage(1);
                    }}
                    className={`relative flex h-10 cursor-pointer items-center gap-1.5 px-3 text-[13px] font-semibold transition-colors ${
                      isActive ? "text-[#0754AD]" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[13px] font-medium tabular-nums ${
                        tab.highlight && tab.count > 0
                          ? "rounded-full bg-rose-50 px-1.5 text-rose-700"
                          : isActive
                          ? "text-[#0754AD]"
                          : "text-slate-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="cs-category-underline"
                        transition={{ type: "spring", stiffness: 520, damping: 38 }}
                        className="absolute right-2 bottom-0 left-2 h-[2px] rounded-t-full bg-[#0754AD]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 双栏对话区（左列表 + 拖拽线 + 右详情） */}
          <div className="flex min-h-0 flex-1 overflow-hidden rounded-b-xl border border-t-0 border-slate-200/90 bg-white">
            {/* 左栏：飞书/Arco 风格平面极简会话列表 */}
            <section
              style={{ width: `${listWidth}px` }}
              className="flex shrink-0 flex-col bg-white"
              aria-label="客服会话列表"
            >
              <div className="flex-1 overflow-y-auto">
                {pagedConversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                    <MessageSquare className="mb-2 h-7 w-7 text-slate-300" />
                    <p className="text-[14px] font-medium text-slate-600">没有匹配的会话</p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-2.5 cursor-pointer text-[13px] font-medium text-[#0754AD] hover:underline"
                    >
                      重置筛选
                    </button>
                  </div>
                ) : (
                  pagedConversations.map((conv) => {
                    const isSelected = activeConversation?.id === conv.id;
                    const isOpenEscalation = conv.escalation?.status === "open";
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => handleSelectConversation(conv.id)}
                        className={`relative flex w-full cursor-pointer items-start gap-3 border-b border-slate-100 px-3.5 py-3 text-left transition-colors ${
                          isSelected ? "bg-[#F2F7FD]" : "bg-white hover:bg-slate-50/80"
                        }`}
                      >
                        {isSelected && (
                          <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-r-full bg-[#0754AD]" />
                        )}

                        {/* 柔和浅底单色字母头像 */}
                        <span
                          className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                            isSelected
                              ? "bg-[#EBF2FC] text-[#0754AD]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {conv.buyerInitials}
                        </span>

                        <div className="min-w-0 flex-1">
                          {/* Row 1: 买家名 + 至多 1 个核心徽章 + 时间 */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate text-[14px] font-semibold text-[#1F2329]">
                                {conv.buyerName}
                              </span>
                              {isOpenEscalation ? (
                                <span className="shrink-0 rounded bg-rose-50 px-1.5 py-0.2 text-[13px] font-medium text-rose-700">
                                  升级
                                </span>
                              ) : conv.badReview.hasBadReview ? (
                                <span className="shrink-0 rounded bg-amber-50 px-1.5 py-0.2 text-[13px] font-medium text-amber-800 tabular-nums">
                                  ★{conv.badReview.rating}
                                </span>
                              ) : null}
                            </div>
                            <span className="shrink-0 text-[13px] text-slate-400 tabular-nums">
                              {conv.lastMessageTimeLabel}
                            </span>
                          </div>

                          {/* Row 2: 单行预览 */}
                          <p className="mt-0.5 truncate text-[13px] text-slate-600">{conv.previewText}</p>

                          {/* Row 3: 纯文本店铺与托管方式 */}
                          <p className="mt-1 truncate text-[13px] text-slate-400">
                            {conv.shopName} · {conv.aiEnabled ? "AI 托管" : "人工"}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* 底部分页器 */}
              <div className="flex h-10 shrink-0 items-center justify-between border-t border-slate-100 bg-white px-3">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded px-2 text-[13px] font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>上一页</span>
                </button>
                <span className="text-[13px] text-slate-500 tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded px-2 text-[13px] font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>下一页</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>

            {/* 7px 垂直拖拽分隔条 */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="调整会话列表宽度"
              onPointerDown={startResizing}
              onDoubleClick={() => setListWidth(308)}
              title="拖拽调整宽度，双击恢复默认"
              className="group flex w-[7px] shrink-0 cursor-col-resize items-center justify-center border-x border-slate-200/80 bg-[#F7F9FC] transition-colors hover:bg-[#EBF2FC]"
            >
              <span className="h-7 w-[2px] rounded-full bg-slate-300 transition-colors group-hover:bg-[#0754AD]" />
            </div>

            {/* 右栏：单行极简头部 + 安静消息流 + 清爽回复区 */}
            <section className="flex min-w-0 flex-1 flex-col bg-white" aria-label="客服会话详情">
              {!activeConversation ? (
                <div className="flex flex-1 items-center justify-center text-[14px] text-slate-500">
                  请从左侧选择一条会话
                </div>
              ) : (
                <>
                  {/* 单行对话详情头 */}
                  <div
                    ref={popoverContainerRef}
                    className="relative z-20 flex min-h-[56px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-5 py-2.5"
                  >
                    {/* 左侧：买家名 · 店铺 + 关键处理状态 */}
                    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                      <h2 className="text-[15px] font-semibold text-[#1F2329]">
                        {activeConversation.buyerName}
                      </h2>
                      <span className="text-[13px] text-slate-400">{activeConversation.shopName}</span>

                      {hasOpenEscalation && (
                        <button
                          type="button"
                          onClick={openEscalationModal}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[13px] font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>升级待处理 · 查看详情</span>
                        </button>
                      )}

                      {activeConversation.badReview.hasBadReview && (
                        <button
                          type="button"
                          onClick={() =>
                            onNotify(
                              `${activeConversation.badReview.rating} 星差评：${activeConversation.badReview.snippet}`
                            )
                          }
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[13px] font-medium text-amber-800 hover:bg-amber-100"
                        >
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          <span className="tabular-nums">{activeConversation.badReview.rating} 星差评</span>
                        </button>
                      )}
                    </div>

                    {/* 右侧：仅保留 4 个轻量高频控件 */}
                    <div className="flex shrink-0 items-center gap-2">
                      <NiceSwitch
                        checked={activeConversation.aiEnabled}
                        onCheckedChange={handleToggleAi}
                        label="AI 托管"
                      />

                      <div className="mx-0.5 h-4 w-[1px] bg-slate-200" />

                      <button
                        type="button"
                        onClick={() => setShowTranslations((v) => !v)}
                        className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                          showTranslations
                            ? "bg-[#EBF2FC] text-[#0754AD]"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Languages className="h-3.5 w-3.5" />
                        <span>翻译</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActivePopover((p) => (p === "orders" ? null : "orders"))}
                        className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                          activePopover === "orders"
                            ? "bg-[#EBF2FC] text-[#0754AD]"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Package className="h-3.5 w-3.5" />
                        <span>订单</span>
                        {activeConversation.orders.length > 0 && (
                          <span className="text-[13px] text-slate-400 tabular-nums">
                            {activeConversation.orders.length}
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        aria-label="更多"
                        title="更多操作"
                        onClick={() => setActivePopover((p) => (p === "more" ? null : "more"))}
                        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
                          activePopover === "more"
                            ? "bg-[#EBF2FC] text-[#0754AD]"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>

                    {/* 浮层 1：更多菜单（收起低频动作） */}
                    <AnimatePresence>
                      {activePopover === "more" && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.12 }}
                          className="absolute top-full right-5 z-30 mt-1.5 w-[210px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                        >
                          <button
                            type="button"
                            onClick={handleToggleSummary}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-slate-700 hover:bg-[#F7F9FC] hover:text-[#086B74]"
                          >
                            <Sparkles className="h-4 w-4 text-[#086B74]" />
                            <span>{isSummaryOpen ? "收起 AI 总结" : "生成 AI 总结"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActivePopover("coupons")}
                            className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-slate-700 hover:bg-[#F7F9FC] hover:text-[#0754AD]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Ticket className="h-4 w-4 text-slate-500" />
                              <span>优惠券</span>
                            </span>
                            <span className="text-[13px] text-slate-400 tabular-nums">
                              {activeConversation.coupons.length}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActivePopover("detail")}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-slate-700 hover:bg-[#F7F9FC] hover:text-[#0754AD]"
                          >
                            <Info className="h-4 w-4 text-slate-500" />
                            <span>会话详情</span>
                          </button>

                          <div className="my-1 border-t border-slate-100" />

                          <button
                            type="button"
                            disabled={!hasOpenEscalation}
                            onClick={() => {
                              setActivePopover(null);
                              setDismissConfirmOpen(true);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>关闭升级</span>
                          </button>

                          <button
                            type="button"
                            disabled={hasOpenEscalation}
                            onClick={() => {
                              setActivePopover(null);
                              setEndSessionConfirmOpen(true);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-slate-700 hover:bg-[#F7F9FC] disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>结束会话</span>
                          </button>
                        </motion.div>
                      )}

                      {/* 浮层 2：订单 */}
                      {activePopover === "orders" && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.12 }}
                          className="absolute top-full right-5 z-30 mt-1.5 w-[400px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-[14px] font-semibold text-[#1F2329]">关联订单</span>
                            <button
                              type="button"
                              onClick={() => setActivePopover(null)}
                              aria-label="关闭订单浮层"
                              className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {activeConversation.orders.length === 0 ? (
                            <p className="rounded-lg bg-slate-50 p-4 text-center text-[13px] text-slate-500">
                              暂无关联订单（售前咨询）
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {activeConversation.orders.map((order) => (
                                <div
                                  key={order.orderId}
                                  className="rounded-lg border border-slate-200/80 bg-[#FAFBFD] p-3"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleCopyText(order.orderId, "订单号")}
                                      className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-[#0754AD] tabular-nums hover:underline"
                                    >
                                      <span>{order.orderId}</span>
                                      <Copy className="h-3.5 w-3.5" />
                                    </button>
                                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[13px] font-medium text-emerald-700">
                                      {order.status}
                                    </span>
                                  </div>

                                  <div className="mt-2.5 space-y-2">
                                    {order.items.map((item) => (
                                      <div key={item.sku} className="flex items-center gap-2.5">
                                        <ProductThumb kind={item.thumbKind} />
                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-[13px] font-medium text-slate-800">
                                            {item.title}
                                          </p>
                                          <p className="text-[13px] text-slate-500 tabular-nums">
                                            {item.sku} · 数量 {item.qty} · {item.price}
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>

                                  <div className="mt-2.5 space-y-1 border-t border-slate-200/70 pt-2 text-[13px] text-slate-600">
                                    <div className="flex items-center justify-between">
                                      <span>物流承运商</span>
                                      <span className="font-medium text-slate-800">{order.carrier}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <span>运单号</span>
                                      <button
                                        type="button"
                                        onClick={() => handleCopyText(order.trackingNo, "运单号")}
                                        className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#0754AD] tabular-nums hover:underline"
                                      >
                                        <span>{order.trackingNo}</span>
                                        <Copy className="h-3 w-3" />
                                      </button>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <span>最新轨迹</span>
                                      <span className="text-right text-slate-800">{order.carrierStatus}</span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* 浮层 3：优惠券 */}
                      {activePopover === "coupons" && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.12 }}
                          className="absolute top-full right-5 z-30 mt-1.5 w-[360px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-[14px] font-semibold text-[#1F2329]">店铺优惠券</span>
                            <button
                              type="button"
                              onClick={() => setActivePopover(null)}
                              aria-label="关闭优惠券浮层"
                              className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {activeConversation.coupons.length === 0 ? (
                            <p className="rounded-lg bg-slate-50 p-4 text-center text-[13px] text-slate-500">
                              暂无可用优惠券
                            </p>
                          ) : (
                            <div className="space-y-2.5">
                              {activeConversation.coupons.map((cp) => (
                                <div
                                  key={cp.id}
                                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-[#FAFBFD] p-3"
                                >
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-semibold text-slate-900">{cp.title}</p>
                                    <p className="mt-0.5 text-[13px] text-slate-600 tabular-nums">
                                      {cp.discountText} · {cp.thresholdText}
                                    </p>
                                    <p className="mt-0.5 text-[13px] text-slate-400 tabular-nums">
                                      {cp.code} · 至 {cp.expiresAt}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={cp.sent}
                                    onClick={() => handleSendCoupon(cp.id)}
                                    className="shrink-0 cursor-pointer rounded-lg bg-[#0754AD] px-3 py-1.5 text-[13px] font-medium text-white hover:bg-[#064590] disabled:cursor-not-allowed disabled:bg-emerald-50 disabled:text-emerald-700"
                                  >
                                    {cp.sent ? "已发送" : "发送"}
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* 浮层 4：会话详情 */}
                      {activePopover === "detail" && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.12 }}
                          className="absolute top-full right-5 z-30 mt-1.5 w-[340px] max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
                        >
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-[14px] font-semibold text-[#1F2329]">会话技术详情</span>
                            <button
                              type="button"
                              onClick={() => setActivePopover(null)}
                              aria-label="关闭详情浮层"
                              className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="space-y-2 text-[13px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">会话 ID</span>
                              <button
                                type="button"
                                onClick={() => handleCopyText(activeConversation.sessionDetail.sessionId, "会话 ID")}
                                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[13px] text-[#0754AD] hover:underline"
                              >
                                <span>{activeConversation.sessionDetail.sessionId}</span>
                                <Copy className="h-3 w-3" />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">渠道</span>
                              <span className="font-medium text-slate-800">
                                {activeConversation.sessionDetail.channel}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">买家语种</span>
                              <span className="font-medium text-slate-800">
                                {activeConversation.sessionDetail.buyerLanguage}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">首响耗时</span>
                              <span className="font-medium text-slate-800 tabular-nums">
                                {activeConversation.sessionDetail.firstResponseSec}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">消息条数</span>
                              <span className="font-medium text-slate-800 tabular-nums">
                                {activeConversation.sessionDetail.totalMessages} 条
                              </span>
                            </div>
                          </div>

                          <div className="mt-3.5 border-t border-slate-100 pt-3">
                            <button
                              type="button"
                              onClick={() => {
                                setActivePopover(null);
                                onNotify("已运行一次 AI 规则复核");
                              }}
                              className="inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#E8F6F7] text-[13px] font-semibold text-[#086B74] hover:bg-[#d7f0f2]"
                            >
                              <Bot className="h-4 w-4" />
                              <span>立即运行一次 AI 诊断</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 消息流（增大留白、柔和气泡） */}
                  <div className="flex-1 space-y-4 overflow-y-auto bg-[#F7F9FC] px-6 py-5">
                    <AnimatePresence>
                      {isSummaryOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="rounded-xl border border-[#086B74]/20 bg-[#ECF8F9] p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#086B74]">
                              <Sparkles className="h-4 w-4" />
                              <span>AI 会话总结</span>
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCopyText(activeConversation.summaryText, "会话总结")}
                                className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[13px] font-medium text-[#086B74] hover:bg-[#086B74]/10"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                <span>复制</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleToggleSummary}
                                aria-label="收起总结"
                                className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-700"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
                            {activeConversation.summaryText}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {activeConversation.messages.map((msg) => {
                      if (msg.role === "system") {
                        return (
                          <div key={msg.id} className="flex justify-center py-1">
                            <span className="text-[13px] text-slate-500">
                              {msg.content} · <span className="tabular-nums">{msg.timestamp}</span>
                            </span>
                          </div>
                        );
                      }

                      const isBuyer = msg.role === "buyer";
                      const isAi = msg.role === "ai";

                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isBuyer ? "items-start" : "items-end"}`}
                        >
                          <div className="mb-1 flex items-center gap-2 px-1 text-[13px] text-slate-400">
                            <span
                              className={`font-medium ${
                                isAi ? "text-[#086B74]" : isBuyer ? "text-slate-600" : "text-[#0754AD]"
                              }`}
                            >
                              {msg.senderName}
                            </span>
                            <span className="tabular-nums">{msg.timestamp}</span>
                          </div>

                          <div
                            className={`max-w-[76%] rounded-2xl px-4 py-3 ${
                              isBuyer
                                ? "rounded-tl-sm border border-slate-200/70 bg-white text-[#1F2329]"
                                : isAi
                                ? "rounded-tr-sm bg-[#ECF8F9] text-[#14353A]"
                                : "rounded-tr-sm bg-[#EDF4FC] text-[#122B4D]"
                            }`}
                          >
                            {msg.productCard && (
                              <div className="mb-2.5 flex items-center gap-2.5 rounded-lg bg-[#F7F9FC] p-2.5">
                                <ProductThumb kind={msg.productCard.thumbKind} />
                                <div className="min-w-0">
                                  <p className="truncate text-[13px] font-medium text-slate-800">
                                    {msg.productCard.title}
                                  </p>
                                  <p className="text-[13px] text-slate-500 tabular-nums">
                                    {msg.productCard.sku} · {msg.productCard.price}
                                  </p>
                                </div>
                              </div>
                            )}

                            <p className="text-[14px] leading-relaxed">{msg.content}</p>

                            {showTranslations && msg.translatedContent && (
                              <p className="mt-2 border-t border-slate-200/70 pt-2 text-[13px] leading-relaxed text-slate-500">
                                {msg.translatedContent}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 底部回复编辑区（单行 AI 建议 + 页脚整合自动翻译与发送） */}
                  <div className="shrink-0 border-t border-slate-200/80 bg-white px-5 py-3">
                    {activeConversation.aiSuggestions.length > 0 && (
                      <div className="mb-2 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[13px] text-slate-500">
                          <Sparkles className="h-3.5 w-3.5 text-[#086B74]" />
                          <span>AI 建议</span>
                        </span>
                        {activeConversation.aiSuggestions.map((sug) => (
                          <button
                            key={sug.label}
                            type="button"
                            title={sug.zhHint}
                            onClick={() => {
                              setComposerText(sug.replyText);
                              onNotify(`已填入建议：${sug.zhHint}`);
                            }}
                            className="inline-flex h-7 cursor-pointer items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-[#086B74]/30 hover:bg-[#ECF8F9] hover:text-[#086B74]"
                          >
                            {sug.label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="relative rounded-xl border border-slate-200 bg-[#FAFBFD] transition-colors focus-within:border-[#0754AD] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0754AD]/15">
                      <textarea
                        rows={2}
                        value={composerText}
                        onChange={(e) => setComposerText(e.target.value)}
                        onKeyDown={handleComposerKeyDown}
                        placeholder={`回复 ${activeConversation.buyerName}（Ctrl/Cmd + Enter 发送）...`}
                        className="w-full resize-none bg-transparent px-3.5 pt-2.5 pb-1 text-[14px] leading-relaxed text-[#1F2329] placeholder:text-slate-400 focus:outline-none"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2.5">
                        <div className="relative flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onNotify("支持上传图片与售后凭证 PDF")}
                            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-slate-500 hover:bg-slate-200/55 hover:text-slate-900"
                          >
                            <Paperclip className="h-3.5 w-3.5" />
                            <span>附件</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEmojiMenuOpen((v) => !v)}
                            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-slate-500 hover:bg-slate-200/55 hover:text-slate-900"
                          >
                            <Smile className="h-3.5 w-3.5" />
                            <span>表情</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActivePopover("coupons")}
                            className="inline-flex h-7.5 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-slate-500 hover:bg-slate-200/55 hover:text-slate-900"
                          >
                            <Ticket className="h-3.5 w-3.5" />
                            <span>优惠券</span>
                          </button>

                          <div className="mx-1 h-3.5 w-[1px] bg-slate-200" />

                          <NiceSwitch
                            checked={autoTranslateSend}
                            onCheckedChange={setAutoTranslateSend}
                            label="自动翻译"
                          />

                          {emojiMenuOpen && (
                            <div className="absolute bottom-full left-0 z-20 mb-1.5 flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
                              {QUICK_EMOJIS.map((em) => (
                                <button
                                  key={em}
                                  type="button"
                                  onClick={() => {
                                    setComposerText((prev) => prev + em);
                                    setEmojiMenuOpen(false);
                                  }}
                                  className="h-7.5 w-7.5 cursor-pointer rounded text-[15px] hover:bg-slate-100"
                                >
                                  {em}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={!composerText.trim()}
                          onClick={handleSendReply}
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#064590] disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>发送</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* 弹窗 1：EscalationDetailModal */}
      <Dialog.Root open={escalationModalOpen} onOpenChange={setEscalationModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[540px] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            {activeConversation?.escalation && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Dialog.Title className="flex items-center gap-2 text-[17px] font-semibold text-[#1F2329]">
                      <AlertTriangle className="h-5 w-5 text-rose-600" />
                      <span>人工升级处理详情</span>
                    </Dialog.Title>
                    <Dialog.Description className="mt-1 text-[13px] text-slate-500">
                      {activeConversation.shopName} · {activeConversation.buyerName} ·{" "}
                      {activeConversation.escalation.platformVersion}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="关闭弹窗"
                      className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F7F9FC] px-3.5 py-2.5 text-[13px]">
                  <button
                    type="button"
                    onClick={() => handleCopyText(activeConversation.escalation!.id, "升级单号")}
                    className="inline-flex cursor-pointer items-center gap-1 font-mono font-semibold text-[#0754AD] tabular-nums hover:underline"
                  >
                    <span>{activeConversation.escalation.id}</span>
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-slate-500 tabular-nums">
                    {activeConversation.escalation.createdAt}
                  </span>
                </div>

                <div className="mt-3.5">
                  <h4 className="text-[13px] font-semibold text-slate-700">升级原因</h4>
                  <p className="mt-1.5 rounded-lg bg-rose-50/70 px-3.5 py-2.5 text-[13px] leading-relaxed text-rose-900">
                    {activeConversation.escalation.reason}
                  </p>
                </div>

                <div className="mt-3.5">
                  <div className="flex items-center justify-between">
                    <h4 className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-700">
                      <FileText className="h-3.5 w-3.5 text-slate-500" />
                      <span>传递上下文</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => handleCopyText(activeConversation.escalation!.context, "升级上下文")}
                      className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#0754AD] hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制</span>
                    </button>
                  </div>
                  <pre className="mt-1.5 max-h-[130px] overflow-y-auto rounded-lg bg-slate-50 p-3 font-sans text-[13px] leading-relaxed whitespace-pre-wrap text-slate-700">
                    {activeConversation.escalation.context}
                  </pre>
                </div>

                <div className="mt-3.5">
                  <label htmlFor="esc-guidance" className="block text-[13px] font-semibold text-slate-700">
                    人工处理备注
                  </label>
                  <textarea
                    id="esc-guidance"
                    rows={2}
                    value={escalationGuidance}
                    onChange={(e) => setEscalationGuidance(e.target.value)}
                    placeholder="填写处理方案（例如：同意补发密封盖 + 发放 $5 关怀券）"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-slate-700">
                    <NiceCheckbox
                      checked={escalationMarkResolved}
                      onCheckedChange={setEscalationMarkResolved}
                      ariaLabel="标记为已解决"
                    />
                    <span>提交并标记为已解决</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEscalationModalOpen(false);
                        setDismissConfirmOpen(true);
                      }}
                      className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      仅关闭升级
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitEscalationModal}
                      className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-semibold text-white hover:bg-[#064590]"
                    >
                      确认提交
                    </button>
                  </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 弹窗 2：关闭升级确认弹窗 */}
      <Dialog.Root open={dismissConfirmOpen} onOpenChange={setDismissConfirmOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[380px] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">确认关闭人工升级？</Dialog.Title>
            <Dialog.Description className="mt-2 text-[13px] leading-relaxed text-slate-600">
              关闭后该会话将移出「升级待处理」队列，并恢复普通会话状态。
            </Dialog.Description>
            <div className="mt-4 flex justify-end gap-2">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  取消
                </button>
              </Dialog.Close>
              <button
                type="button"
                onClick={handleConfirmDismissEscalation}
                className="h-8.5 cursor-pointer rounded-lg bg-rose-600 px-3.5 text-[13px] font-semibold text-white hover:bg-rose-700"
              >
                确认关闭
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* 弹窗 3：结束会话确认弹窗 */}
      <Dialog.Root open={endSessionConfirmOpen} onOpenChange={setEndSessionConfirmOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-[1px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[380px] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">确认结束当前会话？</Dialog.Title>
            <Dialog.Description className="mt-2 text-[13px] leading-relaxed text-slate-600">
              结束后该会话将标记为已完成；买家后续再次发来新消息时会自动恢复。
            </Dialog.Description>
            <div className="mt-4 flex justify-end gap-2">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  取消
                </button>
              </Dialog.Close>
              <button
                type="button"
                onClick={handleConfirmEndSession}
                className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-semibold text-white hover:bg-[#064590]"
              >
                确认结束
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
