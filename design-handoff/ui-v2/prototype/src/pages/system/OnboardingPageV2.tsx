import { useState } from "react";
import * as Select from "@radix-ui/react-select";
import * as Switch from "@radix-ui/react-switch";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Lock,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import {
  KpiStatCard,
  PageHeader,
  SectionCard,
  StatusBadge,
} from "../../components/shell/PagePrimitives";
import type { SystemPageProps } from "./systemMockData";

type WizardStep = 1 | 2 | 3 | 4;

const STEPS: { id: WizardStep; title: string; subtitle: string }[] = [
  { id: 1, title: "登录账号", subtitle: "确认团队身份与试用权益" },
  { id: 2, title: "绑定 TikTok Shop", subtitle: "官方 OAuth 授权或演示体验" },
  { id: 3, title: "配置 AI 客服规则", subtitle: "设置回复语气与人工介入边界" },
  { id: 4, title: "开启达人建联", subtitle: "设定日邀约额度与寄样审批" },
];

export function OnboardingPageV2({ onNotify, onNavigate }: SystemPageProps) {
  const [step, setStep] = useState<WizardStep>(2);
  const [completedSteps, setCompletedSteps] = useState<Set<WizardStep>>(new Set([1]));

  // Step 1: Account
  const [accountMode, setAccountMode] = useState<"logged-in" | "guest">("logged-in");

  // Step 2: Shop Connection
  const [shopState, setShopState] = useState<"unconnected" | "demo" | "connected">("demo");
  const [selectedSite, setSelectedSite] = useState("US");

  // Step 3: CS Rules
  const [csAutoReply, setCsAutoReply] = useState(true);
  const [csReplyMode, setCsReplyMode] = useState("copilot");
  const [csRefundLimit, setCsRefundLimit] = useState("35");
  const [csEscalateBadReview, setCsEscalateBadReview] = useState(true);

  // Step 4: Affiliate Outreach
  const [affDailyQuota, setAffDailyQuota] = useState("150");
  const [affAutoApproveSample, setAffAutoApproveSample] = useState(false);
  const [affCategory, setAffCategory] = useState("home-living");

  function markCompleteAndNext(current: WizardStep, next?: WizardStep) {
    setCompletedSteps((prev) => new Set([...prev, current]));
    if (next) setStep(next);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="欢迎使用 TK匠"
        subtitle="按 4 个清晰步骤完成账号验证、店铺授权与 AI 自动化规则初始化，整个过程不超过 5 分钟。"
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge label="14 天专业版试用已激活" tone="teal" />
            <button
              type="button"
              onClick={() => {
                setShopState("demo");
                setStep(2);
                onNotify("已切换至演示店铺 Brightloom US（沙箱数据）");
              }}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              体验演示店铺
            </button>
          </div>
        }
      />

      {/* 4-Step Wizard Stepper */}
      <SectionCard noPadding>
        <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-4 md:divide-x md:divide-y-0">
          {STEPS.map((item) => {
            const isActive = step === item.id;
            const isDone = completedSteps.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`flex cursor-pointer items-center gap-3 px-4 py-3.5 text-left transition-colors ${
                  isActive ? "bg-[#F2F7FD]" : "bg-white hover:bg-[#F7F9FC]"
                }`}
              >
                <span
                  className={`flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums ${
                    isDone
                      ? "bg-[#086B74] text-white"
                      : isActive
                      ? "bg-[#0754AD] text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : item.id}
                </span>
                <div className="min-w-0">
                  <div
                    className={`truncate text-[14px] font-semibold ${
                      isActive ? "text-[#0754AD]" : "text-[#1F2329]"
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="truncate text-[13px] text-slate-500">{item.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </SectionCard>

      {/* Step 1: Account Login */}
      {step === 1 && (
        <SectionCard
          title="第一步：登录账号与团队空间"
          subtitle="登录主账号以同步多店铺授权、历史会话与云端定时任务，也可先以访客模式浏览界面"
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div
              className={`rounded-xl border p-5 ${
                accountMode === "logged-in"
                  ? "border-[#0754AD] bg-[#F2F7FD]/70"
                  : "border-slate-200/80 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0754AD] text-white">
                    <UserCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-[15px] font-semibold text-[#1F2329]">
                      已登录：潘可登 · Golden
                    </div>
                    <div className="text-[13px] text-slate-500">golden@brightloom.co</div>
                  </div>
                </div>
                <StatusBadge label="已验证" tone="emerald" />
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                当前团队空间已启用「专业团队版 Pro」，支持最多 6 家 TikTok Shop 店铺并行托管与 10 个子账号协作。
              </p>
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMode("logged-in");
                    markCompleteAndNext(1, 2);
                    onNotify("账号已就绪，进入绑定 TikTok Shop 步骤");
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
                >
                  继续绑定店铺
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-5">
              <div>
                <StatusBadge label="无需注册 · 极速体验" tone="neutral" />
                <h3 className="mt-2.5 text-[15px] font-semibold text-[#1F2329]">
                  先以演示店铺访客模式体验
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                  无需立即绑定真实卖家账号，直接载入预置的美区家居示范店铺，完整体验 AI 客服审阅与达人寄样流程。
                </p>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMode("guest");
                    setShopState("demo");
                    markCompleteAndNext(1, 2);
                    onNotify("已进入演示店铺沙箱模式");
                  }}
                  className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  载入演示店铺数据
                </button>
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      {/* Step 2: Connect TikTok Shop + Diagnostic Snapshot */}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          {shopState === "unconnected" ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <SectionCard>
                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <StatusBadge label="推荐路径 · 官方 OAuth" tone="blue" />
                    <h2 className="mt-2.5 text-[17px] font-semibold text-[#1F2329]">
                      授权绑定 TikTok Shop 卖家店铺
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                      通过 TikTok Shop 官方开放平台授权连接，自动同步商品目录、买家消息、售后工单与达人寄样进度。
                    </p>
                    <ul className="mt-3.5 space-y-2 text-[13px] text-slate-700">
                      <li className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-[#086B74]" />
                        官方 OAuth 令牌加密存储，不索要卖家后台登录密码
                      </li>
                      <li className="flex items-center gap-2">
                        <Lock className="h-4 w-4 shrink-0 text-[#086B74]" />
                        随时可在店铺管理页一键解绑，默认不开启无人值守自动发送
                      </li>
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <Select.Root value={selectedSite} onValueChange={setSelectedSite}>
                      <Select.Trigger
                        aria-label="选择店铺站点"
                        className="inline-flex h-9 w-[170px] cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329]"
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
                          className="z-50 min-w-[180px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                        >
                          <Select.Viewport>
                            {[
                              { value: "US", label: "美国站 (US)" },
                              { value: "UK", label: "英国站 (UK)" },
                              { value: "DE", label: "德国站 (DE)" },
                              { value: "SEA", label: "东南亚跨境站" },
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

                    <button
                      type="button"
                      onClick={() => {
                        setShopState("connected");
                        setCompletedSteps((prev) => new Set([...prev, 2]));
                        onNotify(`已完成 ${selectedSite} 店铺官方 OAuth 授权并拉取诊断快照`);
                      }}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
                    >
                      <Store className="h-4 w-4" />
                      立即 OAuth 授权店铺
                    </button>
                  </div>
                </div>
              </SectionCard>

              <SectionCard>
                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <StatusBadge label="零门槛预览" tone="teal" />
                    <h2 className="mt-2.5 text-[17px] font-semibold text-[#1F2329]">
                      先用模拟店铺跑通全流程
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                      如果您暂未准备好正式店铺授权，可先载入内置的美区家居示范店，查看真实感店铺诊断与待办队列。
                    </p>
                    <div className="mt-4 grid grid-cols-3 gap-2.5">
                      <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] p-3 text-center">
                        <div className="text-[18px] font-semibold text-[#1F2329] tabular-nums">48</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">已同步商品</div>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] p-3 text-center">
                        <div className="text-[18px] font-semibold text-[#0754AD] tabular-nums">12</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">未读咨询</div>
                      </div>
                      <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] p-3 text-center">
                        <div className="text-[18px] font-semibold text-[#086B74] tabular-nums">9</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">待审寄样</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setShopState("demo");
                        setCompletedSteps((prev) => new Set([...prev, 2]));
                        onNotify("已开启演示店铺诊断快照");
                      }}
                      className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      载入演示店铺
                    </button>
                  </div>
                </div>
              </SectionCard>
            </div>
          ) : (
            <>
              {shopState === "demo" && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
                  <div>
                    <span className="font-semibold">当前处于演示店铺模式（Brightloom US · 美国站）</span>
                    <span className="ml-2 text-amber-800">
                      数据仅用于流程体验，随时可绑定您的真实 TikTok Shop 店铺。
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShopState("connected");
                        setCompletedSteps((prev) => new Set([...prev, 2]));
                        onNotify("已切换为真实授权店铺 Brightloom US");
                      }}
                      className="h-8 cursor-pointer rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white hover:bg-[#064794]"
                    >
                      绑定真实店铺
                    </button>
                    <button
                      type="button"
                      onClick={() => setShopState("unconnected")}
                      className="h-8 cursor-pointer rounded-lg border border-amber-300 bg-white px-3 text-[13px] font-medium text-amber-900 hover:bg-amber-100/60"
                    >
                      返回选择页
                    </button>
                  </div>
                </div>
              )}

              <SectionCard
                title="店铺实时诊断快照"
                subtitle={
                  shopState === "demo"
                    ? "Brightloom US（美国站 · 演示模式）已同步近 7 日核心待处理指标"
                    : "Brightloom US（美国站 · 官方 OAuth 已连接）已同步最新经营数据"
                }
                actions={
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNotify("已重新拉取店铺诊断快照")}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      刷新快照
                    </button>
                    <button
                      type="button"
                      onClick={() => markCompleteAndNext(2, 3)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794]"
                    >
                      下一步：配置 AI 客服
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                }
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <KpiStatCard label="已同步商品 SKU" value="48" delta="知识库已索引" tone="teal" />
                  <KpiStatCard label="未读买家咨询" value="12" delta="3 条加急" tone="blue" />
                  <KpiStatCard label="待审核达人寄样" value="9" delta="高意向 4 人" tone="emerald" />
                  <KpiStatCard label="待处理售后工单" value="4" delta="1 单即将超时" tone="amber" />
                  <KpiStatCard label="近 7 天中差评" value="3" delta="待人工挽回" tone="rose" />
                </div>
              </SectionCard>
            </>
          )}
        </div>
      )}

      {/* Step 3: Configure AI Customer Service Rules */}
      {step === 3 && (
        <SectionCard
          title="第三步：配置 AI 客服接待规则"
          subtitle="先从「人机协同草稿」模式稳步上线，验证准确率后再按需开启低风险自动回复"
          actions={
            <button
              type="button"
              onClick={() => {
                markCompleteAndNext(3, 4);
                onNotify("已保存 AI 客服初始化规则，进入达人建联配置");
              }}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              保存并进入下一步
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-[#1F2329]">启用 AI 客服辅助接待</div>
                  <div className="mt-0.5 text-[13px] text-slate-500">
                    自动结合商品知识库与实时订单物流生成英文回复建议。
                  </div>
                </div>
                <Switch.Root
                  checked={csAutoReply}
                  onCheckedChange={setCsAutoReply}
                  aria-label="启用 AI 客服辅助接待"
                  className="relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
                >
                  <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
                </Switch.Root>
              </div>

              <div className="flex flex-col gap-1.5 pt-1">
                <label className="text-[13px] font-semibold text-[#1F2329]">发送策略</label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: "copilot", label: "草稿审核模式（推荐：AI 起草，人工一键发送）" },
                    { id: "hybrid", label: "低风险自动发送（物流/尺码自动发，退款转人工）" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCsReplyMode(opt.id)}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left text-[13px] transition-colors ${
                        csReplyMode === opt.id
                          ? "border-[#0754AD] bg-white font-medium text-[#0754AD]"
                          : "border-slate-200 bg-white/70 text-slate-700 hover:bg-white"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {csReplyMode === opt.id && <Check className="h-4 w-4 text-[#0754AD]" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[#1F2329]">
                  退款补偿人工审批红线（USD）
                </label>
                <input
                  type="number"
                  min={5}
                  max={500}
                  value={csRefundLimit}
                  onChange={(e) => setCsRefundLimit(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
                />
                <span className="text-[13px] text-slate-500">
                  订单金额高于 ${csRefundLimit || "35"} 的售后请求一律升级人工复核。
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-3">
                <div>
                  <div className="text-[14px] font-semibold text-[#1F2329]">差评与投诉强制转人工</div>
                  <div className="mt-0.5 text-[13px] text-slate-500">
                    识别到退货纠纷、平台申诉或愤怒情绪时立即标红提醒。
                  </div>
                </div>
                <Switch.Root
                  checked={csEscalateBadReview}
                  onCheckedChange={setCsEscalateBadReview}
                  aria-label="差评与投诉强制转人工"
                  className="relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
                >
                  <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
                </Switch.Root>
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      {/* Step 4: Start Affiliate Outreach */}
      {step === 4 && (
        <SectionCard
          title="第四步：开启达人建联与寄样工作流"
          subtitle="设定每日达人邀约上限与寄样风控门槛，随时可在「达人联盟」模块微调"
          actions={
            <button
              type="button"
              onClick={() => {
                markCompleteAndNext(4);
                onNotify("全部新手初始化配置已完成，正在前往达人推广计划");
                onNavigate("/commerce/affiliate/campaigns");
              }}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#086B74] px-4 text-[13px] font-medium text-white hover:bg-[#065860]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              完成引导并启动达人建联
            </button>
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <label className="text-[13px] font-semibold text-[#1F2329]">主攻达人类目</label>
              <Select.Root value={affCategory} onValueChange={setAffCategory}>
                <Select.Trigger className="inline-flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#1F2329]">
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content
                    position="popper"
                    sideOffset={6}
                    className="z-50 min-w-[200px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
                  >
                    <Select.Viewport>
                      {[
                        { value: "home-living", label: "家居百货与收纳" },
                        { value: "beauty", label: "美妆个护与护肤" },
                        { value: "electronics", label: "消费电子与 3C 配件" },
                        { value: "fitness", label: "运动户外与健康" },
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
              <span className="text-[13px] text-slate-500">
                优先匹配近 30 天有带货成交记录的中腰部垂直达人。
              </span>
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <label className="text-[13px] font-semibold text-[#1F2329]">每日邀约发送上限（人）</label>
              <input
                type="number"
                min={20}
                max={1000}
                value={affDailyQuota}
                onChange={(e) => setAffDailyQuota(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
              <span className="text-[13px] text-slate-500">
                新店建议首周控制在 150 人/日以内，平滑提升触达回复率。
              </span>
            </div>

            <div className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-[#1F2329]">高转化达人自动审样</div>
                  <div className="mt-0.5 text-[13px] text-slate-500">
                    履约率高于 85% 且月 GMV 超过 $3,000 自动通过寄样申请。
                  </div>
                </div>
                <Switch.Root
                  checked={affAutoApproveSample}
                  onCheckedChange={setAffAutoApproveSample}
                  aria-label="高转化达人自动审样"
                  className="relative mt-0.5 inline-flex h-5.5 w-10 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74]"
                >
                  <Switch.Thumb className="block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4.5" />
                </Switch.Root>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[13px] text-[#086B74]">
                <CheckCircle2 className="h-4 w-4" />
                <span>其余寄样仍进入「待关注」队列由人工确认</span>
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      {/* Next Recommended Actions Grid */}
      <SectionCard
        title="快速直达核心工作流"
        subtitle="随时跳转至以下三个高频模块，立即让 TK匠 开始为您处理店铺事务"
      >
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F4F5] text-[#086B74]">
                  <Users className="h-4.5 w-4.5" />
                </span>
                <StatusBadge label="增长引擎" tone="teal" />
              </div>
              <h3 className="mt-3 text-[15px] font-semibold text-[#1F2329]">发起首批达人建联计划</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                筛选高履约带货达人、配置个性化邀约话术并追踪寄样后的视频出单转化。
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/commerce/affiliate/campaigns")}
              className="mt-4 inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              前往达人推广计划
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EBF2FC] text-[#0754AD]">
                  <MessageSquare className="h-4.5 w-4.5" />
                </span>
                <StatusBadge label="12 条未读" tone="blue" />
              </div>
              <h3 className="mt-3 text-[15px] font-semibold text-[#1F2329]">审阅 AI 客服会话队列</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                查看多站点买家咨询、一键采纳双语译文草稿，并处理高风险售后与中差评。
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/commerce/customer-service/conversations")}
              className="mt-4 inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              前往客服对话工作台
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-200/70 text-slate-700">
                  <Bot className="h-4.5 w-4.5" />
                </span>
                <StatusBadge label="智能诊断" tone="neutral" />
              </div>
              <h3 className="mt-3 text-[15px] font-semibold text-[#1F2329]">运行店铺 AI 经营体检</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                在工作台首页直接向 TK匠 提问，自动生成商品动销、广告 ROI 与客服响应诊断报告。
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/")}
              className="mt-4 inline-flex h-8.5 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              前往工作台首页
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
