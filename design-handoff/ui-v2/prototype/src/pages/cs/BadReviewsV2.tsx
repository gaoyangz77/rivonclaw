import { useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  Star,
  Upload,
  X,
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
import { NiceCheckbox, NiceSwitch, ShopSelect } from "../../components/ui/Controls";
import { CountryFlag, ProductThumb } from "../../components/Visuals";
import type { StatusTone } from "../../design/tokens";
import {
  INITIAL_BAD_REVIEWS,
  type BadReviewItem,
  type BadReviewReplyState,
  type BadReviewStatus,
} from "./mockCsSuiteData";

const STATUS_META: Record<BadReviewStatus, { label: string; tone: StatusTone }> = {
  PENDING: { label: "待处理", tone: "rose" },
  IN_PROGRESS: { label: "跟进中", tone: "amber" },
  RESOLVED: { label: "已解决", tone: "emerald" },
  IGNORED: { label: "已忽略", tone: "neutral" },
};

const REPLY_STATE_META: Record<BadReviewReplyState, { label: string; tone: StatusTone }> = {
  NOT_CONTACTED: { label: "未建联", tone: "neutral" },
  AWAITING_BUYER: { label: "等待买家回复", tone: "blue" },
  AWAITING_SELLER: { label: "待卖家回复", tone: "rose" },
  REVISED_POSITIVE: { label: "已改好评", tone: "emerald" },
};

export function BadReviewsV2({ onNotify, onNavigate }: PageProps) {
  const [reviews, setReviews] = useState<BadReviewItem[]>(INITIAL_BAD_REVIEWS);
  const [statusTab, setStatusTab] = useState<"ALL" | BadReviewStatus>("ALL");
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showTranslations, setShowTranslations] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [draftReply, setDraftReply] = useState<string>("");
  const [draftStatus, setDraftStatus] = useState<BadReviewStatus>("IN_PROGRESS");
  const [draftNote, setDraftNote] = useState<string>("");
  const [importModalOpen, setImportModalOpen] = useState(false);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (selectedShop !== "all" && r.shopName !== selectedShop) return false;
      if (ratingFilter !== "all" && String(r.rating) !== ratingFilter) return false;
      if (q) {
        const hit =
          r.orderId.toLowerCase().includes(q) ||
          r.buyerName.toLowerCase().includes(q) ||
          r.reviewContent.toLowerCase().includes(q) ||
          r.reviewTranslation.toLowerCase().includes(q) ||
          r.productTitle.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [reviews, selectedShop, ratingFilter, searchQuery]);

  const tabCounts = useMemo(
    () => ({
      ALL: baseFiltered.length,
      PENDING: baseFiltered.filter((r) => r.status === "PENDING").length,
      IN_PROGRESS: baseFiltered.filter((r) => r.status === "IN_PROGRESS").length,
      RESOLVED: baseFiltered.filter((r) => r.status === "RESOLVED").length,
      IGNORED: baseFiltered.filter((r) => r.status === "IGNORED").length,
    }),
    [baseFiltered]
  );

  const visibleReviews = useMemo(() => {
    if (statusTab === "ALL") return baseFiltered;
    return baseFiltered.filter((r) => r.status === statusTab);
  }, [baseFiltered, statusTab]);

  const selectableRows = useMemo(
    () => visibleReviews.filter((r) => r.status === "PENDING"),
    [visibleReviews]
  );

  const activeReview = useMemo(
    () => reviews.find((r) => r.id === activeId) ?? null,
    [reviews, activeId]
  );

  function openReviewDrawer(item: BadReviewItem) {
    setActiveId(item.id);
    setDraftReply(item.aiDraftReply);
    setDraftStatus(item.status);
    setDraftNote("");
  }

  function handleCopy(text: string, label: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    onNotify(`已复制${label}`);
  }

  function toggleRowSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleAllSelectable() {
    const allIds = selectableRows.map((r) => r.id);
    const allSelected = allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !allIds.includes(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...allIds])));
    }
  }

  function handleStartOutreach(item: BadReviewItem, jumpToChat = false) {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === item.id
          ? {
              ...r,
              status: "IN_PROGRESS",
              replyState: "AWAITING_BUYER",
              inProgressDays: 0,
              conversationLinked: true,
              aiProgress: "已通过 AI 发起首轮安抚触达",
              events: [
                {
                  at: "刚刚",
                  status: "IN_PROGRESS",
                  source: "一键建联",
                  note: "已向买家发送安抚与补偿方案并创建客服会话",
                },
                ...r.events,
              ],
            }
          : r
      )
    );
    setSelectedIds((prev) => prev.filter((id) => id !== item.id));
    onNotify(`已向 ${item.buyerName}（${item.orderId}）发起差评安抚建联`);
    if (jumpToChat) {
      setActiveId(null);
      onNavigate("/commerce/customer-service/conversations");
    }
  }

  function handleBulkOutreach() {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    setReviews((prev) =>
      prev.map((r) =>
        selectedIds.includes(r.id)
          ? {
              ...r,
              status: "IN_PROGRESS",
              replyState: "AWAITING_BUYER",
              inProgressDays: 0,
              conversationLinked: true,
              aiProgress: "批量 AI 建联已发出",
              events: [
                {
                  at: "刚刚",
                  status: "IN_PROGRESS",
                  source: "批量建联",
                  note: "AI 已按各站点语种发送安抚与补发说明",
                },
                ...r.events,
              ],
            }
          : r
      )
    );
    setSelectedIds([]);
    onNotify(`已批量向 ${count} 位低分评价买家发送 AI 安抚建联`);
  }

  function handleSaveStatus() {
    if (!activeReview) return;
    const note = draftNote.trim();
    setReviews((prev) =>
      prev.map((r) =>
        r.id === activeReview.id
          ? {
              ...r,
              status: draftStatus,
              replyState: draftStatus === "RESOLVED" ? "REVISED_POSITIVE" : r.replyState,
              events: [
                {
                  at: "刚刚",
                  status: draftStatus,
                  source: "人工更新",
                  note: note || `状态更新为「${STATUS_META[draftStatus].label}」`,
                },
                ...r.events,
              ],
            }
          : r
      )
    );
    setDraftNote("");
    onNotify(`已更新差评 ${activeReview.orderId} 状态为「${STATUS_META[draftStatus].label}」`);
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已拉取各店铺最新 1 至 3 星商品评价");
    }, 350);
  }

  const pendingTotal = reviews.filter((r) => r.status === "PENDING").length;
  const inProgressTotal = reviews.filter((r) => r.status === "IN_PROGRESS").length;
  const resolvedTotal = reviews.filter((r) => r.status === "RESOLVED").length;

  return (
    <div className="flex flex-col gap-4 p-4 text-[14px] text-[#1F2329]">
      <PageHeader
        title="差评管理"
        subtitle="实时同步并支持导入 1 至 3 星评价，结合 AI 起草本地语种安抚话术、发起建联并追踪改评结果"
        actions={
          <>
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
              onClick={() => onNotify("已下载差评批量导入 Excel 模板 (bad-review-template.xlsx)")}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>下载模板</span>
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={handleBulkOutreach}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-[#086B74]/30 bg-[#E6F4F5] px-3 text-[13px] font-semibold text-[#086B74] transition-colors hover:bg-[#d5ecee] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
              <span>批量建联 ({selectedIds.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setImportModalOpen(true)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>导入差评</span>
            </button>
          </>
        }
      />

      {/* KPI 卡片 */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <KpiStatCard
          label="待处理差评"
          value={pendingTotal}
          delta="需尽快触达"
          tone={pendingTotal > 0 ? "rose" : "emerald"}
          sublabel="24 小时内触达改评成功率更高"
        />
        <KpiStatCard
          label="正在跟进中"
          value={inProgressTotal}
          delta="1 条待卖家回复"
          tone="amber"
          sublabel="已联动客服对话持续跟进"
        />
        <KpiStatCard
          label="已挽回改评"
          value={resolvedTotal}
          delta="本月累计 18 单"
          tone="emerald"
          sublabel="平均挽回周期 2.4 天"
        />
        <KpiStatCard
          label="30 天差评挽回率"
          value="46.8%"
          delta="+5.2% 环比"
          tone="teal"
          sublabel="AI 话术 + 补发配件转化表现最佳"
        />
      </div>

      {/* 差评列表主卡片 */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="bad-review-status"
          tabs={[
            { value: "ALL", label: "全部评价", count: tabCounts.ALL },
            { value: "PENDING", label: "待处理", count: tabCounts.PENDING, highlight: true },
            { value: "IN_PROGRESS", label: "跟进中", count: tabCounts.IN_PROGRESS },
            { value: "RESOLVED", label: "已解决", count: tabCounts.RESOLVED },
            { value: "IGNORED", label: "已忽略", count: tabCounts.IGNORED },
          ]}
          value={statusTab}
          onChange={(v) => setStatusTab(v as "ALL" | BadReviewStatus)}
          rightSlot={
            <NiceSwitch
              checked={showTranslations}
              onCheckedChange={setShowTranslations}
              label="显示中文翻译"
            />
          }
        />

        {/* 二级筛选条 */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 bg-[#FAFBFD] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索订单号、买家或评价关键词"
              className="w-[235px]"
            />
            <Select.Root value={ratingFilter} onValueChange={setRatingFilter}>
              <Select.Trigger className="inline-flex h-8.5 min-w-[116px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:border-slate-300 focus:outline-none">
                <Select.Value />
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </Select.Trigger>
              <Select.Portal>
                <Select.Content
                  position="popper"
                  sideOffset={4}
                  className="z-50 min-w-[126px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                >
                  <Select.Viewport>
                    {[
                      { value: "all", label: "全部星级" },
                      { value: "1", label: "仅 1 星" },
                      { value: "2", label: "仅 2 星" },
                      { value: "3", label: "仅 3 星" },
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
          </div>
          <span className="text-[13px] text-slate-500 tabular-nums">
            显示 {visibleReviews.length} / {reviews.length} 条差评
          </span>
        </div>

        {visibleReviews.length === 0 ? (
          <EmptyState
            icon={<Star className="h-5 w-5 text-amber-500" />}
            title="暂无符合条件的差评记录"
            description="可以调整筛选条件，或通过右上角「导入差评」同步线下表格。"
            actionLabel="重置筛选"
            onAction={() => {
              setStatusTab("ALL");
              setSelectedShop("all");
              setRatingFilter("all");
              setSearchQuery("");
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-slate-500">
                  <th className="w-10 px-4 py-2.5">
                    {selectableRows.length > 0 && (
                      <NiceCheckbox
                        checked={
                          selectableRows.length > 0 &&
                          selectableRows.every((r) => selectedIds.includes(r.id))
                        }
                        onCheckedChange={toggleAllSelectable}
                        ariaLabel="全选本页待处理差评"
                      />
                    )}
                  </th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">店铺与订单</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">星级</th>
                  <th className="px-3 py-2.5 font-semibold">买家评价与中文翻译</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">处理状态</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">AI 跟进进展</th>
                  <th className="px-4 py-2.5 text-right font-semibold whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleReviews.map((item) => {
                  const st = STATUS_META[item.status];
                  const rp = REPLY_STATE_META[item.replyState];
                  const isPending = item.status === "PENDING";
                  return (
                    <tr
                      key={item.id}
                      onClick={() => openReviewDrawer(item)}
                      className="cursor-pointer transition-colors hover:bg-[#F7FAFE]"
                    >
                      <td
                        className="px-4 py-3 align-top"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isPending ? (
                          <NiceCheckbox
                            checked={selectedIds.includes(item.id)}
                            onCheckedChange={() => toggleRowSelect(item.id)}
                            ariaLabel={`选择差评 ${item.orderId}`}
                          />
                        ) : (
                          <span className="inline-block h-4.5 w-4.5" />
                        )}
                      </td>
                      <td className="px-3 py-3 align-top whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                          <CountryFlag code={item.market} />
                          <span>{item.shopName}</span>
                        </div>
                        <div className="mt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(item.orderId, "订单号");
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 font-mono text-[#0754AD] tabular-nums hover:underline"
                          >
                            <span>{item.orderId}</span>
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="mt-0.5 text-slate-400">
                          {item.reviewTime} · {item.source}
                        </div>
                      </td>
                      <td className="px-3 py-3 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold tabular-nums ${
                            item.rating === 1
                              ? "bg-rose-50 text-rose-700"
                              : item.rating === 2
                              ? "bg-amber-50 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          <Star className="h-3.5 w-3.5 fill-current" />
                          <span>{item.rating} 星</span>
                        </span>
                      </td>
                      <td className="max-w-[360px] px-3 py-3 align-top">
                        <p className="font-medium text-[#1F2329]">{item.reviewContent}</p>
                        {showTranslations && (
                          <p className="mt-1 text-slate-500">{item.reviewTranslation}</p>
                        )}
                        <p className="mt-1 text-slate-400">
                          {item.buyerName} · {item.productTitle}
                        </p>
                      </td>
                      <td className="px-3 py-3 align-top whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge label={st.label} tone={st.tone} />
                          {item.status === "IN_PROGRESS" && (
                            <StatusBadge label={rp.label} tone={rp.tone} />
                          )}
                          {item.status === "IN_PROGRESS" && typeof item.inProgressDays === "number" && (
                            <span className="text-slate-400 tabular-nums">
                              已跟进 {item.inProgressDays} 天
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="max-w-[200px] px-3 py-3 align-top">
                        <div className="inline-flex items-start gap-1.5 text-[#086B74]">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{item.aiProgress}</span>
                        </div>
                      </td>
                      <td
                        className="px-4 py-3 text-right align-top whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => handleStartOutreach(item, false)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0754AD] px-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>发起建联</span>
                          </button>
                        ) : item.conversationLinked ? (
                          <button
                            type="button"
                            onClick={() => onNavigate("/commerce/customer-service/conversations")}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-[#0754AD] transition-colors hover:bg-[#EBF2FC]"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>打开对话</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openReviewDrawer(item)}
                            className="cursor-pointer font-medium text-slate-600 hover:text-[#0754AD]"
                          >
                            查看详情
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

      {/* 居中差评详情与 AI 话术弹窗（对齐 rivonclaw BadReviewDetailModal） */}
      <SimpleModal
        open={activeReview !== null}
        onOpenChange={(open) => {
          if (!open) setActiveId(null);
        }}
        size="lg"
        title={activeReview ? `差评跟进详情 · ${activeReview.orderId}` : "差评跟进详情"}
        subtitle={
          activeReview
            ? `${activeReview.shopName} · ${activeReview.buyerName} (${activeReview.buyerHandle})`
            : undefined
        }
        headerSlot={
          activeReview ? (
            <div className="flex items-center gap-1.5">
              <StatusBadge
                label={`${activeReview.rating} 星差评`}
                tone={activeReview.rating === 1 ? "rose" : "amber"}
              />
              <StatusBadge
                label={STATUS_META[activeReview.status].label}
                tone={STATUS_META[activeReview.status].tone}
              />
            </div>
          ) : null
        }
        footer={
          activeReview && (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveId(null);
                  onNavigate("/commerce/customer-service/conversations");
                }}
                className="mr-auto inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-[#0754AD] hover:bg-[#EBF2FC]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>打开客服会话</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy(draftReply, "外语安抚话术")}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>复制话术</span>
              </button>
              <button
                type="button"
                onClick={() => handleStartOutreach(activeReview, true)}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-semibold text-white hover:bg-[#064794]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>发送并跳转对话</span>
              </button>
            </>
          )
        }
      >
        {activeReview && (
          <div className="space-y-4">
            {/* 结构化基础信息栅格（对齐 bad-review-facts） */}
            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 text-[13px] sm:grid-cols-3">
              <div>
                <dt className="text-slate-500">店铺</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-[#1F2329]">
                  <CountryFlag code={activeReview.market} />
                  <span>{activeReview.shopName}</span>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">关联订单号</dt>
                <dd className="mt-0.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeReview.orderId, "订单号")}
                    className="inline-flex cursor-pointer items-center gap-1 font-mono font-semibold text-[#0754AD] tabular-nums hover:underline"
                  >
                    <span>{activeReview.orderId}</span>
                    <Copy className="h-3 w-3" />
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">评价时间 / 来源</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {activeReview.reviewTime} · {activeReview.source}
                </dd>
              </div>
              <div className="col-span-2 flex items-center gap-2.5 border-t border-slate-200/70 pt-2.5 sm:col-span-3">
                <ProductThumb kind={activeReview.thumbKind} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-[#1F2329]">
                    {activeReview.productTitle}
                  </p>
                  <p className="text-[13px] text-slate-500">
                    SKU: <span className="font-mono">{activeReview.sku}</span> · AI 进展：
                    <span className="font-medium text-[#086B74]">{activeReview.aiProgress}</span>
                  </p>
                </div>
              </div>
            </dl>

            {/* 评价原文与中文翻译 */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
              <h4 className="mb-2 text-[13px] font-semibold text-slate-700">买家原始评价</h4>
              <p className="text-[14px] leading-relaxed text-[#1F2329]">{activeReview.reviewContent}</p>
              <p className="mt-2 border-t border-slate-100 pt-2 text-[13px] leading-relaxed text-slate-500">
                中文翻译：{activeReview.reviewTranslation}
              </p>
            </div>

            {/* AI 起草回复 */}
            <div className="rounded-xl border border-[#086B74]/25 bg-[#ECF8F9] p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#086B74]">
                  <Sparkles className="h-4 w-4" />
                  <span>AI 起草安抚回复（可微调）</span>
                </span>
                <span className="text-[13px] text-[#086B74]">{activeReview.market} 本地语种</span>
              </div>
              <textarea
                rows={3}
                value={draftReply}
                onChange={(e) => setDraftReply(e.target.value)}
                className="w-full rounded-lg border border-[#086B74]/20 bg-white p-3 text-[13px] leading-relaxed text-[#1F2329] focus:border-[#086B74] focus:outline-none"
              />
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                参考译文：{activeReview.aiDraftTranslation}
              </p>
            </div>

            {/* 跟进状态更新 */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
              <h4 className="mb-2.5 text-[13px] font-semibold text-slate-700">更新处理状态</h4>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <Select.Root
                    value={draftStatus}
                    onValueChange={(v) => setDraftStatus(v as BadReviewStatus)}
                  >
                    <Select.Trigger className="inline-flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-800 focus:border-[#0754AD] focus:outline-none">
                      <Select.Value />
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    </Select.Trigger>
                    <Select.Portal>
                      <Select.Content
                        position="popper"
                        sideOffset={4}
                        className="z-[60] min-w-[160px] rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
                      >
                        <Select.Viewport>
                          {(Object.keys(STATUS_META) as BadReviewStatus[]).map((st) => (
                            <Select.Item
                              key={st}
                              value={st}
                              className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-slate-700 outline-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                            >
                              <Select.ItemText>{STATUS_META[st].label}</Select.ItemText>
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

                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="填写跟进备注（选填）"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] placeholder:text-slate-400 focus:border-[#0754AD] focus:outline-none sm:col-span-6"
                />

                <button
                  type="button"
                  onClick={handleSaveStatus}
                  className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 text-[13px] font-medium text-slate-700 transition-colors hover:border-[#0754AD]/30 hover:bg-[#EBF2FC] hover:text-[#0754AD] sm:col-span-2"
                >
                  保存
                </button>
              </div>
            </div>

            {/* 历史记录 */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
              <h4 className="mb-3 text-[13px] font-semibold text-slate-700">跟进时间线</h4>
              <ol className="space-y-3 border-l-2 border-slate-200 pl-3.5">
                {activeReview.events.map((ev, i) => (
                  <li key={`${ev.at}-${i}`} className="relative">
                    <span className="absolute top-1.5 -left-[19px] h-2.5 w-2.5 rounded-full border-2 border-white bg-[#086B74]" />
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <strong className="font-semibold text-[#1F2329]">
                        {STATUS_META[ev.status].label} · {ev.source}
                      </strong>
                      <span className="text-slate-400 tabular-nums">{ev.at}</span>
                    </div>
                    {ev.note && <p className="mt-0.5 text-[13px] text-slate-600">{ev.note}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </SimpleModal>

      {/* 导入差评表弹窗 */}
      <Dialog.Root open={importModalOpen} onOpenChange={setImportModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[460px] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
                  批量导入低分商品评价
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-[13px] text-slate-500">
                  支持导入 TikTok Shop 后台导出的 .xlsx 或 .csv 评价文件，系统将自动匹配订单并生成 AI 话术。
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="关闭导入弹窗"
                  className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F7F9FC] px-4 py-8 text-center">
              <Upload className="mb-2 h-6 w-6 text-[#0754AD]" />
              <p className="text-[14px] font-medium text-[#1F2329]">点击选择或拖拽差评导出文件</p>
              <p className="mt-1 text-[13px] text-slate-500">支持 .xlsx / .csv，单次最多 2,000 条记录</p>
            </div>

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
                onClick={() => {
                  setImportModalOpen(false);
                  onNotify("已模拟导入 3 条历史低分评价并完成 AI 话术预生成");
                }}
                className="h-8.5 cursor-pointer rounded-lg bg-[#0754AD] px-4 text-[13px] font-semibold text-white hover:bg-[#064794]"
              >
                开始导入并匹配
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
