import { useMemo, useState } from "react";
import * as Select from "@radix-ui/react-select";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Truck,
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
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { ShopSelect } from "../../components/ui/Controls";
import { CountryFlag, DeadlineBadge, ProductThumb } from "../../components/Visuals";
import type { StatusTone } from "../../design/tokens";
import {
  INITIAL_AFTER_SALE_ITEMS,
  type AfterSaleItem,
  type AfterSaleKind,
  type AfterSaleStatus,
} from "./mockCsSuiteData";

const KIND_LABELS: Record<AfterSaleKind, { label: string; tone: StatusTone }> = {
  RETURN_AND_REFUND: { label: "退货退款", tone: "blue" },
  REFUND_ONLY: { label: "仅退款", tone: "amber" },
  CANCELLATION: { label: "取消订单", tone: "neutral" },
};

const STATUS_LABELS: Record<AfterSaleStatus, { label: string; tone: StatusTone }> = {
  AWAITING_SELLER_REVIEW: { label: "待卖家审核", tone: "rose" },
  AWAITING_BUYER_RETURN: { label: "待买家寄回", tone: "amber" },
  RETURN_IN_TRANSIT: { label: "退件运输中", tone: "blue" },
  AWAITING_REFUND_CONFIRM: { label: "待验货退款", tone: "teal" },
  APPROVED: { label: "已同意退款", tone: "emerald" },
  REJECTED: { label: "已驳回", tone: "neutral" },
};

const REJECT_REASONS = [
  { value: "DELIVERED_WITH_POD", label: "物流已提供 GPS 签收底单与投递照片" },
  { value: "BEYOND_POLICY", label: "超出店铺退换货时效或人为损坏" },
  { value: "RESOLVED_IN_CHAT", label: "已在客服会话中达成补发或折让方案" },
  { value: "ITEM_NOT_DEFECTIVE", label: "经排查商品功能正常（使用操作问题）" },
];

export function AfterSaleReviewV2({ onNotify, onNavigate }: PageProps) {
  const [items, setItems] = useState<AfterSaleItem[]>(INITIAL_AFTER_SALE_ITEMS);
  const [viewTab, setViewTab] = useState<"TO_REVIEW" | "ALL">("TO_REVIEW");
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState<string>(REJECT_REASONS[0].value);
  const [rejectComment, setRejectComment] = useState<string>("");

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedShop !== "all" && item.shopName !== selectedShop) return false;
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (viewTab === "ALL" && statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q) {
        const matched =
          item.orderId.toLowerCase().includes(q) ||
          item.requestId.toLowerCase().includes(q) ||
          item.buyerName.toLowerCase().includes(q) ||
          item.productTitle.toLowerCase().includes(q) ||
          item.sellerSku.toLowerCase().includes(q);
        if (!matched) return false;
      }
      return true;
    });
  }, [items, selectedShop, kindFilter, statusFilter, viewTab, searchQuery]);

  const toReviewCount = useMemo(
    () => items.filter((i) => i.needsReview).length,
    [items]
  );

  const visibleItems = useMemo(() => {
    if (viewTab === "TO_REVIEW") return baseFiltered.filter((i) => i.needsReview);
    return baseFiltered;
  }, [baseFiltered, viewTab]);

  const activeItem = useMemo(
    () => items.find((i) => i.key === selectedKey) ?? null,
    [items, selectedKey]
  );

  const urgentCount = items.filter(
    (i) => i.needsReview && (i.deadlineUrgency === "over" || i.deadlineUrgency === "urgent")
  ).length;
  const aiApproveCount = items.filter(
    (i) => i.needsReview && i.aiRecommendation.action === "APPROVE"
  ).length;
  const closedCount = items.filter((i) => !i.needsReview).length;

  function handleCopy(value: string, label: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => undefined);
    }
    onNotify(`已复制${label}：${value}`);
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已同步各站点 TikTok Shop 最新售后工单");
    }, 350);
  }

  function handleApprove(targetKey: string) {
    const target = items.find((i) => i.key === targetKey);
    if (!target) return;
    setItems((prev) =>
      prev.map((item) =>
        item.key === targetKey
          ? {
              ...item,
              status: "APPROVED",
              needsReview: false,
              deadlineLabel: "已同意",
              deadlineUrgency: "normal",
              sellerNextAction: "已同步平台退款",
              history: [
                {
                  at: "刚刚",
                  actor: "Golden（人工审核）",
                  action: "同意售后申请",
                  note: `已向平台提交批准指令（${item.refundAmount}）`,
                },
                ...item.history,
              ],
            }
          : item
      )
    );
    setRejectMode(false);
    onNotify(`已同意售后单 ${target.requestId}（${target.refundAmount}）`);
  }

  function handleSubmitReject(targetKey: string) {
    const target = items.find((i) => i.key === targetKey);
    if (!target) return;
    const reasonText =
      REJECT_REASONS.find((r) => r.value === rejectReason)?.label ?? "卖家驳回申请";
    const note = rejectComment.trim()
      ? `${reasonText}；备注：${rejectComment.trim()}`
      : reasonText;
    setItems((prev) =>
      prev.map((item) =>
        item.key === targetKey
          ? {
              ...item,
              status: "REJECTED",
              needsReview: false,
              deadlineLabel: "已驳回",
              deadlineUrgency: "normal",
              sellerNextAction: "已提交驳回凭证",
              history: [
                {
                  at: "刚刚",
                  actor: "Golden（人工审核）",
                  action: "驳回售后申请",
                  note,
                },
                ...item.history,
              ],
            }
          : item
      )
    );
    setRejectMode(false);
    setRejectComment("");
    onNotify(`已驳回售后单 ${target.requestId}`);
  }

  function openDrawer(key: string, startReject = false) {
    setSelectedKey(key);
    setRejectMode(startReject);
    setRejectComment("");
  }

  return (
    <div className="flex flex-col gap-4 p-4 text-[14px] text-[#1F2329]">
      <PageHeader
        title="售后审核"
        subtitle="集中处理多店铺退货退款、仅退款与取消订单审批，结合 AI 风险核验与物流签收底单辅助裁决"
        actions={
          <>
            <StatusBadge label={`共 ${items.length} 条工单`} tone="blue" />
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : ""}`} />
              <span>刷新</span>
            </button>
            <button
              type="button"
              onClick={() => onNotify(`已导出当前筛选的 ${visibleItems.length} 条售后明细表 (.xlsx)`)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>导出明细</span>
            </button>
          </>
        }
      />

      {/* KPI 摘要行 */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <KpiStatCard
          label="待卖家审核"
          value={toReviewCount}
          delta={urgentCount > 0 ? `${urgentCount} 笔临近超时` : "时效健康"}
          tone={urgentCount > 0 ? "rose" : "emerald"}
          sublabel="按平台自动裁决截止时间升序"
        />
        <KpiStatCard
          label="临近或已超时"
          value={urgentCount}
          delta="高优处理"
          tone="amber"
          sublabel="剩余不足 4 小时将触发自动退款"
        />
        <KpiStatCard
          label="AI 建议直接通过"
          value={aiApproveCount}
          delta="已核验底单"
          tone="teal"
          sublabel="含未出库取消与仓检良品退件"
        />
        <KpiStatCard
          label="近期已结案"
          value={closedCount}
          delta="94.2% 准时率"
          tone="blue"
          sublabel="自动回写 TikTok Shop 平台状态"
        />
      </div>

      {/* 主队列卡片 */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="after-sale-view"
          tabs={[
            { value: "TO_REVIEW", label: "待审核队列", count: toReviewCount, highlight: true },
            { value: "ALL", label: "全部申请", count: items.length },
          ]}
          value={viewTab}
          onChange={(v) => setViewTab(v as "TO_REVIEW" | "ALL")}
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="搜索订单号、SKU 或买家"
                className="w-[215px]"
              />
              <Select.Root value={kindFilter} onValueChange={setKindFilter}>
                <Select.Trigger className="inline-flex h-8.5 min-w-[120px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:border-slate-300 focus:outline-none">
                  <Select.Value />
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content
                    position="popper"
                    sideOffset={4}
                    className="z-50 min-w-[136px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                  >
                    <Select.Viewport>
                      {[
                        { value: "all", label: "全部类型" },
                        { value: "RETURN_AND_REFUND", label: "退货退款" },
                        { value: "REFUND_ONLY", label: "仅退款" },
                        { value: "CANCELLATION", label: "取消订单" },
                      ].map((opt) => (
                        <Select.Item
                          key={opt.value}
                          value={opt.value}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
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

              {viewTab === "ALL" && (
                <Select.Root value={statusFilter} onValueChange={setStatusFilter}>
                  <Select.Trigger className="inline-flex h-8.5 min-w-[128px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:border-slate-300 focus:outline-none">
                    <Select.Value />
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content
                      position="popper"
                      sideOffset={4}
                      className="z-50 min-w-[144px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                    >
                      <Select.Viewport>
                        <Select.Item
                          value="all"
                          className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                        >
                          <Select.ItemText>全部状态</Select.ItemText>
                          <Select.ItemIndicator>
                            <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                          </Select.ItemIndicator>
                        </Select.Item>
                        {(Object.keys(STATUS_LABELS) as AfterSaleStatus[]).map((st) => (
                          <Select.Item
                            key={st}
                            value={st}
                            className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                          >
                            <Select.ItemText>{STATUS_LABELS[st].label}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Viewport>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>
              )}
            </div>
          }
        />

        {visibleItems.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
            title={viewTab === "TO_REVIEW" ? "当前没有待审核的售后申请" : "没有符合筛选条件的记录"}
            description="所有临近时限的售后请求均已处理完毕，可切换「全部申请」回溯历史记录。"
            actionLabel={viewTab === "TO_REVIEW" ? "查看全部申请" : "重置筛选"}
            onAction={() => {
              if (viewTab === "TO_REVIEW") {
                setViewTab("ALL");
              } else {
                setSelectedShop("all");
                setKindFilter("all");
                setStatusFilter("all");
                setSearchQuery("");
              }
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                  <th className="px-4 py-2.5 font-semibold whitespace-nowrap">类型</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">剩余时限</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">店铺</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">订单号</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">商品与 SKU</th>
                  <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">退款金额</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">状态与 AI 建议</th>
                  <th className="px-4 py-2.5 text-right font-semibold whitespace-nowrap">快捷操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleItems.map((item) => {
                  const kindMeta = KIND_LABELS[item.kind];
                  const statusMeta = STATUS_LABELS[item.status];
                  return (
                    <tr
                      key={item.key}
                      onClick={() => openDrawer(item.key, false)}
                      className="cursor-pointer transition-colors hover:bg-[#F7FAFE]"
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge label={kindMeta.label} tone={kindMeta.tone} />
                          {item.isQuickRefund && (
                            <span className="text-[13px] font-medium text-[#086B74]">极速退款</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {item.needsReview ? (
                          <DeadlineBadge text={item.deadlineLabel} urgency={item.deadlineUrgency} />
                        ) : (
                          <span className="text-slate-400">{item.deadlineLabel}</span>
                        )}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <CountryFlag code={item.market} />
                          <span>{item.shopName}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(item.orderId, "订单号");
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 font-mono font-medium text-[#0754AD] tabular-nums hover:underline"
                        >
                          <span>{item.orderId}</span>
                          <Copy className="h-3 w-3" />
                        </button>
                        <div className="mt-0.5 text-slate-400">{item.buyerName}</div>
                      </td>
                      <td className="max-w-[260px] px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <ProductThumb kind={item.thumbKind} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#1F2329]">{item.productTitle}</p>
                            <p className="truncate text-slate-500 tabular-nums">
                              {item.sellerSku} · x{item.qty}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-[#1F2329] whitespace-nowrap tabular-nums">
                        {item.refundAmount}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
                          <span className="inline-flex items-center gap-1 text-[#086B74]">
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              AI 建议：
                              {item.aiRecommendation.action === "APPROVE"
                                ? "同意"
                                : item.aiRecommendation.action === "REJECT"
                                ? "附凭证驳回"
                                : "协商补发"}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {item.needsReview ? (
                          <div
                            className="inline-flex items-center gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => handleApprove(item.key)}
                              className="h-8 cursor-pointer rounded-lg bg-[#0754AD] px-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                            >
                              同意
                            </button>
                            <button
                              type="button"
                              onClick={() => openDrawer(item.key, true)}
                              className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                            >
                              驳回
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDrawer(item.key, false);
                            }}
                            className="cursor-pointer font-medium text-[#0754AD] hover:underline"
                          >
                            查看记录
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* 居中售后详情与审核弹窗（对齐 rivonclaw AfterSaleDetailModal 双栏结构） */}
      <SimpleModal
        open={activeItem !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedKey(null);
            setRejectMode(false);
          }
        }}
        size="xl"
        title={activeItem ? `${KIND_LABELS[activeItem.kind].label}审核详情` : "售后审核详情"}
        subtitle={
          activeItem
            ? `${activeItem.shopName} · 申请单 ${activeItem.requestId} · 买家 ${activeItem.buyerName}`
            : undefined
        }
        headerSlot={
          activeItem ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge
                label={KIND_LABELS[activeItem.kind].label}
                tone={KIND_LABELS[activeItem.kind].tone}
              />
              <StatusBadge
                label={STATUS_LABELS[activeItem.status].label}
                tone={STATUS_LABELS[activeItem.status].tone}
              />
              {activeItem.isQuickRefund && <StatusBadge label="极速退款" tone="teal" />}
            </div>
          ) : null
        }
        footer={
          activeItem ? (
            activeItem.needsReview ? (
              rejectMode ? (
                <>
                  <button
                    type="button"
                    onClick={() => setRejectMode(false)}
                    className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    返回
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitReject(activeItem.key)}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-4 text-[13px] font-semibold text-white hover:bg-rose-700"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>确认提交驳回</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKey(null);
                      onNavigate("/commerce/customer-service/conversations");
                    }}
                    className="mr-auto inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#0754AD] hover:bg-[#EBF2FC]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>前往客服对话协商</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectMode(true)}
                    className="h-8.5 cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3.5 text-[13px] font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    驳回申请
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprove(activeItem.key)}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-semibold text-white hover:bg-[#064794]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>同意退款 ({activeItem.refundAmount})</span>
                  </button>
                </>
              )
            ) : (
              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                className="h-8.5 cursor-pointer rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                关闭
              </button>
            )
          ) : null
        }
      >
        {activeItem && (
          <div className="space-y-4">
            {/* 顶部核心决策摘要条（对齐 AfterSaleDetailSummary） */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4 sm:grid-cols-4">
              <div>
                <span className="text-[13px] text-slate-500">申请退款金额</span>
                <p className="mt-0.5 text-[20px] font-semibold text-[#1F2329] tabular-nums">
                  {activeItem.refundAmount}
                </p>
              </div>
              <div>
                <span className="text-[13px] text-slate-500">平台裁决时限</span>
                <div className="mt-1">
                  <DeadlineBadge
                    text={activeItem.deadlineLabel}
                    urgency={activeItem.deadlineUrgency}
                  />
                </div>
                <p className="mt-0.5 text-[13px] text-slate-400 tabular-nums">
                  截止 {activeItem.deadlineAt}
                </p>
              </div>
              <div>
                <span className="text-[13px] text-slate-500">售后单号</span>
                <button
                  type="button"
                  onClick={() => handleCopy(activeItem.requestId, "售后单号")}
                  className="mt-1 inline-flex cursor-pointer items-center gap-1 font-mono text-[13px] font-semibold text-[#0754AD] tabular-nums hover:underline"
                >
                  <span>{activeItem.requestId}</span>
                  <Copy className="h-3 w-3" />
                </button>
              </div>
              <div>
                <span className="text-[13px] text-slate-500">关联订单号</span>
                <button
                  type="button"
                  onClick={() => handleCopy(activeItem.orderId, "订单号")}
                  className="mt-1 inline-flex cursor-pointer items-center gap-1 font-mono text-[13px] font-semibold text-[#0754AD] tabular-nums hover:underline"
                >
                  <span>{activeItem.orderId}</span>
                  <Copy className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* 驳回表单（点击驳回后顶部高亮展开） */}
            {rejectMode && activeItem.needsReview && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <h4 className="flex items-center gap-1.5 text-[14px] font-semibold text-rose-800">
                  <AlertTriangle className="h-4 w-4" />
                  <span>填写平台驳回理由与申诉说明</span>
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[13px] font-medium text-slate-700">
                      平台标准驳回原因
                    </label>
                    <Select.Root value={rejectReason} onValueChange={setRejectReason}>
                      <Select.Trigger className="inline-flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 focus:border-[#0754AD] focus:outline-none">
                        <Select.Value />
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      </Select.Trigger>
                      <Select.Portal>
                        <Select.Content
                          position="popper"
                          sideOffset={4}
                          className="z-[60] max-w-[440px] rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
                        >
                          <Select.Viewport>
                            {REJECT_REASONS.map((r) => (
                              <Select.Item
                                key={r.value}
                                value={r.value}
                                className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                              >
                                <Select.ItemText>{r.label}</Select.ItemText>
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
                  <div>
                    <label className="mb-1 block text-[13px] font-medium text-slate-700">
                      补充说明（随底单同步提交平台）
                    </label>
                    <input
                      type="text"
                      value={rejectComment}
                      onChange={(e) => setRejectComment(e.target.value)}
                      placeholder="例如：已附上 USPS GPS 投递坐标与签收门牌照..."
                      className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 主体双栏网格：左申请与历史 + 右关联订单与物流（对齐 after-sale-detail-grid） */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* 左栏（7列）：AI 建议 + 售后商品行 + 申请明细 + 流转记录 */}
              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-xl border border-[#086B74]/25 bg-[#ECF8F9] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#086B74]">
                      <Sparkles className="h-4 w-4" />
                      <span>TK匠 AI 审核建议</span>
                    </span>
                    <StatusBadge
                      label={`置信度 ${activeItem.aiRecommendation.confidence}`}
                      tone="teal"
                    />
                  </div>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#14353A]">
                    {activeItem.aiRecommendation.summary}
                  </p>
                  <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-white/80 px-3 py-2 text-[13px] text-slate-700">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{activeItem.aiRecommendation.riskNote}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                  <h4 className="mb-2.5 text-[13px] font-semibold text-slate-700">售后商品行明细</h4>
                  <div className="flex items-center gap-3">
                    <ProductThumb kind={activeItem.thumbKind} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold text-[#1F2329]">
                        {activeItem.productTitle}
                      </p>
                      <p className="mt-0.5 text-[13px] text-slate-500">
                        规格：{activeItem.skuName} · SKU：
                        <span className="font-mono">{activeItem.sellerSku}</span>
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-[14px] font-semibold text-[#1F2329]">
                        {activeItem.refundAmount}
                      </p>
                      <p className="text-[13px] text-slate-500">数量 x{activeItem.qty}</p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                  <h4 className="mb-2.5 text-[13px] font-semibold text-slate-700">申请详情</h4>
                  <dl className="space-y-2 text-[13px]">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="shrink-0 text-slate-500">买家申请原因</dt>
                      <dd className="text-right text-[#1F2329]">
                        <p className="font-medium">{activeItem.reasonZh}</p>
                        <p className="text-slate-500">{activeItem.reason}</p>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-2">
                      <dt className="text-slate-500">卖家待办动作</dt>
                      <dd className="font-medium text-slate-800">{activeItem.sellerNextAction}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-slate-500">创建 / 更新时间</dt>
                      <dd className="text-slate-600 tabular-nums">
                        {activeItem.createdAt} / {activeItem.updatedAt}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                  <h4 className="mb-3 text-[13px] font-semibold text-slate-700">工单流转记录</h4>
                  <ol className="space-y-3 border-l-2 border-slate-200 pl-3.5">
                    {activeItem.history.map((ev, idx) => (
                      <li key={`${ev.at}-${idx}`} className="relative">
                        <span className="absolute top-1.5 -left-[19px] h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0754AD]" />
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <strong className="font-semibold text-[#1F2329]">{ev.action}</strong>
                          <span className="text-slate-400 tabular-nums">{ev.at}</span>
                        </div>
                        <p className="text-[13px] text-slate-500">
                          {ev.actor}
                          {ev.note ? ` · ${ev.note}` : ""}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* 右栏（5列）：关联订单与物流底单（对齐 AfterSaleOrderSection） */}
              <aside className="space-y-4 lg:col-span-5">
                <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-4">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
                    <h4 className="text-[14px] font-semibold text-[#1F2329]">关联订单与物流</h4>
                    <span className="text-[15px] font-semibold text-[#1F2329] tabular-nums">
                      {activeItem.orderTotal}
                    </span>
                  </div>

                  <dl className="mt-3 space-y-2.5 text-[13px]">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500">所属店铺</dt>
                      <dd className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                        <CountryFlag code={activeItem.market} />
                        <span>{activeItem.shopName}</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500">买家信息</dt>
                      <dd className="font-medium text-slate-800">
                        {activeItem.buyerName} ({activeItem.buyerHandle})
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-slate-200/70 pt-2.5">
                      <dt className="inline-flex items-center gap-1.5 text-slate-500">
                        <Truck className="h-3.5 w-3.5" />
                        <span>承运商</span>
                      </dt>
                      <dd className="font-medium text-slate-800">{activeItem.carrier}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500">物流单号</dt>
                      <dd>
                        <button
                          type="button"
                          onClick={() => handleCopy(activeItem.trackingNo, "物流单号")}
                          className="inline-flex cursor-pointer items-center gap-1 font-mono font-medium text-[#0754AD] tabular-nums hover:underline"
                        >
                          <span>{activeItem.trackingNo}</span>
                          <Copy className="h-3 w-3" />
                        </button>
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="shrink-0 text-slate-500">签收 / 仓检</dt>
                      <dd className="text-right font-medium text-slate-800">
                        {activeItem.deliveryStatus}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3.5 rounded-lg border border-slate-200/80 bg-white p-3">
                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#086B74]">
                      <FileCheck2 className="h-4 w-4" />
                      <span>底单与凭证核验</span>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                      {activeItem.evidenceNote}
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
