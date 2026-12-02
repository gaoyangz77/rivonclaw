import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Clock,
  Copy,
  Edit3,
  FileText,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import {
  EmptyState,
  SearchInput,
  SimpleModal,
  StatusBadge,
  type PageProps,
} from "../../components/shell/PagePrimitives";
import { NiceCheckbox, NiceSwitch, ShopSelect } from "../../components/ui/Controls";
import { ProductThumb } from "../../components/Visuals";
import {
  INITIAL_CAMPAIGNS,
  buildCampaignDetailData,
  type AffiliateCampaignItem,
  type CampaignCreatorStateStatus,
  type CampaignStatus,
} from "./affiliateData";

const STATUS_ORDER: CampaignStatus[] = [
  "ACTIVE",
  "PAUSED",
  "DRAFT",
  "COMPLETED",
  "ARCHIVED",
];

const STATUS_META: Record<
  CampaignStatus,
  { label: string; tone: "emerald" | "amber" | "blue" | "teal" | "neutral"; dot: string }
> = {
  ACTIVE: { label: "运行中", tone: "emerald", dot: "bg-emerald-500" },
  PAUSED: { label: "已暂停", tone: "amber", dot: "bg-amber-500" },
  DRAFT: { label: "草稿", tone: "blue", dot: "bg-[#0754AD]" },
  COMPLETED: { label: "已完成", tone: "teal", dot: "bg-[#086B74]" },
  ARCHIVED: { label: "已归档", tone: "neutral", dot: "bg-slate-400" },
};

const CREATOR_STATE_META: Record<
  CampaignCreatorStateStatus,
  { label: string; tone: "emerald" | "blue" | "teal" | "amber" | "rose" }
> = {
  REPLIED: { label: "已回复", tone: "emerald" },
  SENT: { label: "已发邀约", tone: "blue" },
  SCHEDULED: { label: "排期中", tone: "teal" },
  FILTERED: { label: "初筛淘汰", tone: "amber" },
  FAILED: { label: "发送失败", tone: "rose" },
};

interface CampaignFormState {
  name: string;
  shopName: string;
  market: "US" | "UK" | "DE";
  strategy: AffiliateCampaignItem["strategy"];
  dailyTarget: number;
  commissionRate: number;
  sampleBudgetLimit: number;
  productTitle: string;
  productSku: string;
  ruleSummary: string;
  sendingWindow: string;
  aiAutoApproveSample: boolean;
  note: string;
}

const DEFAULT_FORM: CampaignFormState = {
  name: "",
  shopName: "Brightloom US",
  market: "US",
  strategy: "AI 智能筛选",
  dailyTarget: 120,
  commissionRate: 18,
  sampleBudgetLimit: 150,
  productTitle: "40oz 车载保温冰霸杯 奶油白套装",
  productSku: "BL-TUMB-40CR",
  ruleSummary: "粉丝 10K 至 200K · 居家收纳 · 近 30 天有出单",
  sendingWindow: "08:00 至 22:00 (美西时间)",
  aiAutoApproveSample: true,
  note: "",
};

export function AffiliateCampaignsV2({ onNotify, onNavigate }: PageProps) {
  const [campaigns, setCampaigns] = useState<AffiliateCampaignItem[]>(INITIAL_CAMPAIGNS);
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStatuses, setSelectedStatuses] = useState<CampaignStatus[]>([
    "ACTIVE",
    "PAUSED",
    "DRAFT",
    "COMPLETED",
  ]);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Campaign Detail Modal state
  const [detailCampaignId, setDetailCampaignId] = useState<string | null>(null);
  const [showFirstMessage, setShowFirstMessage] = useState<boolean>(false);
  const [creatorStatusFilter, setCreatorStatusFilter] = useState<
    "ALL" | CampaignCreatorStateStatus
  >("ALL");
  const [creatorSearch, setCreatorSearch] = useState<string>("");

  // Create / Edit Wizard Modal state
  const [wizardOpen, setWizardOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CampaignFormState>(DEFAULT_FORM);

  const visibleCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((item) => {
      if (selectedShop !== "all" && item.shopName !== selectedShop) return false;
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(item.status)) return false;
      if (q) {
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.shopName.toLowerCase().includes(q) ||
          item.productTitle.toLowerCase().includes(q) ||
          item.productSku.toLowerCase().includes(q) ||
          item.createdBy.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [campaigns, selectedShop, selectedStatuses, searchQuery]);

  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === "ACTIVE"),
    [campaigns]
  );
  const activeShopCount = useMemo(
    () => new Set(activeCampaigns.map((c) => c.shopName)).size,
    [activeCampaigns]
  );
  const totalDailyTarget = useMemo(
    () => activeCampaigns.reduce((sum, c) => sum + c.dailyTarget, 0),
    [activeCampaigns]
  );
  const totalSentToday = useMemo(
    () => activeCampaigns.reduce((sum, c) => sum + c.sentToday, 0),
    [activeCampaigns]
  );

  const detailCampaign = useMemo(
    () => campaigns.find((c) => c.id === detailCampaignId) ?? null,
    [campaigns, detailCampaignId]
  );

  const detailData = useMemo(
    () => (detailCampaign ? buildCampaignDetailData(detailCampaign) : null),
    [detailCampaign]
  );

  const filteredDetailCreators = useMemo(() => {
    if (!detailData) return [];
    const q = creatorSearch.trim().toLowerCase();
    return detailData.creators.filter((c) => {
      if (creatorStatusFilter !== "ALL" && c.status !== creatorStatusFilter) return false;
      if (q) {
        const hit =
          c.creatorName.toLowerCase().includes(q) ||
          c.handle.toLowerCase().includes(q) ||
          c.selectionBasis.toLowerCase().includes(q) ||
          c.responseText.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [detailData, creatorStatusFilter, creatorSearch]);

  function toggleStatusPill(status: CampaignStatus) {
    setSelectedStatuses((prev) => {
      if (prev.includes(status)) {
        const next = prev.filter((s) => s !== status);
        return next.length === 0 ? [status] : next;
      }
      return [...prev, status];
    });
  }

  function handleRefresh() {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      onNotify("已同步最新达人推广计划进度");
    }, 320);
  }

  function handleToggleCampaignStatus(item: AffiliateCampaignItem, nextActive: boolean) {
    if (item.status === "ARCHIVED" || item.status === "COMPLETED") {
      onNotify("已结束或归档的计划不支持直接启停");
      return;
    }
    const nextStatus: CampaignStatus = nextActive ? "ACTIVE" : "PAUSED";
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === item.id ? { ...c, status: nextStatus, updatedAt: "刚刚" } : c
      )
    );
    onNotify(
      nextActive
        ? `已开启推广计划「${item.name}」`
        : `已暂停推广计划「${item.name}」`
    );
  }

  function openDetailModal(item: AffiliateCampaignItem) {
    setDetailCampaignId(item.id);
    setShowFirstMessage(false);
    setCreatorStatusFilter("ALL");
    setCreatorSearch("");
  }

  function openCreateModal() {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setWizardOpen(true);
  }

  function openEditModal(item: AffiliateCampaignItem) {
    setDetailCampaignId(null);
    setEditingId(item.id);
    setForm({
      name: item.name,
      shopName: item.shopName,
      market: item.market,
      strategy: item.strategy,
      dailyTarget: item.dailyTarget,
      commissionRate: item.commissionRate,
      sampleBudgetLimit: item.sampleBudgetLimit,
      productTitle: item.productTitle,
      productSku: item.productSku,
      ruleSummary: item.ruleSummary,
      sendingWindow: item.sendingWindow,
      aiAutoApproveSample: item.aiAutoApproveSample,
      note: item.note,
    });
    setWizardOpen(true);
  }

  function handleSaveCampaign() {
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      onNotify("请填写推广计划名称");
      return;
    }
    if (editingId) {
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: trimmedName,
                shopName: form.shopName,
                market: form.market,
                strategy: form.strategy,
                dailyTarget: form.dailyTarget,
                commissionRate: form.commissionRate,
                sampleBudgetLimit: form.sampleBudgetLimit,
                productTitle: form.productTitle,
                productSku: form.productSku,
                ruleSummary: form.ruleSummary,
                sendingWindow: form.sendingWindow,
                aiAutoApproveSample: form.aiAutoApproveSample,
                note: form.note,
                updatedAt: "刚刚",
              }
            : c
        )
      );
      onNotify(`已更新推广计划「${trimmedName}」`);
    } else {
      const nextItem: AffiliateCampaignItem = {
        id: `camp_${Date.now()}`,
        name: trimmedName,
        shopName: form.shopName,
        market: form.market,
        status: "ACTIVE",
        strategy: form.strategy,
        ruleSummary: form.ruleSummary || "粉丝 10K 至 200K · 垂直类目达人",
        dailyTarget: form.dailyTarget,
        sentToday: 0,
        totalInvited: 0,
        repliedCount: 0,
        sampleApproved: 0,
        commissionRate: form.commissionRate,
        sampleBudgetUsed: 0,
        sampleBudgetLimit: form.sampleBudgetLimit,
        productTitle: form.productTitle,
        productSku: form.productSku,
        productThumb: "tumbler",
        createdBy: "林晓峰 (主管)",
        templateVersion: 1,
        updatedAt: "刚刚",
        sendingWindow: form.sendingWindow,
        aiAutoApproveSample: form.aiAutoApproveSample,
        note: form.note,
      };
      setCampaigns((prev) => [nextItem, ...prev]);
      onNotify(`已创建并启动推广计划「${trimmedName}」`);
    }
    setWizardOpen(false);
  }

  function handleCopyText(text: string, label: string) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    onNotify(`已复制${label}`);
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Card 1: 顶部英雄头卡（对标实机 TK Copilot 达人推广计划） */}
      <header className="rounded-xl border border-slate-200/80 bg-white px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] font-semibold tracking-wide text-[#086B74]">
              联盟主动获客
            </div>
            <h1 className="mt-0.5 text-[18px] font-semibold tracking-tight text-[#1F2329]">
              达人推广计划
            </h1>
            <p className="mt-0.5 text-[13px] text-slate-500">
              编排各店铺的 AI 达人发现边界、每日发送配额与定向佣金策略，自动推进建联触达
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索计划名、商品或 SKU"
              className="w-[210px]"
            />
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : "text-slate-500"}`}
              />
              <span>刷新</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#064794]"
            >
              <Plus className="h-4 w-4" />
              <span>新建推广计划</span>
            </button>
          </div>
        </div>
      </header>

      {/* Card 2: 单张 4 列横向 KPI 指挥条（发送窗口 | 运行中的店铺 | 运行中的计划 | 每日触达目标） */}
      <section className="grid grid-cols-1 divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 bg-white md:grid-cols-2 md:divide-y-0 xl:grid-cols-4 xl:divide-x">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-slate-500">发送窗口</span>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#E6F4F5] px-2 py-0.5 text-[13px] font-medium text-[#086B74]">
              <Clock className="h-3.5 w-3.5" />
              均匀节奏
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2.5 text-[20px] font-semibold tracking-tight text-[#1F2329] tabular-nums">
            <span>08:00</span>
            <span className="flex flex-1 items-center gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 rounded-full bg-[#20C4D4]" />
              <span className="h-[2px] flex-1 bg-gradient-to-r from-[#20C4D4] to-[#0754AD]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#0754AD]" />
            </span>
            <span>22:00</span>
          </div>
          <div className="mt-1 text-[13px] text-slate-500">当地时间 · 自动平滑投递</div>
        </div>

        <div className="px-5 py-4 tabular-nums">
          <div className="text-[13px] font-medium text-slate-500">运行中的店铺</div>
          <div className="mt-1.5 text-[22px] font-semibold tracking-tight text-[#1F2329]">
            {activeShopCount}
          </div>
          <div className="mt-1 text-[13px] text-slate-500">已开启 AI 达人建联的授权店铺</div>
        </div>

        <div className="px-5 py-4 tabular-nums">
          <div className="text-[13px] font-medium text-slate-500">运行中的计划</div>
          <div className="mt-1.5 text-[22px] font-semibold tracking-tight text-[#0754AD]">
            {activeCampaigns.length}
          </div>
          <div className="mt-1 text-[13px] text-slate-500">
            全部计划共 {campaigns.length} 个
          </div>
        </div>

        <div className="px-5 py-4 tabular-nums">
          <div className="text-[13px] font-medium text-slate-500">每日触达目标</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[22px] font-semibold tracking-tight text-[#1F2329]">
              {totalDailyTarget.toLocaleString()}
            </span>
            <span className="text-[13px] font-medium text-[#086B74]">
              今日已发 {totalSentToday} 条
            </span>
          </div>
          <div className="mt-1 text-[13px] text-slate-500">汇总当前所有运行中计划日配额</div>
        </div>
      </section>

      {/* Card 3: 推广计划管理卡片（右上角多选状态复选胶囊 + 计数 + 8 列实机表格） */}
      <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1F2329]">推广计划管理</h2>
            <p className="mt-0.5 text-[13px] text-slate-500">
              点击任意推广计划行查看今日达人筛选漏斗、失败归因与达人建联流水线
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="按计划状态筛选"
              className="flex flex-wrap items-center gap-1.5"
            >
              {STATUS_ORDER.map((status) => {
                const checked = selectedStatuses.includes(status);
                return (
                  <label
                    key={status}
                    className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors select-none ${
                      checked
                        ? "border-[#0754AD]/35 bg-[#F2F7FD] text-[#0754AD]"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <NiceCheckbox
                      checked={checked}
                      onCheckedChange={() => toggleStatusPill(status)}
                      ariaLabel={`筛选${STATUS_META[status].label}`}
                    />
                    <span>{STATUS_META[status].label}</span>
                  </label>
                );
              })}
            </div>

            <div className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F7F9FC] px-3 text-[13px] tabular-nums">
              <strong className="font-semibold text-[#1F2329]">{visibleCampaigns.length}</strong>
              <span className="text-slate-500">个计划</span>
            </div>
          </div>
        </div>

        {visibleCampaigns.length === 0 ? (
          <EmptyState
            icon={<SlidersHorizontal className="h-5 w-5" />}
            title="没有符合条件的推广计划"
            description="尝试勾选更多状态筛选项或清空搜索词，也可以新建一条推广计划。"
            actionLabel="重置筛选"
            onAction={() => {
              setSelectedShop("all");
              setSearchQuery("");
              setSelectedStatuses([...STATUS_ORDER]);
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                  <th className="py-2.5 pr-3 pl-5 whitespace-nowrap">推广计划</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">店铺 / 市场</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">状态</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">每日触达目标</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">筛选边界</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">创建人</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">商品</th>
                  <th className="w-10 py-2.5 pr-4 pl-2 text-right" aria-label="打开详情" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {visibleCampaigns.map((item) => {
                  const statusMeta = STATUS_META[item.status];
                  return (
                    <tr
                      key={item.id}
                      onClick={() => openDetailModal(item)}
                      className="group cursor-pointer bg-white transition-colors hover:bg-[#F7F9FC]"
                    >
                      <td className="py-3.5 pr-3 pl-5 align-top">
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${statusMeta.dot}`}
                          />
                          <div className="min-w-0">
                            <div className="text-[14px] font-semibold text-[#1F2329] group-hover:text-[#0754AD]">
                              {item.name}
                            </div>
                            <div className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                              模板 v{item.templateVersion} · 更新于 {item.updatedAt}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-top whitespace-nowrap">
                        <div className="font-medium text-[#1F2329]">{item.shopName}</div>
                        <div className="mt-0.5 text-[13px] text-slate-500">{item.market} 站</div>
                      </td>

                      <td className="px-3 py-3.5 align-top whitespace-nowrap">
                        <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
                      </td>

                      <td className="px-3 py-3.5 align-top tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-[#1F2329]">
                          {item.dailyTarget.toLocaleString()} 条/天
                        </div>
                        <div className="mt-0.5 text-[13px] text-slate-500">
                          今日已发 {item.sentToday} · 佣金 {item.commissionRate}%
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-top">
                        <div className="font-medium text-[#1F2329]">{item.strategy}</div>
                        <div className="mt-0.5 max-w-[240px] truncate text-[13px] text-slate-500">
                          {item.ruleSummary}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 align-top whitespace-nowrap text-slate-700">
                        {item.createdBy}
                      </td>

                      <td className="px-3 py-3.5 align-top">
                        <div className="flex items-start gap-2.5">
                          <ProductThumb kind={item.productThumb} />
                          <div className="min-w-0">
                            <div className="max-w-[180px] truncate font-medium text-[#1F2329]">
                              {item.productTitle}
                            </div>
                            <div className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                              SKU: {item.productSku}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 pr-4 pl-2 text-right align-middle text-slate-400 group-hover:text-[#0754AD]">
                        <ChevronRight className="ml-auto h-4 w-4" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 居中宽屏 Campaign Detail Modal (对标 rivonclaw AffiliateCampaignPage) */}
      <SimpleModal
        open={Boolean(detailCampaign && detailData)}
        onOpenChange={(open) => {
          if (!open) setDetailCampaignId(null);
        }}
        title={
          detailCampaign
            ? `${detailCampaign.name} · ${detailCampaign.shopName}`
            : "推广计划详情"
        }
        subtitle={
          detailCampaign
            ? `${detailCampaign.market} 站 · ${detailCampaign.sendingWindow} · 模板 v${detailCampaign.templateVersion}`
            : undefined
        }
        size="2xl"
        headerSlot={
          detailCampaign ? (
            <div className="flex items-center gap-2">
              <StatusBadge
                label={STATUS_META[detailCampaign.status].label}
                tone={STATUS_META[detailCampaign.status].tone}
              />
              {detailCampaign.status !== "ARCHIVED" &&
                detailCampaign.status !== "COMPLETED" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleCampaignStatus(
                        detailCampaign,
                        detailCampaign.status !== "ACTIVE"
                      )
                    }
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    {detailCampaign.status === "ACTIVE" ? (
                      <>
                        <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                        <span>暂停计划</span>
                      </>
                    ) : (
                      <>
                        <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                        <span>启动计划</span>
                      </>
                    )}
                  </button>
                )}
              <button
                type="button"
                onClick={() => openEditModal(detailCampaign)}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#064794]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>编辑配置</span>
              </button>
            </div>
          ) : undefined
        }
      >
        {detailCampaign && detailData && (
          <div className="space-y-4 text-[13px]">
            {/* 1. 计划身份、商品与策略徽章条 */}
            <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ProductThumb kind={detailCampaign.productThumb} />
                  <div>
                    <div className="text-[14px] font-semibold text-[#1F2329]">
                      {detailCampaign.productTitle}
                    </div>
                    <div className="mt-0.5 text-slate-500 tabular-nums">
                      SKU: {detailCampaign.productSku} · 筛选规则：{detailCampaign.ruleSummary}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFirstMessage((v) => !v)}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium whitespace-nowrap text-[#0754AD] transition-colors hover:bg-[#F2F7FD]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{showFirstMessage ? "收起首触达话术" : "查看首触达话术"}</span>
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge label="均匀节奏发送" tone="neutral" />
                <StatusBadge label={detailCampaign.strategy} tone="blue" />
                <StatusBadge label={`普通佣金 ${detailCampaign.commissionRate}%`} tone="teal" />
                <StatusBadge
                  label={`广告佣金 ${detailCampaign.commissionRate}%`}
                  tone="teal"
                />
                <StatusBadge
                  label={detailCampaign.aiAutoApproveSample ? "AI 自动审样已开启" : "人工复核申样"}
                  tone={detailCampaign.aiAutoApproveSample ? "emerald" : "amber"}
                />
                <span className="text-slate-500">创建人：{detailCampaign.createdBy}</span>
              </div>

              {showFirstMessage && (
                <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1F2329]">首触达邀约话术模板</span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(detailData.firstMessage, "首触达话术")}
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#0754AD] hover:underline"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制模板</span>
                    </button>
                  </div>
                  <p className="leading-relaxed text-slate-700">{detailData.firstMessage}</p>
                </div>
              )}
            </div>

            {/* 2. 三联运行 KPI 条 (对标 affiliate-campaign-kpi-strip) */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 tabular-nums">
              <div className="rounded-xl border border-[#0754AD]/25 bg-[#F2F7FD] p-3.5">
                <div className="text-slate-600">今日计划触达进度</div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[22px] font-semibold text-[#0754AD]">
                    {detailData.funnel.sent}
                  </span>
                  <span className="text-slate-500">/ {detailCampaign.dailyTarget} 条目标</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#0754AD]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (detailData.funnel.sent / Math.max(1, detailCampaign.dailyTarget)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
                <div className="mt-1.5 text-slate-500">
                  窗口 {detailCampaign.sendingWindow} 内均匀投递
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <div className="text-slate-500">计划累计触达达人</div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[22px] font-semibold text-[#1F2329]">
                    {detailCampaign.totalInvited.toLocaleString()}
                  </span>
                  <span className="text-slate-500">· 已运行 {detailData.funnel.activeDays} 天</span>
                </div>
                <div className="mt-2 text-slate-500">
                  累计回复 {detailCampaign.repliedCount} 人 · 已批寄样{" "}
                  {detailCampaign.sampleApproved} 件
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                <div className="text-slate-500">店铺今日总触达容量</div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[22px] font-semibold text-[#1F2329]">
                    {detailData.funnel.shopDailyUsed}
                  </span>
                  <span className="text-slate-500">
                    / {detailData.funnel.shopDailyLimit} 店铺日限额
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#20C4D4]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (detailData.funnel.shopDailyUsed / detailData.funnel.shopDailyLimit) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
                <div className="mt-1.5 text-slate-500">
                  今日剩余可用额度{" "}
                  {Math.max(0, detailData.funnel.shopDailyLimit - detailData.funnel.shopDailyUsed)}{" "}
                  条
                </div>
              </div>
            </div>

            {/* 3. 今日达人发现与资格筛选漏斗 (01->02->03->04 + 01A/02A/03A 淘汰明细) */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2329]">
                    今日达人发现与资格筛选漏斗
                  </h3>
                  <p className="text-slate-500">
                    从市场扫描、资格评估、排期排队到发出定向邀约的完整损耗拆解
                  </p>
                </div>
                <span className="text-slate-500 tabular-nums">
                  今日检索组合：{detailData.funnel.searchPlanCount} 组
                </span>
              </div>

              {/* 主链路 4 阶段 */}
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-4 tabular-nums">
                <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3">
                  <div className="flex items-center justify-between text-slate-500">
                    <span>01 今日扫描达人</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <div className="mt-1 text-[20px] font-semibold text-[#1F2329]">
                    {detailData.funnel.scanned.toLocaleString()}
                  </div>
                  <div className="mt-1 text-slate-500">
                    检索 {detailData.funnel.searchPlanCount} 组关键词与类目规则
                  </div>
                </div>

                <div className="rounded-xl border border-[#0754AD]/25 bg-[#F2F7FD] p-3">
                  <div className="flex items-center justify-between text-[#0754AD]">
                    <span>02 资格筛选通过</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-1 text-[20px] font-semibold text-[#0754AD]">
                    {detailData.funnel.qualified.toLocaleString()}
                  </div>
                  <div className="mt-1 text-slate-600">
                    已评估 {detailData.funnel.evaluated} · 通过率{" "}
                    {detailData.funnel.evaluated > 0
                      ? `${Math.round(
                          (detailData.funnel.qualified / detailData.funnel.evaluated) * 100
                        )}%`
                      : "0%"}
                  </div>
                </div>

                <div className="rounded-xl border border-[#086B74]/25 bg-[#F2FAFA] p-3">
                  <div className="flex items-center justify-between text-[#086B74]">
                    <span>03 今日排期发送</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-1 text-[20px] font-semibold text-[#086B74]">
                    {detailData.funnel.scheduled.toLocaleString()}
                  </div>
                  <div className="mt-1 text-slate-600">已按均匀节奏写入当日发送队列</div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCreatorStatusFilter("SENT");
                    onNotify("已筛选下方达人列表至「已发邀约」");
                  }}
                  className="cursor-pointer rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-left transition-colors hover:bg-emerald-50"
                >
                  <div className="flex items-center justify-between text-emerald-800">
                    <span>04 定向邀约已发</span>
                    <span className="font-medium underline">查看名单</span>
                  </div>
                  <div className="mt-1 text-[20px] font-semibold text-emerald-700">
                    {detailData.funnel.sent.toLocaleString()}
                  </div>
                  <div className="mt-1 text-emerald-800/80">点击快速定位已送达达人</div>
                </button>
              </div>

              {/* 3 路淘汰与失败原因拆解 (01A / 02A / 03A) */}
              <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3 tabular-nums">
                <div className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-900">01A 初筛前过滤</span>
                    <span className="font-semibold text-amber-800">
                      {detailData.funnel.duplicateFiltered +
                        detailData.funnel.protectedFiltered +
                        detailData.funnel.policyBlocked}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-slate-600">
                    <span>历史去重 {detailData.funnel.duplicateFiltered}</span>
                    <span>BD 保护拦截 {detailData.funnel.protectedFiltered}</span>
                    <span>频控拦截 {detailData.funnel.policyBlocked}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-200/80 bg-amber-50/50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-900">02A 资格与 AI 筛除</span>
                    <span className="font-semibold text-amber-800">
                      {detailData.funnel.aiRejected + detailData.funnel.ruleRejected}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-slate-600">
                    <span>AI 预测未达标 {detailData.funnel.aiRejected}</span>
                    <span>粉丝/履约规则不符 {detailData.funnel.ruleRejected}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-rose-200/80 bg-rose-50/50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-rose-800">03A 发送失败原因</span>
                    <span className="font-semibold text-rose-700">
                      {detailData.funnel.deliveryFailed}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-slate-600">
                    {detailData.funnel.deliveryFailureReasons.length > 0 ? (
                      detailData.funnel.deliveryFailureReasons.map((r) => (
                        <span key={r.label}>
                          {r.label} {r.count}
                        </span>
                      ))
                    ) : (
                      <span>今日暂无投递失败记录</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. 定向名单解析进度 (AffiliateCampaignCreatorListPanel) */}
            {detailData.funnel.listProgress && (
              <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 tabular-nums">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#1F2329]">定向达人名单解析进度</span>
                  <span className="text-slate-500">
                    导入总数 {detailData.funnel.listProgress.total} 位达人
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <div className="rounded-lg border border-slate-200/70 bg-white px-3 py-2">
                    <div className="text-slate-500">已匹配账号</div>
                    <div className="text-[15px] font-semibold text-emerald-700">
                      {detailData.funnel.listProgress.resolved}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200/70 bg-white px-3 py-2">
                    <div className="text-slate-500">已送入队列</div>
                    <div className="text-[15px] font-semibold text-[#0754AD]">
                      {detailData.funnel.listProgress.fed}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200/70 bg-white px-3 py-2">
                    <div className="text-slate-500">解析排队中</div>
                    <div className="text-[15px] font-semibold text-slate-700">
                      {detailData.funnel.listProgress.pendingLookup}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200/70 bg-white px-3 py-2">
                    <div className="text-slate-500">未找到 Handle</div>
                    <div className="text-[15px] font-semibold text-amber-700">
                      {detailData.funnel.listProgress.notFound}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200/70 bg-white px-3 py-2">
                    <div className="text-slate-500">重名歧义</div>
                    <div className="text-[15px] font-semibold text-rose-700">
                      {detailData.funnel.listProgress.ambiguous}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. 计划达人流水线列表 (Creator Pipeline & States Table) */}
            <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { value: "ALL", label: "全部达人" },
                      { value: "REPLIED", label: "已回复" },
                      { value: "SENT", label: "已发邀约" },
                      { value: "SCHEDULED", label: "排期中" },
                      { value: "FILTERED", label: "初筛淘汰" },
                      { value: "FAILED", label: "发送失败" },
                    ] as const
                  ).map((chip) => {
                    const active = creatorStatusFilter === chip.value;
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        onClick={() => setCreatorStatusFilter(chip.value)}
                        className={`h-7.5 cursor-pointer rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                          active
                            ? "bg-[#0754AD] text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
                <SearchInput
                  value={creatorSearch}
                  onChange={setCreatorSearch}
                  placeholder="搜索达人、Handle 或筛选依据"
                  className="w-[220px]"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-medium text-slate-500">
                      <th className="py-2.5 pr-3 pl-4 whitespace-nowrap">达人</th>
                      <th className="px-3 py-2.5 text-right whitespace-nowrap">粉丝数</th>
                      <th className="px-3 py-2.5 whitespace-nowrap">建联状态</th>
                      <th className="px-3 py-2.5 whitespace-nowrap">发送 / 排期时间</th>
                      <th className="px-3 py-2.5 whitespace-nowrap">达人回复动态</th>
                      <th className="py-2.5 pr-4 pl-3 whitespace-nowrap">筛选依据与匹配分</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[13px]">
                    {filteredDetailCreators.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                          当前筛选条件下暂无达人记录
                        </td>
                      </tr>
                    ) : (
                      filteredDetailCreators.map((creator) => {
                        const meta = CREATOR_STATE_META[creator.status];
                        return (
                          <tr
                            key={creator.id}
                            onClick={() => {
                              setDetailCampaignId(null);
                              onNavigate("/commerce/affiliate/attention");
                              onNotify(`已定位达人「${creator.creatorName}」建联上下文`);
                            }}
                            className="cursor-pointer bg-white transition-colors hover:bg-[#F7F9FC]"
                          >
                            <td className="py-2.5 pr-3 pl-4 whitespace-nowrap">
                              <div className="font-semibold text-[#1F2329]">
                                {creator.creatorName}
                              </div>
                              <div className="text-slate-500">{creator.handle}</div>
                            </td>
                            <td className="px-3 py-2.5 text-right font-medium text-[#1F2329] tabular-nums whitespace-nowrap">
                              {creator.followers}
                            </td>
                            <td className="px-3 py-2.5 whitespace-nowrap">
                              <StatusBadge label={meta.label} tone={meta.tone} />
                            </td>
                            <td className="px-3 py-2.5 text-slate-600 tabular-nums whitespace-nowrap">
                              {creator.sentAt}
                            </td>
                            <td className="px-3 py-2.5 text-slate-700">{creator.responseText}</td>
                            <td className="py-2.5 pr-4 pl-3 text-slate-600">
                              <span className="font-semibold text-[#086B74] tabular-nums">
                                {creator.matchScore} 分
                              </span>
                              <span className="mx-1.5 text-slate-300">·</span>
                              <span>{creator.selectionBasis}</span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </SimpleModal>

      {/* 居中新建 / 编辑推广计划弹窗 */}
      <SimpleModal
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        title={editingId ? "编辑达人推广计划" : "新建达人推广计划"}
        subtitle="配置目标店铺、达人筛选边界、佣金比例与每日寄样预算上限"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setWizardOpen(false)}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveCampaign}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              {editingId ? "保存计划配置" : "创建并启动计划"}
            </button>
          </>
        }
      >
        <div className="space-y-4 text-[13px]">
          <div>
            <label className="mb-1.5 block font-medium text-[#1F2329]">计划名称</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="例如：美区夏季保温杯腰部达人冲刺"
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">所属店铺</label>
              <select
                value={form.shopName}
                onChange={(e) => {
                  const val = e.target.value;
                  const market = val.includes("DE") ? "DE" : val.includes("UK") ? "UK" : "US";
                  setForm((prev) => ({ ...prev, shopName: val, market }));
                }}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
              >
                <option value="Brightloom US">Brightloom US (美国站)</option>
                <option value="Aurora Beauty US">Aurora Beauty US (美国站)</option>
                <option value="Nordic Nest UK">Nordic Nest UK (英国站)</option>
                <option value="Lumen Home DE">Lumen Home DE (德国站)</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">选人策略</label>
              <select
                value={form.strategy}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    strategy: e.target.value as AffiliateCampaignItem["strategy"],
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
              >
                <option value="AI 智能筛选">AI 智能筛选</option>
                <option value="定向达人名单">定向达人名单</option>
                <option value="高转化回流">高转化回流</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">推广商品名称</label>
              <input
                type="text"
                value={form.productTitle}
                onChange={(e) => setForm((prev) => ({ ...prev, productTitle: e.target.value }))}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">商家 SKU</label>
              <input
                type="text"
                value={form.productSku}
                onChange={(e) => setForm((prev) => ({ ...prev, productSku: e.target.value }))}
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">每日触达上限</label>
              <input
                type="number"
                min={10}
                max={500}
                value={form.dailyTarget}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dailyTarget: Number(e.target.value) || 0 }))
                }
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">定向佣金 (%)</label>
              <input
                type="number"
                min={5}
                max={45}
                value={form.commissionRate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, commissionRate: Number(e.target.value) || 0 }))
                }
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-medium text-[#1F2329]">寄样预算 (件)</label>
              <input
                type="number"
                min={10}
                max={1000}
                value={form.sampleBudgetLimit}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    sampleBudgetLimit: Number(e.target.value) || 0,
                  }))
                }
                className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-[#1F2329]">达人筛选边界条件</label>
            <input
              type="text"
              value={form.ruleSummary}
              onChange={(e) => setForm((prev) => ({ ...prev, ruleSummary: e.target.value }))}
              className="h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-[#1F2329]">AI 预测高分申样自动审批</div>
                <div className="mt-0.5 text-[13px] text-slate-500">
                  预测预期出单大于 20 单且库存充足时自动通过寄样，无需人工逐条复核
                </div>
              </div>
              <NiceSwitch
                checked={form.aiAutoApproveSample}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, aiAutoApproveSample: checked }))
                }
                label={form.aiAutoApproveSample ? "已开启" : "已关闭"}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-medium text-[#1F2329]">AI 话术与谈判指引</label>
            <textarea
              rows={3}
              value={form.note}
              onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
              placeholder="补充产品核心卖点、佣金让步底线或寄样要求"
              className="w-full rounded-lg border border-slate-200 p-3 text-[13px] text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
            />
          </div>
        </div>
      </SimpleModal>
    </div>
  );
}
