import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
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
  Zap,
} from "lucide-react";
import logoColor from "../assets/logo-color.svg";
import logoIcon from "../assets/logo-icon.svg";
import {
  TREND_DATA,
  type AskMessage,
  type ItemCategory,
  type QueueItem,
} from "../data/mockWorkspace";
import { CountryFlag, DeadlineBadge, PersonAvatar, ProductThumb } from "../components/Visuals";
import { NiceSlider, NiceSwitch, SegmentedTabs, ShopSelect } from "../components/ui/Controls";

interface AiNativeProps {
  items: QueueItem[];
  allItems: QueueItem[];
  aiSolvedCount: number;
  selectedShop: string;
  onSelectShop: (shop: string) => void;
  selectedCat: "all" | ItemCategory;
  onSelectCat: (cat: "all" | ItemCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  refundThreshold: number;
  onRefundThresholdChange: (v: number) => void;
  outreachRunning: boolean;
  onOutreachRunningChange: (v: boolean) => void;
  onResolveItem: (id: string, actionLabel: string) => void;
  onResetDemo: () => void;
  onOpenCmdk: () => void;
  askMessages: AskMessage[];
  onAskAi: (question: string) => void;
  onNotify: (msg: string) => void;
}

export function AiNativeWorkspace({
  items,
  allItems,
  aiSolvedCount,
  selectedShop,
  onSelectShop,
  selectedCat,
  onSelectCat,
  searchQuery,
  onSearchChange,
  refundThreshold,
  onRefundThresholdChange,
  outreachRunning,
  onOutreachRunningChange,
  onResolveItem,
  onResetDemo,
  onOpenCmdk,
  askMessages,
  onAskAi,
  onNotify,
}: AiNativeProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("q1");
  const [rightMode, setRightMode] = useState<"approve" | "ask">("approve");
  const [topAsk, setTopAsk] = useState("");
  const [panelAsk, setPanelAsk] = useState("");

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

  const activeItem = useMemo(
    () => items.find((i) => i.id === selectedId) ?? items[0] ?? null,
    [items, selectedId]
  );

  const aiRate = Math.min(99, Math.round((aiSolvedCount / 214) * 100));
  const pieData = [
    { name: "AI 独立解决", value: aiRate, color: "#086B74" },
    { name: "转人工处理", value: 100 - aiRate, color: "#E2E8F0" },
  ];

  const navItems = [
    { key: "workspace", label: "工作台", icon: Home, active: true },
    { key: "cs", label: "客服", icon: MessageSquare, badge: allItems.filter((i) => i.cat === "cs").length },
    { key: "aff", label: "达人", icon: Users, badge: allItems.filter((i) => i.cat === "aff").length },
    { key: "ops", label: "经营", icon: TrendingUp },
    { key: "knowledge", label: "策略与知识库", icon: Settings },
  ];

  return (
    <div className="flex min-h-0 flex-1 bg-[#EEF2F7] p-2 pl-0">
      {/* 极净外框静音导航 */}
      <aside
        className={`flex shrink-0 flex-col px-2.5 py-2 transition-[width] duration-200 ${
          sidebarCollapsed ? "w-[64px]" : "w-[206px]"
        }`}
      >
        <div className="flex h-11 items-center justify-between px-1.5">
          {sidebarCollapsed ? (
            <img src={logoIcon} alt="TK匠" className="mx-auto h-6.5 w-6.5" />
          ) : (
            <img src={logoColor} alt="TK匠 TK Copilot" className="h-6 w-auto" />
          )}
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="收起侧栏"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70"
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
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="mt-2 flex flex-col gap-1">
          {navItems.map((nav) => {
            const Icon = nav.icon;
            return (
              <button
                key={nav.key}
                type="button"
                onClick={() => {
                  if (!nav.active) onNotify("选定 AI-Native 方案后将同步展开「" + nav.label + "」");
                }}
                className={`relative flex h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-medium transition-colors ${
                  nav.active
                    ? "bg-white text-[#0754AD] shadow-xs ring-1 ring-slate-900/5"
                    : "text-slate-600 hover:bg-slate-900/5 hover:text-slate-900"
                } ${sidebarCollapsed ? "justify-center px-0" : ""}`}
              >
                {nav.active && (
                  <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#20C4D4]" />
                )}
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!sidebarCollapsed && <span>{nav.label}</span>}
                {!sidebarCollapsed && typeof nav.badge === "number" && nav.badge > 0 && (
                  <span className="ml-auto text-[13px] font-semibold text-rose-600 tabular-nums">
                    {nav.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-slate-200/90 pt-3">
          {!sidebarCollapsed && (
            <div className="mb-3 px-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="text-slate-500">AI 点数余额</span>
                <span className="font-semibold text-slate-900 tabular-nums">8,420</span>
              </div>
              <div className="my-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-[#0754AD] to-[#086B74]" />
              </div>
            </div>
          )}
          <div className={`flex items-center gap-2.5 px-1 ${sidebarCollapsed ? "justify-center" : ""}`}>
            <div className="inline-flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full bg-[#EBF2FC] text-[13px] font-semibold text-[#0754AD]">
              G
            </div>
            {!sidebarCollapsed && <span className="text-[13px] font-medium text-slate-700">Golden · 主管</span>}
          </div>
        </div>
      </aside>

      {/* 内嵌浮雕纯白画布 (Linear / Attio Light 标志性壳体) */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.06),0_12px_32px_-12px_rgba(15,23,42,0.10)]">
        {/* 顶栏 */}
        <header className="flex h-13 shrink-0 items-center justify-between gap-4 border-b border-slate-100 px-5">
          <div className="flex items-center gap-3">
            <ShopSelect value={selectedShop} onValueChange={onSelectShop} />
            <div className="hidden items-center gap-3 text-[13px] text-slate-500 md:flex">
              <span>
                升级待处理 <strong className="text-rose-600 tabular-nums">{allItems.filter((i) => i.cat === "cs").length}</strong>
              </span>
              <span className="h-3.5 w-px bg-slate-200" />
              <span>
                申样待拍板 <strong className="text-slate-900 tabular-nums">{allItems.filter((i) => i.cat === "aff").length}</strong>
              </span>
              <span className="h-3.5 w-px bg-slate-200" />
              <span>
                AI 已独立解决 <strong className="text-[#086B74] tabular-nums">{aiSolvedCount}</strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenCmdk}
            className="inline-flex h-8.5 min-w-[220px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-[13px] text-slate-500 transition-colors hover:border-slate-300 hover:bg-white"
          >
            <Command className="h-3.5 w-3.5 text-slate-400" />
            <span>全局命令或问 TK匠...</span>
            <span className="ml-auto rounded border border-slate-200 bg-white px-1.5 text-[13px]">⌘K</span>
          </button>
        </header>

        {/* 顶部微极光 AI 指挥中枢 + 在岗数字员工实时调控 */}
        <section
          className="grid shrink-0 grid-cols-12 gap-4 border-b border-slate-100 px-5 py-3.5"
          style={{
            background:
              "radial-gradient(ellipse 65% 120% at 15% 0%, rgba(7, 84, 173, 0.055), transparent 65%), radial-gradient(ellipse 55% 120% at 85% 0%, rgba(8, 107, 116, 0.06), transparent 65%)",
          }}
        >
          {/* 左：AI 指挥输入框 */}
          <div className="col-span-12 flex flex-col justify-center gap-2 lg:col-span-7">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!topAsk.trim()) return;
                onAskAi(topAsk);
                setRightMode("ask");
                setTopAsk("");
              }}
              className="flex items-center gap-2 rounded-xl border border-[#086B74]/25 bg-white px-3 py-1.5 shadow-[0_2px_10px_-4px_rgba(8,107,116,0.16)]"
            >
              <Zap className="h-4 w-4 shrink-0 text-[#086B74]" />
              <input
                value={topAsk}
                onChange={(e) => setTopAsk(e.target.value)}
                placeholder="直接向 TK匠 下达跨店指令，例如：今天哪些售后快超时？"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-gradient-to-b from-[#0D66CC] to-[#0754AD] px-3 py-1 text-[13px] font-medium text-white shadow-xs hover:from-[#0958B6] hover:to-[#04428D]"
              >
                询问
              </button>
            </form>
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="font-medium text-[#086B74]">快捷指令：</span>
              {["今天超时风险最高的 3 件事", "美区和德区 AI 解决率对比", "高 GMV 待审达人汇总"].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    onAskAi(q);
                    setRightMode("ask");
                  }}
                  className="cursor-pointer rounded-md border border-slate-200/90 bg-white/90 px-2.5 py-0.5 text-[13px] text-slate-700 hover:border-[#086B74] hover:text-[#086B74]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* 右：2 个数字员工实时微控 */}
          <div className="col-span-12 grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white/95 px-3.5 py-2.5 shadow-2xs">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold text-slate-800">AI 客服自动退款红线</span>
                <span className="font-semibold text-[#086B74] tabular-nums">${refundThreshold}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <NiceSlider value={refundThreshold} onValueChange={onRefundThresholdChange} />
                <span className="shrink-0 whitespace-nowrap text-[13px] text-slate-500">实时试算</span>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white/95 px-3.5 py-2.5 shadow-2xs">
              <div className="text-[13px] font-semibold text-slate-800">AI 达人外呼计划 (4 条在投)</div>
              <div className="mt-1.5 flex items-center justify-between">
                <NiceSwitch
                  checked={outreachRunning}
                  onCheckedChange={onOutreachRunningChange}
                  label={outreachRunning ? "运行中" : "已暂停"}
                />
                <span className="text-[13px] text-slate-500 tabular-nums">今日 7,842</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3 格 Recharts 微图表指标带 */}
        <section className="grid shrink-0 grid-cols-3 divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <div>
              <div className="text-[13px] font-medium text-slate-500">AI 独立解决率</div>
              <div className="text-[24px] font-semibold text-[#086B74] tabular-nums">{aiRate}%</div>
              <div className="text-[13px] text-slate-500 tabular-nums">{aiSolvedCount} / 214 单无需人工</div>
            </div>
            <div className="h-[58px] w-[58px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    innerRadius={18}
                    outerRadius={26}
                    startAngle={90}
                    endAngle={-270}
                    strokeWidth={0}
                    isAnimationActive={false}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <div>
              <div className="text-[13px] font-medium text-slate-500">近 7 日 AI 解决走势</div>
              <div className="flex items-baseline gap-2">
                <span className="text-[24px] font-semibold text-slate-900 tabular-nums">214</span>
                <span className="text-[13px] font-medium text-emerald-700 tabular-nums">+12%</span>
              </div>
              <div className="text-[13px] text-slate-500">节省人工 14.2 小时</div>
            </div>
            <div className="h-[54px] w-[130px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TREND_DATA}>
                  <defs>
                    <linearGradient id="miniAreaBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0754AD" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#0754AD" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 13, padding: "4px 8px" }}
                  />
                  <Area type="monotone" dataKey="aiSolved" name="AI解决" stroke="#0754AD" strokeWidth={2} fill="url(#miniAreaBlue)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <div>
              <div className="text-[13px] font-medium text-slate-500">达人推广触达</div>
              <div className="text-[24px] font-semibold text-slate-900 tabular-nums">7,842</div>
              <div className="text-[13px] text-slate-500 tabular-nums">已自动放样 412 · 目标 12,100</div>
            </div>
            <div className="h-[54px] w-[124px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={TREND_DATA}>
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 13, padding: "4px 8px" }}
                  />
                  <Bar dataKey="sampleApproved" name="自动放样" fill="#0754AD" radius={[3, 3, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* 下方 Master-Detail 零停顿连审工作台 */}
        <section className="grid min-h-0 flex-1 grid-cols-12">
          {/* 左 5 列：待办队列 */}
          <div className="col-span-5 flex min-h-0 flex-col border-r border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
              <SegmentedTabs
                id="ainative-cat"
                value={selectedCat}
                onChange={(v) => onSelectCat(v as "all" | ItemCategory)}
                options={[
                  { value: "all", label: "全部", count: counts.all },
                  { value: "cs", label: "客服", count: counts.cs },
                  { value: "aff", label: "达人", count: counts.aff },
                  { value: "ops", label: "经营", count: counts.ops },
                ]}
              />
              <div className="flex h-8 w-36 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 focus-within:border-[#0754AD] focus-within:bg-white">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="搜索队列..."
                  className="w-full bg-transparent text-[13px] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
                  <CheckCircle2 className="h-8 w-8 text-[#086B74]" />
                  <div className="text-[15px] font-semibold text-slate-900">队列已清零</div>
                  <button
                    type="button"
                    onClick={onResetDemo}
                    className="mt-1 cursor-pointer rounded-lg bg-[#0754AD] px-3.5 py-1.5 text-[13px] font-medium text-white"
                  >
                    恢复示例待办
                  </button>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const isSelected = activeItem?.id === item.id;
                    const overSlider = item.id === "q1" && refundThreshold >= 135;
                    return (
                      <motion.button
                        key={item.id}
                        layout
                        type="button"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.16 }}
                        onClick={() => {
                          setSelectedId(item.id);
                          setRightMode("approve");
                        }}
                        className={`flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition-colors ${
                          isSelected ? "bg-[#EBF2FC]/85" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          <PersonAvatar initials={item.avatarInitials} gradient={item.avatarGradient} size="sm" />
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-semibold text-slate-900">{item.title}</div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-slate-500">
                              <CountryFlag code={item.country} />
                              <span>{item.shop}</span>
                            </div>
                            <div className="mt-1 line-clamp-1 text-[13px] text-slate-600">
                              <span className="font-semibold text-[#086B74]">
                                {overSlider ? "红线已覆盖：" : `${item.aiLabel}：`}
                              </span>
                              {overSlider
                                ? `上限 $${refundThreshold} 下可由 AI 自动结案`
                                : item.aiReason}
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 pt-0.5">
                          <DeadlineBadge text={item.deadline} urgency={item.urgency} />
                        </div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* 右 7 列：沉浸式审批工作面 / 问 TK匠 */}
          <div className="col-span-7 flex min-h-0 flex-col bg-slate-50/40">
            <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-2.5">
              <SegmentedTabs
                id="ainative-right"
                value={rightMode}
                onChange={(v) => setRightMode(v as "approve" | "ask")}
                options={[
                  { value: "approve", label: "当前事项证据与审批" },
                  { value: "ask", label: "问 TK匠 跨店指挥" },
                ]}
              />
              <span className="text-[13px] text-slate-500">审批后自动跳下一条</span>
            </div>

            {rightMode === "approve" ? (
              activeItem ? (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                    {/* 顶部商品与人物摘要 */}
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                      <div className="flex min-w-0 items-center gap-3">
                        <ProductThumb kind={activeItem.thumbKind} />
                        <div className="min-w-0">
                          <div className="truncate text-[15px] font-semibold text-slate-900">
                            {activeItem.title}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[13px] text-slate-500">
                            <CountryFlag code={activeItem.country} />
                            <span className="truncate">{activeItem.productName}</span>
                            <span className="shrink-0">·</span>
                            <span className="shrink-0 whitespace-nowrap tabular-nums">{activeItem.orderId}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-4 border-l border-slate-100 pl-4">
                        {activeItem.metricsRow.slice(0, 2).map((m) => (
                          <div key={m.label} className="text-right">
                            <div className="text-[13px] text-slate-500">{m.label}</div>
                            <div className="text-[14px] font-semibold text-slate-900 tabular-nums">{m.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 红线提示 */}
                    <div className="rounded-xl border border-[#086B74]/25 bg-[#E6F4F5] px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#086B74]">
                        <Bot className="h-4 w-4" />
                        <span>
                          {activeItem.id === "q1" && refundThreshold >= 135
                            ? `当前自动退款红线已设为 $${refundThreshold}（已覆盖此单金额 $134.97）`
                            : `${activeItem.aiLabel}边界说明`}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[14px] text-slate-800">{activeItem.aiReason}</div>
                    </div>

                    {/* 买家/AI 对话现场 */}
                    <div className="space-y-2.5">
                      {activeItem.conversation.map((b, i) => (
                        <div
                          key={i}
                          className={`rounded-xl border p-3.5 ${
                            b.sender === "ai"
                              ? "border-[#086B74]/25 bg-white shadow-2xs"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between text-[13px]">
                            <span className={`font-semibold ${b.sender === "ai" ? "text-[#086B74]" : "text-slate-700"}`}>
                              {b.sender === "ai" ? "TK匠 AI" : activeItem.personName}
                            </span>
                            <span className="text-slate-400 tabular-nums">{b.time}</span>
                          </div>
                          <div className="text-[14px] text-slate-900">{b.original}</div>
                          {b.translation && (
                            <div className="mt-1.5 border-t border-slate-100 pt-1.5 text-[13px] text-slate-600">
                              {b.translation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 底部 3 选 1 连续审批区 */}
                  <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 bg-white px-5 py-3">
                    {activeItem.choices.map((ch) => (
                      <button
                        key={ch.label}
                        type="button"
                        onClick={() => onResolveItem(activeItem.id, ch.label)}
                        className={`cursor-pointer rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors ${
                          ch.primary
                            ? "bg-gradient-to-b from-[#0D66CC] to-[#0754AD] text-white shadow-xs hover:from-[#0958B6] hover:to-[#04428D]"
                            : ch.tone === "ai"
                            ? "border border-[#086B74]/30 bg-[#E6F4F5] text-[#086B74] hover:bg-[#D5ECEE]"
                            : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
                  <Sparkles className="h-8 w-8 text-[#086B74]" />
                  <div className="text-[16px] font-semibold text-slate-900">所有待拍板事项已处理完毕</div>
                </div>
              )
            ) : (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {askMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-3.5 text-[14px] ${
                        m.role === "user"
                          ? "ml-16 border-slate-200 bg-white"
                          : "border-[#086B74]/20 border-l-3 border-l-[#086B74] bg-white shadow-2xs"
                      }`}
                    >
                      {m.role === "ai" && (
                        <div className="mb-1 text-[13px] font-semibold text-[#086B74]">TK匠 跨店汇总</div>
                      )}
                      <div>{m.text}</div>
                      {m.links && (
                        <div className="mt-2 flex gap-3">
                          {m.links.map((lk) => (
                            <button
                              key={lk.label}
                              type="button"
                              onClick={() => onSelectShop(lk.shop)}
                              className="cursor-pointer text-[13px] font-medium text-[#0754AD] underline underline-offset-3"
                            >
                              {lk.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!panelAsk.trim()) return;
                    onAskAi(panelAsk);
                    setPanelAsk("");
                  }}
                  className="flex items-center gap-2 border-t border-slate-200/80 bg-white px-5 py-3"
                >
                  <input
                    value={panelAsk}
                    onChange={(e) => setPanelAsk(e.target.value)}
                    placeholder="继续向 TK匠 询问店铺或达人数据..."
                    className="h-9 flex-1 rounded-lg border border-slate-300 px-3 text-[14px] focus:border-[#0754AD] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#04428D]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>发送</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
