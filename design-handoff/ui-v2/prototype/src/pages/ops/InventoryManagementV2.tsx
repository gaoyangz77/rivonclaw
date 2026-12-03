import { Fragment, useMemo, useState } from "react";
import * as Select from "@radix-ui/react-select";
import {
  AlertTriangle,
  Boxes,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  PackagePlus,
  RefreshCw,
  Sparkles,
  Warehouse,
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
import { NiceCheckbox, ShopSelect } from "../../components/ui/Controls";
import { CountryFlag, ProductThumb } from "../../components/Visuals";
import {
  INITIAL_INVENTORY_SKUS,
  INITIAL_WMS_ACCOUNTS,
  type InventorySkuItem,
  type StockHealthStatus,
  type WmsAccountItem,
} from "./mockOpsData";

function stockStatusMeta(status: StockHealthStatus): {
  label: string;
  tone: "rose" | "amber" | "emerald" | "blue";
} {
  if (status === "critical") return { label: "断货预警", tone: "rose" };
  if (status === "low") return { label: "建议补货", tone: "amber" };
  if (status === "overstock") return { label: "滞销积压", tone: "blue" };
  return { label: "库存健康", tone: "emerald" };
}

type ShippingMode = "air" | "fast_sea" | "standard_sea";

const SHIPPING_MODES: { id: ShippingMode; label: string; days: number; freightPerUnit: number }[] = [
  { id: "air", label: "空派快补 (7天)", days: 7, freightPerUnit: 3.4 },
  { id: "fast_sea", label: "快船海派 (16天)", days: 16, freightPerUnit: 1.5 },
  { id: "standard_sea", label: "普船海派 (28天)", days: 28, freightPerUnit: 0.9 },
];

export function InventoryManagementV2({ onNotify, onNavigate }: PageProps) {
  const [wmsAccounts, setWmsAccounts] = useState<WmsAccountItem[]>(INITIAL_WMS_ACCOUNTS);
  const [expandedWmsIds, setExpandedWmsIds] = useState<Record<string, boolean>>({
    "wms-1": true,
  });
  const [skus, setSkus] = useState<InventorySkuItem[]>(INITIAL_INVENTORY_SKUS);

  // Filters
  const [selectedShop, setSelectedShop] = useState<string>("all");
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("all");
  const [statusTab, setStatusTab] = useState<"all" | StockHealthStatus>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [syncingWmsId, setSyncingWmsId] = useState<string | null>(null);
  const [showWmsPanel, setShowWmsPanel] = useState<boolean>(true);

  // Restock drawer
  const [restockSkuId, setRestockSkuId] = useState<string | null>(null);
  const [draftQty, setDraftQty] = useState<string>("");
  const [shippingMode, setShippingMode] = useState<ShippingMode>("fast_sea");

  const allWarehouses = useMemo(
    () => wmsAccounts.flatMap((acc) => acc.warehouses),
    [wmsAccounts]
  );

  const scopedSkus = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skus.filter((item) => {
      if (selectedShop !== "all" && item.shopName !== selectedShop) return false;
      if (selectedWarehouse !== "all" && item.warehouseCode !== selectedWarehouse) return false;
      if (!q) return true;
      return (
        item.sku.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.barcode.toLowerCase().includes(q) ||
        item.warehouseName.toLowerCase().includes(q)
      );
    });
  }, [skus, selectedShop, selectedWarehouse, searchQuery]);

  const tabCounts = useMemo(
    () => ({
      all: scopedSkus.length,
      critical: scopedSkus.filter((s) => s.status === "critical").length,
      low: scopedSkus.filter((s) => s.status === "low").length,
      healthy: scopedSkus.filter((s) => s.status === "healthy").length,
      overstock: scopedSkus.filter((s) => s.status === "overstock").length,
    }),
    [scopedSkus]
  );

  const visibleSkus = useMemo(() => {
    if (statusTab === "all") return scopedSkus;
    return scopedSkus.filter((s) => s.status === statusTab);
  }, [scopedSkus, statusTab]);

  const summary = useMemo(() => {
    const totalAvailable = scopedSkus.reduce((sum, s) => sum + s.availableQty, 0);
    const totalInTransit = scopedSkus.reduce((sum, s) => sum + s.inTransitQty, 0);
    const alertCount = scopedSkus.filter((s) => s.status === "critical" || s.status === "low").length;
    const totalRecommendedQty = scopedSkus.reduce((sum, s) => sum + s.recommendedRestockQty, 0);
    return { totalAvailable, totalInTransit, alertCount, totalRecommendedQty };
  }, [scopedSkus]);

  const activeRestockSku = useMemo(
    () => skus.find((s) => s.id === restockSkuId) ?? null,
    [skus, restockSkuId]
  );

  const allVisibleSelected =
    visibleSkus.length > 0 && visibleSkus.every((item) => selectedIds.has(item.id));

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedIds(new Set(visibleSkus.map((s) => s.id)));
    } else {
      setSelectedIds(new Set());
    }
  }

  function toggleSelectOne(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function handleSyncWms(accId: string) {
    setSyncingWmsId(accId);
    setTimeout(() => {
      setWmsAccounts((prev) =>
        prev.map((acc) =>
          acc.id === accId
            ? { ...acc, syncStatus: "healthy", syncError: undefined, lastSyncedAt: "刚刚" }
            : acc
        )
      );
      setSyncingWmsId(null);
      const target = wmsAccounts.find((a) => a.id === accId);
      onNotify(`已完成「${target?.label ?? accId}」仓库与商品库存全量同步`);
    }, 400);
  }

  function openRestockDrawer(item: InventorySkuItem) {
    setRestockSkuId(item.id);
    setDraftQty(String(item.recommendedRestockQty > 0 ? item.recommendedRestockQty : 300));
    setShippingMode(item.status === "critical" ? "air" : "fast_sea");
  }

  function handleConfirmRestock() {
    if (!activeRestockSku) return;
    const qty = Math.max(50, Math.round(Number(draftQty) || 300));
    setSkus((prev) =>
      prev.map((item) =>
        item.id === activeRestockSku.id
          ? {
              ...item,
              inTransitQty: item.inTransitQty + qty,
              recommendedRestockQty: Math.max(0, item.recommendedRestockQty - qty),
              status: item.status === "critical" ? "low" : item.status,
              lastRestockDate: "今日新建采购单",
            }
          : item
      )
    );
    setRestockSkuId(null);
    onNotify(`已为 ${activeRestockSku.sku} 创建补货采购单 (${qty} 件)，在途库存已同步更新`);
  }

  const activeShipping =
    SHIPPING_MODES.find((m) => m.id === shippingMode) ?? SHIPPING_MODES[1];
  const draftQtyNum = Math.max(0, Math.round(Number(draftQty) || 0));
  const estimatedGoodsCost = activeRestockSku ? draftQtyNum * activeRestockSku.unitCostUsd : 0;
  const estimatedFreightCost = draftQtyNum * activeShipping.freightPerUnit;

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="库存管理"
        subtitle="海外仓 WMS 同步、多站点可售天数监控与智能补货核算"
        filters={
          <>
            <ShopSelect value={selectedShop} onValueChange={setSelectedShop} />
            <Select.Root value={selectedWarehouse} onValueChange={setSelectedWarehouse}>
              <Select.Trigger
                aria-label="选择仓库"
                className="inline-flex h-8.5 items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-800 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#0754AD]/25"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Warehouse className="h-3.5 w-3.5 text-[#086B74]" />
                  <Select.Value />
                </span>
                <Select.Icon>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content
                  position="popper"
                  sideOffset={6}
                  className="z-50 min-w-[210px] overflow-hidden rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl"
                >
                  <Select.Viewport>
                    <Select.Item
                      value="all"
                      className="relative flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-700 outline-none select-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                    >
                      <Select.ItemText>全部同步仓库 ({allWarehouses.length})</Select.ItemText>
                      <Select.ItemIndicator>
                        <Check className="h-3.5 w-3.5 text-[#0754AD]" />
                      </Select.ItemIndicator>
                    </Select.Item>
                    {allWarehouses.map((wh) => (
                      <Select.Item
                        key={wh.code}
                        value={wh.code}
                        className="relative flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-slate-700 outline-none select-none data-[highlighted]:bg-[#EBF2FC] data-[highlighted]:text-[#0754AD]"
                      >
                        <Select.ItemText>{wh.name}</Select.ItemText>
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
              onClick={() => setShowWmsPanel((v) => !v)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Boxes className="h-3.5 w-3.5 text-slate-500" />
              {showWmsPanel ? "收起 WMS 仓配" : "展开 WMS 仓配"}
            </button>
            <button
              type="button"
              onClick={() => onNotify("已打开新增 WMS 海外仓账号向导（支持谷仓、领星、FBT）")}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <PackagePlus className="h-3.5 w-3.5" />
              接入 WMS 账号
            </button>
          </>
        }
      />

      {/* 顶部库存 KPI */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatCard
          label="总可用库存"
          value={`${summary.totalAvailable.toLocaleString()} 件`}
          delta={`在途 ${summary.totalInTransit.toLocaleString()} 件`}
          tone="blue"
          sublabel={`分布于 ${allWarehouses.length} 个欧美海外仓`}
        />
        <KpiStatCard
          label="断货与低库存预警"
          value={`${summary.alertCount} 个 SKU`}
          delta={tabCounts.critical > 0 ? `${tabCounts.critical} 个不足 7 天` : "无紧急断货"}
          tone={tabCounts.critical > 0 ? "rose" : "emerald"}
          sublabel="低于安全备货周期的 SKU 需立即排产"
        />
        <KpiStatCard
          label="AI 建议补货总量"
          value={`${summary.totalRecommendedQty.toLocaleString()} 件`}
          delta="覆盖未来 30 天销量"
          tone="teal"
          sublabel="结合近 7 日动销与头程时效测算"
        />
        <KpiStatCard
          label="WMS 账号与仓库"
          value={`${wmsAccounts.length} 账号 / ${allWarehouses.length} 仓`}
          delta={
            wmsAccounts.some((a) => a.syncStatus === "warning") ? "1 个仓库限流" : "全部同步正常"
          }
          tone={wmsAccounts.some((a) => a.syncStatus === "warning") ? "amber" : "emerald"}
          sublabel="每 30 分钟自动拉取库位与入库单"
        />
      </div>

      {/* WMS 海外仓账号与仓库子表（保留 rivonclaw WmsAccountTable 结构） */}
      {showWmsPanel && (
        <SectionCard
          title="WMS 海外仓账号与同步仓库"
          subtitle="展开任意账号可查看关联仓编码、仓库类型与站点分布"
          noPadding
          actions={
            <button
              type="button"
              onClick={() => onNavigate("/automation/crons")}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              查看库存预警定时任务
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-semibold text-slate-600">
                  <th className="w-10 px-3 py-2.5" />
                  <th className="px-3 py-2.5">WMS 账号名称</th>
                  <th className="px-3 py-2.5">服务商</th>
                  <th className="px-3 py-2.5">申报币种</th>
                  <th className="px-3 py-2.5">已同步仓库</th>
                  <th className="px-3 py-2.5">最近同步时间</th>
                  <th className="px-4 py-2.5 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {wmsAccounts.map((acc) => {
                  const expanded = Boolean(expandedWmsIds[acc.id]);
                  const isSyncing = syncingWmsId === acc.id;
                  return (
                    <Fragment key={acc.id}>
                      <tr className="transition-colors hover:bg-[#F7F9FC]">
                        <td className="px-3 py-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedWmsIds((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))
                            }
                            aria-label={expanded ? "收起仓库列表" : "展开仓库列表"}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-800"
                          >
                            <ChevronRight
                              className={`h-4 w-4 transition-transform ${expanded ? "rotate-90" : ""}`}
                            />
                          </button>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#1F2329]">{acc.label}</span>
                            {acc.syncStatus === "warning" ? (
                              <StatusBadge label="接口限流" tone="amber" />
                            ) : (
                              <StatusBadge label="已同步" tone="emerald" />
                            )}
                          </div>
                          {acc.syncError && (
                            <div className="mt-1 flex items-center gap-1.5 text-[13px] text-amber-800">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                              {acc.syncError}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700">{acc.provider}</td>
                        <td className="px-3 py-2.5 font-medium text-slate-700 tabular-nums">{acc.currency}</td>
                        <td className="px-3 py-2.5 font-semibold text-[#1F2329] tabular-nums">
                          {acc.warehouses.length} 个仓
                        </td>
                        <td className="px-3 py-2.5 text-slate-500 tabular-nums">{acc.lastSyncedAt}</td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            disabled={isSyncing}
                            onClick={() => handleSyncWms(acc.id)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                          >
                            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-[#0754AD]" : ""}`} />
                            {isSyncing ? "同步中" : "立即同步"}
                          </button>
                        </td>
                      </tr>
                      {expanded && (
                        <tr className="bg-[#F7F9FC]/70">
                          <td />
                          <td colSpan={6} className="px-3 py-3">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              {acc.warehouses.map((wh) => (
                                <button
                                  key={wh.id}
                                  type="button"
                                  onClick={() =>
                                    setSelectedWarehouse((cur) => (cur === wh.code ? "all" : wh.code))
                                  }
                                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                                    selectedWarehouse === wh.code
                                      ? "border-[#0754AD] bg-[#EBF2FC]/60"
                                      : "border-slate-200/80 bg-white hover:border-slate-300"
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1F2329]">
                                      <CountryFlag code={wh.region} />
                                      <span className="truncate">{wh.name}</span>
                                    </div>
                                    <div className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                                      {wh.code} · {wh.warehouseType}
                                    </div>
                                  </div>
                                  <span className="shrink-0 text-[13px] font-semibold text-[#0754AD] tabular-nums">
                                    {wh.skuCount} SKU
                                  </span>
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {/* SKU 库存与补货主表 */}
      <SectionCard noPadding>
        <UnderlineTabs
          id="inventory-status-tabs"
          value={statusTab}
          onChange={(v) => setStatusTab(v as "all" | StockHealthStatus)}
          tabs={[
            { value: "all", label: "全部库存 SKU", count: tabCounts.all },
            { value: "critical", label: "断货预警", count: tabCounts.critical, highlight: true },
            { value: "low", label: "建议补货", count: tabCounts.low },
            { value: "healthy", label: "库存健康", count: tabCounts.healthy },
            { value: "overstock", label: "滞销积压", count: tabCounts.overstock },
          ]}
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onNotify(`已导出选中的 ${selectedIds.size} 个 SKU 补货备货清单 (CSV)`);
                    setSelectedIds(new Set());
                  }}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#E6F4F5] px-3 text-[13px] font-medium text-[#086B74] transition-colors hover:bg-[#D5ECEE]"
                >
                  <Download className="h-3.5 w-3.5" />
                  导出补货单 ({selectedIds.size})
                </button>
              )}
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="搜索 SKU、商品名称或条码"
              />
            </div>
          }
        />

        <div className="overflow-x-auto">
          {visibleSkus.length === 0 ? (
            <EmptyState
              title="没有符合条件的库存 SKU"
              description="当前仓库或状态筛选下暂无商品记录，请重置条件查看全部库存。"
              actionLabel="查看全部 SKU"
              onAction={() => {
                setSelectedShop("all");
                setSelectedWarehouse("all");
                setStatusTab("all");
                setSearchQuery("");
              }}
            />
          ) : (
            <table className="w-full min-w-[1040px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F7F9FC] text-[13px] font-semibold text-slate-600">
                  <th className="w-11 px-4 py-2.5">
                    <NiceCheckbox
                      checked={allVisibleSelected}
                      onCheckedChange={toggleSelectAll}
                      ariaLabel="全选当前 SKU"
                    />
                  </th>
                  <th className="px-3 py-2.5">商品 / SKU 与清关属性</th>
                  <th className="px-3 py-2.5">所属仓库与店铺</th>
                  <th className="px-3 py-2.5 text-right">可用 / 预留</th>
                  <th className="px-3 py-2.5 text-right">在途库存</th>
                  <th className="px-3 py-2.5 text-right">日均销量</th>
                  <th className="px-3 py-2.5">可售天数 (DOC)</th>
                  <th className="px-3 py-2.5">健康状态</th>
                  <th className="px-4 py-2.5 text-right">补货建议</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleSkus.map((item) => {
                  const meta = stockStatusMeta(item.status);
                  const coverBarPct = Math.min(100, Math.round((item.daysOfCover / 45) * 100));
                  const barColor =
                    item.status === "critical"
                      ? "bg-rose-500"
                      : item.status === "low"
                      ? "bg-amber-500"
                      : item.status === "overstock"
                      ? "bg-[#0754AD]"
                      : "bg-[#086B74]";

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-[#F7F9FC]">
                      <td className="px-4 py-3">
                        <NiceCheckbox
                          checked={selectedIds.has(item.id)}
                          onCheckedChange={(checked) => toggleSelectOne(item.id, checked)}
                          ariaLabel={`选择 ${item.sku}`}
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-start gap-3">
                          <ProductThumb kind={item.thumbKind} />
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => openRestockDrawer(item)}
                              className="line-clamp-1 cursor-pointer text-left text-[14px] font-semibold text-[#1F2329] transition-colors hover:text-[#0754AD]"
                            >
                              {item.title}
                            </button>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500 tabular-nums">
                              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-700">
                                {item.sku}
                              </code>
                              <span>{item.weightText}</span>
                              <span>·</span>
                              <span>申报 ${item.declaredValueUsd.toFixed(1)}</span>
                              {item.isBattery && <StatusBadge label="带电" tone="blue" />}
                              {item.isHazmat && <StatusBadge label="敏感品" tone="amber" />}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-[#1F2329]">{item.warehouseName}</div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-slate-500">
                          <CountryFlag code={item.region} />
                          <span>{item.shopName}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        <div className="text-[14px] font-semibold text-[#1F2329]">
                          {item.availableQty.toLocaleString()}
                        </div>
                        <div className="text-[13px] text-slate-500">预留 {item.reservedQty}</div>
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-slate-700 tabular-nums">
                        {item.inTransitQty > 0 ? `+${item.inTransitQty.toLocaleString()}` : "-"}
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-[#1F2329] tabular-nums">
                        {item.dailySalesAvg} 件/天
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[14px] font-semibold ${
                              item.status === "critical"
                                ? "text-rose-700"
                                : item.status === "low"
                                ? "text-amber-700"
                                : "text-[#1F2329]"
                            }`}
                          >
                            {item.daysOfCover.toFixed(1)} 天
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${coverBarPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openRestockDrawer(item)}
                          className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                            item.recommendedRestockQty > 0
                              ? "bg-[#EBF2FC] text-[#0754AD] hover:bg-[#DCE9FB]"
                              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {item.recommendedRestockQty > 0
                            ? `补 ${item.recommendedRestockQty} 件`
                            : "查看诊断"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </SectionCard>

      {/* 补货建议与采购核算弹窗 */}
      <SimpleModal
        open={Boolean(activeRestockSku)}
        onOpenChange={(open) => {
          if (!open) setRestockSkuId(null);
        }}
        title={activeRestockSku ? `补货建议 · ${activeRestockSku.sku}` : "补货建议"}
        subtitle={
          activeRestockSku
            ? `${activeRestockSku.warehouseName} (${activeRestockSku.warehouseCode}) · ${activeRestockSku.shopName}`
            : undefined
        }
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRestockSkuId(null)}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              关闭
            </button>
            <button
              type="button"
              onClick={handleConfirmRestock}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              生成补货采购单 ({draftQtyNum} 件)
            </button>
          </>
        }
      >
        {activeRestockSku && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5">
              <ProductThumb kind={activeRestockSku.thumbKind} />
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold text-[#1F2329]">{activeRestockSku.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-slate-500 tabular-nums">
                  <span>GTIN: {activeRestockSku.gtin}</span>
                  <span>·</span>
                  <span>HS: {activeRestockSku.hsCode}</span>
                  <span>·</span>
                  <span>{activeRestockSku.dimensionsText}</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#086B74]/20 bg-[#E6F4F5] p-3.5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#086B74]">
                <Sparkles className="h-4 w-4" />
                智能补货与风险研判
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#086B74]/90">
                {activeRestockSku.restockReason}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
                <div className="text-[13px] text-slate-500">当前可用</div>
                <div className="mt-0.5 text-[16px] font-semibold text-[#1F2329] tabular-nums">
                  {activeRestockSku.availableQty}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
                <div className="text-[13px] text-slate-500">在途库存</div>
                <div className="mt-0.5 text-[16px] font-semibold text-[#0754AD] tabular-nums">
                  {activeRestockSku.inTransitQty}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
                <div className="text-[13px] text-slate-500">可售天数</div>
                <div className="mt-0.5 text-[16px] font-semibold text-rose-700 tabular-nums">
                  {activeRestockSku.daysOfCover.toFixed(1)} 天
                </div>
              </div>
              <div className="rounded-lg border border-slate-200/80 bg-white p-2.5">
                <div className="text-[13px] text-slate-500">头程时效</div>
                <div className="mt-0.5 text-[16px] font-semibold text-[#1F2329] tabular-nums">
                  {activeRestockSku.leadTimeDays} 天
                </div>
              </div>
            </div>

            {(activeRestockSku.isBattery || activeRestockSku.isHazmat) && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[13px] text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <span className="font-semibold">特殊货品清关提示：</span>
                  {activeRestockSku.isBattery
                    ? "该 SKU 含内置锂电池，发货前需附带 MSDS 与 UN38.3 测试报告。"
                    : "该 SKU 属于敏感化工/液体品，请确认海外仓合规入库资质。"}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">
                  本次建议补货数量 (件)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="number"
                    min={50}
                    step={50}
                    value={draftQty}
                    onChange={(e) => setDraftQty(e.target.value)}
                    className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-[14px] font-medium text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
                  />
                  {[300, 600, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDraftQty(String(preset))}
                      className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-slate-200 bg-[#F7F9FC] px-2.5 text-[13px] font-medium text-slate-700 tabular-nums transition-colors hover:border-[#0754AD]/40 hover:bg-[#EBF2FC] hover:text-[#0754AD]"
                    >
                      {preset} 件
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1F2329]">
                  头程物流渠道方案
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {SHIPPING_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setShippingMode(mode.id)}
                      className={`flex cursor-pointer flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors ${
                        shippingMode === mode.id
                          ? "border-[#0754AD] bg-[#EBF2FC] text-[#0754AD]"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-[13px] font-semibold">{mode.label}</span>
                      <span className="mt-0.5 text-[13px] opacity-80 tabular-nums">
                        约 ${mode.freightPerUnit.toFixed(1)} / 件
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 text-[13px] tabular-nums">
                <div className="flex items-center justify-between py-1 text-slate-600">
                  <span>采购货值估算 ({draftQtyNum} x ${activeRestockSku.unitCostUsd.toFixed(2)})</span>
                  <span className="font-medium text-[#1F2329]">
                    ${estimatedGoodsCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 text-slate-600">
                  <span>预估头程运费 ({activeShipping.label})</span>
                  <span className="font-medium text-[#1F2329]">
                    ${estimatedFreightCost.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between border-t border-slate-200/80 pt-2 text-[14px] font-semibold text-[#1F2329]">
                  <span>预计到仓总成本 (USD)</span>
                  <span className="text-[#0754AD]">
                    ${(estimatedGoodsCost + estimatedFreightCost).toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </SimpleModal>
    </div>
  );
}
