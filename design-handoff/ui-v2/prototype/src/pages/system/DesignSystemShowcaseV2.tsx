import { useState } from "react";
import * as Checkbox from "@radix-ui/react-checkbox";
import * as Select from "@radix-ui/react-select";
import * as Slider from "@radix-ui/react-slider";
import * as Switch from "@radix-ui/react-switch";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Info,
  Layers,
  LayoutGrid,
  Loader2,
  Palette,
  Sparkles,
  Type,
  XCircle,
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
} from "../../components/shell/PagePrimitives";
import {
  TK_COLORS,
  TK_RADIUS,
  TK_SPACING,
  TK_TYPOGRAPHY,
  type StatusTone,
} from "../../design/tokens";
import type { SystemPageProps } from "./systemMockData";

const COLOR_SWATCHES: { group: string; items: { name: string; token: string; hex: string }[] }[] = [
  {
    group: "品牌与 AI 主色",
    items: [
      { name: "T Blue 主色", token: "brand.primary", hex: TK_COLORS.brand.primary },
      { name: "T Blue 悬停", token: "brand.primaryHover", hex: TK_COLORS.brand.primaryHover },
      { name: "T Blue 浅底", token: "brand.primarySoft", hex: TK_COLORS.brand.primarySoft },
      { name: "AI Teal 信号青", token: "brand.aiTeal", hex: TK_COLORS.brand.aiTeal },
      { name: "AI Teal 浅底", token: "brand.aiTealSoft", hex: TK_COLORS.brand.aiTealSoft },
      { name: "Accent Cyan", token: "brand.accentCyan", hex: TK_COLORS.brand.accentCyan },
    ],
  },
  {
    group: "中性表面与文字层",
    items: [
      { name: "主画布 Canvas", token: "surface.canvas", hex: TK_COLORS.surface.canvas },
      { name: "侧边栏 Sidebar", token: "surface.sidebar", hex: TK_COLORS.surface.sidebar },
      { name: "卡片表面 Card", token: "surface.card", hex: TK_COLORS.surface.card },
      { name: "深色顶条 Topbar", token: "surface.topbarDark", hex: TK_COLORS.surface.topbarDark },
      { name: "主文字 Primary", token: "text.primary", hex: TK_COLORS.text.primary },
      { name: "次要文字 Muted", token: "text.muted", hex: TK_COLORS.text.muted },
    ],
  },
];

const ALL_TONES: { tone: StatusTone; label: string; desc: string }[] = [
  { tone: "blue", label: "进行中 / 主标签", desc: "主操作、激活状态、业务主分类" },
  { tone: "teal", label: "AI 智能运行", desc: "仅用于 AI 托管、生成中与智能推荐" },
  { tone: "emerald", label: "成功 / 正常", desc: "支付成功、已授权、健康检查通过" },
  { tone: "amber", label: "待复核 / 预警", desc: "即将到期、高金额退款审批、库存提醒" },
  { tone: "rose", label: "危险 / 紧急", desc: "差评投诉、扣款失败、超时违约" },
  { tone: "neutral", label: "中性 / 停用", desc: "未开通、草稿、历史归档信息" },
];

const DEMO_TABLE_ROWS = [
  {
    id: "r1",
    creator: "@studio.mika",
    task: "审阅高意向达人寄样申请",
    gmv: "$8,420",
    replyRate: "28.4%",
    status: "待人工复核",
    tone: "amber" as StatusTone,
  },
  {
    id: "r2",
    creator: "@northcraft.co",
    task: "AI 正在起草首轮合作简报",
    gmv: "$5,180",
    replyRate: "24.1%",
    status: "AI 生成中",
    tone: "teal" as StatusTone,
  },
  {
    id: "r3",
    creator: "@everyday.ritual",
    task: "确认样品签收并提醒挂车",
    gmv: "$3,760",
    replyRate: "31.0%",
    status: "已就绪",
    tone: "emerald" as StatusTone,
  },
];

const COMPONENT_CONTRACTS = [
  {
    name: "PageHeader",
    states: "标题 · 副标题 · 筛选器 · 操作按钮 · 扩展行",
    rule: "统一白底圆角 12px + 细边框，承载页面主标题（18px）与顶部高频动作。",
  },
  {
    name: "UnderlineTabs",
    states: "选中 · 悬停 · 计数徽标 · 红点高亮 · 弹簧底线",
    rule: "用于同级视图切换与状态分桶；禁止用胶囊按钮替代主级导航 Tab。",
  },
  {
    name: "StatusBadge",
    states: "neutral · blue · teal · amber · rose · emerald",
    rule: "仅表达语义状态，字号严格 13px，避免过度饱和的大面积色块。",
  },
  {
    name: "Radix Select / Switch / Checkbox",
    states: "默认 · 悬停 · 聚焦环 · 禁用 · 选中",
    rule: "统一使用 Radix 原语保障键盘导航、Escape 关闭与 Portal 防裁切。",
  },
  {
    name: "SimpleModal（居中模态窗）",
    states: "sm (440px 确认) · md (560px 表单) · lg (760px 配置) · xl/2xl (960/1160px 详情)",
    rule: "与 rivonclaw TkModal / Overlays.tsx 一致，全站统一使用居中模态窗承载详情、表单与确认，不使用右侧抽屉。",
  },
  {
    name: "Data Table",
    states: "默认密度 · 紧凑密度 · 行勾选 · 悬停高亮",
    rule: "所有数值列强制 tabular-nums 右对齐；避免卡片套多层卡片。",
  },
];

export function DesignSystemShowcaseV2({ onNotify }: SystemPageProps) {
  const [activeTab, setActiveTab] = useState("attention");
  const [searchValue, setSearchValue] = useState("");
  const [selectValue, setSelectValue] = useState("agent");
  const [switchAi, setSwitchAi] = useState(true);
  const [switchCompact, setSwitchCompact] = useState(false);
  const [checkedIds, setCheckedIds] = useState<string[]>(["r1"]);
  const [sliderValue, setSliderValue] = useState(45);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailModalTab, setDetailModalTab] = useState("overview");
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [formRuleName, setFormRuleName] = useState("美区高客单自动安抚规则");
  const [formQuota, setFormQuota] = useState("200");

  function copyToken(text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    onNotify(`已复制设计 Token：${text}`);
  }

  function toggleRowCheck(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function jumpTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="TK匠 UI v2 设计系统规范"
        subtitle="Style 1（字节系大厂专业工作台）交互式组件与 Token 活体标本库，供研发与设计团队直接验收每种组件状态。"
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge label="Style 1 · 正式规范" tone="blue" />
            <StatusBadge label="字号下限 13px · tabular-nums" tone="teal" />
          </div>
        }
        extraRow={
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="font-semibold text-slate-400">快速跳转</span>
            {[
              { id: "ds-tokens", label: "01 色彩与 Token" },
              { id: "ds-typography", label: "02 排版与间距" },
              { id: "ds-controls", label: "03 按钮与 Radix 交互控件" },
              { id: "ds-overlays", label: "04 居中弹窗与表格组合" },
              { id: "ds-contracts", label: "05 状态反馈与迁移契约" },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => jumpTo(nav.id)}
                className="h-7.5 cursor-pointer rounded-lg border border-slate-200/80 bg-[#F7F9FC] px-2.5 font-medium text-slate-700 transition-colors hover:border-[#0754AD]/30 hover:bg-[#EBF2FC] hover:text-[#0754AD]"
              >
                {nav.label}
              </button>
            ))}
          </div>
        }
      />

      {/* 01 Color Tokens */}
      <div id="ds-tokens">
        <SectionCard
          title="01 · 色彩系统（点击任意色卡复制 Hex）"
          subtitle="克制的灰白画布承载高密度跨境经营信息，T Blue 负责主动作，AI Teal 专用于智能体信号"
        >
          <div className="flex flex-col gap-5">
            {COLOR_SWATCHES.map((group) => (
              <div key={group.group} className="flex flex-col gap-2.5">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-500">
                  <Palette className="h-3.5 w-3.5" />
                  <span>{group.group}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {group.items.map((swatch) => (
                    <button
                      key={swatch.token}
                      type="button"
                      onClick={() => copyToken(swatch.hex)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white text-left transition-colors hover:border-[#0754AD]/50"
                    >
                      <div
                        className="h-14 w-full border-b border-slate-200/70"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <div className="p-2.5">
                        <div className="truncate text-[13px] font-semibold text-[#1F2329]">
                          {swatch.name}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between font-mono text-[13px] text-slate-500">
                          <span>{swatch.hex}</span>
                          <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* 02 Typography, Spacing & Radius */}
      <div id="ds-typography" className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <SectionCard
          title="02 · 字阶规范（严格 >= 13px）"
          subtitle="Inter + PingFang SC，数字指标统一开启 tabular-nums 等宽对齐"
          className="xl:col-span-7"
        >
          <div className="divide-y divide-slate-100">
            {[
              { name: "Hero Stat", spec: TK_TYPOGRAPHY.scale.heroStat, sample: "¥128,450.00" },
              { name: "KPI Value", spec: TK_TYPOGRAPHY.scale.kpiValue, sample: "2,846 · +18.4%" },
              { name: "Page Title", spec: TK_TYPOGRAPHY.scale.pageTitle, sample: "客服对话工作台与达人建联" },
              { name: "Card Title", spec: TK_TYPOGRAPHY.scale.cardTitle, sample: "今日模型用量明细与成本分布" },
              { name: "Body 正文", spec: TK_TYPOGRAPHY.scale.body, sample: "高密度工作台正文在长时间阅读下保持清晰层级与舒适行距。" },
              { name: "Caption / Table", spec: TK_TYPOGRAPHY.scale.caption, sample: "RUN_0841 · 2026-12-01 21:00 · 最小字号红线 13px" },
            ].map((row) => (
              <div
                key={row.name}
                className="flex flex-wrap items-baseline justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-2 text-[13px] text-slate-500">
                  <Type className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-700">{row.name}</span>
                  <span className="font-mono tabular-nums">
                    {row.spec.size}/{row.spec.lineHeight} · w{row.spec.weight}
                  </span>
                </div>
                <div
                  className="text-[#1F2329] tabular-nums"
                  style={{
                    fontSize: row.spec.size,
                    lineHeight: row.spec.lineHeight,
                    fontWeight: row.spec.weight,
                  }}
                >
                  {row.sample}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="圆角、间距与语义徽标"
          subtitle="克制的 4px 栅格与 6 档语义色板"
          className="xl:col-span-5"
        >
          <div className="flex flex-col gap-4">
            <div>
              <div className="mb-2 text-[13px] font-semibold text-slate-500">圆角标尺 Radius</div>
              <div className="flex flex-wrap items-center gap-2.5">
                {Object.entries(TK_RADIUS).map(([key, val]) => (
                  <div
                    key={key}
                    className="flex h-11 min-w-14 flex-col items-center justify-center border border-slate-300 bg-[#F7F9FC] px-2 text-[13px]"
                    style={{ borderRadius: val }}
                  >
                    <span className="font-semibold text-[#1F2329]">{key}</span>
                    <span className="font-mono text-slate-500">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[13px] font-semibold text-slate-500">
                布局关键尺寸（px）
              </div>
              <div className="grid grid-cols-2 gap-2 text-[13px]">
                <div className="rounded-lg bg-[#F7F9FC] px-3 py-2 tabular-nums">
                  侧栏展开：<strong className="text-[#1F2329]">{TK_SPACING.sidebarExpanded}px</strong>
                </div>
                <div className="rounded-lg bg-[#F7F9FC] px-3 py-2 tabular-nums">
                  侧栏折叠：<strong className="text-[#1F2329]">{TK_SPACING.sidebarCollapsed}px</strong>
                </div>
                <div className="rounded-lg bg-[#F7F9FC] px-3 py-2 tabular-nums">
                  页签栏高：<strong className="text-[#1F2329]">{TK_SPACING.workspaceTabBarHeight}px</strong>
                </div>
                <div className="rounded-lg bg-[#F7F9FC] px-3 py-2 tabular-nums">
                  标准间距：<strong className="text-[#1F2329]">{TK_SPACING.pagePadding}px</strong>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 text-[13px] font-semibold text-slate-500">StatusBadge 6 档语义</div>
              <div className="flex flex-wrap gap-2">
                {ALL_TONES.map((item) => (
                  <StatusBadge key={item.tone} label={item.label} tone={item.tone} />
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* 03 Interactive Buttons & Radix Controls */}
      <div id="ds-controls" className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SectionCard
          title="03 · 按钮变体与交互状态"
          subtitle="每个决策区域只保留 1 个主按钮（Primary），AI 触发动作使用 AI Teal"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNotify("点击了 Primary 主按钮")}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
              >
                <Check className="h-4 w-4" />
                主操作 Primary
              </button>
              <button
                type="button"
                onClick={() => onNotify("点击了 AI Teal 智能操作按钮")}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#086B74] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#065860]"
              >
                <Sparkles className="h-4 w-4" />
                AI 智能执行
              </button>
              <button
                type="button"
                onClick={() => onNotify("点击了 Secondary 次按钮")}
                className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                次操作 Secondary
              </button>
              <button
                type="button"
                onClick={() => onNotify("点击了 Ghost 轻按钮")}
                className="h-9 cursor-pointer rounded-lg px-3.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                轻操作 Ghost
              </button>
              <button
                type="button"
                onClick={() => onNotify("点击了 Danger 危险操作")}
                className="h-9 cursor-pointer rounded-lg bg-rose-600 px-4 text-[13px] font-medium text-white transition-colors hover:bg-rose-700"
              >
                危险操作 Danger
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3.5">
              <button
                type="button"
                disabled
                className="inline-flex h-9 cursor-not-allowed items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-4 text-[13px] font-medium text-slate-500"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                异步保存中
              </button>
              <button
                type="button"
                disabled
                className="h-9 cursor-not-allowed rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white opacity-45"
              >
                禁用状态 Disabled
              </button>
              <button
                type="button"
                onClick={() => setFormModalOpen(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#0754AD]/30 bg-[#F2F7FD] px-3.5 text-[13px] font-medium text-[#0754AD] hover:bg-[#EBF2FC]"
              >
                <Layers className="h-4 w-4" />
                标准表单弹窗 (md)
              </button>
              <button
                type="button"
                onClick={() => setDetailModalOpen(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#086B74]/30 bg-[#E6F4F5] px-3.5 text-[13px] font-medium text-[#086B74] hover:bg-[#D5ECEE]"
              >
                <LayoutGrid className="h-4 w-4" />
                宽版详情弹窗 (xl)
              </button>
              <button
                type="button"
                onClick={() => setConfirmModalOpen(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                确认弹窗 (sm)
              </button>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Radix 交互控件标本（可现场点击体验）"
          subtitle="Select、Switch、Checkbox、Slider 与 SearchInput 均已接入 Radix 无障碍原语"
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[#1F2329]">Radix Select 下拉</label>
                <Select.Root value={selectValue} onValueChange={setSelectValue}>
                  <Select.Trigger
                    aria-label="示例负责人选择"
                    className="inline-flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329] hover:border-slate-300"
                  >
                    <Select.Value />
                    <Select.Icon>
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content
                      position="popper"
                      sideOffset={6}
                      className="z-50 min-w-[220px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                    >
                      <Select.Viewport>
                        {[
                          { value: "agent", label: "达人建联 AI 助手" },
                          { value: "bd", label: "达人商务专员 BD" },
                          { value: "owner", label: "主账号负责人" },
                        ].map((opt) => (
                          <Select.Item
                            key={opt.value}
                            value={opt.value}
                            className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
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

              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[#1F2329]">SearchInput 检索框</label>
                <SearchInput
                  value={searchValue}
                  onChange={setSearchValue}
                  placeholder="输入关键词测试清除按钮"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-[#F7F9FC] px-4 py-3">
              <div className="flex items-center gap-3">
                <Switch.Root
                  checked={switchAi}
                  onCheckedChange={setSwitchAi}
                  aria-label="AI 实时草稿开关"
                  className="relative inline-flex h-5.5 w-10 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
                >
                  <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
                </Switch.Root>
                <span className="text-[13px] font-medium text-[#1F2329]">
                  AI 托管状态：{switchAi ? "已开启" : "已暂停"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Switch.Root
                  checked={switchCompact}
                  onCheckedChange={setSwitchCompact}
                  aria-label="表格紧凑模式开关"
                  className="relative inline-flex h-5.5 w-10 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#0754AD]"
                >
                  <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
                </Switch.Root>
                <span className="text-[13px] font-medium text-[#1F2329]">紧凑表格密度</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold text-[#1F2329]">Radix Slider（自动退款红线阈值）</span>
                <span className="font-semibold text-[#086B74] tabular-nums">${sliderValue}</span>
              </div>
              <Slider.Root
                value={[sliderValue]}
                onValueChange={(v) => setSliderValue(v[0] ?? sliderValue)}
                min={10}
                max={150}
                step={5}
                aria-label="自动退款红线阈值"
                className="relative flex h-5 w-full touch-none items-center select-none"
              >
                <Slider.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-slate-200">
                  <Slider.Range className="absolute h-full bg-[#086B74]" />
                </Slider.Track>
                <Slider.Thumb className="block h-4.5 w-4.5 cursor-pointer rounded-full border-2 border-[#086B74] bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#086B74]/30" />
              </Slider.Root>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* 04 Operational Pattern: KPI + Tabs + Table + EmptyState */}
      <div id="ds-overlays" className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiStatCard label="今日筛选合格达人" value="184" delta="+12.4%" tone="blue" />
          <KpiStatCard label="待人工复核审批" value="8" delta="较早间 -3" tone="amber" />
          <KpiStatCard label="预计带来 GMV" value="$17.2k" delta="+8.1%" tone="emerald" />
          <KpiStatCard label="达人首触达回复率" value="23.8%" delta="+2.7 pt" tone="teal" />
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
          <UnderlineTabs
            id="ds-demo-tabs"
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              { value: "attention", label: "待关注队列", count: 3, highlight: true },
              { value: "running", label: "AI 执行中", count: 1 },
              { value: "empty", label: "空状态预览", count: 0 },
            ]}
            rightSlot={
              <span className="text-[13px] text-slate-500 tabular-nums">
                已勾选 {checkedIds.length} 项 · 切换上方「紧凑表格密度」观察行高变化
              </span>
            }
          />

          {activeTab === "empty" ? (
            <EmptyState
              title="当前队列已全部处理完成"
              description="空状态保持克制清晰的产品语气，不堆砌花哨插画或大面积渐变，并提供明确的下一步动作。"
              actionLabel="返回待关注队列"
              onAction={() => setActiveTab("attention")}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                    <th className="w-10 px-4 py-2.5">
                      <span className="sr-only">选择</span>
                    </th>
                    <th className="px-4 py-2.5 font-medium">达人账号</th>
                    <th className="px-4 py-2.5 font-medium">下一步动作</th>
                    <th className="px-4 py-2.5 text-right font-medium">预估 GMV</th>
                    <th className="px-4 py-2.5 text-right font-medium">回复率</th>
                    <th className="px-4 py-2.5 font-medium">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {DEMO_TABLE_ROWS.filter((r) =>
                    activeTab === "running" ? r.tone === "teal" : true,
                  ).map((row) => {
                    const checked = checkedIds.includes(row.id);
                    const cellPad = switchCompact ? "py-2" : "py-3";
                    return (
                      <tr
                        key={row.id}
                        className={`border-b border-slate-100 last:border-b-0 transition-colors ${
                          checked ? "bg-[#F2F7FD]" : "hover:bg-[#F7F9FC]"
                        }`}
                      >
                        <td className={`px-4 ${cellPad}`}>
                          <Checkbox.Root
                            checked={checked}
                            onCheckedChange={() => toggleRowCheck(row.id)}
                            aria-label={`选择 ${row.creator}`}
                            className="flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded-[5px] border border-slate-300 bg-white data-[state=checked]:border-[#0754AD] data-[state=checked]:bg-[#0754AD]"
                          >
                            <Checkbox.Indicator className="text-white">
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            </Checkbox.Indicator>
                          </Checkbox.Root>
                        </td>
                        <td className={`px-4 font-semibold text-[#1F2329] ${cellPad}`}>
                          {row.creator}
                        </td>
                        <td className={`px-4 text-slate-700 ${cellPad}`}>{row.task}</td>
                        <td className={`px-4 text-right font-medium text-[#1F2329] tabular-nums ${cellPad}`}>
                          {row.gmv}
                        </td>
                        <td className={`px-4 text-right text-slate-600 tabular-nums ${cellPad}`}>
                          {row.replyRate}
                        </td>
                        <td className={`px-4 ${cellPad}`}>
                          <StatusBadge label={row.status} tone={row.tone} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 05 Feedback Alerts, Rules & Component Contract */}
      <div id="ds-contracts" className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#F2F7FD] p-3.5 text-[13px] text-[#0754AD]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <div className="font-semibold">信息提示 Info</div>
              <div className="mt-0.5 text-slate-700">正在同步店铺最新订单，现有页面操作不受影响。</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[13px] text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <div className="font-semibold">风险预警 Warning</div>
              <div className="mt-0.5 text-amber-800">Lumen Home DE 达人服务将于 7 天后到期。</div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-[13px] text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <div className="font-semibold">完成反馈 Success</div>
              <div className="mt-0.5 text-emerald-800">已批量批准 6 位高意向达人的寄样申请。</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200/80 bg-white p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <div className="text-[14px] font-semibold text-[#1F2329]">推荐做法（Do）</div>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                保持主画布冷静低噪，统一使用 1px 浅灰描边与 12px 圆角；仅在关键主操作、AI 运行状态及风险告警处使用品牌色与语义色。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-rose-200/80 bg-white p-4">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <div className="text-[14px] font-semibold text-[#1F2329]">避免做法（Don&apos;t）</div>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                禁止出现小于 13px 的微缩字号、禁止使用全属性过渡动画、避免卡片内部多层套娃边框与无意义的紫色渐变装饰。
              </p>
            </div>
          </div>
        </div>

        <SectionCard
          title="05 · 核心组件状态与迁移契约"
          subtitle="对应 rivonclaw/apps/panel/src/components/design-system/ 的组件行为基线"
          noPadding
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                  <th className="px-4 py-2.5 font-medium">组件名</th>
                  <th className="px-4 py-2.5 font-medium">覆盖状态</th>
                  <th className="px-4 py-2.5 font-medium">行为与视觉契约</th>
                  <th className="px-4 py-2.5 font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {COMPONENT_CONTRACTS.map((item) => (
                  <tr
                    key={item.name}
                    className="border-b border-slate-100 last:border-b-0 hover:bg-[#F7F9FC]"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-[#1F2329]">{item.name}</td>
                    <td className="px-4 py-3 text-slate-600">{item.states}</td>
                    <td className="px-4 py-3 text-slate-700">{item.rule}</td>
                    <td className="px-4 py-3">
                      <StatusBadge label="已就绪" tone="emerald" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* Standard Form Modal (md = 560px) */}
      <SimpleModal
        open={formModalOpen}
        onOpenChange={setFormModalOpen}
        size="md"
        title="标准表单弹窗标本（size=md · 560px）"
        subtitle="对应 TkModal 常规表单与规则配置场景，居中呈现、Escape 关闭并自动恢复焦点"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormModalOpen(false)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                setFormModalOpen(false);
                onNotify(`已保存标准表单弹窗示例「${formRuleName}」`);
              }}
              className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              保存配置
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-4 text-[13px]">
          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-[#1F2329]">规则名称</label>
            <input
              type="text"
              value={formRuleName}
              onChange={(e) => setFormRuleName(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-semibold text-[#1F2329]">单日执行配额</label>
            <input
              type="number"
              value={formQuota}
              onChange={(e) => setFormQuota(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
            />
            <span className="text-slate-500">
              所有表单类弹窗默认使用 size=&quot;md&quot;（560px）或 size=&quot;lg&quot;（760px），保持舒适阅读行宽。
            </span>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 text-slate-600">
            <div className="font-semibold text-[#1F2329]">居中模态窗尺寸阶梯（SimpleModal）</div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 tabular-nums">
              <li>sm (440px)：二次确认与高风险操作审批（TkConfirmDialog）</li>
              <li>md (560px)：标准表单、账单详情与权限配置</li>
              <li>lg (760px)：多字段向导、成员权限与任务编排</li>
              <li>xl (960px) / 2xl (1160px)：店铺配置、活动漏斗与知识库编辑</li>
            </ul>
          </div>
        </div>
      </SimpleModal>

      {/* Wide Detail Modal (xl = 960px) */}
      <SimpleModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        size="xl"
        noBodyPadding
        title="宽版业务详情弹窗标本（size=xl · 960px）"
        subtitle="对应店铺配置、活动详情与售后复核等复杂对象，顶部固定标题栏与 Tab 栏，正文区独立滚动"
        headerSlot={<StatusBadge label="运行中 · 18 位达人" tone="teal" />}
        footer={
          <>
            <button
              type="button"
              onClick={() => setDetailModalOpen(false)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              关闭预览
            </button>
            <button
              type="button"
              onClick={() => {
                setDetailModalOpen(false);
                onNotify("已提交宽版详情弹窗示例变更");
              }}
              className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              应用更改
            </button>
          </>
        }
      >
        <div className="flex flex-col">
          <UnderlineTabs
            id="ds-detail-modal-tabs"
            value={detailModalTab}
            onChange={setDetailModalTab}
            tabs={[
              { value: "overview", label: "指标概览" },
              { value: "records", label: "关联记录", count: 3 },
            ]}
          />
          <div className="flex flex-col gap-4 p-5">
            {detailModalTab === "overview" ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <KpiStatCard label="扫描候选达人" value="320" delta="+14%" tone="blue" />
                  <KpiStatCard label="通过筛选资格" value="84" delta="26.3%" tone="teal" />
                  <KpiStatCard label="已发出邀约" value="62" delta="进行中" tone="emerald" />
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4 text-[13px] leading-relaxed text-slate-600">
                  宽版详情弹窗统一启用 <code className="font-mono text-[#0754AD]">noBodyPadding</code>，将
                  <code className="mx-1 font-mono text-[#0754AD]">UnderlineTabs</code> 紧贴弹窗头部底线，下方区域保持
                  <code className="mx-1 font-mono text-[#0754AD]">max-h-[88vh]</code> 内部垂直滚动，避免外层页面产生双滚动条。
                </div>
              </>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200/80">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                      <th className="px-4 py-2.5 font-medium">达人账号</th>
                      <th className="px-4 py-2.5 font-medium">任务说明</th>
                      <th className="px-4 py-2.5 text-right font-medium">预估 GMV</th>
                      <th className="px-4 py-2.5 font-medium">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEMO_TABLE_ROWS.map((row) => (
                      <tr key={row.id} className="border-b border-slate-100 last:border-b-0">
                        <td className="px-4 py-2.5 font-semibold text-[#1F2329]">{row.creator}</td>
                        <td className="px-4 py-2.5 text-slate-700">{row.task}</td>
                        <td className="px-4 py-2.5 text-right font-medium tabular-nums">{row.gmv}</td>
                        <td className="px-4 py-2.5">
                          <StatusBadge label={row.status} tone={row.tone} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </SimpleModal>

      {/* Confirm Modal (sm = 440px) */}
      <SimpleModal
        open={confirmModalOpen}
        onOpenChange={setConfirmModalOpen}
        size="sm"
        title="确认弹窗标本（size=sm · 440px）"
        subtitle="对应 TkConfirmDialog，仅在不可逆或需明确授权的审批节点触发"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmModalOpen(false)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              继续核对
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmModalOpen(false);
                onNotify("已批准确认弹窗示例动作");
              }}
              className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              批准发送
            </button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-slate-600">
          AI 已准备向 18 位高意向达人发送首批寄样合作邀约，涉及样品预估成本 $420。确认无误后将立即进入执行队列。
        </p>
      </SimpleModal>
    </div>
  );
}
