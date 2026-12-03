import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import * as Switch from "@radix-ui/react-switch";
import {
  Bell,
  Check,
  ChevronDown,
  Cpu,
  FolderCog,
  Globe,
  Play,
  RotateCcw,
  Shield,
  Sliders,
  Terminal,
  Upload,
  Wrench,
} from "lucide-react";
import {
  PageHeader,
  SectionCard,
  StatusBadge,
} from "../../components/shell/PagePrimitives";
import type { SystemPageProps } from "./systemMockData";

const ACCENT_PRESETS = [
  { id: "blue", label: "深海蓝（默认）", hex: "#0754AD" },
  { id: "teal", label: "AI 青绿", hex: "#086B74" },
  { id: "emerald", label: "翡翠绿", hex: "#047857" },
  { id: "violet", label: "深靛紫", hex: "#4F46E5" },
  { id: "amber", label: "琥珀金", hex: "#D97706" },
  { id: "rose", label: "绯红", hex: "#BE123C" },
  { id: "slate", label: "石墨灰", hex: "#334155" },
] as const;

function SettingSwitchRow({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-[#1F2329]">{label}</div>
        <p className="mt-0.5 text-[13px] text-slate-500">{description}</p>
      </div>
      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={label}
        className="relative mt-0.5 inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74] focus:outline-none focus:ring-2 focus:ring-[#086B74]/30"
      >
        <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
      </Switch.Root>
    </div>
  );
}

function SettingSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; desc?: string }[];
  ariaLabel: string;
}) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        aria-label={ariaLabel}
        className="inline-flex h-9 w-full max-w-[380px] cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329] transition-colors hover:border-slate-300 focus:border-[#0754AD] focus:outline-none"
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
          className="z-50 min-w-[280px] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          <Select.Viewport>
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
              >
                <div>
                  <Select.ItemText>{opt.label}</Select.ItemText>
                  {opt.desc && <div className="text-[13px] text-slate-400">{opt.desc}</div>}
                </div>
                <Select.ItemIndicator>
                  <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}

export function SettingsPageV2({ onNotify }: SystemPageProps) {
  const [activeCategory, setActiveCategory] = useState("general");

  // General & Appearance
  const [uiLanguage, setUiLanguage] = useState("zh-CN");
  const [themeMode, setThemeMode] = useState("light");
  const [accentColor, setAccentColor] = useState("blue");
  const [privacyMode, setPrivacyMode] = useState(false);
  const [tutorialEnabled, setTutorialEnabled] = useState(true);
  const [autoLaunch, setAutoLaunch] = useState(true);

  // Agent & Browser
  const [browserMode, setBrowserMode] = useState<"standalone" | "cdp">("standalone");
  const [cdpConfirmOpen, setCdpConfirmOpen] = useState(false);
  const [defaultModelRoute, setDefaultModelRoute] = useState("managed-pro");

  // Chat & Notifications
  const [showAgentEvents, setShowAgentEvents] = useState(true);
  const [preserveToolEvents, setPreserveToolEvents] = useState(false);
  const [collapseMessages, setCollapseMessages] = useState(true);
  const [desktopNotify, setDesktopNotify] = useState(true);
  const [feishuUrgentNotify, setFeishuUrgentNotify] = useState(true);

  // Storage & Privacy
  const [dataDir, setDataDir] = useState("~/Library/Application Support/TKJiang/state");
  const [telemetryEnabled, setTelemetryEnabled] = useState(true);

  // Diagnostics
  const [doctorStatus, setDoctorStatus] = useState<"idle" | "done">("idle");
  const [doctorLogs, setDoctorLogs] = useState<string[]>([
    "[OK] OpenClaw Local Gateway v2.4.1 运行正常 (127.0.0.1:19420)",
    "[OK] TikTok Shop OAuth 凭据有效：4 家授权店铺在线",
    "[OK] 托管模型通道连通：claude-sonnet-4 平均首字延迟 1.18s",
  ]);

  const categories = [
    { id: "general", label: "通用与外观", icon: Sliders },
    { id: "agent", label: "模型与浏览器", icon: Cpu },
    { id: "chat", label: "对话与通知", icon: Bell },
    { id: "storage", label: "数据与隐私", icon: Shield },
    { id: "diagnostics", label: "依赖与诊断", icon: Terminal },
  ];

  function handleBrowserModeChange(val: string) {
    if (val === "cdp" && browserMode !== "cdp") {
      setCdpConfirmOpen(true);
      return;
    }
    setBrowserMode(val as "standalone" | "cdp");
    onNotify("已切换为独立沙箱浏览器模式");
  }

  function runDoctor(fix: boolean) {
    setDoctorStatus("done");
    setDoctorLogs([
      `[INFO] 开始执行环境${fix ? "自动修复" : "健康检查"}...`,
      "[OK] Node.js & Playwright 浏览器内核校验通过",
      "[OK] 本地 SQLite 会话缓存完整性检查通过 (0 错误)",
      "[OK] TikTok Shop 美区/德区/英区 Webhook 心跳正常",
      fix
        ? "[DONE] 已清理 128MB 过期渲染缓存并重建索引，退出码 0"
        : "[DONE] 全部 8 项检查通过，系统运行健康，退出码 0",
    ]);
    onNotify(fix ? "已完成自动修复并重建本地缓存" : "环境健康检查全部通过");
  }

  function handleResetDefaults() {
    setUiLanguage("zh-CN");
    setThemeMode("light");
    setAccentColor("blue");
    setPrivacyMode(false);
    setTutorialEnabled(true);
    setAutoLaunch(true);
    setBrowserMode("standalone");
    setShowAgentEvents(true);
    setPreserveToolEvents(false);
    setCollapseMessages(true);
    onNotify("已恢复系统设置至默认推荐配置");
  }

  function jumpToSection(id: string) {
    setActiveCategory(id);
    const el = document.getElementById(`settings-sec-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="系统设置"
        subtitle="配置桌面客户端外观、语言、智能体浏览器引擎、通知提醒与本地诊断选项。"
        actions={
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            恢复默认设置
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Category Anchor Nav */}
        <aside className="lg:col-span-3">
          <div className="sticky top-4 rounded-xl border border-slate-200/80 bg-white p-2">
            <div className="px-2.5 py-1.5 text-[13px] font-semibold text-slate-400">设置分类</div>
            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => jumpToSection(cat.id)}
                    className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? "bg-[#EBF2FC] text-[#0754AD]"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#1F2329]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Right Settings Stack */}
        <div className="flex flex-col gap-4 lg:col-span-9">
          {/* 1. General & Appearance */}
          <div id="settings-sec-general">
            <SectionCard
              title="通用与外观"
              subtitle="界面显示语言、主题风格、屏幕共享脱敏保护及桌面自启行为"
            >
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1F2329]">
                      <Globe className="h-3.5 w-3.5 text-slate-400" />
                      界面显示语言
                    </label>
                    <SettingSelect
                      ariaLabel="界面显示语言"
                      value={uiLanguage}
                      onChange={(v) => {
                        setUiLanguage(v);
                        onNotify(`界面语言已切换为 ${v === "zh-CN" ? "简体中文" : "English"}`);
                      }}
                      options={[
                        { value: "zh-CN", label: "简体中文（中国大陆）" },
                        { value: "en-US", label: "English (United States)" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-[#1F2329]">工作台主题</label>
                    <SettingSelect
                      ariaLabel="工作台主题"
                      value={themeMode}
                      onChange={(v) => {
                        setThemeMode(v);
                        onNotify("已保存外观主题偏好");
                      }}
                      options={[
                        { value: "light", label: "浅色专业工作台（Style 1 推荐）" },
                        { value: "system", label: "跟随操作系统自动切换" },
                        { value: "dark", label: "深色低噪模式" },
                      ]}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-slate-100 pt-3.5">
                  <span className="text-[13px] font-semibold text-[#1F2329]">界面强调色</span>
                  <div className="flex flex-wrap items-center gap-2.5" role="radiogroup" aria-label="界面强调色">
                    {ACCENT_PRESETS.map((preset) => {
                      const selected = accentColor === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            setAccentColor(preset.id);
                            onNotify(`强调色已设为「${preset.label}」`);
                          }}
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                            selected
                              ? "border-[#0754AD] bg-[#F2F7FD] text-[#0754AD]"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: preset.hex }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                  <SettingSwitchRow
                    label="隐私演示模式（打码保护）"
                    description="开启后自动模糊店铺名称、买家邮箱与订单金额，适合录屏分享或线下培训演示。"
                    checked={privacyMode}
                    onCheckedChange={(c) => {
                      setPrivacyMode(c);
                      onNotify(c ? "已开启隐私演示打码保护" : "已关闭隐私演示模式");
                    }}
                  />
                  <SettingSwitchRow
                    label="显示功能引导提示"
                    description="在首次进入客服、达人建联或计费页面时展示操作提示与快捷键指引。"
                    checked={tutorialEnabled}
                    onCheckedChange={(c) => {
                      setTutorialEnabled(c);
                      onNotify(c ? "已开启功能引导提示" : "已关闭功能引导提示");
                    }}
                  />
                  <SettingSwitchRow
                    label="开机自动启动 TK匠 客户端"
                    description="登录电脑后自动在后台启动本地网关，保证定时任务与客服自动回复不中断。"
                    checked={autoLaunch}
                    onCheckedChange={(c) => {
                      setAutoLaunch(c);
                      onNotify(c ? "已开启开机自启" : "已关闭开机自启");
                    }}
                  />
                </div>
              </div>
            </SectionCard>
          </div>

          {/* 2. Agent & Browser */}
          <div id="settings-sec-agent">
            <SectionCard
              title="模型与浏览器引擎"
              subtitle="控制智能体执行 TikTok 后台自动化任务时的浏览器隔离方式与默认模型路由"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-[#1F2329]">浏览器运行模式</label>
                  <SettingSelect
                    ariaLabel="浏览器运行模式"
                    value={browserMode}
                    onChange={handleBrowserModeChange}
                    options={[
                      {
                        value: "standalone",
                        label: "独立沙箱浏览器（推荐）",
                        desc: "独立指纹与会话隔离，不干扰日常 Chrome",
                      },
                      {
                        value: "cdp",
                        label: "CDP 接管本机 Chrome",
                        desc: "复用现有浏览器登录态，适合调试与插件联动",
                      },
                    ]}
                  />
                  <span className="text-[13px] text-slate-500">
                    多店铺运营建议保持独立沙箱模式，防止账号 Cookie 串号。
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-[#1F2329]">默认模型路由策略</label>
                  <SettingSelect
                    ariaLabel="默认模型路由策略"
                    value={defaultModelRoute}
                    onChange={(v) => {
                      setDefaultModelRoute(v);
                      onNotify("已更新智能体默认模型路由策略");
                    }}
                    options={[
                      { value: "managed-pro", label: "TK匠托管智能路由（速度与质量平衡）" },
                      { value: "quality-first", label: "高准确优先（优先 Claude Sonnet 4）" },
                      { value: "cost-first", label: "低成本优先（优先 DeepSeek / Mini）" },
                    ]}
                  />
                  <span className="text-[13px] text-slate-500">
                    单个技能也可在「技能中心」中单独覆写推理模型。
                  </span>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* 3. Chat & Notifications */}
          <div id="settings-sec-chat">
            <SectionCard
              title="对话显示与消息通知"
              subtitle="自定义 AI 思考过程展示粒度以及高风险工单、差评与达人回复通知方式"
            >
              <div className="divide-y divide-slate-100">
                <SettingSwitchRow
                  label="显示 Agent 工具调用与推理进度"
                  description="在对话流中实时展示智能体查询订单、检索知识库与调用工具的步骤状态。"
                  checked={showAgentEvents}
                  onCheckedChange={setShowAgentEvents}
                />
                <SettingSwitchRow
                  label="保留历史会话中的工具执行详情"
                  description="刷新或重新打开会话后仍保留完整工具入参与返回记录，便于排查回复依据。"
                  checked={preserveToolEvents}
                  onCheckedChange={setPreserveToolEvents}
                />
                <SettingSwitchRow
                  label="自动折叠超长 AI 回复"
                  description="超过 12 行的长报告或批量草稿默认折叠展示，保持工作台视野清爽。"
                  checked={collapseMessages}
                  onCheckedChange={setCollapseMessages}
                />
                <SettingSwitchRow
                  label="桌面系统弹窗提醒"
                  description="当买家升级人工、出现 1 至 2 星差评或样品审批超时时触发系统通知。"
                  checked={desktopNotify}
                  onCheckedChange={setDesktopNotify}
                />
                <SettingSwitchRow
                  label="飞书群加急同步推送"
                  description="将高优先级退款审批与库存断货预警同步推送至已绑定的运营飞书群。"
                  checked={feishuUrgentNotify}
                  onCheckedChange={setFeishuUrgentNotify}
                />
              </div>
            </SectionCard>
          </div>

          {/* 4. Data Directory & Privacy */}
          <div id="settings-sec-storage">
            <SectionCard
              title="本地数据目录与隐私遥测"
              subtitle="管理本地运行状态存储路径、排查日志上传以及匿名诊断统计开关"
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1F2329]">
                    <FolderCog className="h-4 w-4 text-slate-400" />
                    <span>OpenClaw 状态数据目录</span>
                    <StatusBadge
                      label={dataDir.includes("Custom") ? "自定义路径" : "默认路径"}
                      tone={dataDir.includes("Custom") ? "blue" : "neutral"}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="flex-1 truncate rounded-lg border border-slate-200 bg-[#F7F9FC] px-3 py-2 font-mono text-[13px] text-slate-700">
                      {dataDir}
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        setDataDir("/Volumes/WorkSSD/TKJiang-CustomState");
                        onNotify("已更改本地数据目录，重启客户端后生效");
                      }}
                      className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      更改目录
                    </button>
                    {dataDir.includes("Custom") && (
                      <button
                        type="button"
                        onClick={() => {
                          setDataDir("~/Library/Application Support/TKJiang/state");
                          onNotify("已恢复默认本地数据目录");
                        }}
                        className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        恢复默认
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] px-4 py-3">
                  <div>
                    <div className="text-[14px] font-medium text-[#1F2329]">一键上传诊断日志</div>
                    <div className="mt-0.5 text-[13px] text-slate-500">
                      自动脱敏 API 密钥与买家隐私后打包最近 48 小时运行日志，供技术支持排查。
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNotify("已完成脱敏打包并上传日志，工单追踪码 #TK-8419")}
                    className="inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Upload className="h-3.5 w-3.5 text-slate-500" />
                    上传排查日志
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-2">
                  <SettingSwitchRow
                    label="匿名性能与崩溃遥测"
                    description="仅上报功能耗时与错误堆栈，绝不采集店铺营收、商品数据或客户对话原文。"
                    checked={telemetryEnabled}
                    onCheckedChange={setTelemetryEnabled}
                  />
                </div>
              </div>
            </SectionCard>
          </div>

          {/* 5. Dependencies & Diagnostics */}
          <div id="settings-sec-diagnostics">
            <SectionCard
              title="运行依赖与系统诊断（Doctor）"
              subtitle="一键检测本地网关、浏览器内核与授权连接状态，快速修复环境异常"
              actions={
                <StatusBadge
                  label={doctorStatus === "done" ? "检查通过（退出码 0）" : "运行状态正常"}
                  tone="emerald"
                />
              }
            >
              <div className="flex flex-col gap-3.5">
                <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-[#0E1726] p-4 font-mono text-[13px] leading-relaxed text-slate-100">
                  {doctorLogs.join("\n")}
                </pre>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => runDoctor(false)}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    运行健康诊断
                  </button>
                  <button
                    type="button"
                    onClick={() => runDoctor(true)}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <Wrench className="h-3.5 w-3.5 text-slate-500" />
                    自动修复环境
                  </button>
                  <button
                    type="button"
                    onClick={() => onNotify("所有本地运行依赖（Playwright / Node）均已是最新版本")}
                    className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    校验并更新依赖
                  </button>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      </div>

      {/* CDP Mode Confirm Dialog */}
      <Dialog.Root open={cdpConfirmOpen} onOpenChange={setCdpConfirmOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[440px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              切换至 CDP 接管模式
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-[13px] leading-relaxed text-slate-600">
              CDP 模式将直接连接本机 Chrome 远程调试端口，共用您的日常登录会话。为避免多店铺关联风险，仅建议单店调试场景开启。确认切换吗？
            </Dialog.Description>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCdpConfirmOpen(false)}
                className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                保持沙箱模式
              </button>
              <button
                type="button"
                onClick={() => {
                  setBrowserMode("cdp");
                  setCdpConfirmOpen(false);
                  onNotify("已切换为 CDP 浏览器接管模式");
                }}
                className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794]"
              >
                确认切换
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
