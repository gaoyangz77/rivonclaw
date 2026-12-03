import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ExternalLink,
  Languages,
  Package,
  RefreshCw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  EmptyState,
  SearchInput,
  StatusBadge,
  UnderlineTabs,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { ShopSelect } from "../../components/ui/Controls";
import { ProductThumb } from "../../components/Visuals";
import {
  INITIAL_ATTENTION_ITEMS,
  type AffiliateAttentionItem,
  type AttentionTabKind,
  type ProposalType,
} from "./affiliateData";

const TYPE_LABEL: Record<ProposalType, string> = {
  SAMPLE_REVIEW: "申样审批",
  SEND_MESSAGE: "AI 话术回复",
  COMMISSION_NEGOTIATION: "佣金/坑位谈判",
};

export function AffiliateAttentionV2({ onNotify, onNavigate }: PageProps) {
  const [items, setItems] = useState<AffiliateAttentionItem[]>(INITIAL_ATTENTION_ITEMS);
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [selectedBd, setSelectedBd] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeTab, setActiveTab] = useState<AttentionTabKind>("PENDING_AGENT");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ATTENTION_ITEMS[0].id);
  const [showTranslation, setShowTranslation] = useState<boolean>(true);
  const [draftOverrides, setDraftOverrides] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedShop !== "all" && item.shopName !== selectedShop) return false;
      if (selectedBd !== "all" && item.bdOwner !== selectedBd) return false;
      if (q) {
        const hit =
          item.creatorName.toLowerCase().includes(q) ||
          item.creatorHandle.toLowerCase().includes(q) ||
          item.productTitle.toLowerCase().includes(q) ||
          item.shopName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [items, selectedShop, selectedBd, searchQuery]);

  const tabCounts = useMemo(
    () => ({
      PENDING_AGENT: baseFiltered.filter(
        (i) => i.tabKind === "PENDING_AGENT" && i.status === "PENDING"
      ).length,
      ESCALATIONS: baseFiltered.filter(
        (i) => i.tabKind === "ESCALATIONS" && i.status === "PENDING"
      ).length,
      ALL_AGENT: baseFiltered.length,
    }),
    [baseFiltered]
  );

  const visibleItems = useMemo(() => {
    if (activeTab === "PENDING_AGENT") {
      return baseFiltered.filter((i) => i.tabKind === "PENDING_AGENT" && i.status === "PENDING");
    }
    if (activeTab === "ESCALATIONS") {
      return baseFiltered.filter((i) => i.tabKind === "ESCALATIONS" && i.status === "PENDING");
    }
    return baseFiltered;
  }, [baseFiltered, activeTab]);

  const activeItem = useMemo(
    () => visibleItems.find((i) => i.id === selectedId) ?? visibleItems[0] ?? null,
    [visibleItems, selectedId]
  );

  const currentDraft = activeItem
    ? draftOverrides[activeItem.id] ?? activeItem.aiDraftReply
    : "";

  function handleRefresh() {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      onNotify("已拉取最新 AI 建联建议与升级队列");
    }, 300);
  }

  function handleApproveAndSend(approveSample: boolean) {
    if (!activeItem) return;
    const text = currentDraft.trim();
    if (!text) {
      onNotify("回复内容不能为空");
      return;
    }
    const nowTime = "刚刚";
    setItems((prev) =>
      prev.map((item) =>
        item.id === activeItem.id
          ? {
              ...item,
              status: "APPROVED",
              sampleStatus: approveSample ? "已通过" : item.sampleStatus,
              updatedAt: nowTime,
              messages: [
                ...item.messages,
                {
                  id: `msg_${Date.now()}`,
                  sender: "bd",
                  senderName: `${item.bdOwner} (已采纳 AI 草稿)`,
                  time: nowTime,
                  text,
                  translation: approveSample
                    ? "已批准寄样申请并发送定制回复给达人。"
                    : "已发送回复至达人对话通道。",
                },
              ],
            }
          : item
      )
    );
    onNotify(
      approveSample
        ? `已批准「${activeItem.creatorName}」寄样并发送回复`
        : `已向「${activeItem.creatorName}」发送跟进消息`
    );
  }

  function handleRejectProposal() {
    if (!activeItem) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === activeItem.id
          ? {
              ...item,
              status: "REJECTED",
              sampleStatus: item.sampleStatus === "待审核" ? "已拒绝" : item.sampleStatus,
              updatedAt: "刚刚",
            }
          : item
      )
    );
    onNotify(`已驳回「${activeItem.creatorName}」的当前建联建议`);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-3.5">
      {/* 页头 */}
      <header className="shrink-0 rounded-t-xl border border-b-0 border-slate-200/80 bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[18px] font-semibold tracking-tight text-[#1F2329]">
              待处理建联
            </h1>
            <span className="text-[13px] text-slate-500">
              AI 达人建议审批、异常升级接管与寄样谈判工作台
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />

            <select
              aria-label="筛选负责 BD"
              value={selectedBd}
              onChange={(e) => setSelectedBd(e.target.value)}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 focus:border-[#0754AD] focus:outline-none"
            >
              <option value="all">全部 BD</option>
              <option value="王语桐">王语桐</option>
              <option value="陈佳宁">陈佳宁</option>
              <option value="张明远">张明远</option>
            </select>

            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索达人、商品或店铺"
              className="w-[210px]"
            />

            <button
              type="button"
              onClick={handleRefresh}
              aria-label="刷新队列"
              className="inline-flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin text-[#0754AD]" : ""}`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* 分类标签条 */}
      <UnderlineTabs
        id="affiliate-attention-tabs"
        className="border-x border-t border-slate-200/80"
        value={activeTab}
        onChange={(v) => setActiveTab(v as AttentionTabKind)}
        tabs={[
          { value: "PENDING_AGENT", label: "待审批 AI 建议", count: tabCounts.PENDING_AGENT },
          {
            value: "ESCALATIONS",
            label: "异常升级接管",
            count: tabCounts.ESCALATIONS,
            highlight: true,
          },
          { value: "ALL_AGENT", label: "全部建联记录", count: tabCounts.ALL_AGENT },
        ]}
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate("/commerce/affiliate/manual-workbench")}
            className="cursor-pointer rounded-md px-2.5 py-1 text-[13px] font-medium text-[#0754AD] transition-colors hover:bg-[#EBF2FC]"
          >
            切换至人工建联工作台
          </button>
        }
      />

      {/* 双栏主工作区 */}
      <div className="flex min-h-0 flex-1 overflow-hidden rounded-b-xl border border-t-0 border-slate-200/80 bg-white">
        {/* 左侧达人队列 */}
        <section
          aria-label="待处理达人队列"
          className="flex w-[330px] shrink-0 flex-col border-r border-slate-200/80 bg-white"
        >
          <div className="flex-1 overflow-y-auto">
            {visibleItems.length === 0 ? (
              <EmptyState
                title="当前队列已清空"
                description="该分组下暂无待处理的达人建联建议。"
                actionLabel="查看全部记录"
                onAction={() => setActiveTab("ALL_AGENT")}
              />
            ) : (
              visibleItems.map((item) => {
                const isSelected = activeItem?.id === item.id;
                const isEscalation = item.tabKind === "ESCALATIONS" && item.status === "PENDING";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`relative flex w-full cursor-pointer items-start gap-3 border-b border-slate-100 px-3.5 py-3 text-left transition-colors ${
                      isSelected ? "bg-[#F2F7FD]" : "bg-white hover:bg-slate-50/80"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-r-full bg-[#0754AD]" />
                    )}

                    <span
                      className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                        isSelected
                          ? "bg-[#EBF2FC] text-[#0754AD]"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.initials}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[14px] font-semibold text-[#1F2329]">
                          {item.creatorName}
                        </span>
                        <span className="shrink-0 text-[13px] text-slate-400 tabular-nums">
                          {item.updatedAt}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-1.5">
                        {isEscalation ? (
                          <StatusBadge label="需主管/BD接管" tone="rose" />
                        ) : item.status === "APPROVED" ? (
                          <StatusBadge label="已批准" tone="emerald" />
                        ) : item.status === "REJECTED" ? (
                          <StatusBadge label="已驳回" tone="neutral" />
                        ) : (
                          <StatusBadge label={TYPE_LABEL[item.proposalType]} tone="teal" />
                        )}
                        <span className="truncate text-[13px] text-slate-500 tabular-nums">
                          预测 {item.predictedOrders} 单
                        </span>
                      </div>

                      <p className="mt-1 truncate text-[13px] text-slate-500">
                        {item.shopName} · {item.bdOwner} · {item.channel}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* 右侧协商与审批面板 */}
        <section className="flex min-w-0 flex-1 flex-col bg-white">
          {!activeItem ? (
            <div className="flex flex-1 items-center justify-center text-[14px] text-slate-500">
              请从左侧选择一位达人查看协商上下文
            </div>
          ) : (
            <>
              {/* 单行头部 */}
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <h2 className="text-[15px] font-semibold text-[#1F2329]">
                    {activeItem.creatorName}
                  </h2>
                  <span className="text-[13px] text-slate-500">{activeItem.creatorHandle}</span>
                  <StatusBadge label={activeItem.channel} tone="blue" />
                  <StatusBadge
                    label={`寄样：${activeItem.sampleStatus}`}
                    tone={
                      activeItem.sampleStatus === "已通过"
                        ? "emerald"
                        : activeItem.sampleStatus === "待审核"
                        ? "amber"
                        : "neutral"
                    }
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTranslation((v) => !v)}
                    className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                      showTranslation
                        ? "bg-[#EBF2FC] text-[#0754AD]"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Languages className="h-3.5 w-3.5" />
                    <span>双语翻译</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("/commerce/affiliate/creators")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-[#0754AD] hover:text-[#0754AD]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>达人档案</span>
                  </button>
                </div>
              </div>

              {/* 达人指标 + 申样商品上下文条 */}
              <div className="shrink-0 border-b border-slate-200/80 bg-[#F7F9FC] px-5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <ProductThumb kind={activeItem.productThumb} />
                    <div>
                      <div className="text-[14px] font-semibold text-[#1F2329]">
                        {activeItem.productTitle}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[13px] text-slate-500 tabular-nums">
                        <span>SKU: {activeItem.productSku}</span>
                        <span className="inline-flex items-center gap-1">
                          <Package className="h-3.5 w-3.5 text-slate-400" />
                          可售库存 {activeItem.productStock} 件
                        </span>
                        {activeItem.requestedCommission && (
                          <span className="font-medium text-[#0754AD]">
                            达人诉求：{activeItem.requestedCommission}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-[13px] tabular-nums">
                    <div>
                      <div className="text-slate-500">粉丝数</div>
                      <div className="font-semibold text-[#1F2329]">{activeItem.followers}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">30天 GMV</div>
                      <div className="font-semibold text-[#1F2329]">{activeItem.thirtyDayGmv}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">历史履约率</div>
                      <div className="font-semibold text-emerald-700">
                        {activeItem.fulfillmentRate}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">AI 预期出单</div>
                      <div className="font-semibold text-[#086B74]">
                        {activeItem.predictedOrders} 单
                      </div>
                    </div>
                  </div>
                </div>

                {activeItem.escalationReason && (
                  <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                    <span className="font-medium">升级原因：</span>
                    <span>{activeItem.escalationReason}</span>
                  </div>
                )}
              </div>

              {/* 消息历史流 */}
              <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                <div className="rounded-xl border border-[#086B74]/20 bg-[#F2FAFA] px-3.5 py-2.5 text-[13px] text-[#086B74]">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <Sparkles className="h-4 w-4" />
                    <span>TK匠 AI 研判建议</span>
                  </div>
                  <p className="mt-1 text-slate-700">{activeItem.aiSummary}</p>
                </div>

                {activeItem.messages.map((msg) => {
                  const isCreator = msg.sender === "creator";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isCreator ? "items-start" : "items-end"}`}
                    >
                      <div className="mb-1 flex items-center gap-2 text-[13px] text-slate-400 tabular-nums">
                        <span className="font-medium text-slate-600">{msg.senderName}</span>
                        <span>{msg.time}</span>
                      </div>
                      <div
                        className={`max-w-[78%] rounded-xl px-3.5 py-2.5 text-[14px] leading-relaxed ${
                          isCreator
                            ? "border border-slate-200/80 bg-[#F7F9FC] text-[#1F2329]"
                            : "bg-[#EBF2FC] text-[#1F2329]"
                        }`}
                      >
                        <p>{msg.text}</p>
                        {showTranslation && msg.translation && (
                          <p className="mt-2 border-t border-slate-200/70 pt-1.5 text-[13px] text-slate-500">
                            {msg.translation}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 底部 AI 草稿与一键审批区 */}
              <div className="shrink-0 border-t border-slate-200/80 bg-[#FAFBFD] px-5 py-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#086B74]">
                    <Bot className="h-4 w-4" />
                    <span>AI 回复草稿（可直接编辑后发送）</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftOverrides((prev) => ({
                        ...prev,
                        [activeItem.id]: activeItem.aiDraftReply,
                      }));
                      onNotify("已恢复 AI 原始推荐草稿");
                    }}
                    className="cursor-pointer text-[13px] font-medium text-slate-500 hover:text-[#0754AD]"
                  >
                    恢复 AI 草稿
                  </button>
                </div>

                <textarea
                  rows={3}
                  value={currentDraft}
                  onChange={(e) =>
                    setDraftOverrides((prev) => ({
                      ...prev,
                      [activeItem.id]: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                />

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleRejectProposal}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>驳回申请</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleApproveAndSend(false)}
                      className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>仅发送回复</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveAndSend(true)}
                      className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#086B74] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#065860]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>批准寄样并发送回复</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
