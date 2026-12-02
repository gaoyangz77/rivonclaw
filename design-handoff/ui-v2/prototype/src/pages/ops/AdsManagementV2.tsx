import { useMemo, useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import * as Select from "@radix-ui/react-select";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ExternalLink,
  Megaphone,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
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
import { SegmentedTabs, ShopSelect } from "../../components/ui/Controls";
import { CountryFlag } from "../../components/Visuals";
import {
  AD_TREND_14D,
  INITIAL_AD_ADVERTISERS,
  INITIAL_AD_CAMPAIGNS,
  INITIAL_SHOP_ADS_COVERAGE,
  type AdAdvertiserAccount,
  type AdCampaignItem,
  type AdCampaignStatus,
} from "./mockOpsData";

function campaignStatusMeta(status: AdCampaignStatus): {
  label: string;
  tone: "emerald" | "amber" | "blue" | "neutral";
} {
  if (status === "active") return { label: "投放中", tone: "emerald" };
  if (status === "budget_limited") return { label: "预算受限", tone: "amber" };
  if (status === "learning") return { label: "冷启动学习", tone: "blue" };
  return { label: "已暂停", tone: "neutral" };
}

function formatUsd(value: number, digits = 0): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

export function AdsManagementV2({ onNotify, onNavigate }: PageProps) {
  const [campaigns, setCampaigns] = useState<AdCampaignItem[]>(INITIAL_AD_CAMPAIGNS);
  const [advertisers, setAdvertisers] = useState<AdAdvertiserAccount[]>(INITIAL_AD_ADVERTISERS);
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [selectedAdvertiser, setSelectedAdvertiser] = useState<string>("all");
  const [trendRange, setTrendRange] = useState<"7d" | "14d">("14d");
  const [activeTab, setActiveTab] = useState<"campaigns" | "accounts" | "coverage">("campaigns");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [refreshing, setRefreshing] = useState(false);

  // Budget drawer state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftBudget, setDraftBudget] = useState<string>("");
  const [draftTargetRoas, setDraftTargetRoas] = useState<string>("");
  const [draftAttribution, setDraftAttribution] = useState<AdCampaignItem["attributionWindow"]>("1天浏览 + 7天点击");

  const scopedCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (selectedShop !== "all" && c.shopName !== selectedShop) return false;
      if (selectedAdvertiser !== "all" && c.advertiserId !== selectedAdvertiser) return false;
      return true;
    });
  }, [campaigns, selectedShop, selectedAdvertiser]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedCampaigns.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.shopName.toLowerCase().includes(q) ||
        c.advertiserName.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q)
      );
    });
  }, [scopedCampaigns, statusFilter, searchQuery]);

  const kpiSummary = useMemo(() => {
    const totalSpend = scopedCampaigns.reduce((sum, c) => sum + c.spend, 0);
    const totalBudget = scopedCampaigns.reduce((sum, c) => sum + (c.enabled ? c.dailyBudget : 0), 0);
    const totalGmv = scopedCampaigns.reduce((sum, c) => sum + c.gmv, 0);
    const totalOrders = scopedCampaigns.reduce((sum, c) => sum + c.orders, 0);
    const roas = totalSpend > 0 ? totalGmv / totalSpend : 0;
    const cpa = totalOrders > 0 ? totalSpend / totalOrders : 0;
    const pacingPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpend / totalBudget) * 100)) : 0;
    return { totalSpend, totalGmv, totalOrders, roas, cpa, pacingPct };
  }, [scopedCampaigns]);

  const chartData = useMemo(() => {
    const slice = trendRange === "7d" ? AD_TREND_14D.slice(-7) : AD_TREND_14D;
    const factor =
      selectedShop === "all" && selectedAdvertiser === "all"
        ? 1
        : Math.max(0.22, scopedCampaigns.length / INITIAL_AD_CAMPAIGNS.length);
    return slice.map((item) => ({
      ...item,
      spend: Math.round(item.spend * factor),
      gmv: Math.round(item.gmv * factor),
    }));
  }, [trendRange, selectedShop, selectedAdvertiser, scopedCampaigns.length]);

  const attentionAdvertiserCount = advertisers.filter(
    (a) => a.authStatus !== "AUTHORIZED" || a.syncHealth !== "HEALTHY"
  ).length;
  const authorizedCount = advertisers.filter((a) => a.authStatus === "AUTHORIZED").length;
  const connectedShopCount = INITIAL_SHOP_ADS_COVERAGE.filter(
    (s) => s.coverageStatus === "connected"
  ).length;

  const editingCampaign = useMemo(
    () => campaigns.find((c) => c.id === editingId) ?? null,
    [campaigns, editingId]
  );

  function openBudgetDrawer(item: AdCampaignItem) {
    setEditingId(item.id);
    setDraftBudget(String(item.dailyBudget));
    setDraftTargetRoas(String(item.targetRoas));
    setDraftAttribution(item.attributionWindow);
  }

  function handleToggleCampaign(id: string, nextEnabled: boolean) {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              enabled: nextEnabled,
              status: nextEnabled ? (c.spend / c.dailyBudget > 0.95 ? "budget_limited" : "active") : "paused",
              updatedAt: "刚刚",
            }
          : c
      )
    );
    const target = campaigns.find((c) => c.id === id);
    onNotify(`${nextEnabled ? "已开启" : "已暂停"}广告计划：${target?.name ?? id}`);
  }

  function handleSaveBudget() {
    if (!editingCampaign) return;
    const parsedBudget = Math.max(50, Math.round(Number(draftBudget) || editingCampaign.dailyBudget));
    const parsedRoas = Math.max(1, Number((Number(draftTargetRoas) || editingCampaign.targetRoas).toFixed(2)));
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === editingCampaign.id
          ? {
              ...c,
              dailyBudget: parsedBudget,
              targetRoas: parsedRoas,
              attributionWindow: draftAttribution,
              status:
                !c.enabled
                  ? "paused"
                  : c.spend / parsedBudget > 0.95
                  ? "budget_limited"
                  : "active",
              updatedAt: "刚刚",
            }
          : c
      )
    );
    setEditingId(null);
    onNotify(`已更新「${editingCampaign.name}」日预算为 ${formatUsd(parsedBudget)}，目标 ROAS ${parsedRoas}x`);
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已同步 TikTok Ads 最新投放报表与账户授权状态");
    }, 360);
  }

  function handleReauthorize(accountId: string) {
    setAdvertisers((prev) =>
      prev.map((a) =>
        a.id === accountId
          ? {
              ...a,
              authStatus: "AUTHORIZED",
              syncHealth: "HEALTHY",
              syncNote: undefined,
              tokenExpiresAt: "2027-03-01 21:00",
              gmvMaxReady: true,
            }
          : a
      )
    );
    onNotify("已完成 TikTok Business Center 重新授权，GMV Max 数据同步恢复正常");
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="广告管理"
        subtitle="集中查看 TikTok Ads 账户授权、GMV Max 覆盖与计划预算消耗"
        filters={
          <>
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <Select.Root value={selectedAdvertiser} onValueChange={setSelectedAdvertiser}>
              <Select.Trigger
                aria-label="选择广告账户"
                className="inline-flex h-8.5 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-800 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#0754AD]/25"
              >
                <Select.Value />
                <Select.Icon>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content
                  position="popper"
                  sideOffset={6}
                  className="z-50 min-w-[220px] overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl"
                >
                  <Select.Viewport>
                    <Select.Item
                      value="all"
                      className="relative flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-700 outline-none select-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                    >
                      <Select.ItemText>全部广告账户 ({advertisers.length})</Select.ItemText>
                      <Select.ItemIndicator>
                        <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                      </Select.ItemIndicator>
                    </Select.Item>
                    {advertisers.map((adv) => (
                      <Select.Item
                        key={adv.advertiserId}
                        value={adv.advertiserId}
                        className="relative flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-700 outline-none select-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                      >
                        <Select.ItemText>{adv.advertiserName}</Select.ItemText>
                        <Select.ItemIndicator>
                          <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#0754AD]" : "text-slate-500"}`} />
              {refreshing ? "同步中" : "刷新报表"}
            </button>
            <button
              type="button"
              onClick={() => onNotify("已打开 TikTok Business Center OAuth 授权链接，完成后将自动同步广告账户")}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Megaphone className="h-3.5 w-3.5" />
              授权广告中心
            </button>
          </>
        }
        extraRow={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-[13px] text-slate-600">
              <span className="inline-flex items-center gap-2">
                <StatusBadge label="只读报表 + 预算风控" tone="teal" />
                <span>
                  已授权账户{" "}
                  <strong className="font-semibold text-[#1F2329] tabular-nums">
                    {authorizedCount} / {advertisers.length}
                  </strong>
                </span>
              </span>
              <span>
                GMV Max 覆盖店铺{" "}
                <strong className="font-semibold text-[#1F2329] tabular-nums">
                  {connectedShopCount} / {INITIAL_SHOP_ADS_COVERAGE.length}
                </strong>
              </span>
              {attentionAdvertiserCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setActiveTab("accounts")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-amber-50 px-2 py-0.5 text-[13px] font-medium text-amber-800 transition-colors hover:bg-amber-100"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  {attentionAdvertiserCount} 个广告账户需要重新授权
                </button>
              ) : (
                <StatusBadge label="全部账户同步健康" tone="emerald" />
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate("/commerce/shop-analytics")}
              className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#0754AD] transition-colors hover:text-[#064794]"
            >
              前往店铺分析对照自然流占比
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      {/* KPI 摘要 */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatCard
          label="今日广告花费"
          value={formatUsd(kpiSummary.totalSpend, 1)}
          delta={`预算消耗 ${kpiSummary.pacingPct}%`}
          tone="blue"
          sublabel={`覆盖 ${scopedCampaigns.filter((c) => c.enabled).length} 条在线投放计划`}
        />
        <KpiStatCard
          label="广告归因 GMV"
          value={formatUsd(kpiSummary.totalGmv, 1)}
          delta="+11.8% 较昨日"
          tone="emerald"
          sublabel={`共归因成交 ${kpiSummary.totalOrders} 笔订单`}
        />
        <KpiStatCard
          label="综合投产比 (ROAS)"
          value={`${kpiSummary.roas.toFixed(2)}x`}
          delta={kpiSummary.roas >= 3.6 ? "优于目标 3.60x" : "低于目标 3.60x"}
          tone={kpiSummary.roas >= 3.6 ? "teal" : "amber"}
          sublabel="GMV Max 计划平均 ROAS 达 4.02x"
        />
        <KpiStatCard
          label="单笔获客成本 (CPA)"
          value={formatUsd(kpiSummary.cpa, 2)}
          delta="-4.1% 较近7日"
          tone="emerald"
          sublabel="达人原生视频素材拉低点击成本"
        />
      </div>

      {/* 花费 vs ROAS 趋势图 */}
      <SectionCard
        title="花费与 ROAS 走势对照"
        subtitle="柱状表示每日投放花费 (USD)，折线表示当日综合 ROAS 表现"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-[13px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0754AD]" />
                花费 (USD)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#086B74]" />
                ROAS
              </span>
            </div>
            <SegmentedTabs
              id="ads-trend-range"
              value={trendRange}
              onChange={(v) => setTrendRange(v as "7d" | "14d")}
              options={[
                { value: "7d", label: "近 7 天" },
                { value: "14d", label: "近 14 天" },
              ]}
            />
          </div>
        }
      >
        <div className="h-[230px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 13, fill: "#64748B" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 13, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 5.5]}
                tick={{ fontSize: 13, fill: "#086B74" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}x`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E2E8F0",
                  borderRadius: "10px",
                  fontSize: "13px",
                  boxShadow: "0 10px 24px -6px rgba(15, 23, 42, 0.12)",
                }}
                formatter={(val, name) => {
                  const num = typeof val === "number" ? val : Number(val ?? 0);
                  if (name === "spend") return [formatUsd(num), "广告花费"];
                  return [`${num.toFixed(2)}x`, "ROAS"];
                }}
              />
              <Bar
                yAxisId="left"
                dataKey="spend"
                fill="#0754AD"
                fillOpacity={0.85}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="roas"
                stroke="#086B74"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#FFFFFF", stroke: "#086B74", strokeWidth: 2 }}
                activeDot={{ r: 5, fill: "#20C4D4", stroke: "#086B74", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      {/* 主表格区：计划列表 / 广告账户 / 店铺覆盖 */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="ads-main-tabs"
          value={activeTab}
          onChange={(v) => setActiveTab(v as "campaigns" | "accounts" | "coverage")}
          tabs={[
            { value: "campaigns", label: "投放计划监控", count: scopedCampaigns.length },
            {
              value: "accounts",
              label: "广告账户与授权",
              count: advertisers.length,
              highlight: attentionAdvertiserCount > 0,
            },
            { value: "coverage", label: "店铺 GMV Max 覆盖", count: INITIAL_SHOP_ADS_COVERAGE.length },
          ]}
          rightSlot={
            activeTab === "campaigns" ? (
              <div className="flex flex-wrap items-center gap-2">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="搜索计划名、店铺或类型"
                />
                <SegmentedTabs
                  id="ads-status-filter"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: "all", label: "全部" },
                    { value: "active", label: "投放中" },
                    { value: "budget_limited", label: "预算受限" },
                    { value: "paused", label: "已暂停" },
                  ]}
                />
              </div>
            ) : undefined
          }
        />

        {activeTab === "campaigns" && (
          <div className="overflow-x-auto">
            {filteredCampaigns.length === 0 ? (
              <EmptyState
                title="没有匹配的广告计划"
                description="尝试清空关键词或切换顶部店铺与广告账户筛选范围。"
                actionLabel="重置筛选"
                onAction={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setSelectedShop("all");
                  setSelectedAdvertiser("all");
                }}
              />
            ) : (
              <table className="w-full min-w-[980px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-semibold text-slate-600">
                    <th className="w-[64px] px-4 py-2.5">启停</th>
                    <th className="px-4 py-2.5">广告计划 / 所属店铺</th>
                    <th className="px-4 py-2.5">状态</th>
                    <th className="px-4 py-2.5 text-right">日预算</th>
                    <th className="px-4 py-2.5 text-right">今日花费</th>
                    <th className="px-4 py-2.5 text-right">归因 GMV</th>
                    <th className="px-4 py-2.5 text-right">ROAS / 目标</th>
                    <th className="px-4 py-2.5 text-right">CPA / 订单</th>
                    <th className="px-4 py-2.5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCampaigns.map((item) => {
                    const meta = campaignStatusMeta(item.status);
                    const pct = Math.min(100, Math.round((item.spend / Math.max(1, item.dailyBudget)) * 100));
                    const roasAboveTarget = item.roas >= item.targetRoas;
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-[#F7F9FC]"
                      >
                        <td className="px-4 py-3">
                          <Switch.Root
                            checked={item.enabled}
                            onCheckedChange={(checked) => handleToggleCampaign(item.id, checked)}
                            aria-label={`切换计划 ${item.name}`}
                            className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-slate-300 p-0.5 transition-colors data-[state=checked]:bg-[#086B74] focus:outline-none focus:ring-2 focus:ring-[#086B74]/30"
                          >
                            <Switch.Thumb className="block h-4 w-4 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-4" />
                          </Switch.Root>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openBudgetDrawer(item)}
                              className="cursor-pointer text-left text-[14px] font-semibold text-[#1F2329] transition-colors hover:text-[#0754AD]"
                            >
                              {item.name}
                            </button>
                            {item.type === "GMV Max" && <StatusBadge label="GMV Max" tone="teal" />}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <CountryFlag code={item.region} />
                              {item.shopName}
                            </span>
                            <span>·</span>
                            <span>{item.type}</span>
                            <span>·</span>
                            <span>更新于 {item.updatedAt}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge label={meta.label} tone={meta.tone} />
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-[#1F2329] tabular-nums">
                          {formatUsd(item.dailyBudget)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <div className="font-medium text-[#1F2329]">{formatUsd(item.spend, 1)}</div>
                          <div className="mt-1 flex items-center justify-end gap-1.5">
                            <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className={`h-full rounded-full ${
                                  pct >= 95 ? "bg-amber-500" : "bg-[#0754AD]"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[13px] text-slate-500">{pct}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-[#1F2329] tabular-nums">
                          {formatUsd(item.gmv, 1)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <div
                            className={`font-semibold ${
                              roasAboveTarget ? "text-[#086B74]" : "text-amber-700"
                            }`}
                          >
                            {item.roas.toFixed(2)}x
                          </div>
                          <div className="text-[13px] text-slate-500">目标 {item.targetRoas.toFixed(1)}x</div>
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          <div className="font-medium text-[#1F2329]">{formatUsd(item.cpa, 2)}</div>
                          <div className="text-[13px] text-slate-500">{item.orders} 单</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openBudgetDrawer(item)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:border-[#0754AD]/40 hover:bg-[#EBF2FC] hover:text-[#0754AD]"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            调预算
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "accounts" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-semibold text-slate-600">
                  <th className="px-4 py-2.5">广告账户 / Advertiser ID</th>
                  <th className="px-4 py-2.5">授权状态</th>
                  <th className="px-4 py-2.5">同步健康与令牌有效期</th>
                  <th className="px-4 py-2.5">绑定店铺</th>
                  <th className="px-4 py-2.5 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {advertisers.map((adv) => (
                  <tr key={adv.id} className="transition-colors hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3">
                      <div className="text-[14px] font-semibold text-[#1F2329]">{adv.advertiserName}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-slate-500 tabular-nums">
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-700">
                          {adv.advertiserId}
                        </code>
                        <span>{adv.role}</span>
                        <span>·</span>
                        <span>{adv.currency}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={adv.authStatus === "AUTHORIZED" ? "已授权" : "令牌过期"}
                        tone={adv.authStatus === "AUTHORIZED" ? "emerald" : "rose"}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <StatusBadge
                          label={adv.syncHealth === "HEALTHY" ? "同步正常" : "权限不足"}
                          tone={adv.syncHealth === "HEALTHY" ? "teal" : "amber"}
                        />
                        <span className="text-[13px] text-slate-500 tabular-nums">
                          有效期至 {adv.tokenExpiresAt}
                        </span>
                      </div>
                      {adv.syncNote && (
                        <p className="mt-1 text-[13px] text-amber-800">{adv.syncNote}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-slate-700">
                      {adv.boundShops.join("、")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {adv.authStatus !== "AUTHORIZED" ? (
                        <button
                          type="button"
                          onClick={() => handleReauthorize(adv.id)}
                          className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-[#0754AD] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                        >
                          重新授权
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNotify(`已检查账户 ${adv.advertiserName} 令牌有效，无需重复授权`)}
                          className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          校验同步
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "coverage" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-semibold text-slate-600">
                  <th className="px-4 py-2.5">店铺 / 平台 ID</th>
                  <th className="px-4 py-2.5">站点</th>
                  <th className="px-4 py-2.5">广告覆盖状态</th>
                  <th className="px-4 py-2.5">关联广告账户</th>
                  <th className="px-4 py-2.5">GMV Max 独占权限</th>
                  <th className="px-4 py-2.5 text-right">最近同步</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {INITIAL_SHOP_ADS_COVERAGE.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[#F7F9FC]">
                    <td className="px-4 py-3">
                      <div className="text-[14px] font-semibold text-[#1F2329]">{row.shopName}</div>
                      <div className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                        {row.platformShopId}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-slate-700">
                        <CountryFlag code={row.region} />
                        {row.region}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={row.coverageStatus === "connected" ? "已覆盖" : "部分受限"}
                        tone={row.coverageStatus === "connected" ? "emerald" : "amber"}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#1F2329]">{row.advertiserName}</div>
                      <div className="text-[13px] text-slate-500 tabular-nums">{row.advertiserId}</div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={row.gmvMaxStatus}
                        tone={
                          row.gmvMaxStatus === "已独占授权"
                            ? "teal"
                            : row.gmvMaxStatus === "可开通"
                            ? "blue"
                            : "neutral"
                        }
                      />
                    </td>
                    <td className="px-4 py-3 text-right text-[13px] text-slate-500 tabular-nums">
                      {row.lastSyncAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* 预算与出价弹窗 */}
      <SimpleModal
        open={Boolean(editingCampaign)}
        onOpenChange={(open) => {
          if (!open) setEditingId(null);
        }}
        title={editingCampaign ? `预算与投放设置 · ${editingCampaign.shopName}` : "预算调整"}
        subtitle={editingCampaign ? `${editingCampaign.name} (${editingCampaign.advertiserId})` : undefined}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSaveBudget}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              保存并同步至 TikTok Ads
            </button>
          </>
        }
      >
        {editingCampaign && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#086B74]/20 bg-[#E6F4F5] p-3.5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#086B74]">
                <Sparkles className="h-4 w-4" />
                TK匠 投放诊断建议
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#086B74]/90">
                {editingCampaign.aiSuggestion}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] p-3">
                <div className="text-[13px] text-slate-500">当前 ROAS</div>
                <div className="mt-1 text-[18px] font-semibold text-[#1F2329] tabular-nums">
                  {editingCampaign.roas.toFixed(2)}x
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] p-3">
                <div className="text-[13px] text-slate-500">今日已消耗</div>
                <div className="mt-1 text-[18px] font-semibold text-[#1F2329] tabular-nums">
                  {formatUsd(editingCampaign.spend, 1)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-[#F7F9FC] p-3">
                <div className="text-[13px] text-slate-500">点击率 CTR</div>
                <div className="mt-1 text-[18px] font-semibold text-[#1F2329] tabular-nums">
                  {editingCampaign.ctr}%
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">
                  每日预算上限 (USD)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="number"
                    min={50}
                    step={50}
                    value={draftBudget}
                    onChange={(e) => setDraftBudget(e.target.value)}
                    className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-[14px] font-medium text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
                  />
                  {[100, 200, 300].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() =>
                        setDraftBudget(String((Number(draftBudget) || editingCampaign.dailyBudget) + inc))
                      }
                      className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-slate-200 bg-[#F7F9FC] px-2.5 text-[13px] font-medium text-slate-700 tabular-nums transition-colors hover:border-[#0754AD]/40 hover:bg-[#EBF2FC] hover:text-[#0754AD]"
                    >
                      +${inc}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-[13px] text-slate-500 tabular-nums">
                  按当前 ROAS {editingCampaign.roas.toFixed(2)}x 估算，调价后预计单日 GMV 约{" "}
                  <strong className="font-semibold text-[#086B74]">
                    {formatUsd((Number(draftBudget) || 0) * editingCampaign.roas)}
                  </strong>
                </p>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">
                  目标 ROAS 出价约束
                </label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  step={0.1}
                  value={draftTargetRoas}
                  onChange={(e) => setDraftTargetRoas(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[14px] font-medium text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
                />
                <p className="mt-1 text-[13px] text-slate-500">
                  单次调整幅度建议不超过 15%，避免触发 TikTok 算法重新进入冷启动学习期。
                </p>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">
                  归因窗口设置
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(["1天点击", "7天点击", "1天浏览 + 7天点击"] as const).map((win) => (
                    <button
                      key={win}
                      type="button"
                      onClick={() => setDraftAttribution(win)}
                      className={`h-9 cursor-pointer rounded-lg border px-2 text-[13px] font-medium transition-colors ${
                        draftAttribution === win
                          ? "border-[#0754AD] bg-[#EBF2FC] text-[#0754AD]"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {win}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
