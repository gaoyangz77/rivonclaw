import { useState } from "react";
import {
  Check,
  CreditCard,
  Download,
  FileText,
  Receipt,
  Sparkles,
  Store,
} from "lucide-react";
import {
  PageHeader,
  SectionCard,
  SimpleModal,
  StatusBadge,
} from "../../components/shell/PagePrimitives";
import {
  BILLING_PLANS,
  INITIAL_INVOICES,
  SHOP_SERVICE_ENTITLEMENTS,
  type BillingPlanOption,
  type ShopServiceEntitlementRow,
  type SystemPageProps,
} from "./systemMockData";

type ServiceKey = "customerService" | "affiliate" | "inventory";

const SERVICE_LABEL: Record<ServiceKey, string> = {
  customerService: "AI 客服",
  affiliate: "达人联盟",
  inventory: "库存预警",
};

export function BillingPageV2({ onNotify, onNavigate }: SystemPageProps) {
  const [currentPlanId, setCurrentPlanId] = useState("pro");
  const [checkoutPlan, setCheckoutPlan] = useState<BillingPlanOption | null>(null);
  const [paymentChannel, setPaymentChannel] = useState<"alipay" | "wechat" | "stripe">("alipay");
  const [selectedShopService, setSelectedShopService] = useState<{
    shop: ShopServiceEntitlementRow;
    serviceKey: ServiceKey;
  } | null>(null);

  const currentPlan = BILLING_PLANS.find((p) => p.id === currentPlanId) ?? BILLING_PLANS[1];

  const quotas = [
    {
      label: "本周托管模型额度（Claude / GPT）",
      usedText: "26.4M / 40M Tokens",
      remainingPercent: 34,
      refreshAt: "2026-12-07 00:00 自动重置",
    },
    {
      label: "已绑定 TikTok Shop 授权店铺",
      usedText: "4 / 6 家店铺",
      remainingPercent: 33,
      refreshAt: "支持随时按需扩充店铺配额",
    },
    {
      label: "团队子账号席位",
      usedText: "4 / 10 个成员席位",
      remainingPercent: 60,
      refreshAt: "成员权限可在「账号与成员」中配置",
    },
  ];

  function handleConfirmCheckout() {
    if (!checkoutPlan) return;
    setCurrentPlanId(checkoutPlan.id);
    onNotify(`已切换至「${checkoutPlan.name}」，权益立即生效`);
    setCheckoutPlan(null);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="账单与订阅"
        subtitle="管理 TK匠 团队套餐、AI 模型周额度、多店铺分项服务授权与历史支付凭据。"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate("/account/usage")}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              查看模型用量
            </button>
            <button
              type="button"
              onClick={() => onNotify("已打开企业增值税专票申请通道")}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              申请企业发票
            </button>
          </div>
        }
      />

      {/* Current Plan & Quota Progress */}
      <SectionCard
        title="当前订阅与额度概览"
        subtitle="账号级 AI 额度由主账号与所有团队子账号共享"
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge label="订阅生效中" tone="emerald" />
            <button
              type="button"
              onClick={() => onNotify("已打开 Stripe / 企业支付方式管理页")}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <CreditCard className="h-3.5 w-3.5 text-slate-500" />
              管理支付方式
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-[#0754AD]/20 bg-[#F2F7FD] p-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#0754AD]">当前团队套餐</span>
                <StatusBadge label={currentPlan.badge} tone="blue" />
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-[22px] font-semibold text-[#1F2329]">{currentPlan.name}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                <span className="text-[24px] font-bold text-[#0754AD]">{currentPlan.priceMonthly}</span>
                <span className="text-[13px] text-slate-500">{currentPlan.priceNote}</span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                {currentPlan.description}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#0754AD]/15 pt-3 text-[13px]">
              <div>
                <div className="text-slate-500">续费方式</div>
                <div className="mt-0.5 font-medium text-[#1F2329]">自动续费（支付宝）</div>
              </div>
              <div>
                <div className="text-slate-500">下次扣款日</div>
                <div className="mt-0.5 font-medium text-[#1F2329] tabular-nums">2026-12-15</div>
              </div>
              <div>
                <div className="text-slate-500">计费主体</div>
                <div className="mt-0.5 font-medium text-[#1F2329]">Brightloom 跨境团队</div>
              </div>
              <div>
                <div className="text-slate-500">当前周期</div>
                <div className="mt-0.5 font-medium text-[#1F2329] tabular-nums">11-15 至 12-15</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 lg:col-span-7">
            {quotas.map((q) => {
              const usedPercent = 100 - q.remainingPercent;
              const low = q.remainingPercent <= 25;
              return (
                <div
                  key={q.label}
                  className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] px-4 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#1F2329]">{q.label}</span>
                    <span className="text-[13px] font-semibold text-[#0754AD] tabular-nums">
                      剩余 {q.remainingPercent}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${low ? "bg-amber-500" : "bg-[#086B74]"}`}
                      style={{ width: `${usedPercent}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-500 tabular-nums">
                    <span>已使用：{q.usedText}</span>
                    <span>{q.refreshAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </SectionCard>

      {/* Plan Upgrade Cards */}
      <SectionCard
        title="套餐方案与升级选项"
        subtitle="支持按月平滑升级，升级差价自动按剩余天数折算抵扣"
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {BILLING_PLANS.map((plan) => {
            const isCurrent = plan.id === currentPlanId;
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-xl border p-4 ${
                  isCurrent
                    ? "border-[#0754AD] bg-[#F2F7FD]/60"
                    : "border-slate-200/80 bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[#1F2329]">{plan.name}</h3>
                    <StatusBadge
                      label={isCurrent ? "当前使用" : plan.badge}
                      tone={isCurrent ? "blue" : plan.recommended ? "teal" : "neutral"}
                    />
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-1 tabular-nums">
                    <span className="text-[24px] font-bold text-[#1F2329]">{plan.priceMonthly}</span>
                    <span className="text-[13px] text-slate-500">{plan.priceNote}</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                    {plan.description}
                  </p>
                  <ul className="mt-3.5 space-y-2 border-t border-slate-100 pt-3">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-[13px] text-slate-700"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#086B74]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-2">
                  {isCurrent ? (
                    <button
                      type="button"
                      disabled
                      className="h-9 w-full rounded-lg border border-[#0754AD]/30 bg-white text-[13px] font-medium text-[#0754AD] opacity-80"
                    >
                      当前生效方案
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCheckoutPlan(plan)}
                      className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0754AD] text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {plan.id === "enterprise" ? "升级至旗舰大卖版" : "切换至此套餐"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Shop-level Service Entitlements */}
      <SectionCard
        title="按店铺分项服务权益"
        subtitle="点击任意店铺服务卡片可查看有效期详情、发起续费或开通新模块"
      >
        <div className="flex flex-col gap-2.5">
          {SHOP_SERVICE_ENTITLEMENTS.map((shop) => (
            <div
              key={shop.shopId}
              className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#0754AD] ring-1 ring-slate-200/80">
                  <Store className="h-4.5 w-4.5" />
                </span>
                <div>
                  <div className="text-[14px] font-semibold text-[#1F2329]">{shop.shopName}</div>
                  <div className="text-[13px] text-slate-500">{shop.region}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:min-w-[540px]">
                {(["customerService", "affiliate", "inventory"] as const).map((key) => {
                  const ent = shop[key];
                  const tone =
                    ent.status === "active"
                      ? "emerald"
                      : ent.status === "expiring"
                      ? "amber"
                      : "neutral";
                  const statusLabel =
                    ent.status === "active"
                      ? "生效中"
                      : ent.status === "expiring"
                      ? "即将到期"
                      : "未开通";
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedShopService({ shop, serviceKey: key })}
                      className="flex cursor-pointer flex-col gap-1 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-left transition-colors hover:border-[#0754AD]/40 hover:bg-[#F2F7FD]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[#1F2329]">
                          {SERVICE_LABEL[key]}
                        </span>
                        <StatusBadge label={statusLabel} tone={tone} />
                      </div>
                      <div className="text-[13px] text-slate-500 tabular-nums">
                        {ent.validUntil === "-" ? ent.renewalMode : `到期 ${ent.validUntil}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Invoice / Payment History */}
      <SectionCard
        title="支付与账单记录"
        subtitle="保留完整交易流水，支持一键导出对账单"
        noPadding
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                <th className="px-4 py-2.5 font-medium">账单编号</th>
                <th className="px-4 py-2.5 font-medium">支付渠道 / 方式</th>
                <th className="px-4 py-2.5 font-medium">状态</th>
                <th className="px-4 py-2.5 font-medium">交易内容</th>
                <th className="px-4 py-2.5 text-right font-medium">金额</th>
                <th className="px-4 py-2.5 font-medium">支付时间</th>
                <th className="px-4 py-2.5 text-right font-medium">凭据</th>
              </tr>
            </thead>
            <tbody>
              {INITIAL_INVOICES.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-b border-slate-100 last:border-b-0 transition-colors hover:bg-[#F7F9FC]"
                >
                  <td className="px-4 py-3 font-mono text-slate-700">{inv.id}</td>
                  <td className="px-4 py-3 text-slate-700">
                    <div className="font-medium text-[#1F2329]">{inv.provider}</div>
                    <div className="text-slate-500">{inv.method}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      label={
                        inv.status === "SUCCEEDED"
                          ? "支付成功"
                          : inv.status === "PENDING"
                          ? "待支付"
                          : "支付失败"
                      }
                      tone={
                        inv.status === "SUCCEEDED"
                          ? "emerald"
                          : inv.status === "PENDING"
                          ? "amber"
                          : "rose"
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-[#1F2329]">{inv.subject}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#1F2329] tabular-nums">
                    {inv.amount}
                  </td>
                  <td className="px-4 py-3 text-slate-600 tabular-nums">{inv.paidAt}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={inv.status !== "SUCCEEDED"}
                      onClick={() => onNotify(`已下载账单凭据 ${inv.id}.pdf`)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium text-[#0754AD] hover:bg-[#EBF2FC] disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
                    >
                      <Download className="h-3.5 w-3.5" />
                      下载
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Plan Checkout Modal */}
      <SimpleModal
        open={checkoutPlan !== null}
        onOpenChange={(open) => {
          if (!open) setCheckoutPlan(null);
        }}
        size="md"
        title={checkoutPlan ? `切换套餐 · ${checkoutPlan.name}` : "套餐确认"}
        subtitle="变更后新额度立即生效，原周期剩余价值将自动抵扣"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCheckoutPlan(null)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleConfirmCheckout}
              className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              确认支付并生效
            </button>
          </>
        }
      >
        {checkoutPlan && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[#1F2329]">{checkoutPlan.name}</span>
                <span className="text-[18px] font-bold text-[#0754AD] tabular-nums">
                  {checkoutPlan.priceMonthly}
                  <span className="text-[13px] font-normal text-slate-500">
                    {checkoutPlan.priceNote}
                  </span>
                </span>
              </div>
              <p className="mt-1.5 text-[13px] text-slate-600">{checkoutPlan.description}</p>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-[13px] font-semibold text-[#1F2329]">选择支付方式</div>
              {[
                { id: "alipay", label: "支付宝企业付（支持对公付款与电子发票）" },
                { id: "wechat", label: "微信支付（扫码即时开通）" },
                { id: "stripe", label: "Stripe 国际信用卡（Visa / Mastercard）" },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setPaymentChannel(ch.id as "alipay" | "wechat" | "stripe")}
                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                    paymentChannel === ch.id
                      ? "border-[#0754AD] bg-[#F2F7FD] font-medium text-[#0754AD]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{ch.label}</span>
                  {paymentChannel === ch.id && <Check className="h-4 w-4 text-[#0754AD]" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </SimpleModal>

      {/* Shop Service Detail Modal */}
      <SimpleModal
        open={selectedShopService !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedShopService(null);
        }}
        size="md"
        title={
          selectedShopService
            ? `${selectedShopService.shop.shopName} · ${SERVICE_LABEL[selectedShopService.serviceKey]}`
            : "店铺服务详情"
        }
        subtitle={selectedShopService ? selectedShopService.shop.region : undefined}
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelectedShopService(null)}
              className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              关闭
            </button>
            <button
              type="button"
              onClick={() => {
                if (selectedShopService) {
                  onNotify(
                    `已为 ${selectedShopService.shop.shopName} 续期「${SERVICE_LABEL[selectedShopService.serviceKey]}」1 个月`,
                  );
                }
                setSelectedShopService(null);
              }}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
            >
              <Receipt className="h-3.5 w-3.5" />
              立即续费 / 开通
            </button>
          </>
        }
      >
        {selectedShopService && (
          <div className="flex flex-col gap-4 text-[13px]">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <div>
                <div className="text-slate-500">当前状态</div>
                <div className="mt-1 font-semibold text-[#1F2329]">
                  {selectedShopService.shop[selectedShopService.serviceKey].status === "active"
                    ? "生效中"
                    : selectedShopService.shop[selectedShopService.serviceKey].status === "expiring"
                    ? "即将到期"
                    : "未开通"}
                </div>
              </div>
              <div>
                <div className="text-slate-500">续费方式</div>
                <div className="mt-1 font-semibold text-[#1F2329]">
                  {selectedShopService.shop[selectedShopService.serviceKey].renewalMode}
                </div>
              </div>
              <div>
                <div className="text-slate-500">服务到期日</div>
                <div className="mt-1 font-semibold text-[#1F2329] tabular-nums">
                  {selectedShopService.shop[selectedShopService.serviceKey].validUntil}
                </div>
              </div>
              <div>
                <div className="text-slate-500">单店月费参考</div>
                <div className="mt-1 font-semibold text-[#0754AD] tabular-nums">¥499 / 月</div>
              </div>
            </div>
            <p className="leading-relaxed text-slate-600">
              店铺级服务与主账号 AI 额度独立计费。续费或开通后，该店铺的客服托管与达人建联任务将在 1 分钟内自动恢复调度。
            </p>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
