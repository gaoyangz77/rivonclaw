export interface SystemPageProps {
  onNotify: (msg: string) => void;
  onNavigate: (path: string) => void;
}

export interface SkillItem {
  slug: string;
  name: string;
  desc: string;
  author: string;
  version: string;
  category: string;
  stars: number;
  downloads: number;
  recommended?: boolean;
  isBundled: boolean;
  isInstalled: boolean;
  enabled: boolean;
  configSummary: string;
  defaultModel: string;
  triggerMode: "auto" | "manual" | "approval";
  dailyLimit: number;
  permissions: string[];
  updatedAt: string;
}

export const INITIAL_SKILLS: SkillItem[] = [
  {
    slug: "tk-cs-policy-guard",
    name: "TikTok 客服政策合规助手",
    desc: "自动检索美国站与英区最新售后及退换货政策，防止回复触发平台违规扣分。",
    author: "TK匠官方",
    version: "2.4.1",
    category: "客服自动化",
    stars: 418,
    downloads: 9420,
    recommended: true,
    isBundled: true,
    isInstalled: true,
    enabled: true,
    configSummary: "已启用美区/英区政策库，自动拦截违禁承诺词",
    defaultModel: "claude-sonnet-4",
    triggerMode: "auto",
    dailyLimit: 2000,
    permissions: ["读取买家会话", "检索店铺知识库", "插入合规预警标签"],
    updatedAt: "2026-11-28",
  },
  {
    slug: "tk-affiliate-cold-outreach",
    name: "达人高转化首触达写手",
    desc: "结合达人近 30 天爆款视频风格与商品卖点，批量生成个性化英文邀约与寄样话术。",
    author: "TK匠官方",
    version: "1.9.0",
    category: "达人建联",
    stars: 356,
    downloads: 7830,
    recommended: true,
    isBundled: true,
    isInstalled: true,
    enabled: true,
    configSummary: "自动匹配达人近 5 条视频语调，单日上限 500 条",
    defaultModel: "claude-sonnet-4",
    triggerMode: "approval",
    dailyLimit: 500,
    permissions: ["读取达人公开画像", "读取商品佣金计划", "生成建联草稿"],
    updatedAt: "2026-11-26",
  },
  {
    slug: "tk-bad-review-rescue",
    name: "中差评黄金 2 小时挽回",
    desc: "监控 1 至 3 星新评价，自动核查物流轨迹并起草分阶补偿方案与安抚话术。",
    author: "TK匠官方",
    version: "1.6.2",
    category: "客服自动化",
    stars: 289,
    downloads: 6150,
    recommended: true,
    isBundled: false,
    isInstalled: true,
    enabled: true,
    configSummary: "自动识别破损/发错货类型，金额超过 $35 转人工审批",
    defaultModel: "gpt-4.1",
    triggerMode: "approval",
    dailyLimit: 300,
    permissions: ["读取评价列表", "读取订单物流状态", "发起补偿审批单"],
    updatedAt: "2026-11-22",
  },
  {
    slug: "tk-sample-followup-bot",
    name: "寄样签收催更提醒",
    desc: "追踪样品物流签收节点，签收后第 3 天与第 7 天自动发送礼貌催更与脚本要点。",
    author: "跨境成长实验室",
    version: "1.3.4",
    category: "达人建联",
    stars: 214,
    downloads: 4390,
    isBundled: false,
    isInstalled: true,
    enabled: false,
    configSummary: "签收后 72 小时首次提醒，已停用周末推送",
    defaultModel: "gpt-4.1-mini",
    triggerMode: "auto",
    dailyLimit: 800,
    permissions: ["读取样品履约状态", "发送达人站内信"],
    updatedAt: "2026-11-18",
  },
  {
    slug: "tk-inventory-restock-alert",
    name: "爆品断货与调拨预警",
    desc: "根据近 7 日动销速度与海外仓在途库存，提前 14 天计算补货数量并推送飞书。",
    author: "供应链效率组",
    version: "1.5.0",
    category: "经营与库存",
    stars: 176,
    downloads: 3280,
    isBundled: false,
    isInstalled: true,
    enabled: true,
    configSummary: "安全库存阈值 14 天，每日 09:00 推送库存日报",
    defaultModel: "deepseek-v3",
    triggerMode: "auto",
    dailyLimit: 100,
    permissions: ["读取多仓库存", "读取近 30 日销量", "推送群通知"],
    updatedAt: "2026-11-19",
  },
  {
    slug: "tk-multilingual-qc",
    name: "欧美德英多语种质检官",
    desc: "抽检 AI 与人工客服会话，按语气自然度、政策准确性与解决率生成每日质检评分。",
    author: "TK匠官方",
    version: "2.1.0",
    category: "质检与分析",
    stars: 245,
    downloads: 5120,
    recommended: true,
    isBundled: false,
    isInstalled: false,
    enabled: false,
    configSummary: "支持英语、德语、西班牙语会话抽检与周报汇总",
    defaultModel: "claude-sonnet-4",
    triggerMode: "manual",
    dailyLimit: 400,
    permissions: ["读取历史会话记录", "生成质检评分报告"],
    updatedAt: "2026-11-29",
  },
  {
    slug: "tk-ad-roas-guardian",
    name: "GMV Max 异常消耗止损",
    desc: "实时巡检高消耗广告计划，发现 ROI 连续 4 小时低于保本线时发送调整建议。",
    author: "投流策略工坊",
    version: "1.4.2",
    category: "广告投放",
    stars: 198,
    downloads: 3840,
    isBundled: false,
    isInstalled: false,
    enabled: false,
    configSummary: "按店铺保本 ROI 自动分级预警，不自动关停计划",
    defaultModel: "gpt-4.1",
    triggerMode: "approval",
    dailyLimit: 250,
    permissions: ["读取广告计划数据", "生成预算调整建议"],
    updatedAt: "2026-11-21",
  },
  {
    slug: "tk-product-faq-miner",
    name: "高频买家问题自动入库",
    desc: "每日聚类买家咨询高频问题与未命中问答，一键生成待审核商品知识库条目。",
    author: "TK匠官方",
    version: "1.8.3",
    category: "知识库管理",
    stars: 312,
    downloads: 6490,
    recommended: true,
    isBundled: false,
    isInstalled: false,
    enabled: false,
    configSummary: "每周自动提取前 20 条高频咨询并建议补充 FAQ",
    defaultModel: "deepseek-v3",
    triggerMode: "manual",
    dailyLimit: 200,
    permissions: ["读取未解决咨询", "写入商品知识库草稿"],
    updatedAt: "2026-11-25",
  },
  {
    slug: "tk-creator-video-brief",
    name: "达人爆款脚本拆解器",
    desc: "拆解类目 Top 20 带货短视频的前 3 秒钩子、痛点转折与 CTA 结构，输出寄样简报。",
    author: "内容增长实验室",
    version: "1.2.1",
    category: "达人建联",
    stars: 164,
    downloads: 2910,
    isBundled: false,
    isInstalled: false,
    enabled: false,
    configSummary: "自动生成中英双语达人拍摄指南 PDF",
    defaultModel: "claude-sonnet-4",
    triggerMode: "manual",
    dailyLimit: 150,
    permissions: ["读取视频表现指标", "导出拍摄简报"],
    updatedAt: "2026-11-15",
  },
];

export interface UsageModelRow {
  provider: string;
  keyLabel: string;
  authType: "api_key" | "oauth" | "managed";
  model: string;
  isActive: boolean;
  todayInput: number;
  todayOutput: number;
  todayCostUsd: number;
  d7Input: number;
  d7Output: number;
  d7CostUsd: number;
  d30Input: number;
  d30Output: number;
  d30CostUsd: number;
  allInput: number;
  allOutput: number;
  allCostUsd: number;
}

export const USAGE_MODEL_ROWS: UsageModelRow[] = [
  {
    provider: "TK匠托管模型",
    keyLabel: "团队统一额度 (Managed Pro)",
    authType: "managed",
    model: "claude-sonnet-4",
    isActive: true,
    todayInput: 642000,
    todayOutput: 198400,
    todayCostUsd: 4.91,
    d7Input: 4280000,
    d7Output: 1310000,
    d7CostUsd: 32.49,
    d30Input: 16840000,
    d30Output: 5210000,
    d30CostUsd: 128.67,
    allInput: 38920000,
    allOutput: 12040000,
    allCostUsd: 297.36,
  },
  {
    provider: "TK匠托管模型",
    keyLabel: "团队统一额度 (Managed Pro)",
    authType: "managed",
    model: "gpt-4.1-mini",
    isActive: false,
    todayInput: 1120000,
    todayOutput: 342000,
    todayCostUsd: 0.99,
    d7Input: 7540000,
    d7Output: 2290000,
    d7CostUsd: 6.68,
    d30Input: 29100000,
    d30Output: 8840000,
    d30CostUsd: 25.78,
    allInput: 64300000,
    allOutput: 19520000,
    allCostUsd: 56.95,
  },
  {
    provider: "OpenAI (自有密钥)",
    keyLabel: "sk-proj-****89a2",
    authType: "api_key",
    model: "gpt-4.1",
    isActive: false,
    todayInput: 284000,
    todayOutput: 91200,
    todayCostUsd: 1.30,
    d7Input: 1960000,
    d7Output: 628000,
    d7CostUsd: 8.94,
    d30Input: 7820000,
    d30Output: 2490000,
    d30CostUsd: 35.56,
    allInput: 18450000,
    allOutput: 5890000,
    allCostUsd: 84.02,
  },
  {
    provider: "DeepSeek (自有密钥)",
    keyLabel: "sk-ds-****4f10",
    authType: "api_key",
    model: "deepseek-v3",
    isActive: false,
    todayInput: 910000,
    todayOutput: 265000,
    todayCostUsd: 0.42,
    d7Input: 6180000,
    d7Output: 1840000,
    d7CostUsd: 2.86,
    d30Input: 24200000,
    d30Output: 7190000,
    d30CostUsd: 11.18,
    allInput: 49800000,
    allOutput: 14700000,
    allCostUsd: 22.96,
  },
];

export interface UsageDailyPoint {
  date: string;
  "claude-sonnet-4": number;
  "gpt-4.1-mini": number;
  "gpt-4.1": number;
  "deepseek-v3": number;
}

export const USAGE_TIMESERIES_30D: UsageDailyPoint[] = [
  { date: "11-03", "claude-sonnet-4": 620000, "gpt-4.1-mini": 1080000, "gpt-4.1": 290000, "deepseek-v3": 840000 },
  { date: "11-05", "claude-sonnet-4": 680000, "gpt-4.1-mini": 1150000, "gpt-4.1": 310000, "deepseek-v3": 920000 },
  { date: "11-07", "claude-sonnet-4": 710000, "gpt-4.1-mini": 1240000, "gpt-4.1": 340000, "deepseek-v3": 980000 },
  { date: "11-09", "claude-sonnet-4": 590000, "gpt-4.1-mini": 990000, "gpt-4.1": 270000, "deepseek-v3": 810000 },
  { date: "11-11", "claude-sonnet-4": 940000, "gpt-4.1-mini": 1620000, "gpt-4.1": 450000, "deepseek-v3": 1280000 },
  { date: "11-13", "claude-sonnet-4": 820000, "gpt-4.1-mini": 1410000, "gpt-4.1": 390000, "deepseek-v3": 1120000 },
  { date: "11-15", "claude-sonnet-4": 760000, "gpt-4.1-mini": 1320000, "gpt-4.1": 350000, "deepseek-v3": 1040000 },
  { date: "11-17", "claude-sonnet-4": 690000, "gpt-4.1-mini": 1180000, "gpt-4.1": 320000, "deepseek-v3": 960000 },
  { date: "11-19", "claude-sonnet-4": 740000, "gpt-4.1-mini": 1290000, "gpt-4.1": 340000, "deepseek-v3": 1010000 },
  { date: "11-21", "claude-sonnet-4": 810000, "gpt-4.1-mini": 1390000, "gpt-4.1": 380000, "deepseek-v3": 1090000 },
  { date: "11-23", "claude-sonnet-4": 870000, "gpt-4.1-mini": 1480000, "gpt-4.1": 410000, "deepseek-v3": 1180000 },
  { date: "11-25", "claude-sonnet-4": 920000, "gpt-4.1-mini": 1540000, "gpt-4.1": 430000, "deepseek-v3": 1240000 },
  { date: "11-27", "claude-sonnet-4": 1040000, "gpt-4.1-mini": 1720000, "gpt-4.1": 480000, "deepseek-v3": 1380000 },
  { date: "11-29", "claude-sonnet-4": 890000, "gpt-4.1-mini": 1510000, "gpt-4.1": 410000, "deepseek-v3": 1210000 },
  { date: "12-01", "claude-sonnet-4": 840400, "gpt-4.1-mini": 1462000, "gpt-4.1": 375200, "deepseek-v3": 1175000 },
];

export interface BillingPlanOption {
  id: string;
  name: string;
  badge: string;
  priceMonthly: string;
  priceNote: string;
  description: string;
  features: string[];
  current?: boolean;
  recommended?: boolean;
}

export const BILLING_PLANS: BillingPlanOption[] = [
  {
    id: "starter",
    name: "成长版 Starter",
    badge: "单店起步",
    priceMonthly: "¥699",
    priceNote: "/月起",
    description: "适合 1 至 2 家 TikTok Shop 店铺，快速上线 AI 客服与基础达人邀约。",
    features: [
      "包含 1 家店铺客服与基础达人建联",
      "每周 AI 模型额度 10M Tokens",
      "支持 2 个团队子账号与角色分工",
      "标准工单与飞书群通知",
    ],
  },
  {
    id: "pro",
    name: "专业团队版 Pro",
    badge: "当前方案",
    priceMonthly: "¥1,999",
    priceNote: "/月",
    description: "适合多店运营与成规模寄样的中腰部跨境卖家，兼顾客服自动化与达人放量。",
    features: [
      "最多支持 6 家多站点授权店铺",
      "每周 AI 模型额度 40M Tokens（含 Claude / GPT）",
      "最多 10 个子账号与按店铺权限隔离",
      "支持中差评自动挽回与达人智能建联",
    ],
    current: true,
    recommended: true,
  },
  {
    id: "enterprise",
    name: "旗舰大卖版 Enterprise",
    badge: "多店矩阵",
    priceMonthly: "¥4,999",
    priceNote: "/月",
    description: "面向 10 家以上店群或代运营机构，提供专属模型通道与独立实施顾问。",
    features: [
      "不限店铺数量与跨区域店群分组计费",
      "专属高频额度池 + 自定义 API 路由",
      "不限子账号、单点登录与操作审计日志",
      "专属 1 对 1 客户成功经理与 SLA 保障",
    ],
  },
];

export interface ShopServiceEntitlementRow {
  shopId: string;
  shopName: string;
  region: string;
  customerService: { status: "active" | "expiring" | "inactive"; validUntil: string; renewalMode: string };
  affiliate: { status: "active" | "expiring" | "inactive"; validUntil: string; renewalMode: string };
  inventory: { status: "active" | "expiring" | "inactive"; validUntil: string; renewalMode: string };
}

export const SHOP_SERVICE_ENTITLEMENTS: ShopServiceEntitlementRow[] = [
  {
    shopId: "shop-us-01",
    shopName: "Brightloom US",
    region: "美国站",
    customerService: { status: "active", validUntil: "2027-01-15", renewalMode: "自动续费" },
    affiliate: { status: "active", validUntil: "2027-01-15", renewalMode: "自动续费" },
    inventory: { status: "active", validUntil: "2027-01-15", renewalMode: "限时免费" },
  },
  {
    shopId: "shop-de-02",
    shopName: "Lumen Home DE",
    region: "德国站",
    customerService: { status: "active", validUntil: "2027-01-15", renewalMode: "自动续费" },
    affiliate: { status: "expiring", validUntil: "2026-12-09", renewalMode: "预付即将到期" },
    inventory: { status: "inactive", validUntil: "-", renewalMode: "未开通" },
  },
  {
    shopId: "shop-uk-03",
    shopName: "Nordic Nest UK",
    region: "英国站",
    customerService: { status: "active", validUntil: "2027-02-01", renewalMode: "线下结算" },
    affiliate: { status: "active", validUntil: "2027-02-01", renewalMode: "自动续费" },
    inventory: { status: "active", validUntil: "2027-02-01", renewalMode: "限时免费" },
  },
  {
    shopId: "shop-us-04",
    shopName: "Aurora Beauty US",
    region: "美国站",
    customerService: { status: "inactive", validUntil: "-", renewalMode: "未开通" },
    affiliate: { status: "active", validUntil: "2027-01-20", renewalMode: "预付续期" },
    inventory: { status: "inactive", validUntil: "-", renewalMode: "未开通" },
  },
];

export interface InvoiceRecord {
  id: string;
  provider: string;
  method: string;
  status: "SUCCEEDED" | "PENDING" | "FAILED";
  currency: string;
  amount: string;
  subject: string;
  createdAt: string;
  paidAt: string;
}

export const INITIAL_INVOICES: InvoiceRecord[] = [
  {
    id: "INV-20261115-01",
    provider: "支付宝企业付",
    method: "对公扫码支付",
    status: "SUCCEEDED",
    currency: "CNY",
    amount: "¥1,999.00",
    subject: "TK匠 专业团队版 Pro（2026-11 至 2026-12）",
    createdAt: "2026-11-15 10:12",
    paidAt: "2026-11-15 10:13",
  },
  {
    id: "INV-20261108-02",
    provider: "Stripe",
    method: "Visa **** 4821",
    status: "SUCCEEDED",
    currency: "USD",
    amount: "$149.00",
    subject: "Brightloom US 达人联盟增值额度包",
    createdAt: "2026-11-08 16:40",
    paidAt: "2026-11-08 16:40",
  },
  {
    id: "INV-20261015-03",
    provider: "支付宝企业付",
    method: "对公扫码支付",
    status: "SUCCEEDED",
    currency: "CNY",
    amount: "¥1,999.00",
    subject: "TK匠 专业团队版 Pro（2026-10 至 2026-11）",
    createdAt: "2026-10-15 09:50",
    paidAt: "2026-10-15 09:51",
  },
  {
    id: "INV-20260928-04",
    provider: "微信支付",
    method: "企业微信直付",
    status: "FAILED",
    currency: "CNY",
    amount: "¥499.00",
    subject: "Lumen Home DE 店铺达人建联续费（扣款超限）",
    createdAt: "2026-09-28 21:05",
    paidAt: "-",
  },
];

export interface TeamMemberItem {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "disabled";
  createdAt: string;
  lastActive: string;
  scopes: string[];
  isBusinessDeveloper?: boolean;
}

export const INITIAL_TEAM_MEMBERS: TeamMemberItem[] = [
  {
    id: "mem-01",
    name: "林思远",
    email: "siyuan.lin@brightloom.co",
    role: "客服主管",
    status: "active",
    createdAt: "2026-08-14",
    lastActive: "10 分钟前",
    scopes: ["客服对话", "售后工单", "中差评挽回", "商品知识库", "客服绩效"],
  },
  {
    id: "mem-02",
    name: "陈佳宁",
    email: "jianing.chen@brightloom.co",
    role: "达人商务 BD",
    status: "active",
    createdAt: "2026-09-02",
    lastActive: "刚刚在线",
    scopes: ["达人推广计划", "达人工作台", "合作达人库", "样品审批"],
    isBusinessDeveloper: true,
  },
  {
    id: "mem-03",
    name: "周明宇",
    email: "mingyu.zhou@brightloom.co",
    role: "店铺运营专员",
    status: "active",
    createdAt: "2026-09-19",
    lastActive: "2 小时前",
    scopes: ["店铺分析", "广告管理", "库存管理", "定时任务"],
  },
  {
    id: "mem-04",
    name: "许晚晴",
    email: "wanqing.xu@brightloom.co",
    role: "夜班客服专员",
    status: "disabled",
    createdAt: "2026-10-05",
    lastActive: "6 天前",
    scopes: ["客服对话", "商品知识库"],
  },
];

export interface SurfaceItem {
  id: string;
  name: string;
  isSystem: boolean;
  isDefault?: boolean;
  profileCount: number;
  allowedTools: string[];
}

export const INITIAL_SURFACES: SurfaceItem[] = [
  {
    id: "Default",
    name: "默认全量权限面",
    isSystem: true,
    isDefault: true,
    profileCount: 2,
    allowedTools: [],
  },
  {
    id: "surf-cs",
    name: "客服与售后专用面",
    isSystem: false,
    profileCount: 1,
    allowedTools: ["会话回复", "订单查询", "物流追踪", "知识库检索", "优惠券发放"],
  },
  {
    id: "surf-affiliate",
    name: "达人建联商务面",
    isSystem: false,
    profileCount: 1,
    allowedTools: ["达人检索", "批量邀约", "寄样审核", "合作数据分析"],
  },
];

export interface RunProfileItem {
  id: string;
  name: string;
  surfaceId: string;
  surfaceName: string;
  isSystem: boolean;
  selectedTools: string[];
}

export const INITIAL_RUN_PROFILES: RunProfileItem[] = [
  {
    id: "rp-default",
    name: "全功能运营助手",
    surfaceId: "Default",
    surfaceName: "默认全量权限面",
    isSystem: true,
    selectedTools: ["会话回复", "订单查询", "达人检索", "库存巡检", "广告洞察"],
  },
  {
    id: "rp-cs-safe",
    name: "低风险客服托管配置",
    surfaceId: "surf-cs",
    surfaceName: "客服与售后专用面",
    isSystem: false,
    selectedTools: ["会话回复", "订单查询", "物流追踪", "知识库检索"],
  },
  {
    id: "rp-bd-outreach",
    name: "达人邀约与寄样配置",
    surfaceId: "surf-affiliate",
    surfaceName: "达人建联商务面",
    isSystem: false,
    selectedTools: ["达人检索", "批量邀约", "寄样审核"],
  },
];
