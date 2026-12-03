import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  Bot,
  CheckCircle2,
  Clock,
  Command,
  Home,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Send,
  Settings,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import logoColor from "../assets/logo-color.svg";
import logoIcon from "../assets/logo-icon.svg";
import {
  AI_LOGS,
  SHOPS_HEALTH,
  TREND_DATA,
  type AskMessage,
  type ItemCategory,
  type QueueItem,
} from "../data/mockWorkspace";
import { CountryFlag, DeadlineBadge, PersonAvatar, ProductThumb } from "../components/Visuals";
import { NiceCheckbox, SegmentedTabs, ShopSelect } from "../components/ui/Controls";

interface ByteProProps {
  items: QueueItem[];
  allItems: QueueItem[];
  aiSolvedCount: number;
  selectedShop: string;
  onSelectShop: (shop: string) => void;
  selectedCat: "all" | ItemCategory;
  onSelectCat: (cat: "all" | ItemCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onResolveItem: (id: string, actionLabel: string) => void;
  onResolveBatch: (ids: string[]) => void;
  onResetDemo: () => void;
  onOpenCmdk: () => void;
  askMessages: AskMessage[];
  onAskAi: (question: string) => void;
  onNotify: (msg: string) => void;
}

export function ByteProWorkspace({
  items,
  allItems,
  aiSolvedCount,
  selectedShop,
  onSelectShop,
  selectedCat,
  onSelectCat,
  searchQuery,
  onSearchChange,
  onResolveItem,
  onResolveBatch,
  onResetDemo,
  onOpenCmdk,
  askMessages,
  onAskAi,
  onNotify,
}: ByteProProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [trendMode, setTrendMode] = useState<"chats" | "samples">("chats");
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());
  const [detailItem, setDetailItem] = useState<QueueItem | null>(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [logsModalOpen, setLogsModalOpen] = useState(false);
  const [askInput, setAskInput] = useState("");

  const shopItems = useMemo(
    () => (selectedShop === "all" ? allItems : allItems.filter((i) => i.shop === selectedShop)),
    [allItems, selectedShop]
  );

  const counts = useMemo(
    () => ({
      all: shopItems.length,
      cs: shopItems.filter((i) => i.cat === "cs").length,
      aff: shopItems.filter((i) => i.cat === "aff").length,
      ops: shopItems.filter((i) => i.cat === "ops").length,
    }),
    [shopItems]
  );

  const visibleChecked = useMemo(
    () => items.filter((i) => checkedIds.has(i.id)),
    [items, checkedIds]
  );

  const aiRate = Math.min(99, Math.round((aiSolvedCount / 214) * 100));

  function toggleCheck(id: string, next: boolean) {
    setCheckedIds((prev) => {
      const copy = new Set(prev);
      if (next) copy.add(id);
      else copy.delete(id);
      return copy;
    });
  }

  function toggleAll(next: boolean) {
    if (next) setCheckedIds(new Set(items.map((i) => i.id)));
    else setCheckedIds(new Set());
  }

  const navItems = [
    { key: "workspace", label: "工作台", icon: Home, active: true },
    { key: "cs", label: "客服中心", icon: MessageSquare, badge: allItems.filter((i) => i.cat === "cs").length },
    { key: "aff", label: "达人建联", icon: Users, badge: allItems.filter((i) => i.cat === "aff").length },
    { key: "ops", label: "经营分析", icon: TrendingUp },
    { key: "knowledge", label: "知识库与策略", icon: Settings },
  ];

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#F2F5F9]">
      {/* 左侧字节系极净导航栏 */}
      <aside
        className={`flex shrink-0 flex-col border-r border-slate-200/80 bg-[#F7F9FC] transition-[width] duration-200 ${
          sidebarCollapsed ? "w-[68px]" : "w-[220px]"
        }`}
      >
        <div className="flex h-14 items-center justify-between px-3.5">
          {sidebarCollapsed ? (
            <img src={logoIcon} alt="TK匠" className="mx-auto h-7 w-7" />
          ) : (
            <img src={logoColor} alt="TK匠 TK Copilot" className="h-6.5 w-auto" />
          )}
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="收起侧栏"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center pb-2">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="展开侧栏"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="flex flex-col gap-1 px-2.5 pt-1">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            return (
              <button
                key={nav.key}
                type="button"
                onClick={() => {
                  if (!nav.active) onNotify("选定方案后将同步展开「" + nav.label + "」模块");
                }}
                className={`relative flex h-9.5 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-medium transition-colors ${
                  nav.active
                    ? "bg-white text-[#0754AD] shadow-xs ring-1 ring-slate-200/80"
                    : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
              >
                {nav.active && (
                  <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#20C4D4]" />
                )}
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!sidebarCollapsed && <span>{nav.label}</span>}
                {!sidebarCollapsed && typeof nav.badge === "number" && nav.badge > 0 && (
                  <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-50 px-1.5 text-[13px] font-semibold text-rose-600 tabular-nums">
                    {nav.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-slate-200/80 p-3">
          {!sidebarCollapsed && (
            <div className="mb-3 rounded-xl border border-slate-200/80 bg-white p-3 shadow-2xs">
              <div className="flex items-baseline justify-between text-[13px]">
                <span className="text-slate-500">AI 点数余额</span>
                <span className="font-semibold text-slate-900 tabular-nums">8,420</span>
              </div>
              <div className="my-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-[#0754AD] to-[#086B74]" />
              </div>
              <div className="flex items-center justify-between text-[13px] text-slate-500">
                <span>本月已用 62%</span>
                <button
                  type="button"
                  onClick={() => onNotify("演示模式无需充值，已内置充足额度")}
                  className="cursor-pointer font-medium text-[#0754AD] hover:underline"
                >
                  续费
                </button>
              </div>
            </div>
          )}
          <div className={`flex items-center gap-2.5 ${sidebarCollapsed ? "justify-center" : "px-1"}`}>
            <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EBF2FC] text-[13px] font-semibold text-[#0754AD] ring-1 ring-[#0754AD]/15">
              G
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-slate-800">Golden</div>
                <div className="truncate text-[13px] text-slate-500">运营主管 · 6 店铺</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* 右侧主内容区 */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* 顶部商用栏 */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-6">
          <div className="flex items-center gap-3">
            <h1 className="m-0 text-[16px] font-semibold text-slate-900">工作台 · 今日经营总览</h1>
            <span className="h-4 w-px bg-slate-200" />
            <ShopSelect value={selectedShop} onValueChange={onSelectShop} />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCmdk}
              className="inline-flex h-8.5 min-w-[210px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 text-[13px] text-slate-500 transition-colors hover:border-slate-300 hover:bg-white"
            >
              <Command className="h-3.5 w-3.5 text-slate-400" />
              <span>搜索待办或问 TK匠...</span>
              <span className="ml-auto rounded border border-slate-200 bg-white px-1.5 text-[13px] text-slate-500">
                ⌘K
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLogsModalOpen(true)}
              aria-label="查看 AI 托管动态"
              className="relative inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#20C4D4]" />
            </button>

            <button
              type="button"
              onClick={() => setCopilotOpen((v) => !v)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-[#086B74]/30 bg-[#E6F4F5] px-3 text-[13px] font-semibold text-[#086B74] transition-colors hover:bg-[#D5ECEE]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>TK匠 智能伙伴</span>
            </button>
          </div>
        </header>

        {/* 可滚动工作台正文 */}
        <main className="flex-1 overflow-y-auto px-6 py-5">
          <div className="mx-auto flex max-w-[1380px] flex-col gap-4">
            {/* 4 张高颜值商用 KPI 卡片 */}
            <section className="grid grid-cols-4 gap-4" aria-label="今日核心指标">
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-slate-500">今日买家会话</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EBF2FC] text-[#0754AD]">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[26px] font-semibold tracking-tight text-slate-900 tabular-nums">214</span>
                  <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[13px] font-medium text-emerald-700 tabular-nums">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    12%
                  </span>
                </div>
                <div className="mt-1 text-[13px] text-slate-500">覆盖美、德、英 6 家店铺</div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-slate-500">AI 独立解决率</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F4F5] text-[#086B74]">
                    <Bot className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[26px] font-semibold tracking-tight text-[#086B74] tabular-nums">
                    {aiRate}%
                  </span>
                  <span className="text-[13px] font-medium text-slate-600 tabular-nums">
                    {aiSolvedCount} / 214 单
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#086B74] to-[#20C4D4] transition-[width] duration-300"
                    style={{ width: `${aiRate}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-slate-500">今日节省人工工时</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                    <Clock className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[26px] font-semibold tracking-tight text-slate-900 tabular-nums">14.2h</span>
                  <span className="text-[13px] font-medium text-slate-500">约合 1.8 名客服</span>
                </div>
                <div className="mt-1 text-[13px] text-slate-500">平均首次响应 12 秒</div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-slate-500">达人推广触达与放行</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                    <Users className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[26px] font-semibold tracking-tight text-slate-900 tabular-nums">7,842</span>
                  <span className="text-[13px] font-medium text-[#0754AD] tabular-nums">自动放样 412</span>
                </div>
                <div className="mt-1 text-[13px] text-slate-500">
                  待人工复核 {allItems.filter((i) => i.cat === "aff").length} 项
                </div>
              </div>
            </section>

            {/* 双栏 Recharts 真图表 + 店铺健康榜 */}
            <section className="grid grid-cols-12 gap-4">
              {/* 左 7 列：Recharts 7日趋势图 */}
              <div className="col-span-12 rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs xl:col-span-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="m-0 text-[16px] font-semibold text-slate-900">
                      {trendMode === "chats" ? "近 7 日 AI 自动接待与人工接管趋势" : "近 7 日达人触达与自动放样趋势"}
                    </h2>
                    <div className="text-[13px] text-slate-500">
                      {trendMode === "chats"
                        ? "AI 独立解决占比连续 7 天稳定在 82% 以上"
                        : "4 条在跑推广计划自动跟进与申样初筛表现"}
                    </div>
                  </div>
                  <SegmentedTabs
                    id="byte-trend"
                    value={trendMode}
                    onChange={(v) => setTrendMode(v as "chats" | "samples")}
                    options={[
                      { value: "chats", label: "客服接待" },
                      { value: "samples", label: "达人建联" },
                    ]}
                  />
                </div>

                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {trendMode === "chats" ? (
                      <AreaChart data={TREND_DATA} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gradAiByte" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#086B74" stopOpacity={0.28} />
                            <stop offset="100%" stopColor="#086B74" stopOpacity={0.02} />
                          </linearGradient>
                          <linearGradient id="gradHumanByte" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0754AD" stopOpacity={0.18} />
                            <stop offset="100%" stopColor="#0754AD" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 13, fill: "#64748B" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 13, fill: "#64748B" }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: 10,
                            border: "1px solid #E2E8F0",
                            boxShadow: "0 10px 24px rgba(15,23,42,0.10)",
                            fontSize: 13,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="aiSolved"
                          name="AI 独立解决"
                          stroke="#086B74"
                          strokeWidth={2.2}
                          fill="url(#gradAiByte)"
                        />
                        <Area
                          type="monotone"
                          dataKey="humanHandled"
                          name="转人工处理"
                          stroke="#0754AD"
                          strokeWidth={2}
                          fill="url(#gradHumanByte)"
                        />
                      </AreaChart>
                    ) : (
                      <AreaChart data={TREND_DATA} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="gradOutreachByte" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0754AD" stopOpacity={0.25} />
                            <stop offset="100%" stopColor="#0754AD" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 13, fill: "#64748B" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 13, fill: "#64748B" }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            borderRadius: 10,
                            border: "1px solid #E2E8F0",
                            boxShadow: "0 10px 24px rgba(15,23,42,0.10)",
                            fontSize: 13,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="outreachCount"
                          name="达人触达数"
                          stroke="#0754AD"
                          strokeWidth={2.2}
                          fill="url(#gradOutreachByte)"
                        />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 右 5 列：授权店铺实时健康榜（点击联动过滤下方表格） */}
              <div className="col-span-12 flex flex-col rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs xl:col-span-5">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <h2 className="m-0 text-[16px] font-semibold text-slate-900">授权店铺实时健康榜</h2>
                    <div className="text-[13px] text-slate-500">点击任意店铺即时联动下方待办表</div>
                  </div>
                  {selectedShop !== "all" && (
                    <button
                      type="button"
                      onClick={() => onSelectShop("all")}
                      className="cursor-pointer rounded-md bg-slate-100 px-2 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-200"
                    >
                      查看全部
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col divide-y divide-slate-100">
                  {SHOPS_HEALTH.map((shop) => {
                    const pendingCount = allItems.filter((i) => i.shop === shop.name).length;
                    const active = selectedShop === shop.name;
                    return (
                      <button
                        key={shop.name}
                        type="button"
                        onClick={() => onSelectShop(active ? "all" : shop.name)}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors ${
                          active ? "bg-[#EBF2FC]" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <CountryFlag code={shop.country} />
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-semibold text-slate-900">{shop.name}</div>
                            <div className="text-[13px] text-slate-500 tabular-nums">
                              今日会话 {shop.todayChats} · {shop.gmvLabel}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <div className="w-20">
                            <div className="mb-1 flex justify-between text-[13px] font-medium text-[#086B74] tabular-nums">
                              <span>AI</span>
                              <span>{shop.aiRate}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full bg-[#086B74]" style={{ width: `${shop.aiRate}%` }} />
                            </div>
                          </div>
                          <span
                            className={`inline-flex min-w-[68px] justify-center rounded-md px-2 py-0.5 text-[13px] font-semibold tabular-nums ${
                              pendingCount > 0 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {pendingCount > 0 ? `待拍板 ${pendingCount}` : "已清零"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 第二屏：企业级待拍板执行表格 */}
            <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="m-0 text-[16px] font-semibold text-slate-900">需要你拍板的事项</h2>
                  <SegmentedTabs
                    id="byte-cat"
                    value={selectedCat}
                    onChange={(v) => onSelectCat(v as "all" | ItemCategory)}
                    options={[
                      { value: "all", label: "全部", count: counts.all },
                      { value: "cs", label: "客服", count: counts.cs },
                      { value: "aff", label: "达人", count: counts.aff },
                      { value: "ops", label: "经营", count: counts.ops },
                    ]}
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8.5 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 focus-within:border-[#0754AD] focus-within:bg-white">
                    <Search className="h-3.5 w-3.5 text-slate-400" />
                    <input
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="搜索买家、达人或商品..."
                      className="w-44 bg-transparent text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 批量处理工具条 */}
              <AnimatePresence>
                {visibleChecked.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-b border-[#0754AD]/15 bg-[#EBF2FC]"
                  >
                    <div className="flex items-center justify-between px-5 py-2.5">
                      <span className="text-[13px] font-semibold text-[#0754AD] tabular-nums">
                        已选中 {visibleChecked.length} 项待决事项
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCheckedIds(new Set())}
                          className="cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          取消选择
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onResolveBatch(visibleChecked.map((i) => i.id));
                            setCheckedIds(new Set());
                          }}
                          className="cursor-pointer rounded-md bg-[#0754AD] px-3 py-1 text-[13px] font-medium text-white shadow-xs hover:bg-[#04428D]"
                        >
                          批量批准并交由 AI 执行
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 表头 */}
              <div className="grid grid-cols-[28px_1.5fr_1fr_115px_170px] items-center gap-4 border-b border-slate-100 bg-slate-50/80 px-5 py-2.5 text-[13px] font-medium text-slate-500">
                <NiceCheckbox
                  checked={items.length > 0 && visibleChecked.length === items.length}
                  onCheckedChange={toggleAll}
                  ariaLabel="全选待办"
                />
                <span>待决事项与 AI 判断依据</span>
                <span>关联商品与店铺</span>
                <span>平台时限</span>
                <span className="text-right">操作</span>
              </div>

              {/* 表体 */}
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
                  <CheckCircle2 className="h-9 w-9 text-[#086B74]" />
                  <div className="text-[16px] font-semibold text-slate-900">当前筛选下待办已全部结案</div>
                  <div className="text-[14px] text-slate-500">AI 数字员工将继续 24 小时跟进买家与达人动态。</div>
                  <button
                    type="button"
                    onClick={onResetDemo}
                    className="mt-2 cursor-pointer rounded-lg bg-[#0754AD] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#04428D]"
                  >
                    恢复示例待办
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  <AnimatePresence initial={false}>
                    {items.map((item, idx) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 18 }}
                        transition={{ duration: 0.18 }}
                        onClick={() => setDetailItem(item)}
                        className="grid cursor-pointer grid-cols-[28px_1.5fr_1fr_115px_170px] items-center gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50/90"
                      >
                        <div onClick={(e) => e.stopPropagation()}>
                          <NiceCheckbox
                            checked={checkedIds.has(item.id)}
                            onCheckedChange={(v) => toggleCheck(item.id, v)}
                            ariaLabel={`选择 ${item.title}`}
                          />
                        </div>

                        <div className="flex min-w-0 items-center gap-3">
                          <PersonAvatar initials={item.avatarInitials} gradient={item.avatarGradient} />
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-semibold text-slate-900">{item.title}</div>
                            <div className="mt-0.5 truncate text-[13px] text-slate-600">
                              <span className="font-semibold text-[#086B74]">{item.aiLabel}：</span>
                              {item.aiReason}
                            </div>
                          </div>
                        </div>

                        <div className="flex min-w-0 items-center gap-2.5">
                          <ProductThumb kind={item.thumbKind} />
                          <div className="min-w-0">
                            <div className="truncate text-[13px] font-medium text-slate-800">{item.productName}</div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-slate-500">
                              <CountryFlag code={item.country} />
                              <span className="truncate">{item.shop}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <DeadlineBadge text={item.deadline} urgency={item.urgency} />
                        </div>

                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setDetailItem(item)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                          >
                            证据
                          </button>
                          <button
                            type="button"
                            onClick={() => onResolveItem(item.id, item.action)}
                            className={`cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                              idx === 0
                                ? "bg-gradient-to-b from-[#0D66CC] to-[#0754AD] text-white shadow-xs hover:from-[#0958B6] hover:to-[#04428D]"
                                : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                            }`}
                          >
                            {item.action}
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* 右侧飞书风格「证据与审批抽屉」 */}
      <AnimatePresence>
        {detailItem && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDetailItem(null)}
              className="fixed inset-0 z-30 bg-slate-900/20 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              className="fixed top-0 right-0 bottom-0 z-40 flex w-[450px] max-w-full flex-col border-l border-slate-200 bg-white shadow-2xl"
              aria-label="事项证据与审批"
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <PersonAvatar initials={detailItem.avatarInitials} gradient={detailItem.avatarGradient} />
                  <div className="min-w-0">
                    <h3 className="m-0 truncate text-[16px] font-semibold text-slate-900">{detailItem.title}</h3>
                    <div className="flex items-center gap-2 text-[13px] text-slate-500">
                      <CountryFlag code={detailItem.country} />
                      <span>{detailItem.shop}</span>
                      <span>·</span>
                      <span>{detailItem.orderId}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="关闭抽屉"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {/* 商品与关键指标 */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-3">
                    <ProductThumb kind={detailItem.thumbKind} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-semibold text-slate-900">{detailItem.productName}</div>
                      <div className="text-[13px] text-slate-500">{detailItem.personName} · {detailItem.personHandle}</div>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3">
                    {detailItem.metricsRow.map((m) => (
                      <div key={m.label}>
                        <div className="text-[13px] text-slate-500">{m.label}</div>
                        <div className="text-[14px] font-semibold text-slate-900 tabular-nums">{m.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI 停下原因 */}
                <div className="rounded-xl border border-[#086B74]/25 bg-[#E6F4F5] p-3.5">
                  <div className="mb-1 flex items-center gap-1.5 text-[13px] font-semibold text-[#086B74]">
                    <Bot className="h-4 w-4" />
                    <span>{detailItem.aiLabel}原因与边界</span>
                  </div>
                  <div className="text-[14px] text-slate-800">{detailItem.aiReason}</div>
                </div>

                {/* 真实多轮对话气泡 */}
                <div className="space-y-3">
                  <div className="text-[13px] font-semibold text-slate-500">现场对话与上下文</div>
                  {detailItem.conversation.map((b, i) => (
                    <div
                      key={i}
                      className={`rounded-xl border p-3 ${
                        b.sender === "ai"
                          ? "border-[#086B74]/25 bg-[#F4FAFA]"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between text-[13px]">
                        <span className={`font-semibold ${b.sender === "ai" ? "text-[#086B74]" : "text-slate-700"}`}>
                          {b.sender === "ai" ? "TK匠 AI" : detailItem.personName}
                        </span>
                        <span className="text-slate-400 tabular-nums">{b.time}</span>
                      </div>
                      <div className="text-[14px] text-slate-900">{b.original}</div>
                      {b.translation && (
                        <div className="mt-1.5 border-t border-slate-200/70 pt-1.5 text-[13px] text-slate-600">
                          {b.translation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 p-4">
                {detailItem.choices.map((ch) => (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => {
                      onResolveItem(detailItem.id, ch.label);
                      setDetailItem(null);
                    }}
                    className={`w-full cursor-pointer rounded-lg px-4 py-2 text-[14px] font-medium transition-colors ${
                      ch.primary
                        ? "bg-gradient-to-b from-[#0D66CC] to-[#0754AD] text-white shadow-xs hover:from-[#0958B6] hover:to-[#04428D]"
                        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 右侧飞书智能伙伴侧滑抽屉 */}
      <AnimatePresence>
        {copilotOpen && (
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className="fixed top-0 right-0 bottom-0 z-40 flex w-[400px] max-w-full flex-col border-l border-slate-200 bg-[#F8FAFC] shadow-2xl"
            aria-label="TK匠 智能伙伴"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F4F5] text-[#086B74]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="m-0 text-[15px] font-semibold text-slate-900">TK匠 智能伙伴</h3>
                  <div className="text-[13px] text-[#086B74]">
                    {selectedShop === "all" ? "跨 6 家授权店铺实时协同" : `当前聚焦：${selectedShop}`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCopilotOpen(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {askMessages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl border p-3 text-[14px] ${
                    m.role === "user"
                      ? "ml-8 border-slate-200 bg-white text-slate-900"
                      : "border-[#086B74]/20 border-l-3 border-l-[#086B74] bg-white text-slate-800 shadow-2xs"
                  }`}
                >
                  {m.role === "ai" && (
                    <div className="mb-1 text-[13px] font-semibold text-[#086B74]">TK匠 汇总</div>
                  )}
                  <div>{m.text}</div>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-3">
                      {m.links.map((lk) => (
                        <button
                          key={lk.label}
                          type="button"
                          onClick={() => onSelectShop(lk.shop)}
                          className="cursor-pointer text-[13px] font-medium text-[#0754AD] underline underline-offset-3 hover:text-[#04428D]"
                        >
                          {lk.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 bg-white p-3">
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {["今天超时风险最高的 3 件事", "美区和德区 AI 解决率对比", "高 GMV 待审达人汇总"].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onAskAi(q)}
                    className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[13px] text-slate-700 hover:border-[#086B74] hover:bg-[#E6F4F5] hover:text-[#086B74]"
                  >
                    {q.replace("今天", "").replace("对比", "")}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!askInput.trim()) return;
                  onAskAi(askInput);
                  setAskInput("");
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={askInput}
                  onChange={(e) => setAskInput(e.target.value)}
                  placeholder="询问店铺进度、超时售后或达人..."
                  className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-[14px] focus:border-[#0754AD] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white hover:bg-[#04428D]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>发送</span>
                </button>
              </form>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* AI 托管动态弹窗 */}
      <AnimatePresence>
        {logsModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLogsModalOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="fixed top-[16vh] left-1/2 z-50 w-[520px] max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="m-0 text-[16px] font-semibold text-slate-900">AI 最近自动托管记录</h3>
                <button
                  type="button"
                  onClick={() => setLogsModalOpen(false)}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {AI_LOGS.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 py-3">
                    <CountryFlag code={log.country} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-semibold text-slate-800">{log.shop}</span>
                        <span className="text-slate-400 tabular-nums">{log.time}</span>
                      </div>
                      <div className="mt-0.5 text-[14px] text-slate-700">{log.summary}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
