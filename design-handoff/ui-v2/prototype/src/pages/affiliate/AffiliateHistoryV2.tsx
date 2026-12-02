import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Copy,
  FileText,
  Package,
  PlayCircle,
  Plus,
  Truck,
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
import { ProductThumb } from "../../components/Visuals";
import {
  INITIAL_HISTORY_RECORDS,
  type AffiliateHistoryRecord,
  type CollabStage,
} from "./affiliateData";

const STAGE_META: Record<
  CollabStage,
  { label: string; tone: "neutral" | "blue" | "amber" | "teal" | "emerald"; step: number }
> = {
  INVITED: { label: "已邀约", tone: "neutral", step: 1 },
  REPLIED: { label: "已回复", tone: "blue", step: 2 },
  SAMPLE_SHIPPED: { label: "已寄样", tone: "amber", step: 3 },
  VIDEO_POSTED: { label: "已发布视频", tone: "teal", step: 4 },
  GMV_GENERATED: { label: "已产生 GMV", tone: "emerald", step: 5 },
};

const LIFECYCLE_STEPS: { stage: CollabStage; label: string }[] = [
  { stage: "INVITED", label: "发出邀约" },
  { stage: "REPLIED", label: "达人回复" },
  { stage: "SAMPLE_SHIPPED", label: "寄样签收" },
  { stage: "VIDEO_POSTED", label: "视频成片" },
  { stage: "GMV_GENERATED", label: "带货出单" },
];

export function AffiliateHistoryV2({ onNotify, onNavigate }: PageProps) {
  const [records] = useState<AffiliateHistoryRecord[]>(INITIAL_HISTORY_RECORDS);
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [collabTypeFilter, setCollabTypeFilter] = useState<string>("all");
  const [stageTab, setStageTab] = useState<"ALL" | CollabStage>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (selectedShop !== "all" && item.shopName !== selectedShop) return false;
      if (collabTypeFilter !== "all" && item.collabType !== collabTypeFilter) return false;
      if (q) {
        const hit =
          item.collaborationName.toLowerCase().includes(q) ||
          item.creatorName.toLowerCase().includes(q) ||
          item.creatorHandle.toLowerCase().includes(q) ||
          item.productTitle.toLowerCase().includes(q) ||
          (item.trackingNumber ?? "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [records, selectedShop, collabTypeFilter, searchQuery]);

  const tabCounts = useMemo(
    () => ({
      ALL: baseFiltered.length,
      INVITED: baseFiltered.filter((r) => r.stage === "INVITED").length,
      REPLIED: baseFiltered.filter((r) => r.stage === "REPLIED").length,
      SAMPLE_SHIPPED: baseFiltered.filter((r) => r.stage === "SAMPLE_SHIPPED").length,
      VIDEO_POSTED: baseFiltered.filter((r) => r.stage === "VIDEO_POSTED").length,
      GMV_GENERATED: baseFiltered.filter((r) => r.stage === "GMV_GENERATED").length,
    }),
    [baseFiltered]
  );

  const visibleRecords = useMemo(() => {
    if (stageTab === "ALL") return baseFiltered;
    return baseFiltered.filter((r) => r.stage === stageTab);
  }, [baseFiltered, stageTab]);

  const activeRecord = useMemo(
    () => records.find((r) => r.id === activeRecordId) ?? null,
    [records, activeRecordId]
  );

  const totalGmv = useMemo(
    () => baseFiltered.reduce((sum, r) => sum + r.gmvAmount, 0),
    [baseFiltered]
  );
  const totalCommission = useMemo(
    () => baseFiltered.reduce((sum, r) => sum + r.commissionPaid, 0),
    [baseFiltered]
  );
  const totalOrders = useMemo(
    () => baseFiltered.reduce((sum, r) => sum + r.ordersCount, 0),
    [baseFiltered]
  );

  function handleCopyTracking(tracking: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tracking).catch(() => undefined);
    }
    onNotify(`已复制物流单号：${tracking}`);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="建联与合作记录"
        subtitle="全生命周期追踪达人邀约、样品物流签收、视频履约与带货 GMV 结算表现"
        filters={
          <>
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <select
              aria-label="合作类型筛选"
              value={collabTypeFilter}
              onChange={(e) => setCollabTypeFilter(e.target.value)}
              className="h-8.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 focus:border-[#0754AD] focus:outline-none"
            >
              <option value="all">全部合作类型</option>
              <option value="定向合作">定向合作</option>
              <option value="公开计划">公开计划</option>
            </select>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索达人、计划编号或运单号"
              className="w-[230px]"
            />
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => onNavigate("/commerce/affiliate/campaigns")}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
          >
            <Plus className="h-4 w-4" />
            <span>新建定向合作</span>
          </button>
        }
      />

      {/* 合作汇总 KPI */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <KpiStatCard
          label="当前筛选合作数"
          value={baseFiltered.length}
          delta={`已成片 ${tabCounts.VIDEO_POSTED + tabCounts.GMV_GENERATED}`}
          tone="blue"
          sublabel="含定向高佣与公开申样"
        />
        <KpiStatCard
          label="累计带货订单"
          value={totalOrders.toLocaleString()}
          delta="实时归因"
          tone="teal"
          sublabel="TikTok Shop 官方联盟回传"
        />
        <KpiStatCard
          label="产生带货 GMV"
          value={`$${totalGmv.toLocaleString()}`}
          delta="+28.4%"
          tone="emerald"
          sublabel="按当前筛选范围汇总"
        />
        <KpiStatCard
          label="预估联盟佣金"
          value={`$${totalCommission.toLocaleString()}`}
          delta="均佣 19.6%"
          tone="neutral"
          sublabel="含定向阶梯佣金激励"
        />
      </div>

      {/* 合作记录表 */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="affiliate-history-stage"
          value={stageTab}
          onChange={(v) => setStageTab(v as "ALL" | CollabStage)}
          tabs={[
            { value: "ALL", label: "全部阶段", count: tabCounts.ALL },
            { value: "INVITED", label: "已邀约", count: tabCounts.INVITED },
            { value: "REPLIED", label: "已回复", count: tabCounts.REPLIED },
            { value: "SAMPLE_SHIPPED", label: "已寄样", count: tabCounts.SAMPLE_SHIPPED },
            { value: "VIDEO_POSTED", label: "已发视频", count: tabCounts.VIDEO_POSTED },
            { value: "GMV_GENERATED", label: "已产 GMV", count: tabCounts.GMV_GENERATED },
          ]}
        />

        {visibleRecords.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="当前阶段暂无合作记录"
            description="尝试切换生命周期阶段或清空搜索关键词。"
            actionLabel="查看全部合作"
            onAction={() => {
              setStageTab("ALL");
              setSearchQuery("");
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                  <th className="py-2.5 pr-3 pl-4">合作计划与达人</th>
                  <th className="px-3 py-2.5">关联商品与店铺</th>
                  <th className="px-3 py-2.5">阶段状态</th>
                  <th className="px-3 py-2.5">物流 / 视频履约</th>
                  <th className="px-3 py-2.5 text-right">佣金 / 订单</th>
                  <th className="px-3 py-2.5 text-right">带货 GMV</th>
                  <th className="py-2.5 pr-4 pl-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {visibleRecords.map((item) => {
                  const stageMeta = STAGE_META[item.stage];
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setActiveRecordId(item.id)}
                      className="cursor-pointer bg-white transition-colors hover:bg-[#F7F9FC]"
                    >
                      <td className="py-3 pr-3 pl-4 align-top">
                        <div className="text-[14px] font-semibold text-[#1F2329]">
                          {item.creatorName}
                          <span className="ml-1.5 text-[13px] font-normal text-slate-500">
                            {item.creatorHandle}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[13px] text-slate-600">
                          {item.collaborationName}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-[13px] text-slate-400 tabular-nums">
                          <span>{item.collabType}</span>
                          <span>·</span>
                          <span>负责 {item.bdOwner}</span>
                          <span>·</span>
                          <span>更新于 {item.updatedAt}</span>
                        </div>
                      </td>

                      <td className="px-3 py-3 align-top">
                        <div className="flex items-start gap-2.5">
                          <ProductThumb kind={item.productThumb} />
                          <div className="min-w-0">
                            <div className="max-w-[190px] truncate font-medium text-[#1F2329]">
                              {item.productTitle}
                            </div>
                            <div className="mt-0.5 text-[13px] text-slate-500">
                              {item.shopName}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3 align-top">
                        <StatusBadge label={stageMeta.label} tone={stageMeta.tone} />
                      </td>

                      <td className="px-3 py-3 align-top">
                        {item.videoTitle ? (
                          <div className="max-w-[230px]">
                            <div className="flex items-center gap-1 font-medium text-[#086B74]">
                              <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{item.videoTitle}</span>
                            </div>
                            <div className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                              播放 {item.videoViews} · {item.deliveryStatus}
                            </div>
                          </div>
                        ) : item.trackingNumber ? (
                          <div>
                            <div className="flex items-center gap-1 font-medium text-[#1F2329]">
                              <Truck className="h-3.5 w-3.5 text-slate-400" />
                              <span>{item.carrier}</span>
                            </div>
                            <div className="mt-0.5 text-[13px] text-slate-500">
                              {item.deliveryStatus}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">尚未进入寄样阶段</span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-right align-top tabular-nums">
                        <div className="font-medium text-[#1F2329]">{item.commissionRate}%</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">
                          {item.ordersCount} 单
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right align-top tabular-nums">
                        <div className="font-semibold text-[#1F2329]">
                          {item.gmvAmount > 0 ? `$${item.gmvAmount.toLocaleString()}` : "$0"}
                        </div>
                        <div className="mt-0.5 text-[13px] text-slate-500">
                          佣金 ${item.commissionPaid.toLocaleString()}
                        </div>
                      </td>

                      <td
                        className="py-3 pr-4 pl-3 text-right align-top whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveRecordId(item.id)}
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium whitespace-nowrap text-slate-700 transition-colors hover:border-[#0754AD] hover:text-[#0754AD]"
                        >
                          查看履约
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* 物流与视频履约居中详情弹窗 */}
      <SimpleModal
        open={Boolean(activeRecord)}
        onOpenChange={(open) => {
          if (!open) setActiveRecordId(null);
        }}
        title={activeRecord ? activeRecord.collaborationName : "合作详情"}
        subtitle={
          activeRecord
            ? `${activeRecord.creatorName} (${activeRecord.creatorHandle}) · ${activeRecord.shopName}`
            : undefined
        }
        size="xl"
        headerSlot={
          activeRecord ? (
            <StatusBadge
              label={STAGE_META[activeRecord.stage].label}
              tone={STAGE_META[activeRecord.stage].tone}
            />
          ) : undefined
        }
        footer={
          activeRecord ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onNotify(`已向 ${activeRecord.creatorName} 发送履约跟进提醒`);
                  setActiveRecordId(null);
                }}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                发送跟进消息
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveRecordId(null);
                  onNavigate("/commerce/affiliate/attention");
                }}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
              >
                在建联工作台打开
              </button>
            </>
          ) : undefined
        }
      >
        {activeRecord && (
          <div className="space-y-4 text-[13px]">
            {/* 5 步生命周期进度条 */}
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <div className="mb-3 font-semibold text-[#1F2329]">合作履约生命周期</div>
              <div className="grid grid-cols-5 gap-2">
                {LIFECYCLE_STEPS.map((st, idx) => {
                  const reached = STAGE_META[activeRecord.stage].step >= idx + 1;
                  return (
                    <div key={st.stage} className="flex flex-col items-center text-center">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums ${
                          reached
                            ? "bg-[#086B74] text-white"
                            : "border border-slate-300 bg-white text-slate-400"
                        }`}
                      >
                        {reached ? <CheckCircle2 className="h-3.5 w-3.5" /> : idx + 1}
                      </span>
                      <span
                        className={`mt-1.5 text-[13px] ${
                          reached ? "font-medium text-[#1F2329]" : "text-slate-400"
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* 商品与结算指标 */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="flex items-center gap-3">
                  <ProductThumb kind={activeRecord.productThumb} />
                  <div>
                    <div className="text-[14px] font-semibold text-[#1F2329]">
                      {activeRecord.productTitle}
                    </div>
                    <div className="mt-0.5 text-slate-500 tabular-nums">
                      SKU: {activeRecord.productSku} · 佣金比例 {activeRecord.commissionRate}%
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 tabular-nums">
                  <div>
                    <div className="text-slate-500">带货订单</div>
                    <div className="mt-0.5 text-[16px] font-semibold text-[#1F2329]">
                      {activeRecord.ordersCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">产生 GMV</div>
                    <div className="mt-0.5 text-[16px] font-semibold text-[#0754AD]">
                      ${activeRecord.gmvAmount.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">预估佣金</div>
                    <div className="mt-0.5 text-[16px] font-semibold text-[#086B74]">
                      ${activeRecord.commissionPaid.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* 样品物流追踪 */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <div className="mb-2 flex items-center gap-1.5 font-semibold text-[#1F2329]">
                  <Package className="h-4 w-4 text-[#0754AD]" />
                  <span>样品物流追踪</span>
                </div>
                {activeRecord.trackingNumber ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F9FC] px-3 py-2 tabular-nums">
                      <span className="truncate">
                        {activeRecord.carrier} · {activeRecord.trackingNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyTracking(activeRecord.trackingNumber!)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap font-medium text-[#0754AD] hover:underline"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>复制</span>
                      </button>
                    </div>
                    <div className="text-slate-600">当前状态：{activeRecord.deliveryStatus}</div>
                  </div>
                ) : (
                  <p className="text-slate-500">该合作暂未生成样品物流单号。</p>
                )}
              </div>
            </div>

            {/* 达人视频成片 */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="mb-2 flex items-center gap-1.5 font-semibold text-[#1F2329]">
                <PlayCircle className="h-4 w-4 text-[#086B74]" />
                <span>带货视频成片表现</span>
              </div>
              {activeRecord.videoTitle ? (
                <div className="rounded-lg border border-[#086B74]/20 bg-[#F2FAFA] p-3.5">
                  <div className="text-[14px] font-semibold text-[#1F2329]">
                    {activeRecord.videoTitle}
                  </div>
                  <div className="mt-1.5 flex items-center gap-4 text-slate-600 tabular-nums">
                    <span>累计播放：{activeRecord.videoViews}</span>
                    <span>转化订单：{activeRecord.ordersCount} 单</span>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500">达人尚未挂车发布对应带货视频。</p>
              )}
            </div>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
