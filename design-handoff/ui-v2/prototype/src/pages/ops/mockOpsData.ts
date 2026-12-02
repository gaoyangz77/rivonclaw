import type { CountryCode, ProductThumbKind } from "../../data/mockWorkspace";

// ============================================================================
// 1. 广告管理 (AdsManagementV2) Mock Data
// ============================================================================

export type AdCampaignType = "GMV Max" | "商品卡直投" | "短视频引流" | "直播推广";
export type AdCampaignStatus = "active" | "paused" | "learning" | "budget_limited";

export interface AdCampaignItem {
  id: string;
  name: string;
  shopName: string;
  region: CountryCode;
  advertiserId: string;
  advertiserName: string;
  type: AdCampaignType;
  status: AdCampaignStatus;
  enabled: boolean;
  dailyBudget: number;
  spend: number;
  gmv: number;
  roas: number;
  targetRoas: number;
  cpa: number;
  orders: number;
  impressions: number;
  ctr: number;
  attributionWindow: "7天点击" | "1天浏览 + 7天点击" | "1天点击";
  aiSuggestion: string;
  updatedAt: string;
}

export interface AdDailyMetric {
  date: string;
  spend: number;
  gmv: number;
  roas: number;
  cpa: number;
}

export interface AdAdvertiserAccount {
  id: string;
  advertiserId: string;
  advertiserName: string;
  role: "主投放账户" | "GMV Max 专属账户" | "代理子账户";
  currency: "USD" | "GBP" | "EUR";
  authStatus: "AUTHORIZED" | "TOKEN_EXPIRED";
  syncHealth: "HEALTHY" | "PERMISSION_DENIED" | "FAILED";
  syncNote?: string;
  tokenExpiresAt: string;
  boundShops: string[];
  gmvMaxReady: boolean;
}

export interface ShopAdsCoverageItem {
  id: string;
  shopName: string;
  platformShopId: string;
  region: CountryCode;
  coverageStatus: "connected" | "partial" | "needs_link";
  advertiserName: string;
  advertiserId: string;
  gmvMaxStatus: "已独占授权" | "可开通" | "未绑定";
  lastSyncAt: string;
}

export const INITIAL_AD_CAMPAIGNS: AdCampaignItem[] = [
  {
    id: "cmp-01",
    name: "US-秋季旋转收纳架 GMV Max 主力计划",
    shopName: "Brightloom US",
    region: "US",
    advertiserId: "7391028491024",
    advertiserName: "Brightloom US Direct Ads",
    type: "GMV Max",
    status: "active",
    enabled: true,
    dailyBudget: 1200,
    spend: 1086.4,
    gmv: 4671.5,
    roas: 4.3,
    targetRoas: 3.8,
    cpa: 9.88,
    orders: 110,
    impressions: 248900,
    ctr: 2.84,
    attributionWindow: "1天浏览 + 7天点击",
    aiSuggestion: "近 3 日 ROAS 稳定高于目标值 13.2%，建议将日预算提升至 $1,450 放大放量窗口。",
    updatedAt: "10 分钟前",
  },
  {
    id: "cmp-02",
    name: "US-40oz 保温杯达人爆款短视频助推",
    shopName: "Brightloom US",
    region: "US",
    advertiserId: "7391028491024",
    advertiserName: "Brightloom US Direct Ads",
    type: "短视频引流",
    status: "budget_limited",
    enabled: true,
    dailyBudget: 650,
    spend: 648.2,
    gmv: 2528.0,
    roas: 3.9,
    targetRoas: 3.5,
    cpa: 11.18,
    orders: 58,
    impressions: 164300,
    ctr: 3.12,
    attributionWindow: "7天点击",
    aiSuggestion: "美西时间 15:00 已撞日预算上限，核心素材 @chloe.home 转化率 4.2%，建议追加 $200 预算。",
    updatedAt: "24 分钟前",
  },
  {
    id: "cmp-03",
    name: "DE-厨房密封保鲜盒 14件套商品卡直投",
    shopName: "Lumen Home DE",
    region: "DE",
    advertiserId: "7418829104431",
    advertiserName: "Lumen EU Growth Account",
    type: "商品卡直投",
    status: "active",
    enabled: true,
    dailyBudget: 480,
    spend: 392.5,
    gmv: 1413.0,
    roas: 3.6,
    targetRoas: 3.2,
    cpa: 12.27,
    orders: 32,
    impressions: 92400,
    ctr: 2.15,
    attributionWindow: "7天点击",
    aiSuggestion: "德语商品卡点击率稳健，周末晚间转化峰值明显，可保持当前出价。",
    updatedAt: "38 分钟前",
  },
  {
    id: "cmp-04",
    name: "UK-氛围护眼台灯 GMV Max 测款组",
    shopName: "Nordic Nest UK",
    region: "UK",
    advertiserId: "7362019485100",
    advertiserName: "Nordic Nest UK Agency",
    type: "GMV Max",
    status: "learning",
    enabled: true,
    dailyBudget: 360,
    spend: 274.8,
    gmv: 742.0,
    roas: 2.7,
    targetRoas: 3.0,
    cpa: 16.16,
    orders: 17,
    impressions: 78500,
    ctr: 1.92,
    attributionWindow: "1天浏览 + 7天点击",
    aiSuggestion: "冷启动学习期还需 8 单完成建模，建议暂不下调目标 ROAS，避免重置学习期。",
    updatedAt: "1 小时前",
  },
  {
    id: "cmp-05",
    name: "US-晚间达人专场直播间拉新加热",
    shopName: "Aurora Beauty US",
    region: "US",
    advertiserId: "7450019283712",
    advertiserName: "Aurora Beauty Commerce",
    type: "直播推广",
    status: "active",
    enabled: true,
    dailyBudget: 800,
    spend: 615.0,
    gmv: 2890.5,
    roas: 4.7,
    targetRoas: 4.0,
    cpa: 8.42,
    orders: 73,
    impressions: 196200,
    ctr: 3.65,
    attributionWindow: "1天点击",
    aiSuggestion: "直播间停留时长 1 分 42 秒，进入转化效率排名前 10%，可继续承接自然流。",
    updatedAt: "15 分钟前",
  },
  {
    id: "cmp-06",
    name: "US-居家套装清仓老素材复投计划",
    shopName: "Brightloom US",
    region: "US",
    advertiserId: "7391028491024",
    advertiserName: "Brightloom US Direct Ads",
    type: "短视频引流",
    status: "paused",
    enabled: false,
    dailyBudget: 300,
    spend: 128.4,
    gmv: 244.0,
    roas: 1.9,
    targetRoas: 3.2,
    cpa: 21.4,
    orders: 6,
    impressions: 41200,
    ctr: 1.38,
    attributionWindow: "7天点击",
    aiSuggestion: "素材频次已超 4.8 且 CTR 下滑，已由风控规则自动暂停，建议替换新达人素材后再重启。",
    updatedAt: "3 小时前",
  },
];

export const AD_TREND_14D: AdDailyMetric[] = [
  { date: "11/18", spend: 2180, gmv: 7412, roas: 3.4, cpa: 12.1 },
  { date: "11/19", spend: 2340, gmv: 8190, roas: 3.5, cpa: 11.8 },
  { date: "11/20", spend: 2490, gmv: 9213, roas: 3.7, cpa: 11.4 },
  { date: "11/21", spend: 2620, gmv: 9432, roas: 3.6, cpa: 11.6 },
  { date: "11/22", spend: 2890, gmv: 11271, roas: 3.9, cpa: 10.9 },
  { date: "11/23", spend: 3120, gmv: 12792, roas: 4.1, cpa: 10.5 },
  { date: "11/24", spend: 2980, gmv: 11920, roas: 4.0, cpa: 10.7 },
  { date: "11/25", spend: 2740, gmv: 10412, roas: 3.8, cpa: 11.2 },
  { date: "11/26", spend: 2910, gmv: 11640, roas: 4.0, cpa: 10.8 },
  { date: "11/27", spend: 3250, gmv: 13650, roas: 4.2, cpa: 10.3 },
  { date: "11/28", spend: 3480, gmv: 15312, roas: 4.4, cpa: 9.9 },
  { date: "11/29", spend: 3390, gmv: 14577, roas: 4.3, cpa: 10.1 },
  { date: "11/30", spend: 3210, gmv: 13482, roas: 4.2, cpa: 10.4 },
  { date: "12/01", spend: 3145, gmv: 12489, roas: 3.97, cpa: 10.6 },
];

export const INITIAL_AD_ADVERTISERS: AdAdvertiserAccount[] = [
  {
    id: "adv-1",
    advertiserId: "7391028491024",
    advertiserName: "Brightloom US Direct Ads",
    role: "GMV Max 专属账户",
    currency: "USD",
    authStatus: "AUTHORIZED",
    syncHealth: "HEALTHY",
    tokenExpiresAt: "2027-02-18 14:30",
    boundShops: ["Brightloom US"],
    gmvMaxReady: true,
  },
  {
    id: "adv-2",
    advertiserId: "7450019283712",
    advertiserName: "Aurora Beauty Commerce",
    role: "主投放账户",
    currency: "USD",
    authStatus: "AUTHORIZED",
    syncHealth: "HEALTHY",
    tokenExpiresAt: "2027-01-29 09:15",
    boundShops: ["Aurora Beauty US"],
    gmvMaxReady: true,
  },
  {
    id: "adv-3",
    advertiserId: "7418829104431",
    advertiserName: "Lumen EU Growth Account",
    role: "主投放账户",
    currency: "EUR",
    authStatus: "AUTHORIZED",
    syncHealth: "HEALTHY",
    tokenExpiresAt: "2027-03-04 18:00",
    boundShops: ["Lumen Home DE"],
    gmvMaxReady: true,
  },
  {
    id: "adv-4",
    advertiserId: "7362019485100",
    advertiserName: "Nordic Nest UK Agency",
    role: "代理子账户",
    currency: "GBP",
    authStatus: "TOKEN_EXPIRED",
    syncHealth: "PERMISSION_DENIED",
    syncNote: "Business Center 授权令牌已过期，GMV Max 报表拉取中断，请重新完成 OAuth 授权。",
    tokenExpiresAt: "2026-11-30 22:00",
    boundShops: ["Nordic Nest UK"],
    gmvMaxReady: false,
  },
];

export const INITIAL_SHOP_ADS_COVERAGE: ShopAdsCoverageItem[] = [
  {
    id: "cov-1",
    shopName: "Brightloom US",
    platformShopId: "US-7495102938",
    region: "US",
    coverageStatus: "connected",
    advertiserName: "Brightloom US Direct Ads",
    advertiserId: "7391028491024",
    gmvMaxStatus: "已独占授权",
    lastSyncAt: "5 分钟前",
  },
  {
    id: "cov-2",
    shopName: "Aurora Beauty US",
    platformShopId: "US-7498210445",
    region: "US",
    coverageStatus: "connected",
    advertiserName: "Aurora Beauty Commerce",
    advertiserId: "7450019283712",
    gmvMaxStatus: "已独占授权",
    lastSyncAt: "8 分钟前",
  },
  {
    id: "cov-3",
    shopName: "Lumen Home DE",
    platformShopId: "DE-8120394811",
    region: "DE",
    coverageStatus: "connected",
    advertiserName: "Lumen EU Growth Account",
    advertiserId: "7418829104431",
    gmvMaxStatus: "可开通",
    lastSyncAt: "12 分钟前",
  },
  {
    id: "cov-4",
    shopName: "Nordic Nest UK",
    platformShopId: "UK-6649201843",
    region: "UK",
    coverageStatus: "partial",
    advertiserName: "Nordic Nest UK Agency",
    advertiserId: "7362019485100",
    gmvMaxStatus: "未绑定",
    lastSyncAt: "同步异常",
  },
];

// ============================================================================
// 2. 库存管理 (InventoryManagementV2) Mock Data
// ============================================================================

export type StockHealthStatus = "critical" | "low" | "healthy" | "overstock";

export interface WmsWarehouseItem {
  id: string;
  name: string;
  code: string;
  warehouseType: "海外自营仓" | "第三方海外仓" | "FBT 官方仓";
  region: CountryCode;
  skuCount: number;
}

export interface WmsAccountItem {
  id: string;
  label: string;
  provider: "谷仓 Goodcang" | "领星 ERP" | "TikTok FBT";
  currency: "USD" | "EUR" | "GBP";
  endpoint: string;
  lastSyncedAt: string;
  syncStatus: "healthy" | "warning";
  syncError?: string;
  warehouses: WmsWarehouseItem[];
}

export interface InventorySkuItem {
  id: string;
  sku: string;
  title: string;
  thumbKind: ProductThumbKind;
  shopName: string;
  region: CountryCode;
  warehouseName: string;
  warehouseCode: string;
  barcode: string;
  gtin: string;
  hsCode: string;
  weightText: string;
  dimensionsText: string;
  declaredValueUsd: number;
  isBattery: boolean;
  isHazmat: boolean;
  availableQty: number;
  reservedQty: number;
  inTransitQty: number;
  dailySalesAvg: number;
  daysOfCover: number;
  leadTimeDays: number;
  safetyDays: number;
  recommendedRestockQty: number;
  unitCostUsd: number;
  status: StockHealthStatus;
  restockReason: string;
  lastRestockDate: string;
}

export const INITIAL_WMS_ACCOUNTS: WmsAccountItem[] = [
  {
    id: "wms-1",
    label: "谷仓北美主账号 (LA + NJ)",
    provider: "谷仓 Goodcang",
    currency: "USD",
    endpoint: "https://oms.goodcang.net/api/v2",
    lastSyncedAt: "2026-12-01 20:45",
    syncStatus: "healthy",
    warehouses: [
      { id: "wh-us-la", name: "美西洛杉矶 3 号仓", code: "US-LAX-03", warehouseType: "第三方海外仓", region: "US", skuCount: 42 },
      { id: "wh-us-nj", name: "美东新泽西 1 号仓", code: "US-EWR-01", warehouseType: "第三方海外仓", region: "US", skuCount: 28 },
    ],
  },
  {
    id: "wms-2",
    label: "TikTok FBT 美区官方仓",
    provider: "TikTok FBT",
    currency: "USD",
    endpoint: "https://fbt-api.tiktokshop.com/open",
    lastSyncedAt: "2026-12-01 20:52",
    syncStatus: "healthy",
    warehouses: [
      { id: "wh-fbt-tx", name: "FBT 达拉斯履约中心", code: "FBT-DFW-02", warehouseType: "FBT 官方仓", region: "US", skuCount: 19 },
    ],
  },
  {
    id: "wms-3",
    label: "领星欧洲仓联动 (DE / UK)",
    provider: "领星 ERP",
    currency: "EUR",
    endpoint: "https://openapi.lingxing.com/wms",
    lastSyncedAt: "2026-12-01 18:10",
    syncStatus: "warning",
    syncError: "英国曼彻斯特仓接口限流，18:10 后未拉取到最新入库单",
    warehouses: [
      { id: "wh-de-fra", name: "德国法兰克福仓", code: "DE-FRA-01", warehouseType: "海外自营仓", region: "DE", skuCount: 31 },
      { id: "wh-uk-man", name: "英国曼彻斯特仓", code: "UK-MAN-02", warehouseType: "第三方海外仓", region: "UK", skuCount: 24 },
    ],
  },
];

export const INITIAL_INVENTORY_SKUS: InventorySkuItem[] = [
  {
    id: "sku-01",
    sku: "BL-ORG-360-WHT",
    title: "360° 透明旋转桌面化妆品收纳架（象牙白）",
    thumbKind: "organizer",
    shopName: "Brightloom US",
    region: "US",
    warehouseName: "美西洛杉矶 3 号仓",
    warehouseCode: "US-LAX-03",
    barcode: "6974829100312",
    gtin: "00850041290123",
    hsCode: "3924.90.56",
    weightText: "1.15 kg",
    dimensionsText: "28 x 28 x 14 cm",
    declaredValueUsd: 11.8,
    isBattery: false,
    isHazmat: false,
    availableQty: 184,
    reservedQty: 42,
    inTransitQty: 400,
    dailySalesAvg: 34,
    daysOfCover: 5.4,
    leadTimeDays: 18,
    safetyDays: 14,
    recommendedRestockQty: 950,
    unitCostUsd: 6.4,
    status: "critical",
    restockReason: "GMV Max 放量带动日销环比上涨 41%，现有库存 5.4 天见底；海派在途 400 件预计 9 天后签收，建议立即走空派补 300 件 + 海派补 650 件。",
    lastRestockDate: "2026-11-12",
  },
  {
    id: "sku-02",
    sku: "BL-TMB-40OZ-PNK",
    title: "40oz 双层不锈钢吸管保温杯（樱花粉）",
    thumbKind: "tumbler",
    shopName: "Brightloom US",
    region: "US",
    warehouseName: "FBT 达拉斯履约中心",
    warehouseCode: "FBT-DFW-02",
    barcode: "6974829100884",
    gtin: "00850041290441",
    hsCode: "9617.00.10",
    weightText: "0.68 kg",
    dimensionsText: "27 x 11 x 11 cm",
    declaredValueUsd: 9.5,
    isBattery: false,
    isHazmat: false,
    availableQty: 312,
    reservedQty: 58,
    inTransitQty: 600,
    dailySalesAvg: 29,
    daysOfCover: 10.8,
    leadTimeDays: 20,
    safetyDays: 15,
    recommendedRestockQty: 720,
    unitCostUsd: 5.1,
    status: "low",
    restockReason: "达人寄样视频进入自然流二轮推流，预计 11 天内触发断码预警，建议本周锁定工厂排产并创建 FBT 预约入库。",
    lastRestockDate: "2026-11-08",
  },
  {
    id: "sku-03",
    sku: "LM-CNT-14PC-CLR",
    title: "厨房硅胶密封保鲜盒 14 件套（高透版）",
    thumbKind: "containers",
    shopName: "Lumen Home DE",
    region: "DE",
    warehouseName: "德国法兰克福仓",
    warehouseCode: "DE-FRA-01",
    barcode: "4260718290140",
    gtin: "04260718290140",
    hsCode: "3924.10.00",
    weightText: "1.92 kg",
    dimensionsText: "34 x 26 x 19 cm",
    declaredValueUsd: 16.2,
    isBattery: false,
    isHazmat: false,
    availableQty: 740,
    reservedQty: 26,
    inTransitQty: 0,
    dailySalesAvg: 18,
    daysOfCover: 41.1,
    leadTimeDays: 25,
    safetyDays: 14,
    recommendedRestockQty: 0,
    unitCostUsd: 8.9,
    status: "healthy",
    restockReason: "当前可售 41 天，处于健康水位区间，预计 12 月下旬再评估春促备货。",
    lastRestockDate: "2026-11-19",
  },
  {
    id: "sku-04",
    sku: "NN-LMP-LED-WARM",
    title: "北欧极简磁吸充电护眼氛围台灯（暖光款）",
    thumbKind: "lamp",
    shopName: "Nordic Nest UK",
    region: "UK",
    warehouseName: "英国曼彻斯特仓",
    warehouseCode: "UK-MAN-02",
    barcode: "5060918472219",
    gtin: "05060918472219",
    hsCode: "9405.21.00",
    weightText: "0.84 kg",
    dimensionsText: "31 x 14 x 14 cm",
    declaredValueUsd: 14.0,
    isBattery: true,
    isHazmat: false,
    availableQty: 118,
    reservedQty: 15,
    inTransitQty: 250,
    dailySalesAvg: 14,
    daysOfCover: 8.4,
    leadTimeDays: 22,
    safetyDays: 14,
    recommendedRestockQty: 400,
    unitCostUsd: 7.8,
    status: "low",
    restockReason: "含内置锂电池需走带电专线（时效约 22 天），当前可售仅 8.4 天，建议提前备齐 UN38.3 证书并下单 400 件。",
    lastRestockDate: "2026-10-28",
  },
  {
    id: "sku-05",
    sku: "AB-SERUM-KIT-02",
    title: "极光焕亮精华礼盒套装（30ml x 2 含喷雾）",
    thumbKind: "bundle",
    shopName: "Aurora Beauty US",
    region: "US",
    warehouseName: "美东新泽西 1 号仓",
    warehouseCode: "US-EWR-01",
    barcode: "6974829104512",
    gtin: "00850041295512",
    hsCode: "3304.99.50",
    weightText: "0.46 kg",
    dimensionsText: "18 x 12 x 7 cm",
    declaredValueUsd: 18.5,
    isBattery: false,
    isHazmat: true,
    availableQty: 126,
    reservedQty: 39,
    inTransitQty: 500,
    dailySalesAvg: 26,
    daysOfCover: 4.8,
    leadTimeDays: 16,
    safetyDays: 12,
    recommendedRestockQty: 800,
    unitCostUsd: 7.2,
    status: "critical",
    restockReason: "直播间转化高峰致可用库存不足 5 天；含酒精喷雾属敏感品，需走美国化工合规仓配渠道。",
    lastRestockDate: "2026-11-15",
  },
  {
    id: "sku-06",
    sku: "BL-BND-HOME-GRY",
    title: "居家桌面理线收纳组合套装（深空灰）",
    thumbKind: "bundle",
    shopName: "Brightloom US",
    region: "US",
    warehouseName: "美东新泽西 1 号仓",
    warehouseCode: "US-EWR-01",
    barcode: "6974829100991",
    gtin: "00850041290991",
    hsCode: "3926.90.99",
    weightText: "0.95 kg",
    dimensionsText: "26 x 20 x 11 cm",
    declaredValueUsd: 10.4,
    isBattery: false,
    isHazmat: false,
    availableQty: 1180,
    reservedQty: 8,
    inTransitQty: 0,
    dailySalesAvg: 7,
    daysOfCover: 168.6,
    leadTimeDays: 18,
    safetyDays: 14,
    recommendedRestockQty: 0,
    unitCostUsd: 4.9,
    status: "overstock",
    restockReason: "可售天数超 160 天且仓储费将在 14 天后进入超龄阶梯，建议搭配主力收纳架做满减捆绑或定向达人高佣清仓。",
    lastRestockDate: "2026-08-22",
  },
];

// ============================================================================
// 3. 定时任务 (CronsPageV2) Mock Data
// ============================================================================

export type CronRuntimeType = "local_openclaw" | "backend_runner";
export type CronRunStatus = "ok" | "error" | "skipped" | "running";

export interface CronRunLogItem {
  id: string;
  timestamp: string;
  status: "ok" | "error" | "skipped";
  durationText: string;
  deliveryStatus: "delivered" | "not_delivered" | "not_requested";
  deliveryTarget: string;
  summary: string;
  errorDetail?: string;
}

export interface CronTaskItem {
  id: string;
  name: string;
  description: string;
  runtime: CronRuntimeType;
  payloadKind: "agentTurn" | "systemEvent";
  scheduleExpr: string;
  scheduleReadable: string;
  timezone: string;
  enabled: boolean;
  deleteAfterRun: boolean;
  lastRunStatus: CronRunStatus | null;
  lastRunRelative: string;
  lastRunExact: string;
  nextRunRelative: string;
  nextRunExact: string;
  deliveryChannel: string;
  deliveryRecipient: string;
  prompt: string;
  updatedAt: string;
  runs: CronRunLogItem[];
}

export const INITIAL_CRON_TASKS: CronTaskItem[] = [
  {
    id: "cron-01",
    name: "每日早 9 点全店经营与客服健康日报",
    description: "汇总昨日 US/DE/UK 店铺 GMV、AI 客服解决率、差评预警与未回复超 2h 会话。",
    runtime: "backend_runner",
    payloadKind: "agentTurn",
    scheduleExpr: "0 9 * * *",
    scheduleReadable: "每天 09:00",
    timezone: "Asia/Shanghai",
    enabled: true,
    deleteAfterRun: false,
    lastRunStatus: "ok",
    lastRunRelative: "12 小时前",
    lastRunExact: "2026-12-01 09:00:04",
    nextRunRelative: "12 小时后",
    nextRunExact: "2026-12-02 09:00:00",
    deliveryChannel: "飞书机器人",
    deliveryRecipient: "运营核心群",
    prompt: "拉取全部已授权店铺过去 24 小时订单、客服接管率与广告 ROAS，输出结构化中文日报并标出 3 条优先待办。",
    updatedAt: "2026-11-29 16:40",
    runs: [
      {
        id: "r-101",
        timestamp: "2026-12-01 09:00:04",
        status: "ok",
        durationText: "14.2s",
        deliveryStatus: "delivered",
        deliveryTarget: "飞书 · 运营核心群",
        summary: "已汇总 4 家店铺数据：昨日 GMV $13,482 (+8.4%)，AI 客服解决率 88.6%，已标记 2 条差评待人工跟进。",
      },
      {
        id: "r-102",
        timestamp: "2026-11-30 09:00:03",
        status: "ok",
        durationText: "13.8s",
        deliveryStatus: "delivered",
        deliveryTarget: "飞书 · 运营核心群",
        summary: "已汇总 4 家店铺数据：昨日 GMV $14,577，达人寄样签收提醒 6 条已同步至达人团队。",
      },
      {
        id: "r-103",
        timestamp: "2026-11-29 09:00:05",
        status: "ok",
        durationText: "15.1s",
        deliveryStatus: "delivered",
        deliveryTarget: "飞书 · 运营核心群",
        summary: "已汇总黑五返场期销售与退货率，整体退货率下降 1.2%。",
      },
    ],
  },
  {
    id: "cron-02",
    name: "GMV Max 广告 ROAS 异常巡检与预算告警",
    description: "每 2 小时检查美区主力投放计划，若 ROAS 低于目标值 20% 或提前撞预算立即告警。",
    runtime: "local_openclaw",
    payloadKind: "agentTurn",
    scheduleExpr: "0 */2 * * *",
    scheduleReadable: "每 2 小时整点",
    timezone: "America/Los_Angeles",
    enabled: true,
    deleteAfterRun: false,
    lastRunStatus: "ok",
    lastRunRelative: "48 分钟前",
    lastRunExact: "2026-12-01 20:00:02",
    nextRunRelative: "1 小时后",
    nextRunExact: "2026-12-01 22:00:00",
    deliveryChannel: "企业微信",
    deliveryRecipient: "投放值班群",
    prompt: "巡检全部开启中的 TikTok Ads 计划，识别提前撞日预算或 CPA 暴涨 25% 以上的计划并生成调价建议。",
    updatedAt: "2026-12-01 11:20",
    runs: [
      {
        id: "r-201",
        timestamp: "2026-12-01 20:00:02",
        status: "ok",
        durationText: "9.4s",
        deliveryStatus: "delivered",
        deliveryTarget: "企业微信 · 投放值班群",
        summary: "检测到 cmp-02（40oz 保温杯短视频助推）消耗率 99.7% 触发撞预算预警，已推送加预算建议。",
      },
      {
        id: "r-202",
        timestamp: "2026-12-01 18:00:01",
        status: "ok",
        durationText: "8.7s",
        deliveryStatus: "not_requested",
        deliveryTarget: "静默无异常",
        summary: "5 条在线计划 ROAS 均处于安全区间，未触发人工告警。",
      },
    ],
  },
  {
    id: "cron-03",
    name: "海外仓断货与安全库存每日预警",
    description: "核对谷仓、FBT、领星可售天数，低于 10 天可售的 SKU 自动生成补货建议单。",
    runtime: "backend_runner",
    payloadKind: "agentTurn",
    scheduleExpr: "30 10 * * 1-6",
    scheduleReadable: "周一至周六 10:30",
    timezone: "Asia/Shanghai",
    enabled: true,
    deleteAfterRun: false,
    lastRunStatus: "error",
    lastRunRelative: "10 小时前",
    lastRunExact: "2026-12-01 10:30:11",
    nextRunRelative: "14 小时后",
    nextRunExact: "2026-12-02 10:30:00",
    deliveryChannel: "飞书机器人",
    deliveryRecipient: "供应链采购组",
    prompt: "读取全部 WMS 仓库与 FBT 库存，结合近 7 日销量计算可售天数，对低于 10 天的 SKU 输出空派/海派补货建议。",
    updatedAt: "2026-11-28 19:05",
    runs: [
      {
        id: "r-301",
        timestamp: "2026-12-01 10:30:11",
        status: "error",
        durationText: "22.5s",
        deliveryStatus: "not_delivered",
        deliveryTarget: "飞书 · 供应链采购组",
        summary: "领星欧洲仓接口返回 HTTP 429 限流，英国仓数据未拉取完整。",
        errorDetail: "WMS_RATE_LIMITED: openapi.lingxing.com/wms/stock returned 429 Too Many Requests after 3 retries.",
      },
      {
        id: "r-302",
        timestamp: "2026-11-30 10:30:04",
        status: "ok",
        durationText: "11.3s",
        deliveryStatus: "delivered",
        deliveryTarget: "飞书 · 供应链采购组",
        summary: "已识别 2 个紧缺 SKU（BL-ORG-360-WHT、AB-SERUM-KIT-02），建议补货合计 1,750 件。",
      },
    ],
  },
  {
    id: "cron-04",
    name: "达人寄样签收后第 5 天自动温和催播",
    description: "扫描已签收满 5 天且尚未上传视频的建联达人，生成个性化跟进草稿并通知商务。",
    runtime: "local_openclaw",
    payloadKind: "agentTurn",
    scheduleExpr: "0 14 * * *",
    scheduleReadable: "每天 14:00",
    timezone: "Asia/Shanghai",
    enabled: true,
    deleteAfterRun: false,
    lastRunStatus: "ok",
    lastRunRelative: "7 小时前",
    lastRunExact: "2026-12-01 14:00:06",
    nextRunRelative: "17 小时后",
    nextRunExact: "2026-12-02 14:00:00",
    deliveryChannel: "微信小助理",
    deliveryRecipient: "达人商务负责群",
    prompt: "筛选签收超过 5 天未履约达人，结合商品卖点草拟友好英文催更私信并汇总至商务复核列表。",
    updatedAt: "2026-11-25 14:15",
    runs: [
      {
        id: "r-401",
        timestamp: "2026-12-01 14:00:06",
        status: "ok",
        durationText: "18.9s",
        deliveryStatus: "delivered",
        deliveryTarget: "微信 · 达人商务负责群",
        summary: "共扫描 42 位已签收达人，为 7 位超期未发稿达人生成催播草稿，等待人工一键发送。",
      },
    ],
  },
  {
    id: "cron-05",
    name: "每周一竞品差评与卖点变化抓取",
    description: "定期汇总同类目 Top 5 竞品新增 1-2 星评论，沉淀到商品知识库 FAQ 建议池。",
    runtime: "backend_runner",
    payloadKind: "systemEvent",
    scheduleExpr: "0 8 * * 1",
    scheduleReadable: "每周一 08:00",
    timezone: "Asia/Shanghai",
    enabled: false,
    deleteAfterRun: false,
    lastRunStatus: "skipped",
    lastRunRelative: "7 天前",
    lastRunExact: "2026-11-24 08:00:00",
    nextRunRelative: "-",
    nextRunExact: "已暂停调度",
    deliveryChannel: "仅会话留档",
    deliveryRecipient: "TK匠 工作台会话",
    prompt: "抓取家居与保温杯核心竞品近 7 天中差评聚类，提炼 5 条可写入客服话术的差异化卖点。",
    updatedAt: "2026-11-26 10:12",
    runs: [
      {
        id: "r-501",
        timestamp: "2026-11-24 08:00:00",
        status: "skipped",
        durationText: "0.4s",
        deliveryStatus: "not_requested",
        deliveryTarget: "无投递",
        summary: "任务已被手动停用，跳过本次周期调度。",
      },
    ],
  },
];

// ============================================================================
// 4. 消息渠道 (ChannelsPageV2) Mock Data
// ============================================================================

export type ChannelPlatform = "feishu" | "wecom" | "wechat" | "webhook";
export type ChannelHealthState = "running" | "warning" | "offline";
export type DmPolicyType = "approval" | "allowlist" | "open";

export interface PairingRequestItem {
  code: string;
  userId: string;
  displayName: string;
  previewText: string;
  requestedAt: string;
}

export interface ChannelRecipientItem {
  id: string;
  userId: string;
  alias: string;
  isOwner: boolean;
  addedAt: string;
}

export interface ChannelAccountItem {
  id: string;
  platform: ChannelPlatform;
  platformLabel: string;
  accountName: string;
  accountId: string;
  runtimeScope: "云端通道" | "本地网关";
  configured: boolean;
  health: ChannelHealthState;
  statusNote: string;
  dmPolicy: DmPolicyType;
  lastInboundAt: string;
  lastOutboundAt: string;
  deliveryRate24h: number;
  messages24h: number;
  endpointOrAppId: string;
  secretMasked: string;
  subscribedScopes: string[];
  pendingRequests: PairingRequestItem[];
  allowlist: ChannelRecipientItem[];
}

export const INITIAL_CHANNEL_ACCOUNTS: ChannelAccountItem[] = [
  {
    id: "ch-feishu-1",
    platform: "feishu",
    platformLabel: "飞书机器人",
    accountName: "TK匠 跨境运营助手（飞书）",
    accountId: "cli_a682f9d4c0e1b00d",
    runtimeScope: "云端通道",
    configured: true,
    health: "running",
    statusNote: "长连接回调正常，事件订阅已就绪",
    dmPolicy: "approval",
    lastInboundAt: "3 分钟前",
    lastOutboundAt: "12 分钟前",
    deliveryRate24h: 99.6,
    messages24h: 148,
    endpointOrAppId: "cli_a682f9d4c0e1b00d",
    secretMasked: "fsk_live_••••••••8a4e",
    subscribedScopes: ["差评升级告警", "每日经营日报", "库存预警", "定时任务摘要"],
    pendingRequests: [
      {
        code: "FS-8492",
        userId: "ou_72b9c8e14402a9",
        displayName: "林婉清（客服主管）",
        previewText: "申请绑定飞书接收美区差评升级提醒",
        requestedAt: "18 分钟前",
      },
    ],
    allowlist: [
      { id: "r-1", userId: "ou_9041a7e2c118f3", alias: "Golden（老板）", isOwner: true, addedAt: "2026-10-12" },
      { id: "r-2", userId: "ou_3184d2a9b775c1", alias: "运营核心群", isOwner: false, addedAt: "2026-10-15" },
      { id: "r-3", userId: "ou_5592c1f8a003e6", alias: "供应链采购组", isOwner: false, addedAt: "2026-11-02" },
    ],
  },
  {
    id: "ch-wecom-1",
    platform: "wecom",
    platformLabel: "企业微信应用",
    accountName: "TK匠 投放与售后值班机器人",
    accountId: "ww91f48e20c7a83102",
    runtimeScope: "云端通道",
    configured: true,
    health: "running",
    statusNote: "自建应用回调稳定，支持群卡片交互",
    dmPolicy: "allowlist",
    lastInboundAt: "22 分钟前",
    lastOutboundAt: "48 分钟前",
    deliveryRate24h: 98.9,
    messages24h: 94,
    endpointOrAppId: "ww91f48e20c7a83102 / AgentId 1000014",
    secretMasked: "wcs_prod_••••••••3d19",
    subscribedScopes: ["广告 ROAS 告警", "大额退款审批", "达人寄样履约"],
    pendingRequests: [],
    allowlist: [
      { id: "r-4", userId: "wxid_ops_lead_01", alias: "陈峰（投放负责人）", isOwner: true, addedAt: "2026-10-20" },
      { id: "r-5", userId: "wr_ads_oncall_grp", alias: "投放值班群", isOwner: false, addedAt: "2026-10-21" },
    ],
  },
  {
    id: "ch-wechat-1",
    platform: "wechat",
    platformLabel: "个人微信小助理",
    accountName: "TK匠 达人跟进微信号",
    accountId: "wx_tkjiang_bd_01",
    runtimeScope: "本地网关",
    configured: true,
    health: "warning",
    statusNote: "微信在线但上下文 Token 待激活，请向小助理发一条消息恢复主动推送",
    dmPolicy: "approval",
    lastInboundAt: "2 小时前",
    lastOutboundAt: "7 小时前",
    deliveryRate24h: 92.4,
    messages24h: 37,
    endpointOrAppId: "openclaw-weixin · wx_tkjiang_bd_01",
    secretMasked: "wx_sess_••••••••c72a",
    subscribedScopes: ["达人寄样催播", "达人高意向回复"],
    pendingRequests: [
      {
        code: "WX-3107",
        userId: "wxid_k8s92m10pq",
        displayName: "周晴（达人商务）",
        previewText: "你好，我是美区达人商务，申请接收寄样跟进提醒",
        requestedAt: "1 小时前",
      },
    ],
    allowlist: [
      { id: "r-6", userId: "wxid_bd_manager", alias: "达人商务负责群", isOwner: true, addedAt: "2026-11-04" },
    ],
  },
  {
    id: "ch-webhook-1",
    platform: "webhook",
    platformLabel: "自定义 Webhook",
    accountName: "内部 ERP / BI 数据回流 Webhook",
    accountId: "wh_bi_sync_prod",
    runtimeScope: "云端通道",
    configured: true,
    health: "offline",
    statusNote: "最近 2 次签名校验失败（HTTP 401），已暂停自动重试",
    dmPolicy: "open",
    lastInboundAt: "未启用入站",
    lastOutboundAt: "昨天 23:10",
    deliveryRate24h: 64.0,
    messages24h: 12,
    endpointOrAppId: "https://bi.brightloom.internal/hooks/tk-copilot",
    secretMasked: "whsec_••••••••9f01",
    subscribedScopes: ["订单异常事件", "库存同步异常"],
    pendingRequests: [],
    allowlist: [],
  },
];
