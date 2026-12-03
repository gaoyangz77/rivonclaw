import { Fragment, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  KeyRound,
  Laptop,
  Plus,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Store,
  Trash2,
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
import { NiceSwitch, SegmentedTabs } from "../../components/ui/Controls";
import { CountryFlag } from "../../components/Visuals";
import {
  INITIAL_MANAGED_SHOPS,
  RUN_PROFILES,
  type ManagedShop,
  type ShopAuthStatus,
} from "./coreData";

type DrawerTabId = "overview" | "aiCustomerService" | "warehouseMapping" | "affiliateManagement";

const PLATFORM_APPS = [
  { id: "app_us_local", label: "TikTok Shop 美国本土店应用", region: "US" as const, desc: "支持美区本土企业与个人店 OAuth 授权" },
  { id: "app_us_cb", label: "TikTok Shop 美区跨境店应用", region: "US" as const, desc: "支持中国主体跨境美区店铺直连" },
  { id: "app_eu_uk", label: "TikTok Shop 欧洲 & 英国站点应用", region: "UK" as const, desc: "覆盖 UK / DE / FR / ES / IT 多站点" },
];

function authStatusMeta(status: ShopAuthStatus): { label: string; tone: "emerald" | "amber" | "neutral" } {
  if (status === "AUTHORIZED") return { label: "已授权", tone: "emerald" };
  if (status === "TOKEN_EXPIRED") return { label: "令牌过期", tone: "amber" };
  return { label: "未连接", tone: "neutral" };
}

function adsReadinessMeta(status: ManagedShop["adsReadiness"]["status"]): {
  label: string;
  tone: "emerald" | "amber" | "neutral";
  hint: string;
} {
  if (status === "READY") {
    return {
      label: "GMV Max 就绪",
      tone: "emerald",
      hint: "已绑定专属 GMV Max 广告账户，可直接同步消耗与 ROI。",
    };
  }
  if (status === "NO_GMV_MAX") {
    return {
      label: "缺少 GMV Max 授权",
      tone: "amber",
      hint: "已关联普通广告户，建议在广告管理页补齐 GMV Max 专属授权。",
    };
  }
  return {
    label: "未绑定广告户",
    tone: "neutral",
    hint: "尚未关联 TikTok Ads 广告账户，不影响客服与达人建联使用。",
  };
}

export function ShopsPageV2({ onNotify, onNavigate }: PageProps) {
  const [shops, setShops] = useState<ManagedShop[]>(INITIAL_MANAGED_SHOPS);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());
  const [draftAliases, setDraftAliases] = useState<Record<string, string>>({});

  // Detail Modal State (matches rivonclaw ShopDrawer centered wide modal)
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTabId>("overview");
  const [activeSectionId, setActiveSectionId] = useState<string>("shop-sec-info");

  // Connect Shop Modal State
  const [connectOpen, setConnectOpen] = useState<boolean>(false);
  const [selectedAppId, setSelectedAppId] = useState<string>(PLATFORM_APPS[0].id);
  const [oauthStep, setOauthStep] = useState<"choose" | "waiting">("choose");
  const [linkCopied, setLinkCopied] = useState<boolean>(false);

  // Disconnect Confirm Dialog
  const [confirmDisconnectId, setConfirmDisconnectId] = useState<string | null>(null);

  const selectedShop = useMemo(
    () => shops.find((s) => s.id === selectedShopId) ?? null,
    [shops, selectedShopId]
  );

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shops.filter((shop) => {
      if (regionFilter !== "all" && shop.region !== regionFilter) return false;
      if (!q) return true;
      return (
        shop.shopName.toLowerCase().includes(q) ||
        shop.alias.toLowerCase().includes(q) ||
        shop.regionLabel.toLowerCase().includes(q)
      );
    });
  }, [shops, searchQuery, regionFilter]);

  // Group shops by collectionKey (matching rivonclaw ShopTable collection grouping)
  const groupedShops = useMemo(() => {
    const map = new Map<string, ManagedShop[]>();
    for (const shop of filteredShops) {
      const list = map.get(shop.collectionKey) ?? [];
      list.push(shop);
      map.set(shop.collectionKey, list);
    }
    return Array.from(map.entries()).map(([key, list]) => ({
      key,
      label: list[0].collectionLabel ?? list[0].shopName,
      shops: list,
    }));
  }, [filteredShops]);

  const kpiStats = useMemo(() => {
    const authorized = shops.filter((s) => s.authStatus === "AUTHORIZED").length;
    const expired = shops.filter((s) => s.authStatus === "TOKEN_EXPIRED").length;
    const csEnabled = shops.filter((s) => s.services.csEnabled).length;
    const affEnabled = shops.filter((s) => s.services.affiliateEnabled).length;
    return { total: shops.length, authorized, expired, csEnabled, affEnabled };
  }, [shops]);

  function updateShop(shopId: string, updater: (prev: ManagedShop) => ManagedShop) {
    setShops((prev) => prev.map((s) => (s.id === shopId ? updater(s) : s)));
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      onNotify("已同步全部授权店铺的 Token 与服务状态");
    }, 360);
  }

  function openShopDrawer(shopId: string, initialTab: DrawerTabId = "overview") {
    setSelectedShopId(shopId);
    handleSelectDrawerTab(initialTab);
    setDrawerOpen(true);
  }

  function commitAlias(shop: ManagedShop) {
    const nextAlias = (draftAliases[shop.id] ?? shop.alias).trim();
    if (nextAlias === shop.alias) return;
    updateShop(shop.id, (prev) => ({ ...prev, alias: nextAlias }));
    onNotify(`已更新「${shop.shopName}」别名为：${nextAlias || "（已清空）"}`);
  }

  function handleReauthorize(shop: ManagedShop) {
    updateShop(shop.id, (prev) => ({
      ...prev,
      authStatus: "AUTHORIZED",
      csBalanceLabel: "标准版 · 剩 30 天",
      csBalanceTone: "emerald",
      accessTokenExpiresAt: "2027-01-15 18:00",
      refreshTokenExpiresAt: "2027-06-15 18:00",
    }));
    onNotify(`已完成「${shop.shopName}」重新授权，令牌有效期已更新`);
  }

  function handleDisconnectConfirm() {
    if (!confirmDisconnectId) return;
    const target = shops.find((s) => s.id === confirmDisconnectId);
    setShops((prev) => prev.filter((s) => s.id !== confirmDisconnectId));
    if (selectedShopId === confirmDisconnectId) {
      setDrawerOpen(false);
      setSelectedShopId(null);
    }
    setConfirmDisconnectId(null);
    if (target) onNotify(`已断开店铺「${target.shopName}」授权`);
  }

  function handleCompleteMockOAuth() {
    const app = PLATFORM_APPS.find((a) => a.id === selectedAppId) ?? PLATFORM_APPS[0];
    const nextNum = shops.length + 1;
    const newShop: ManagedShop = {
      id: `shop_new_${Date.now()}`,
      collectionKey: `new_${nextNum}`,
      shopName: app.region === "UK" ? `Velora Living UK ${nextNum}` : `Harbor Home US ${nextNum}`,
      alias: app.region === "UK" ? "英区新授权店" : "美区新授权店",
      platform: "TIKTOK_SHOP",
      region: app.region,
      regionLabel: app.region === "UK" ? "英国站 (UK)" : "美国站 (US)",
      authStatus: "AUTHORIZED",
      csBalanceLabel: "新手试用 · 剩 14 天",
      csBalanceTone: "teal",
      accessTokenExpiresAt: "2027-01-20 12:00",
      refreshTokenExpiresAt: "2027-06-20 12:00",
      todayOrders: 18,
      todayGmv: app.region === "UK" ? "£640" : "$820",
      adsReadiness: { status: "UNBOUND", advertiserAccounts: [] },
      services: { csEnabled: true, wmsEnabled: false, affiliateEnabled: false },
      csConfig: {
        runProfileId: "cs_specialist",
        deviceBound: true,
        deviceName: "当前 Mac 设备",
        unpaidReachoutEnabled: false,
        unpaidDelayMinutes: "15",
        unpaidHoldoutPercent: "5",
        reviewOptimizationEnabled: false,
        badReviewReachoutEnabled: false,
        badReviewStars: "3",
        escalationChannel: "feishu",
        escalationRecipient: "默认运营值班群",
        businessPrompt: "优先礼貌回复买家咨询，超额退款请升级人工处理。",
      },
      wmsConfig: { warehouses: [] },
      affiliateConfig: {
        runProfileId: "affiliate_operator",
        dailyOutreachLimit: 100,
        minExpectedSalesUnits: 8,
        sampleFollowUpEnabled: true,
        whatsappConnected: false,
        emailConnected: false,
        businessPrompt: "待补充达人建联说明。",
      },
    };
    setShops((prev) => [newShop, ...prev]);
    setConnectOpen(false);
    setOauthStep("choose");
    onNotify(`已成功授权新店铺「${newShop.shopName}」并获赠 14 天 AI 客服试用`);
  }

  const workspaceSections = useMemo(() => {
    if (!selectedShop) return [];
    if (drawerTab === "overview") {
      return [
        { id: "shop-sec-info", label: "店铺基础信息" },
        { id: "shop-sec-ads", label: "广告就绪状态" },
        { id: "shop-sec-tokens", label: "令牌有效期" },
        { id: "shop-sec-services", label: "自动化服务总开关" },
      ];
    }
    if (drawerTab === "aiCustomerService") {
      return [
        { id: "shop-sec-cs-device", label: "运行设备绑定" },
        { id: "shop-sec-cs-reachout", label: "催付与差评挽回" },
        { id: "shop-sec-cs-escalation", label: "人工升级路由" },
        { id: "shop-sec-cs-prompt", label: "客服业务指引" },
      ];
    }
    if (drawerTab === "warehouseMapping") {
      return [{ id: "shop-sec-wms-warehouses", label: "已映射海外仓" }];
    }
    return [
      { id: "shop-sec-aff-limits", label: "触达与风控阈值" },
      { id: "shop-sec-aff-followup", label: "样品履约与渠道" },
      { id: "shop-sec-aff-prompt", label: "达人建联策略" },
    ];
  }, [selectedShop, drawerTab]);

  function handleSelectDrawerTab(nextTab: DrawerTabId) {
    setDrawerTab(nextTab);
    if (nextTab === "overview") setActiveSectionId("shop-sec-info");
    else if (nextTab === "aiCustomerService") setActiveSectionId("shop-sec-cs-device");
    else if (nextTab === "warehouseMapping") setActiveSectionId("shop-sec-wms-warehouses");
    else setActiveSectionId("shop-sec-aff-limits");
  }

  function scrollToSection(sectionId: string) {
    setActiveSectionId(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const drawerTabs = useMemo(() => {
    if (!selectedShop) return [];
    const base: Array<{ value: DrawerTabId; label: string }> = [
      { value: "overview", label: "店铺总览" },
    ];
    if (selectedShop.services.csEnabled) {
      base.push({ value: "aiCustomerService", label: "AI 客服配置" });
    }
    if (selectedShop.services.wmsEnabled) {
      base.push({ value: "warehouseMapping", label: "仓库与库存映射" });
    }
    if (selectedShop.services.affiliateEnabled) {
      base.push({ value: "affiliateManagement", label: "达人建联配置" });
    }
    return base;
  }, [selectedShop]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <PageHeader
        title="店铺管理"
        subtitle="集中管理已授权的 TikTok Shop 店铺、运营别名、令牌状态与 AI 服务托管开关"
        actions={
          <>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>刷新状态</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOauthStep("choose");
                setLinkCopied(false);
                setConnectOpen(true);
              }}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
            >
              <Plus className="h-4 w-4" />
              <span>授权新店铺</span>
            </button>
          </>
        }
      />

      {/* Token Expiry Alert Banner */}
      {kpiStats.expired > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3">
          <div className="flex items-center gap-2.5 text-[13px] text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              检测到 <strong className="tabular-nums">{kpiStats.expired}</strong> 家店铺授权令牌已过期（Kova Living US），可能导致买家消息与库存同步中断。
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const expiredShop = shops.find((s) => s.authStatus === "TOKEN_EXPIRED");
              if (expiredShop) handleReauthorize(expiredShop);
            }}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-amber-600 px-3 text-[13px] font-medium text-white transition-colors hover:bg-amber-700"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>一键模拟续期授权</span>
          </button>
        </div>
      )}

      {/* KPI Summary Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatCard
          label="已授权店铺总数"
          value={`${kpiStats.total} 家`}
          delta="美 / 德 / 英"
          tone="blue"
          sublabel="支持跨站点统一聚合管理"
        />
        <KpiStatCard
          label="授权健康状态"
          value={`${kpiStats.authorized} / ${kpiStats.total}`}
          delta={kpiStats.expired > 0 ? `${kpiStats.expired} 家待续期` : "全部正常"}
          tone={kpiStats.expired > 0 ? "amber" : "emerald"}
          sublabel="OAuth 令牌到期前 7 天自动预警"
        />
        <KpiStatCard
          label="AI 客服已启用"
          value={`${kpiStats.csEnabled} 家`}
          delta="托管率 88.4%"
          tone="teal"
          sublabel="点击店铺行可配置催付与差评规则"
        />
        <KpiStatCard
          label="达人建联已启用"
          value={`${kpiStats.affEnabled} 家`}
          delta="日均触达 730+"
          tone="blue"
          sublabel="同步商品知识库与样品履约策略"
        />
      </div>

      {/* Main Shop Table */}
      <SectionCard
        title="授权店铺列表"
        subtitle="点击任意店铺行打开店铺配置弹窗；支持在表格内直接修改运营别名（回车保存）"
        noPadding
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="搜索店铺名、别名或站点"
              className="w-[220px]"
            />
            <SegmentedTabs
              id="shops-region-filter"
              value={regionFilter}
              onChange={setRegionFilter}
              options={[
                { value: "all", label: "全部", count: shops.length },
                { value: "US", label: "美国", count: shops.filter((s) => s.region === "US").length },
                { value: "DE", label: "德国", count: shops.filter((s) => s.region === "DE").length },
                { value: "UK", label: "英国", count: shops.filter((s) => s.region === "UK").length },
              ]}
            />
          </div>
        }
      >
        {groupedShops.length === 0 ? (
          <EmptyState
            icon={<Store className="h-5 w-5" />}
            title="未找到匹配的授权店铺"
            description="尝试清空搜索关键词或切换站点筛选。"
            actionLabel="重置筛选"
            onAction={() => {
              setSearchQuery("");
              setRegionFilter("all");
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F8FAFC] text-[13px] font-semibold text-slate-600">
                  <th className="px-4 py-3">店铺名称</th>
                  <th className="px-4 py-3">运营别名</th>
                  <th className="px-4 py-3">站点</th>
                  <th className="px-4 py-3">授权状态</th>
                  <th className="px-4 py-3">AI 服务与权益</th>
                  <th className="px-4 py-3">今日成交</th>
                  <th className="px-4 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groupedShops.map((group) => {
                  const isCollection = group.shops.length > 1;
                  const isExpanded = Boolean(searchQuery.trim()) || !collapsedGroups.has(group.key);
                  const authCount = group.shops.filter((s) => s.authStatus === "AUTHORIZED").length;
                  const csCount = group.shops.filter((s) => s.services.csEnabled).length;
                  return (
                    <Fragment key={group.key}>
                      {isCollection && (
                        <tr className="bg-[#F7F9FC]/90">
                          <td className="px-4 py-2.5" colSpan={2}>
                            <button
                              type="button"
                              onClick={() =>
                                setCollapsedGroups((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(group.key)) next.delete(group.key);
                                  else next.add(group.key);
                                  return next;
                                })
                              }
                              className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[#1F2329]"
                            >
                              <ChevronRight
                                className={`h-4 w-4 text-slate-400 transition-transform ${
                                  isExpanded ? "rotate-90" : "rotate-0"
                                }`}
                              />
                              <span>{group.label}</span>
                              <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[13px] font-medium text-slate-600 tabular-nums">
                                {group.shops.length} 家店铺
                              </span>
                            </button>
                          </td>
                          <td className="px-4 py-2.5 text-slate-500">
                            {Array.from(new Set(group.shops.map((s) => s.region))).join(", ")}
                          </td>
                          <td className="px-4 py-2.5">
                            <StatusBadge
                              label={`${authCount}/${group.shops.length} 已授权`}
                              tone={authCount === group.shops.length ? "emerald" : "amber"}
                            />
                          </td>
                          <td className="px-4 py-2.5">
                            <StatusBadge
                              label={`${csCount}/${group.shops.length} 客服已启用`}
                              tone="teal"
                            />
                          </td>
                          <td className="px-4 py-2.5 text-slate-400">品牌聚合组</td>
                          <td className="px-4 py-2.5" />
                        </tr>
                      )}

                      {(!isCollection || isExpanded) &&
                        group.shops.map((shop) => {
                          const authInfo = authStatusMeta(shop.authStatus);
                          return (
                            <tr
                              key={shop.id}
                              onClick={() => openShopDrawer(shop.id)}
                              className="cursor-pointer transition-colors hover:bg-[#F7FAFF]"
                            >
                              <td className={`px-4 py-3 ${isCollection ? "pl-10" : ""}`}>
                                <div className="font-semibold text-[#1F2329]">{shop.shopName}</div>
                                <div className="mt-0.5 text-[13px] text-slate-500">
                                  TikTok Shop · {shop.adsReadiness.status === "READY" ? "GMV Max 就绪" : "广告待完善"}
                                </div>
                              </td>
                              <td
                                className="px-4 py-3"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  value={draftAliases[shop.id] ?? shop.alias}
                                  placeholder="填写便于辨识的别名"
                                  onChange={(e) =>
                                    setDraftAliases((prev) => ({
                                      ...prev,
                                      [shop.id]: e.target.value,
                                    }))
                                  }
                                  onBlur={() => commitAlias(shop)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") e.currentTarget.blur();
                                  }}
                                  className="h-8 w-[168px] rounded-md border border-transparent bg-slate-50 px-2.5 text-[13px] text-[#1F2329] transition-colors hover:border-slate-200 focus:border-[#0754AD] focus:bg-white focus:outline-none"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <div className="inline-flex items-center gap-2 text-slate-700">
                                  <CountryFlag code={shop.region} />
                                  <span>{shop.regionLabel}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <StatusBadge label={authInfo.label} tone={authInfo.tone} />
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <StatusBadge
                                    label={shop.csBalanceLabel}
                                    tone={shop.csBalanceTone}
                                  />
                                  {shop.services.affiliateEnabled && (
                                    <StatusBadge label="达人托管" tone="blue" />
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3 tabular-nums">
                                <div className="font-semibold text-[#1F2329]">{shop.todayGmv}</div>
                                <div className="text-[13px] text-slate-500">
                                  {shop.todayOrders} 单
                                </div>
                              </td>
                              <td
                                className="px-4 py-3 text-right"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="inline-flex items-center gap-1.5">
                                  {shop.authStatus === "TOKEN_EXPIRED" ? (
                                    <button
                                      type="button"
                                      onClick={() => handleReauthorize(shop)}
                                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0754AD] px-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#064794]"
                                    >
                                      <KeyRound className="h-3.5 w-3.5" />
                                      <span>重新授权</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => openShopDrawer(shop.id)}
                                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                    >
                                      <Settings2 className="h-3.5 w-3.5 text-slate-500" />
                                      <span>配置</span>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDisconnectId(shop.id)}
                                    title="断开连接"
                                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Quick Navigation Strip */}
      <SectionCard title="多店业务快捷入口" subtitle="授权店铺数据已自动同步至以下运营模块">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "店铺绩效与 SPS 分析",
              desc: "查看各站点 OTDR、差评率、GMV 与热销 SKU 拆解",
              path: "/commerce/shop-analytics",
            },
            {
              title: "AI 客服统一会话台",
              desc: "处理多店越界升级、催付挽单与中英双语对话",
              path: "/commerce/customer-service/conversations",
            },
            {
              title: "达人联盟与定向建联",
              desc: "自动筛选垂类达人、审批申样并追踪视频出单",
              path: "/commerce/affiliate/campaigns",
            },
            {
              title: "商品知识库中心",
              desc: "维护卖点、尺码与合规禁语，双端实时生效",
              path: "/commerce/product-knowledge",
            },
          ].map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => onNavigate(item.path)}
              className="flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 text-left transition-colors hover:border-[#0754AD]/40 hover:bg-[#F4F8FF]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-[#1F2329]">{item.title}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0754AD]" />
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </SectionCard>

      {/* Shop Detail Modal (1:1 centered wide-modal layout matching rivonclaw ShopDrawer.tsx) */}
      <SimpleModal
        open={drawerOpen && selectedShop !== null}
        onOpenChange={(open) => setDrawerOpen(open)}
        title={selectedShop ? `${selectedShop.alias || selectedShop.shopName}` : "店铺配置"}
        subtitle={
          selectedShop ? `${selectedShop.shopName} · ${selectedShop.regionLabel}` : undefined
        }
        size="2xl"
        noBodyPadding
        headerSlot={
          selectedShop && (
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                label={authStatusMeta(selectedShop.authStatus).label}
                tone={authStatusMeta(selectedShop.authStatus).tone}
              />
              <StatusBadge
                label={selectedShop.csBalanceLabel}
                tone={selectedShop.csBalanceTone}
              />
            </div>
          )
        }
        footer={
          selectedShop && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onNavigate("/commerce/shop-analytics");
                  }}
                  className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>查看店铺分析</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onNavigate("/commerce/ads");
                  }}
                  className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>广告管理</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
              >
                完成
              </button>
            </div>
          )
        }
      >
        {selectedShop && (
          <div className="flex flex-col">
            <div className="sticky top-0 z-10 bg-white">
              <UnderlineTabs
                id="shop-modal-tabs"
                tabs={drawerTabs}
                value={drawerTab}
                onChange={(val) => handleSelectDrawerTab(val as DrawerTabId)}
                className="px-5"
              />
            </div>

            <div className="grid grid-cols-1 items-start gap-5 p-5 md:grid-cols-[196px_minmax(0,1fr)]">
              {/* Left Sticky Workspace Anchor Menu (mirrors shop-workspace-side-menu) */}
              <aside className="space-y-1 rounded-xl border border-slate-200/80 bg-[#F7F9FC] p-2 md:sticky md:top-14">
                {workspaceSections.map((sec) => {
                  const isActive = activeSectionId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className={`relative flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                        isActive
                          ? "border border-[#0754AD]/25 bg-white font-semibold text-[#0754AD] shadow-2xs"
                          : "border border-transparent font-medium text-slate-600 hover:bg-white/80 hover:text-slate-900"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-[#0754AD]" />
                      )}
                      <span className="truncate">{sec.label}</span>
                    </button>
                  );
                })}
              </aside>

              {/* Right Main Config Column */}
              <div className="min-w-0">
                {/* Tab 1: Overview */}
                {drawerTab === "overview" && (
                  <div className="space-y-4">
                    <section
                      id="shop-sec-info"
                      className="scroll-mt-14 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4"
                    >
                      <h3 className="text-[14px] font-semibold text-[#1F2329]">店铺基础信息</h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-2">
                        <div className="flex justify-between gap-2 border-b border-slate-200/70 pb-2">
                          <span className="text-slate-500">平台原始店名</span>
                          <span className="font-medium text-[#1F2329]">{selectedShop.shopName}</span>
                        </div>
                        <div className="flex justify-between gap-2 border-b border-slate-200/70 pb-2">
                          <span className="text-slate-500">运营别名</span>
                          <span className="font-medium text-[#1F2329]">{selectedShop.alias || "未设置"}</span>
                        </div>
                        <div className="flex justify-between gap-2 border-b border-slate-200/70 pb-2">
                          <span className="text-slate-500">站点区域</span>
                          <span className="font-medium text-[#1F2329]">{selectedShop.regionLabel}</span>
                        </div>
                        <div className="flex justify-between gap-2 border-b border-slate-200/70 pb-2">
                          <span className="text-slate-500">所属平台</span>
                          <span className="font-medium text-[#1F2329]">TikTok Shop</span>
                        </div>
                      </div>
                    </section>

                    {/* Ads Readiness */}
                    {(() => {
                      const ads = adsReadinessMeta(selectedShop.adsReadiness.status);
                      return (
                        <section
                          id="shop-sec-ads"
                          className="scroll-mt-14 rounded-xl border border-slate-200/80 bg-white p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-[14px] font-semibold text-[#1F2329]">广告就绪状态</h3>
                            <StatusBadge label={ads.label} tone={ads.tone} />
                          </div>
                          <p className="mt-1.5 text-[13px] text-slate-500">{ads.hint}</p>
                          {selectedShop.adsReadiness.advertiserAccounts.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {selectedShop.adsReadiness.advertiserAccounts.map((acc) => (
                                <span
                                  key={acc.id}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[13px] text-slate-700"
                                >
                                  <span className="font-medium">{acc.name}</span>
                                  <span className="text-slate-400 tabular-nums">{acc.id}</span>
                                </span>
                              ))}
                            </div>
                          )}
                          {selectedShop.adsReadiness.gmvMaxAccount && (
                            <div className="mt-2.5 rounded-lg bg-[#F4F8FF] px-3 py-2 text-[13px] text-[#0754AD]">
                              当前专属 GMV Max 账户：{selectedShop.adsReadiness.gmvMaxAccount}
                            </div>
                          )}
                        </section>
                      );
                    })()}

                    {/* Token Expiry */}
                    <section
                      id="shop-sec-tokens"
                      className="scroll-mt-14 rounded-xl border border-slate-200/80 bg-white p-4"
                    >
                      <h3 className="text-[14px] font-semibold text-[#1F2329]">OAuth 令牌有效期</h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-2">
                        <div className="flex justify-between gap-2 rounded-lg border border-slate-100 bg-[#F8FAFC] px-3 py-2">
                          <span className="text-slate-500">Access Token 过期</span>
                          <span className="font-medium text-[#1F2329] tabular-nums">
                            {selectedShop.accessTokenExpiresAt}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2 rounded-lg border border-slate-100 bg-[#F8FAFC] px-3 py-2">
                          <span className="text-slate-500">Refresh Token 过期</span>
                          <span className="font-medium text-[#1F2329] tabular-nums">
                            {selectedShop.refreshTokenExpiresAt}
                          </span>
                        </div>
                      </div>
                    </section>

                    {/* Services Master Switches */}
                    <section id="shop-sec-services" className="scroll-mt-14 space-y-2.5">
                      <h3 className="text-[14px] font-semibold text-[#1F2329]">店铺自动化服务总开关</h3>

                      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-3.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#1F2329]">AI 客服自动托管</span>
                            <StatusBadge
                              label={selectedShop.services.csEnabled ? "已开启" : "未开启"}
                              tone={selectedShop.services.csEnabled ? "teal" : "neutral"}
                            />
                          </div>
                          <p className="mt-0.5 text-[13px] text-slate-500">
                            自动回复售前尺码物流咨询，触发退款红线或差评时立即升级人工。
                          </p>
                        </div>
                        <NiceSwitch
                          checked={selectedShop.services.csEnabled}
                          label={selectedShop.services.csEnabled ? "开启" : "关闭"}
                          onCheckedChange={(checked) => {
                            updateShop(selectedShop.id, (prev) => ({
                              ...prev,
                              services: { ...prev.services, csEnabled: checked },
                            }));
                            onNotify(
                              checked
                                ? `已开启「${selectedShop.shopName}」AI 客服托管`
                                : `已关闭「${selectedShop.shopName}」AI 客服托管`
                            );
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-3.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#1F2329]">WMS 仓库与库存同步</span>
                            <StatusBadge
                              label={selectedShop.services.wmsEnabled ? "已开启" : "未开启"}
                              tone={selectedShop.services.wmsEnabled ? "blue" : "neutral"}
                            />
                          </div>
                          <p className="mt-0.5 text-[13px] text-slate-500">
                            同步多海外仓可售库存，提前 14 天预警断货风险并联动达人寄样配额。
                          </p>
                        </div>
                        <NiceSwitch
                          checked={selectedShop.services.wmsEnabled}
                          label={selectedShop.services.wmsEnabled ? "开启" : "关闭"}
                          onCheckedChange={(checked) => {
                            updateShop(selectedShop.id, (prev) => ({
                              ...prev,
                              services: { ...prev.services, wmsEnabled: checked },
                            }));
                            onNotify(
                              checked
                                ? `已开启「${selectedShop.shopName}」WMS 库存同步`
                                : `已关闭「${selectedShop.shopName}」WMS 库存同步`
                            );
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-3.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-semibold text-[#1F2329]">达人建联与样品管理</span>
                            <StatusBadge
                              label={selectedShop.services.affiliateEnabled ? "已开启" : "未开启"}
                              tone={selectedShop.services.affiliateEnabled ? "blue" : "neutral"}
                            />
                          </div>
                          <p className="mt-0.5 text-[13px] text-slate-500">
                            自动邀约垂类达人、审核免费样品并跟进出片与带货转化数据。
                          </p>
                        </div>
                        <NiceSwitch
                          checked={selectedShop.services.affiliateEnabled}
                          label={selectedShop.services.affiliateEnabled ? "开启" : "关闭"}
                          onCheckedChange={(checked) => {
                            updateShop(selectedShop.id, (prev) => ({
                              ...prev,
                              services: { ...prev.services, affiliateEnabled: checked },
                            }));
                            onNotify(
                              checked
                                ? `已开启「${selectedShop.shopName}」达人建联服务`
                                : `已关闭「${selectedShop.shopName}」达人建联服务`
                            );
                          }}
                        />
                      </div>
                    </section>
                  </div>
                )}

                {/* Tab 2: AI Customer Service Config */}
                {drawerTab === "aiCustomerService" && (
                  <div className="space-y-4">
                    <section
                      id="shop-sec-cs-device"
                      className="scroll-mt-14 flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4"
                    >
                      <div className="flex items-center gap-2.5">
                        <Laptop className="h-4.5 w-4.5 text-[#0754AD]" />
                        <div>
                          <div className="text-[14px] font-semibold text-[#1F2329]">运行设备绑定</div>
                          <div className="text-[13px] text-slate-500">
                            当前绑定：{selectedShop.csConfig.deviceName}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          updateShop(selectedShop.id, (prev) => ({
                            ...prev,
                            csConfig: {
                              ...prev.csConfig,
                              deviceBound: !prev.csConfig.deviceBound,
                              deviceName: prev.csConfig.deviceBound ? "未绑定设备" : "MacBook Pro (当前设备)",
                            },
                          }));
                          onNotify("已更新店铺客服运行设备绑定状态");
                        }}
                        className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {selectedShop.csConfig.deviceBound ? "解绑设备" : "绑定当前设备"}
                      </button>
                    </section>

                    <section
                      id="shop-sec-cs-reachout"
                      className="scroll-mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2"
                    >
                      <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-[#1F2329]">未付款订单催付</span>
                          <NiceSwitch
                            checked={selectedShop.csConfig.unpaidReachoutEnabled}
                            label={selectedShop.csConfig.unpaidReachoutEnabled ? "已启" : "关闭"}
                            onCheckedChange={(checked) =>
                              updateShop(selectedShop.id, (prev) => ({
                                ...prev,
                                csConfig: { ...prev.csConfig, unpaidReachoutEnabled: checked },
                              }))
                            }
                          />
                        </div>
                        <p className="mt-1.5 text-[13px] text-slate-500 tabular-nums">
                          延迟 {selectedShop.csConfig.unpaidDelayMinutes} 分钟发送首轮提醒 · 实验对照组{" "}
                          {selectedShop.csConfig.unpaidHoldoutPercent}%
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-[#1F2329]">差评主动挽回</span>
                          <NiceSwitch
                            checked={selectedShop.csConfig.badReviewReachoutEnabled}
                            label={selectedShop.csConfig.badReviewReachoutEnabled ? "已启" : "关闭"}
                            onCheckedChange={(checked) =>
                              updateShop(selectedShop.id, (prev) => ({
                                ...prev,
                                csConfig: { ...prev.csConfig, badReviewReachoutEnabled: checked },
                              }))
                            }
                          />
                        </div>
                        <p className="mt-1.5 text-[13px] text-slate-500">
                          自动触达 {selectedShop.csConfig.badReviewStars} 星及以下评价买家并提供关怀方案
                        </p>
                      </div>
                    </section>

                    <section
                      id="shop-sec-cs-escalation"
                      className="scroll-mt-14 rounded-xl border border-slate-200/80 bg-white p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-[14px] font-semibold text-[#1F2329]">人工升级通知路由</h4>
                        <StatusBadge
                          label={`${selectedShop.csConfig.escalationChannel === "feishu" ? "飞书" : "企微"} · ${selectedShop.csConfig.escalationRecipient}`}
                          tone="blue"
                        />
                      </div>
                      <p className="mt-1 text-[13px] text-slate-500">
                        超出自动权限的退款、物流丢件或买家情绪激动会话将秒级推送至指定值班群。
                      </p>
                    </section>

                    <section
                      id="shop-sec-cs-prompt"
                      className="scroll-mt-14 rounded-xl border border-slate-200/80 bg-white p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="shop-cs-prompt"
                          className="text-[14px] font-semibold text-[#1F2329]"
                        >
                          店铺专属客服业务指引 (Business Prompt)
                        </label>
                        <span className="text-[13px] text-slate-400">
                          运行模式：{RUN_PROFILES.find((p) => p.id === selectedShop.csConfig.runProfileId)?.label}
                        </span>
                      </div>
                      <textarea
                        id="shop-cs-prompt"
                        rows={4}
                        value={selectedShop.csConfig.businessPrompt}
                        onChange={(e) =>
                          updateShop(selectedShop.id, (prev) => ({
                            ...prev,
                            csConfig: { ...prev.csConfig, businessPrompt: e.target.value },
                          }))
                        }
                        className="mt-2.5 w-full rounded-lg border border-slate-200 p-3 text-[13px] leading-relaxed text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                      />
                      <div className="mt-2.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onNotify(`已保存「${selectedShop.shopName}」AI 客服业务指引`)}
                          className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#086B74] px-3.5 text-[13px] font-medium text-white hover:bg-[#075860]"
                        >
                          保存客服配置
                        </button>
                      </div>
                    </section>
                  </div>
                )}

                {/* Tab 3: Warehouse Mapping */}
                {drawerTab === "warehouseMapping" && (
                  <section id="shop-sec-wms-warehouses" className="scroll-mt-14 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[14px] font-semibold text-[#1F2329]">已映射海外仓与 FBT 仓</h4>
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          onNavigate("/commerce/inventory");
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-[#0754AD] hover:underline"
                      >
                        <span>前往库存管理</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {selectedShop.wmsConfig.warehouses.length === 0 ? (
                      <EmptyState
                        icon={<Warehouse className="h-5 w-5" />}
                        title="暂未同步到仓库信息"
                        description="请确认该店铺已在 TikTok Seller Center 配置有效发货仓。"
                      />
                    ) : (
                      <div className="space-y-2.5">
                        {selectedShop.wmsConfig.warehouses.map((wh) => (
                          <div
                            key={wh.code}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[14px] font-semibold text-[#1F2329]">{wh.name}</span>
                                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[13px] text-slate-600">
                                  {wh.code}
                                </code>
                              </div>
                              <div className="mt-0.5 text-[13px] text-slate-500 tabular-nums">
                                地区：{wh.region} · 已同步 {wh.syncedSkus} 个 SKU
                              </div>
                            </div>
                            <StatusBadge
                              label={wh.status}
                              tone={wh.status.includes("预警") ? "amber" : "emerald"}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {/* Tab 4: Affiliate Management Config */}
                {drawerTab === "affiliateManagement" && (
                  <div className="space-y-4">
                    <section
                      id="shop-sec-aff-limits"
                      className="scroll-mt-14 grid grid-cols-1 gap-3 sm:grid-cols-2"
                    >
                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
                        <label
                          htmlFor="aff-daily-limit"
                          className="text-[13px] font-medium text-slate-600"
                        >
                          每日达人触达上限（人/天）
                        </label>
                        <input
                          id="aff-daily-limit"
                          type="number"
                          value={selectedShop.affiliateConfig.dailyOutreachLimit}
                          onChange={(e) =>
                            updateShop(selectedShop.id, (prev) => ({
                              ...prev,
                              affiliateConfig: {
                                ...prev.affiliateConfig,
                                dailyOutreachLimit: Number(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[14px] font-semibold text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
                        />
                      </div>

                      <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
                        <label
                          htmlFor="aff-min-units"
                          className="text-[13px] font-medium text-slate-600"
                        >
                          AI 自动放样最小预估出单（件）
                        </label>
                        <input
                          id="aff-min-units"
                          type="number"
                          value={selectedShop.affiliateConfig.minExpectedSalesUnits}
                          onChange={(e) =>
                            updateShop(selectedShop.id, (prev) => ({
                              ...prev,
                              affiliateConfig: {
                                ...prev.affiliateConfig,
                                minExpectedSalesUnits: Number(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[14px] font-semibold text-[#1F2329] tabular-nums focus:border-[#0754AD] focus:outline-none"
                        />
                      </div>
                    </section>

                    <section id="shop-sec-aff-followup" className="scroll-mt-14 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5">
                        <div>
                          <div className="text-[14px] font-semibold text-[#1F2329]">样品签收后自动催片跟进</div>
                          <div className="text-[13px] text-slate-500">
                            签收 5 天未发视频自动通过站内信 + WhatsApp / 邮件发送温和提醒
                          </div>
                        </div>
                        <NiceSwitch
                          checked={selectedShop.affiliateConfig.sampleFollowUpEnabled}
                          label={selectedShop.affiliateConfig.sampleFollowUpEnabled ? "开启" : "关闭"}
                          onCheckedChange={(checked) =>
                            updateShop(selectedShop.id, (prev) => ({
                              ...prev,
                              affiliateConfig: { ...prev.affiliateConfig, sampleFollowUpEnabled: checked },
                            }))
                          }
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          label={selectedShop.affiliateConfig.whatsappConnected ? "WhatsApp 已连接" : "WhatsApp 未绑定"}
                          tone={selectedShop.affiliateConfig.whatsappConnected ? "emerald" : "neutral"}
                        />
                        <StatusBadge
                          label={selectedShop.affiliateConfig.emailConnected ? "Outlook 邮件已连接" : "邮件未绑定"}
                          tone={selectedShop.affiliateConfig.emailConnected ? "blue" : "neutral"}
                        />
                      </div>
                    </section>

                    <section
                      id="shop-sec-aff-prompt"
                      className="scroll-mt-14 rounded-xl border border-slate-200/80 bg-white p-4"
                    >
                      <label
                        htmlFor="shop-aff-prompt"
                        className="text-[14px] font-semibold text-[#1F2329]"
                      >
                        达人建联策略与佣金指引
                      </label>
                      <textarea
                        id="shop-aff-prompt"
                        rows={4}
                        value={selectedShop.affiliateConfig.businessPrompt}
                        onChange={(e) =>
                          updateShop(selectedShop.id, (prev) => ({
                            ...prev,
                            affiliateConfig: { ...prev.affiliateConfig, businessPrompt: e.target.value },
                          }))
                        }
                        className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-[13px] leading-relaxed text-[#1F2329] focus:border-[#0754AD] focus:outline-none"
                      />
                      <div className="mt-2.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onNotify(`已保存「${selectedShop.shopName}」达人建联策略`)}
                          className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-[#0754AD] px-3.5 text-[13px] font-medium text-white hover:bg-[#064794]"
                        >
                          保存达人配置
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </SimpleModal>

      {/* Connect New Shop OAuth Modal */}
      <Dialog.Root open={connectOpen} onOpenChange={setConnectOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[520px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
                  授权连接 TikTok Shop 店铺
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-[13px] text-slate-500">
                  通过官方 Partner OAuth 安全授权，不读取店铺主账号密码
                </Dialog.Description>
              </div>
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#086B74]" />
            </div>

            {oauthStep === "choose" ? (
              <div className="mt-4 space-y-2.5">
                {PLATFORM_APPS.map((app) => {
                  const active = selectedAppId === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setSelectedAppId(app.id)}
                      className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? "border-[#0754AD] bg-[#F4F8FF]"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <CountryFlag code={app.region} />
                        <div>
                          <div className="text-[14px] font-semibold text-[#1F2329]">{app.label}</div>
                          <div className="mt-0.5 text-[13px] text-slate-500">{app.desc}</div>
                        </div>
                      </div>
                      {active && <Check className="h-4 w-4 shrink-0 text-[#0754AD]" />}
                    </button>
                  );
                })}

                <div className="mt-5 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setConnectOpen(false)}
                    className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={() => setOauthStep("waiting")}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0754AD] px-4 text-[13px] font-medium text-white hover:bg-[#064794]"
                  >
                    <span>生成官方授权链接</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                <div className="rounded-xl border border-[#0754AD]/25 bg-[#F4F8FF] p-3.5 text-[13px] text-slate-700">
                  <div className="font-semibold text-[#0754AD]">请在常用指纹浏览器或主账号环境中打开下方链接：</div>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="flex-1 truncate rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[13px] text-slate-700">
                      https://services.tiktokshop.com/open/authorize?service_id=tkjiang_v2_98142
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        setLinkCopied(true);
                        onNotify("已复制官方 OAuth 授权链接");
                      }}
                      className="inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {linkCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{linkCopied ? "已复制" : "复制"}</span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOauthStep("choose")}
                    className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    返回上一步
                  </button>
                  <button
                    type="button"
                    onClick={handleCompleteMockOAuth}
                    className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#086B74] px-4 text-[13px] font-medium text-white hover:bg-[#075860]"
                  >
                    <Check className="h-4 w-4" />
                    <span>模拟完成授权回调</span>
                  </button>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Confirm Disconnect Dialog */}
      <Dialog.Root
        open={confirmDisconnectId !== null}
        onOpenChange={(o) => !o && setConfirmDisconnectId(null)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[420px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl focus:outline-none">
            <Dialog.Title className="text-[16px] font-semibold text-[#1F2329]">
              确认断开该店铺授权？
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
              断开后将停止同步该店铺的订单、客服消息与库存数据，历史分析记录仍会保留，后续可随时重新授权恢复。
            </Dialog.Description>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDisconnectId(null)}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleDisconnectConfirm}
                className="inline-flex h-8.5 cursor-pointer items-center rounded-lg bg-rose-600 px-3.5 text-[13px] font-medium text-white hover:bg-rose-700"
              >
                确认断开
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
