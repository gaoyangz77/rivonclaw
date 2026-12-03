import type { CountryCode, ProductThumbKind } from "../../data/mockWorkspace";

export interface CorePageProps {
  onNotify: (msg: string) => void;
  onNavigate: (path: string) => void;
}

// ============================================================================
// 1. Chat Page Data (ChatPageV2)
// ============================================================================

export type ChatChannelType = "desktop" | "feishu" | "wecom";

export interface ChatToolCall {
  id: string;
  toolName: string;
  label: string;
  status: "done" | "running";
  durationMs: number;
  summary: string;
  paramsPreview: string;
  outputPreview: string;
  navigatePath?: string;
  navigateLabel?: string;
}

export interface ChatMessageMetric {
  label: string;
  value: string;
  tone?: "blue" | "teal" | "amber" | "rose" | "emerald";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  timestamp: string;
  content: string;
  toolCalls?: ChatToolCall[];
  metrics?: ChatMessageMetric[];
  suggestedActions?: { label: string; path?: string; prompt?: string }[];
}

export interface ChatSession {
  id: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  channel: ChatChannelType;
  shopScope: string;
  updatedAt: string;
  unread?: boolean;
  thinkingLevel: "none" | "low" | "medium" | "high";
  runProfileId: string;
  totalTokens: number;
  contextWindow: number;
  messages: ChatMessage[];
}

export interface ChatQuickExample {
  key: string;
  category: "diagnosis" | "quick";
  title: string;
  prompt: string;
}

export const RUN_PROFILES = [
  { id: "ecommerce_copilot", label: "全能电商运营", desc: "支持店铺诊断、客服检索与达人建联工具" },
  { id: "cs_specialist", label: "客服专家模式", desc: "专注买家纠纷复核、差评溯源与售后话术" },
  { id: "affiliate_operator", label: "达人建联顾问", desc: "专注达人筛选、样品评估与寄样跟进" },
];

export const INITIAL_CHAT_EXAMPLES: ChatQuickExample[] = [
  {
    key: "diag_1",
    category: "diagnosis",
    title: "店铺健康体检",
    prompt: "帮我巡检 Brightloom US 近 7 天 SPS 指标、待处理客服升级和低库存 SKU，给出今天最优先的 3 项动作。",
  },
  {
    key: "diag_2",
    category: "diagnosis",
    title: "差评与退款溯源",
    prompt: "汇总 4 家店铺近 14 天 1 到 3 星差评的共性原因，并对比对应商品知识库是否缺少避坑说明。",
  },
  {
    key: "diag_3",
    category: "diagnosis",
    title: "高潜达人放样复核",
    prompt: "筛选当前待审批申样中近 30 天 GMV 超过 $10,000 且履约率高于 85% 的高价值达人名单。",
  },
  {
    key: "quick_1",
    category: "quick",
    title: "起草未付款催付模板",
    prompt: "为 Lumen Home DE 德国站写一套温和自然的德语未付款催付两段式话术（15 分钟和 24 小时）。",
  },
  {
    key: "quick_2",
    category: "quick",
    title: "生成商品知识卡卖点",
    prompt: "根据台面 360° 旋转调料收纳架的退货原因，补充一条可直接给 AI 客服引用的尺码与承重 FAQ。",
  },
  {
    key: "quick_3",
    category: "quick",
    title: "对比美欧站转化表现",
    prompt: "对比 Brightloom US、Lumen Home DE 和 Nordic Nest UK 近 30 天的 GMV、客单价和转化率差异。",
  },
  {
    key: "quick_4",
    category: "quick",
    title: "检查异常授权与 Token",
    prompt: "检查当前所有授权 TikTok Shop 店铺的 Token 有效期和广告账户绑定状态，列出需要续期的店铺。",
  },
];

export const INITIAL_CHAT_SESSIONS: ChatSession[] = [
  {
    id: "sess_main",
    title: "每日多店运营巡检与优先事项",
    pinned: true,
    archived: false,
    channel: "desktop",
    shopScope: "all",
    updatedAt: "19:48",
    thinkingLevel: "medium",
    runProfileId: "ecommerce_copilot",
    totalTokens: 18420,
    contextWindow: 128000,
    messages: [
      {
        id: "m_1",
        role: "user",
        timestamp: "19:44",
        content: "帮我巡检今天所有授权店铺的异常情况，重点看 Brightloom US 的售后升级、SPS 风险和达人待审样品。",
      },
      {
        id: "m_2",
        role: "assistant",
        timestamp: "19:44",
        content:
          "已完成 6 家授权店铺（美 / 德 / 英三站点）的实时巡检。当前整体 AI 客服自动解决率稳定在 88.4%，但有 3 项需要你今天优先拍板：\n\n1. 售后升级越界：Brightloom US 买家 Sonia W. 申请整单退款 $134.97（超过 $60 自动红线，未传破损照），建议先发 $45 部分退款方案。\n2. 授权令牌临期提醒：Kova Living US 授权令牌已过期，会导致客服消息与库存同步中断，需立即重新授权。\n3. 高价值达人申样：@maya.homefinds（近 30 天 GMV $28,400，履约率 94%）申请旋转收纳架样品，建议直接批准放样。",
        toolCalls: [
          {
            id: "tc_1",
            toolName: "cs.list_escalations",
            label: "查询待处理客服升级单",
            status: "done",
            durationMs: 420,
            summary: "发现 2 笔高优升级单（Brightloom US 1 笔，Lumen Home DE 超时 1 笔）",
            paramsPreview: '{ "shopScope": "all", "status": "open", "limit": 10 }',
            outputPreview: '{ "total": 2, "urgent": ["TT-904821 ($134.97)", "AS-44109 (€24.98 已超时 40m)"] }',
            navigatePath: "/commerce/customer-service/conversations",
            navigateLabel: "前往客服对话",
          },
          {
            id: "tc_2",
            toolName: "ecommerce.get_sps_analytics",
            label: "拉取店铺 SPS 与授权健康度",
            status: "done",
            durationMs: 680,
            summary: "4 家核心店平均 SPS 4.62；Kova Living US Token 已过期",
            paramsPreview: '{ "metricCode": "OTDR", "windowDays": 30 }',
            outputPreview: '{ "avgSps": 4.62, "expiredShops": ["Kova Living US"], "otdrRisk": "Lumen Home DE (93.8%)" }',
            navigatePath: "/commerce/shop-analytics",
            navigateLabel: "查看店铺分析",
          },
          {
            id: "tc_3",
            toolName: "affiliate.list_pending_samples",
            label: "筛查高价值达人待审样品",
            status: "done",
            durationMs: 390,
            summary: "命中 3 位履约率 > 90% 达人，最高 30 日 GMV $28,400",
            paramsPreview: '{ "shopId": "shop_brightloom_us", "minFulfillmentRate": 0.85 }',
            outputPreview: '{ "recommended": ["@maya.homefinds ($28.4k)", "@tidywithclaire ($14.2k)"] }',
            navigatePath: "/commerce/affiliate/campaigns",
            navigateLabel: "查看达人联盟",
          },
        ],
        metrics: [
          { label: "AI 客服托管率", value: "88.4%", tone: "teal" },
          { label: "高优升级单", value: "2 笔", tone: "amber" },
          { label: "令牌过期店铺", value: "1 家", tone: "rose" },
          { label: "推荐放样达人", value: "3 位", tone: "blue" },
        ],
        suggestedActions: [
          { label: "处理 Sonia W. 升级会话", path: "/commerce/customer-service/conversations" },
          { label: "去重新授权 Kova Living US", path: "/commerce/shops" },
          { label: "帮我生成今日运营群简报", prompt: "把刚才的巡检结果整理成一段 200 字以内可直接发飞书群的今日运营简报。" },
        ],
      },
    ],
  },
  {
    id: "sess_feishu_cs",
    title: "飞书值班群同步：德区退件核验",
    pinned: false,
    archived: false,
    channel: "feishu",
    shopScope: "Lumen Home DE",
    updatedAt: "18:32",
    unread: true,
    thinkingLevel: "low",
    runProfileId: "cs_specialist",
    totalTokens: 7640,
    contextWindow: 128000,
    messages: [
      {
        id: "m_f1",
        role: "user",
        timestamp: "18:28",
        content: "检查一下 Lumen Home DE 今天 DHL 退件签收但还没放款的售后单有几笔？",
      },
      {
        id: "m_f2",
        role: "assistant",
        timestamp: "18:29",
        content:
          "共检索到 1 笔已签收待放款售后单：订单 #AS-44109（买家 Lukas Meyer，商品：高硼硅玻璃密封保鲜盒 6 件组，金额 €24.98）。DHL 轨迹显示 11 月 20 日已送达德国法兰克福退货仓，平台放款 SLA 已超时 40 分钟，建议立即在售后审核页确认收货并放款。",
        toolCalls: [
          {
            id: "tc_f1",
            toolName: "cs.query_after_sales",
            label: "核对德国站退件物流轨迹",
            status: "done",
            durationMs: 510,
            summary: "命中 1 笔超时退货退款单 (#AS-44109)",
            paramsPreview: '{ "shop": "Lumen Home DE", "carrierStatus": "DELIVERED", "refundPending": true }',
            outputPreview: '{ "orderId": "AS-44109", "amount": "€24.98", "slaOverdueMinutes": 40 }',
            navigatePath: "/commerce/customer-service/after-sales",
            navigateLabel: "打开售后审核",
          },
        ],
      },
    ],
  },
  {
    id: "sess_affiliate_us",
    title: "美区黑五返场达人邀约策略",
    pinned: false,
    archived: false,
    channel: "desktop",
    shopScope: "Brightloom US",
    updatedAt: "昨天 21:15",
    thinkingLevel: "high",
    runProfileId: "affiliate_operator",
    totalTokens: 24180,
    contextWindow: 128000,
    messages: [
      {
        id: "m_a1",
        role: "user",
        timestamp: "昨天 21:12",
        content: "根据旋转调料架的商品知识库，帮我提炼 3 个最适合美区家居达人拍短视频的开箱钩子。",
      },
      {
        id: "m_a2",
        role: "assistant",
        timestamp: "昨天 21:13",
        content:
          "结合商品知识库《厨房台面 360° 旋转调料收纳架 2 件套》的实测卖点与高频买家好评，推荐以下 3 个美区达人短视频前 3 秒钩子：\n\n1. 痛点对比钩子：「Stop digging through the back of your pantry」直接展示单手顺滑 360° 旋转取出最里层酱料瓶。\n2. 承重实测钩子：单层实测承重 12 lbs（可放 8 瓶玻璃调料瓶不卡顿），强调升级不锈钢滚珠轴承。\n3. 空间翻倍钩子：2 件套叠放或分置灶台与冰箱，附带防滑硅胶垫，顺带避开「医疗级」等平台合规禁用词。",
        toolCalls: [
          {
            id: "tc_a1",
            toolName: "knowledge.get_card",
            label: "读取商品知识库卖点与禁语",
            status: "done",
            durationMs: 280,
            summary: "已加载 PK-BL-001 (v4) 核心卖点与合规边界",
            paramsPreview: '{ "merchantPid": "PK-BL-001" }',
            outputPreview: '{ "sections": 3, "linkedProducts": 4, "complianceRules": 4 }',
            navigatePath: "/commerce/product-knowledge",
            navigateLabel: "查看商品知识库",
          },
        ],
      },
    ],
  },
  {
    id: "sess_wecom_ops",
    title: "企微通知：英国站补货预警复盘",
    pinned: false,
    archived: false,
    channel: "wecom",
    shopScope: "Nordic Nest UK",
    updatedAt: "11/29",
    thinkingLevel: "low",
    runProfileId: "ecommerce_copilot",
    totalTokens: 5120,
    contextWindow: 128000,
    messages: [
      {
        id: "m_w1",
        role: "user",
        timestamp: "11/29 14:20",
        content: "Nordic Nest UK 哪几个 SKU 可售天数低于 14 天？",
      },
      {
        id: "m_w2",
        role: "assistant",
        timestamp: "11/29 14:21",
        content:
          "英国站目前有 2 个 SKU 低于 14 天安全库存线：极简充电无线台灯（暖光款）剩余 96 件（预计可售 9 天），以及双层保温随行杯 40oz 雾霾蓝剩余 140 件（预计可售 12 天）。建议本周内安排头程补货并适当回调达人定向寄样配额。",
      },
    ],
  },
  {
    id: "sess_archived_1",
    title: "11 月中旬客服话术合规审计（已归档）",
    pinned: false,
    archived: true,
    channel: "desktop",
    shopScope: "Aurora Beauty US",
    updatedAt: "11/18",
    thinkingLevel: "medium",
    runProfileId: "cs_specialist",
    totalTokens: 11200,
    contextWindow: 128000,
    messages: [
      {
        id: "m_ar1",
        role: "user",
        timestamp: "11/18 10:15",
        content: "检查 Aurora Beauty US 所有精华液商品的客服回复里是否出现过功效承诺违禁词。",
      },
      {
        id: "m_ar2",
        role: "assistant",
        timestamp: "11/18 10:16",
        content: "已抽检近 500 条美妆客服对话记录，未发现违规医疗功效承诺；已同步补充 2 条过敏退换标准口径至商品知识库。",
      },
    ],
  },
];

// ============================================================================
// 2. Shops Management Data (ShopsPageV2)
// ============================================================================

export type ShopAuthStatus = "AUTHORIZED" | "TOKEN_EXPIRED" | "DISCONNECTED";
export type AdsReadinessStatus = "READY" | "NO_GMV_MAX" | "UNBOUND";

export interface ManagedShop {
  id: string;
  collectionKey: string;
  collectionLabel?: string;
  shopName: string;
  alias: string;
  platform: "TIKTOK_SHOP";
  region: CountryCode;
  regionLabel: string;
  authStatus: ShopAuthStatus;
  csBalanceLabel: string;
  csBalanceTone: "emerald" | "teal" | "amber" | "rose" | "neutral";
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
  todayOrders: number;
  todayGmv: string;
  adsReadiness: {
    status: AdsReadinessStatus;
    advertiserAccounts: { id: string; name: string }[];
    gmvMaxAccount?: string;
  };
  services: {
    csEnabled: boolean;
    wmsEnabled: boolean;
    affiliateEnabled: boolean;
  };
  csConfig: {
    runProfileId: string;
    deviceBound: boolean;
    deviceName: string;
    unpaidReachoutEnabled: boolean;
    unpaidDelayMinutes: string;
    unpaidHoldoutPercent: string;
    reviewOptimizationEnabled: boolean;
    badReviewReachoutEnabled: boolean;
    badReviewStars: string;
    escalationChannel: string;
    escalationRecipient: string;
    businessPrompt: string;
  };
  wmsConfig: {
    warehouses: { code: string; name: string; region: string; syncedSkus: number; status: string }[];
  };
  affiliateConfig: {
    runProfileId: string;
    dailyOutreachLimit: number;
    minExpectedSalesUnits: number;
    sampleFollowUpEnabled: boolean;
    whatsappConnected: boolean;
    emailConnected: boolean;
    businessPrompt: string;
  };
}

export const INITIAL_MANAGED_SHOPS: ManagedShop[] = [
  {
    id: "shop_brightloom_us",
    collectionKey: "brightloom",
    collectionLabel: "Brightloom 品牌组",
    shopName: "Brightloom US",
    alias: "美区家居主力店",
    platform: "TIKTOK_SHOP",
    region: "US",
    regionLabel: "美国站 (US)",
    authStatus: "AUTHORIZED",
    csBalanceLabel: "专业版 · 剩 28 天",
    csBalanceTone: "emerald",
    accessTokenExpiresAt: "2026-12-28 14:30",
    refreshTokenExpiresAt: "2027-05-15 14:30",
    todayOrders: 386,
    todayGmv: "$18,420",
    adsReadiness: {
      status: "READY",
      advertiserAccounts: [
        { id: "739184021955", name: "Brightloom US Main Ads" },
        { id: "739184029811", name: "Brightloom US Spark Scaling" },
      ],
      gmvMaxAccount: "Brightloom US Main Ads (739184021955)",
    },
    services: {
      csEnabled: true,
      wmsEnabled: true,
      affiliateEnabled: true,
    },
    csConfig: {
      runProfileId: "cs_specialist",
      deviceBound: true,
      deviceName: "MacBook Pro (深圳运营 01)",
      unpaidReachoutEnabled: true,
      unpaidDelayMinutes: "15",
      unpaidHoldoutPercent: "10",
      reviewOptimizationEnabled: true,
      badReviewReachoutEnabled: true,
      badReviewStars: "3",
      escalationChannel: "feishu",
      escalationRecipient: "美区售后值班群",
      businessPrompt:
        "优先安抚买家情绪；破损件先引导上传外箱与商品照片。单笔退款超过 $60 必须升级人工拍板，不主动承诺站外补偿。",
    },
    wmsConfig: {
      warehouses: [
        { code: "US-LAX-01", name: "美西洛杉矶官方合作仓", region: "CA, US", syncedSkus: 42, status: "同步正常" },
        { code: "US-NJ-02", name: "美东新泽西 FBT 仓", region: "NJ, US", syncedSkus: 18, status: "同步正常" },
      ],
    },
    affiliateConfig: {
      runProfileId: "affiliate_operator",
      dailyOutreachLimit: 260,
      minExpectedSalesUnits: 12,
      sampleFollowUpEnabled: true,
      whatsappConnected: true,
      emailConnected: true,
      businessPrompt:
        "优先邀约美区家居收纳、厨房改造垂类达人；基础公开佣金 15%，近 30 天 GMV 超 $10k 可给 20% 定向高佣。",
    },
  },
  {
    id: "shop_brightloom_uk",
    collectionKey: "brightloom",
    collectionLabel: "Brightloom 品牌组",
    shopName: "Brightloom Home UK",
    alias: "英区家居二店",
    platform: "TIKTOK_SHOP",
    region: "UK",
    regionLabel: "英国站 (UK)",
    authStatus: "AUTHORIZED",
    csBalanceLabel: "专业版 · 剩 28 天",
    csBalanceTone: "emerald",
    accessTokenExpiresAt: "2026-12-26 09:15",
    refreshTokenExpiresAt: "2027-04-30 09:15",
    todayOrders: 94,
    todayGmv: "£3,410",
    adsReadiness: {
      status: "NO_GMV_MAX",
      advertiserAccounts: [{ id: "740112994012", name: "Brightloom UK Direct" }],
    },
    services: {
      csEnabled: true,
      wmsEnabled: true,
      affiliateEnabled: true,
    },
    csConfig: {
      runProfileId: "cs_specialist",
      deviceBound: true,
      deviceName: "MacBook Pro (深圳运营 01)",
      unpaidReachoutEnabled: true,
      unpaidDelayMinutes: "20",
      unpaidHoldoutPercent: "5",
      reviewOptimizationEnabled: true,
      badReviewReachoutEnabled: false,
      badReviewStars: "2",
      escalationChannel: "feishu",
      escalationRecipient: "欧洲站运营群",
      businessPrompt: "使用英式礼貌英文沟通，遵守 UK 14 天无理由退货政策说明，涉及破损先核验 Royal Mail 轨迹。",
    },
    wmsConfig: {
      warehouses: [
        { code: "UK-BHX-01", name: "伯明翰本地海外仓", region: "UK", syncedSkus: 26, status: "同步正常" },
      ],
    },
    affiliateConfig: {
      runProfileId: "affiliate_operator",
      dailyOutreachLimit: 120,
      minExpectedSalesUnits: 8,
      sampleFollowUpEnabled: true,
      whatsappConnected: false,
      emailConnected: true,
      businessPrompt: "重点跟进英国本土生活好物博主，强调 48 小时英国本地仓直发优势。",
    },
  },
  {
    id: "shop_lumen_de",
    collectionKey: "lumen",
    shopName: "Lumen Home DE",
    alias: "德区厨具旗舰店",
    platform: "TIKTOK_SHOP",
    region: "DE",
    regionLabel: "德国站 (DE)",
    authStatus: "AUTHORIZED",
    csBalanceLabel: "标准版 · 剩 19 天",
    csBalanceTone: "teal",
    accessTokenExpiresAt: "2026-12-19 18:00",
    refreshTokenExpiresAt: "2027-03-19 18:00",
    todayOrders: 158,
    todayGmv: "€6,890",
    adsReadiness: {
      status: "READY",
      advertiserAccounts: [{ id: "738221048821", name: "Lumen DE GMV Max" }],
      gmvMaxAccount: "Lumen DE GMV Max (738221048821)",
    },
    services: {
      csEnabled: true,
      wmsEnabled: true,
      affiliateEnabled: true,
    },
    csConfig: {
      runProfileId: "cs_specialist",
      deviceBound: true,
      deviceName: "Mac Studio (欧洲客服坐席)",
      unpaidReachoutEnabled: true,
      unpaidDelayMinutes: "15",
      unpaidHoldoutPercent: "10",
      reviewOptimizationEnabled: true,
      badReviewReachoutEnabled: true,
      badReviewStars: "3",
      escalationChannel: "feishu",
      escalationRecipient: "德区售后值班群",
      businessPrompt: "全程使用标准德语 Sie 敬语回复；DHL 退货包裹签收后提示人工 4 小时内完成质检放款。",
    },
    wmsConfig: {
      warehouses: [
        { code: "DE-FRA-01", name: "法兰克福高硼硅专线仓", region: "DE", syncedSkus: 31, status: "同步正常" },
      ],
    },
    affiliateConfig: {
      runProfileId: "affiliate_operator",
      dailyOutreachLimit: 150,
      minExpectedSalesUnits: 10,
      sampleFollowUpEnabled: true,
      whatsappConnected: true,
      emailConnected: true,
      businessPrompt: "针对德国厨房烘焙和收纳创作者突出高硼硅耐温与食品级认证卖点。",
    },
  },
  {
    id: "shop_nordic_uk",
    collectionKey: "nordic",
    shopName: "Nordic Nest UK",
    alias: "英区灯具与杯具",
    platform: "TIKTOK_SHOP",
    region: "UK",
    regionLabel: "英国站 (UK)",
    authStatus: "AUTHORIZED",
    csBalanceLabel: "专业版 · 剩 42 天",
    csBalanceTone: "emerald",
    accessTokenExpiresAt: "2027-01-12 11:20",
    refreshTokenExpiresAt: "2027-06-10 11:20",
    todayOrders: 124,
    todayGmv: "£5,120",
    adsReadiness: {
      status: "READY",
      advertiserAccounts: [{ id: "741009382741", name: "Nordic Nest UK Ads" }],
      gmvMaxAccount: "Nordic Nest UK Ads (741009382741)",
    },
    services: {
      csEnabled: true,
      wmsEnabled: true,
      affiliateEnabled: false,
    },
    csConfig: {
      runProfileId: "cs_specialist",
      deviceBound: true,
      deviceName: "Mac Studio (欧洲客服坐席)",
      unpaidReachoutEnabled: false,
      unpaidDelayMinutes: "30",
      unpaidHoldoutPercent: "5",
      reviewOptimizationEnabled: true,
      badReviewReachoutEnabled: true,
      badReviewStars: "2",
      escalationChannel: "wecom",
      escalationRecipient: "英区灯具售后群",
      businessPrompt: "买家咨询英规插头或 USB-C 充电时长时直接引用商品知识库参数；缺货色号主动推荐替代色。",
    },
    wmsConfig: {
      warehouses: [
        { code: "UK-MAN-02", name: "曼彻斯特轻小件仓", region: "UK", syncedSkus: 22, status: "2 个 SKU 预警" },
      ],
    },
    affiliateConfig: {
      runProfileId: "affiliate_operator",
      dailyOutreachLimit: 80,
      minExpectedSalesUnits: 6,
      sampleFollowUpEnabled: false,
      whatsappConnected: false,
      emailConnected: false,
      businessPrompt: "待开启英国区达人规模建联。",
    },
  },
  {
    id: "shop_aurora_us",
    collectionKey: "aurora",
    shopName: "Aurora Beauty US",
    alias: "美区个护美妆店",
    platform: "TIKTOK_SHOP",
    region: "US",
    regionLabel: "美国站 (US)",
    authStatus: "AUTHORIZED",
    csBalanceLabel: "试用中 · 剩 6 天",
    csBalanceTone: "amber",
    accessTokenExpiresAt: "2026-12-22 20:05",
    refreshTokenExpiresAt: "2027-05-01 20:05",
    todayOrders: 142,
    todayGmv: "$4,310",
    adsReadiness: {
      status: "READY",
      advertiserAccounts: [{ id: "739881023441", name: "Aurora Beauty US Ads" }],
      gmvMaxAccount: "Aurora Beauty US Ads (739881023441)",
    },
    services: {
      csEnabled: true,
      wmsEnabled: false,
      affiliateEnabled: true,
    },
    csConfig: {
      runProfileId: "cs_specialist",
      deviceBound: true,
      deviceName: "MacBook Pro (美妆运营 02)",
      unpaidReachoutEnabled: true,
      unpaidDelayMinutes: "10",
      unpaidHoldoutPercent: "10",
      reviewOptimizationEnabled: true,
      badReviewReachoutEnabled: true,
      badReviewStars: "3",
      escalationChannel: "feishu",
      escalationRecipient: "美妆合规与售后群",
      businessPrompt:
        "严格遵守 FDA 与 TikTok Shop 美妆合规红线，严禁使用 cure、heal、permanent 等医疗词汇；敏感肌咨询建议先做耳后测试。",
    },
    wmsConfig: {
      warehouses: [],
    },
    affiliateConfig: {
      runProfileId: "affiliate_operator",
      dailyOutreachLimit: 200,
      minExpectedSalesUnits: 15,
      sampleFollowUpEnabled: true,
      whatsappConnected: true,
      emailConnected: true,
      businessPrompt: "优先合作 GRWM 与日常护肤测评垂类美妆达人，统一附带合规话术提醒卡。",
    },
  },
  {
    id: "shop_kova_us",
    collectionKey: "kova",
    shopName: "Kova Living US",
    alias: "美区软装测试店",
    platform: "TIKTOK_SHOP",
    region: "US",
    regionLabel: "美国站 (US)",
    authStatus: "TOKEN_EXPIRED",
    csBalanceLabel: "已暂停 · 需续授权",
    csBalanceTone: "rose",
    accessTokenExpiresAt: "2026-11-28 08:00",
    refreshTokenExpiresAt: "2026-12-05 08:00",
    todayOrders: 0,
    todayGmv: "$0",
    adsReadiness: {
      status: "UNBOUND",
      advertiserAccounts: [],
    },
    services: {
      csEnabled: false,
      wmsEnabled: false,
      affiliateEnabled: false,
    },
    csConfig: {
      runProfileId: "cs_specialist",
      deviceBound: false,
      deviceName: "未绑定设备",
      unpaidReachoutEnabled: false,
      unpaidDelayMinutes: "15",
      unpaidHoldoutPercent: "5",
      reviewOptimizationEnabled: false,
      badReviewReachoutEnabled: false,
      badReviewStars: "3",
      escalationChannel: "feishu",
      escalationRecipient: "美区售后值班群",
      businessPrompt: "请先完成重新授权后再启用 AI 客服托管。",
    },
    wmsConfig: {
      warehouses: [],
    },
    affiliateConfig: {
      runProfileId: "affiliate_operator",
      dailyOutreachLimit: 100,
      minExpectedSalesUnits: 8,
      sampleFollowUpEnabled: false,
      whatsappConnected: false,
      emailConnected: false,
      businessPrompt: "请先完成重新授权后再启用达人建联。",
    },
  },
];

// ============================================================================
// 3. Shop Analytics Data (ShopAnalyticsPageV2)
// ============================================================================

export type AnalyticsDateRange = "7d" | "30d" | "90d";
export type AnalyticsMetricKey = "GMV" | "CVR" | "OTDR" | "NRR" | "NBFR" | "SFCR" | "AHT" | "IM_DSAT";

export interface AnalyticsMetricDef {
  key: AnalyticsMetricKey;
  shortLabel: string;
  title: string;
  unit: "$" | "%" | "min";
  higherIsBetter: boolean;
  description: string;
}

export const ANALYTICS_METRICS: AnalyticsMetricDef[] = [
  {
    key: "GMV",
    shortLabel: "GMV 趋势",
    title: "店铺日度 GMV 走势",
    unit: "$",
    higherIsBetter: true,
    description: "按选定店铺汇总每日成交额（折算 USD 口径）",
  },
  {
    key: "CVR",
    shortLabel: "转化率",
    title: "商品详情页下单转化率",
    unit: "%",
    higherIsBetter: true,
    description: "独立访客到有效支付订单的转化比例",
  },
  {
    key: "OTDR",
    shortLabel: "OTDR",
    title: "准时送达率 (On-Time Delivery Rate)",
    unit: "%",
    higherIsBetter: true,
    description: "承诺时效内送达订单占比，优秀线 >= 95.0%",
  },
  {
    key: "NRR",
    shortLabel: "NRR",
    title: "差评率 (Negative Review Rate)",
    unit: "%",
    higherIsBetter: false,
    description: "1 到 2 星差评占总评价比例，优秀线 <= 1.2%",
  },
  {
    key: "NBFR",
    shortLabel: "NBFR",
    title: "非买家责任退货退款率",
    unit: "%",
    higherIsBetter: false,
    description: "因破损、错发或货不对板导致的退货退款率",
  },
  {
    key: "SFCR",
    shortLabel: "SFCR",
    title: "卖责取消率 (Seller-Fault Cancel Rate)",
    unit: "%",
    higherIsBetter: false,
    description: "因缺货或超时未发导致的卖责取消率，优秀线 <= 1.0%",
  },
  {
    key: "AHT",
    shortLabel: "AHT",
    title: "客服平均响应时长 (分钟)",
    unit: "min",
    higherIsBetter: false,
    description: "买家首条咨询到有效回复的平均耗时，AI 托管可压低至 2 分钟内",
  },
  {
    key: "IM_DSAT",
    shortLabel: "IM DSAT",
    title: "IM 客服不满意率",
    unit: "%",
    higherIsBetter: false,
    description: "买家对客服会话打低分的比例，优秀线 <= 4.0%",
  },
];

export interface AnalyticsShopProfile {
  shopId: string;
  shopName: string;
  alias: string;
  market: CountryCode;
  marketName: string;
  color: string;
  spsScore: number;
  spsTier: string;
  peerPercentile: number;
  observedAt: string;
  gmv30d: number;
  orders30d: number;
  cvr: number;
  metrics: Record<AnalyticsMetricKey, number>;
  metricStatusText: Record<AnalyticsMetricKey, string>;
  topIssues: string[];
  topIssueSummary: string;
  diagnosisSummary: string;
  diagnosisDetail: string;
  numeratorLabel: string;
  numeratorValue: string;
  denominatorLabel: string;
  denominatorValue: string;
  excellentThreshold: string;
  poorThreshold: string;
  distribution: { label: string; count: number; percent: number }[];
}

export const ANALYTICS_SHOPS: AnalyticsShopProfile[] = [
  {
    shopId: "shop_brightloom_us",
    shopName: "Brightloom US",
    alias: "美区家居主力店",
    market: "US",
    marketName: "美国站 (US)",
    color: "#0754AD",
    spsScore: 4.78,
    spsTier: "卓越表现 · Top Tier",
    peerPercentile: 92.4,
    observedAt: "今天 19:30",
    gmv30d: 492800,
    orders30d: 10420,
    cvr: 4.82,
    metrics: {
      GMV: 18420,
      CVR: 4.82,
      OTDR: 97.4,
      NRR: 0.82,
      NBFR: 1.15,
      SFCR: 0.42,
      AHT: 1.4,
      IM_DSAT: 2.3,
    },
    metricStatusText: {
      GMV: "环比 +18.6%",
      CVR: "领先类目",
      OTDR: "优秀",
      NRR: "优秀",
      NBFR: "良好",
      SFCR: "优秀",
      AHT: "极速响应",
      IM_DSAT: "优秀",
    },
    topIssues: ["亚克力盖运输裂损", "大件外箱挤压"],
    topIssueSummary: "破损客诉集中在旋转收纳架 2 件套美东长途线路，已建议增加 EPE 护角。",
    diagnosisSummary: "整体履约与客服表现稳居美区家居 Top 10%",
    diagnosisDetail: "AI 客服已承接 89% 售前尺码咨询，将 IM DSAT 稳定控制在 2.3%，助力转化率环比提升 0.6pp。",
    numeratorLabel: "准时达标订单",
    numeratorValue: "10,149",
    denominatorLabel: "统计周期总单量",
    denominatorValue: "10,420",
    excellentThreshold: ">= 95.0%",
    poorThreshold: "< 88.0%",
    distribution: [
      { label: "2 日内送达", count: 6410, percent: 61.5 },
      { label: "3 至 4 日送达", count: 3739, percent: 35.9 },
      { label: "超时送达", count: 271, percent: 2.6 },
    ],
  },
  {
    shopId: "shop_aurora_us",
    shopName: "Aurora Beauty US",
    alias: "美区个护美妆店",
    market: "US",
    marketName: "美国站 (US)",
    color: "#086B74",
    spsScore: 4.66,
    spsTier: "优秀表现 · High",
    peerPercentile: 86.1,
    observedAt: "今天 19:30",
    gmv30d: 126400,
    orders30d: 3980,
    cvr: 5.36,
    metrics: {
      GMV: 4310,
      CVR: 5.36,
      OTDR: 96.2,
      NRR: 1.04,
      NBFR: 0.92,
      SFCR: 0.65,
      AHT: 1.1,
      IM_DSAT: 2.8,
    },
    metricStatusText: {
      GMV: "环比 +12.4%",
      CVR: "转化强劲",
      OTDR: "优秀",
      NRR: "优秀",
      NBFR: "优秀",
      SFCR: "优秀",
      AHT: "极速响应",
      IM_DSAT: "优秀",
    },
    topIssues: ["敏感肌肤质适配咨询", "泵头压嘴偶发渗液"],
    topIssueSummary: "商品知识库补全肤质测试指引后，近 7 天美妆相关退货率下降 0.31pp。",
    diagnosisSummary: "达人视频带动高转化，客服响应速度全店最快",
    diagnosisDetail: "AI 托管率达 91%，平均首响 1.1 分钟，建议重点关注新品玻璃滴管瓶的防漏封装。",
    numeratorLabel: "准时达标订单",
    numeratorValue: "3,829",
    denominatorLabel: "统计周期总单量",
    denominatorValue: "3,980",
    excellentThreshold: ">= 95.0%",
    poorThreshold: "< 88.0%",
    distribution: [
      { label: "2 日内送达", count: 2510, percent: 63.1 },
      { label: "3 至 4 日送达", count: 1319, percent: 33.1 },
      { label: "超时送达", count: 151, percent: 3.8 },
    ],
  },
  {
    shopId: "shop_lumen_de",
    shopName: "Lumen Home DE",
    alias: "德区厨具旗舰店",
    market: "DE",
    marketName: "德国站 (DE)",
    color: "#D97706",
    spsScore: 4.34,
    spsTier: "良好 · 需关注履约",
    peerPercentile: 74.5,
    observedAt: "今天 19:25",
    gmv30d: 198600,
    orders30d: 4610,
    cvr: 3.94,
    metrics: {
      GMV: 6890,
      CVR: 3.94,
      OTDR: 93.8,
      NRR: 1.48,
      NBFR: 1.84,
      SFCR: 0.78,
      AHT: 2.3,
      IM_DSAT: 4.2,
    },
    metricStatusText: {
      GMV: "环比 +6.8%",
      CVR: "平稳",
      OTDR: "略低于优秀线",
      NRR: "需关注",
      NBFR: "需关注",
      SFCR: "良好",
      AHT: "达标",
      IM_DSAT: "临界预警",
    },
    topIssues: ["DHL 退件核验超时", "玻璃盒盖硅胶圈松动"],
    topIssueSummary: "德国站黑五大促后 DHL 末端延迟导致 OTDR 跌破 95%，且 1 笔退件核验超时。",
    diagnosisSummary: "需缩短退货放款处理时长以拉升 IM 满意度",
    diagnosisDetail: "建议在店铺设置中将德国站退件签收提醒缩短至 2 小时内，并在商品知识库增加洗碗机清洗注意事项。",
    numeratorLabel: "准时达标订单",
    numeratorValue: "4,324",
    denominatorLabel: "统计周期总单量",
    denominatorValue: "4,610",
    excellentThreshold: ">= 95.0%",
    poorThreshold: "< 88.0%",
    distribution: [
      { label: "2 日内送达", count: 2180, percent: 47.3 },
      { label: "3 至 4 日送达", count: 2144, percent: 46.5 },
      { label: "超时送达", count: 286, percent: 6.2 },
    ],
  },
  {
    shopId: "shop_nordic_uk",
    shopName: "Nordic Nest UK",
    alias: "英区灯具与杯具",
    market: "UK",
    marketName: "英国站 (UK)",
    color: "#20C4D4",
    spsScore: 4.71,
    spsTier: "优秀表现 · High",
    peerPercentile: 89.2,
    observedAt: "今天 19:28",
    gmv30d: 154900,
    orders30d: 3560,
    cvr: 4.45,
    metrics: {
      GMV: 5120,
      CVR: 4.45,
      OTDR: 96.9,
      NRR: 0.91,
      NBFR: 1.05,
      SFCR: 0.51,
      AHT: 1.6,
      IM_DSAT: 2.6,
    },
    metricStatusText: {
      GMV: "环比 +14.2%",
      CVR: "良好",
      OTDR: "优秀",
      NRR: "优秀",
      NBFR: "优秀",
      SFCR: "优秀",
      AHT: "极速响应",
      IM_DSAT: "优秀",
    },
    topIssues: ["雾霾蓝杯盖配件咨询", "无线台灯续航问答"],
    topIssueSummary: "商品知识库覆盖率 100%，售前咨询转下单率达 34.2%。",
    diagnosisSummary: "英国站履约与口碑均衡，注意低库存补货节奏",
    diagnosisDetail: "极简无线台灯可售天数仅余 9 天，建议提前补仓避免卖责取消率 (SFCR) 抬升。",
    numeratorLabel: "准时达标订单",
    numeratorValue: "3,450",
    denominatorLabel: "统计周期总单量",
    denominatorValue: "3,560",
    excellentThreshold: ">= 95.0%",
    poorThreshold: "< 88.0%",
    distribution: [
      { label: "2 日内送达", count: 2390, percent: 67.1 },
      { label: "3 至 4 日送达", count: 1060, percent: 29.8 },
      { label: "超时送达", count: 110, percent: 3.1 },
    ],
  },
];

export interface AnalyticsTrendPoint {
  date: string;
  shop_brightloom_us: number;
  shop_aurora_us: number;
  shop_lumen_de: number;
  shop_nordic_uk: number;
}

export function buildAnalyticsTrend(
  metric: AnalyticsMetricKey,
  range: AnalyticsDateRange
): AnalyticsTrendPoint[] {
  const datesByRange: Record<AnalyticsDateRange, string[]> = {
    "7d": ["11/25", "11/26", "11/27", "11/28", "11/29", "11/30", "12/01"],
    "30d": ["11/03", "11/07", "11/11", "11/15", "11/19", "11/23", "11/27", "12/01"],
    "90d": ["09/10", "09/24", "10/08", "10/22", "11/05", "11/19", "11/26", "12/01"],
  };
  const dates = datesByRange[range];

  const curves: Record<AnalyticsMetricKey, Record<string, number[]>> = {
    GMV: {
      shop_brightloom_us: [14200, 15100, 15800, 16400, 17150, 17890, 18120, 18420],
      shop_aurora_us: [3450, 3620, 3780, 3910, 4050, 4120, 4240, 4310],
      shop_lumen_de: [5920, 6100, 6240, 6390, 6510, 6680, 6750, 6890],
      shop_nordic_uk: [4180, 4320, 4490, 4610, 4780, 4920, 5040, 5120],
    },
    CVR: {
      shop_brightloom_us: [4.25, 4.38, 4.46, 4.52, 4.61, 4.7, 4.76, 4.82],
      shop_aurora_us: [4.88, 4.95, 5.04, 5.12, 5.18, 5.24, 5.31, 5.36],
      shop_lumen_de: [3.72, 3.79, 3.84, 3.88, 3.85, 3.9, 3.92, 3.94],
      shop_nordic_uk: [4.05, 4.12, 4.18, 4.26, 4.31, 4.38, 4.41, 4.45],
    },
    OTDR: {
      shop_brightloom_us: [96.4, 96.7, 96.9, 97.1, 97.0, 97.2, 97.3, 97.4],
      shop_aurora_us: [95.4, 95.6, 95.8, 95.9, 96.0, 96.1, 96.1, 96.2],
      shop_lumen_de: [95.2, 94.9, 94.6, 94.3, 94.1, 93.9, 93.7, 93.8],
      shop_nordic_uk: [96.1, 96.3, 96.5, 96.6, 96.7, 96.8, 96.8, 96.9],
    },
    NRR: {
      shop_brightloom_us: [1.05, 1.01, 0.96, 0.93, 0.89, 0.86, 0.84, 0.82],
      shop_aurora_us: [1.28, 1.24, 1.19, 1.15, 1.12, 1.09, 1.06, 1.04],
      shop_lumen_de: [1.32, 1.35, 1.39, 1.42, 1.45, 1.47, 1.49, 1.48],
      shop_nordic_uk: [1.08, 1.04, 1.02, 0.99, 0.96, 0.94, 0.92, 0.91],
    },
    NBFR: {
      shop_brightloom_us: [1.36, 1.32, 1.28, 1.25, 1.22, 1.19, 1.17, 1.15],
      shop_aurora_us: [1.14, 1.1, 1.06, 1.02, 0.99, 0.96, 0.94, 0.92],
      shop_lumen_de: [1.62, 1.66, 1.71, 1.74, 1.78, 1.81, 1.83, 1.84],
      shop_nordic_uk: [1.21, 1.18, 1.15, 1.12, 1.1, 1.08, 1.06, 1.05],
    },
    SFCR: {
      shop_brightloom_us: [0.58, 0.55, 0.52, 0.49, 0.47, 0.45, 0.43, 0.42],
      shop_aurora_us: [0.81, 0.78, 0.75, 0.72, 0.7, 0.68, 0.66, 0.65],
      shop_lumen_de: [0.72, 0.74, 0.75, 0.76, 0.77, 0.79, 0.78, 0.78],
      shop_nordic_uk: [0.64, 0.61, 0.59, 0.57, 0.55, 0.53, 0.52, 0.51],
    },
    AHT: {
      shop_brightloom_us: [2.1, 1.9, 1.8, 1.7, 1.6, 1.5, 1.4, 1.4],
      shop_aurora_us: [1.7, 1.6, 1.5, 1.4, 1.3, 1.2, 1.1, 1.1],
      shop_lumen_de: [2.9, 2.8, 2.7, 2.6, 2.5, 2.4, 2.4, 2.3],
      shop_nordic_uk: [2.3, 2.2, 2.0, 1.9, 1.8, 1.7, 1.6, 1.6],
    },
    IM_DSAT: {
      shop_brightloom_us: [3.1, 2.9, 2.8, 2.7, 2.6, 2.5, 2.4, 2.3],
      shop_aurora_us: [3.5, 3.4, 3.2, 3.1, 3.0, 2.9, 2.9, 2.8],
      shop_lumen_de: [3.8, 3.9, 4.0, 4.1, 4.1, 4.2, 4.3, 4.2],
      shop_nordic_uk: [3.2, 3.1, 3.0, 2.9, 2.8, 2.7, 2.6, 2.6],
    },
  };

  const base = curves[metric];
  const offset = base.shop_brightloom_us.length - dates.length;
  const multiplier = range === "90d" ? 0.94 : range === "30d" ? 0.98 : 1;

  return dates.map((date, idx) => {
    const i = idx + offset;
    const scale = metric === "GMV" ? multiplier : 1;
    return {
      date,
      shop_brightloom_us: Number((base.shop_brightloom_us[i] * scale).toFixed(metric === "GMV" ? 0 : 2)),
      shop_aurora_us: Number((base.shop_aurora_us[i] * scale).toFixed(metric === "GMV" ? 0 : 2)),
      shop_lumen_de: Number((base.shop_lumen_de[i] * scale).toFixed(metric === "GMV" ? 0 : 2)),
      shop_nordic_uk: Number((base.shop_nordic_uk[i] * scale).toFixed(metric === "GMV" ? 0 : 2)),
    };
  });
}

export interface TopSkuRow {
  sku: string;
  title: string;
  shopId: string;
  shopName: string;
  country: CountryCode;
  thumbKind: ProductThumbKind;
  unitsSold: number;
  gmvUsd: number;
  conversionRate: number;
  refundRate: number;
  knowledgeLinked: boolean;
  knowledgeCardId?: string;
}

export const TOP_SKU_ROWS: TopSkuRow[] = [
  {
    sku: "BL-ORG-360-2PK",
    title: "厨房台面 360° 旋转调料收纳架 2 件套",
    shopId: "shop_brightloom_us",
    shopName: "Brightloom US",
    country: "US",
    thumbKind: "organizer",
    unitsSold: 4280,
    gmvUsd: 192420,
    conversionRate: 5.42,
    refundRate: 1.4,
    knowledgeLinked: true,
    knowledgeCardId: "pk_1",
  },
  {
    sku: "LH-GLS-6PK-DE",
    title: "高硼硅玻璃密封保鲜盒 6 件组（可微波烤箱）",
    shopId: "shop_lumen_de",
    shopName: "Lumen Home DE",
    country: "DE",
    thumbKind: "containers",
    unitsSold: 3190,
    gmvUsd: 118950,
    conversionRate: 4.18,
    refundRate: 2.1,
    knowledgeLinked: true,
    knowledgeCardId: "pk_2",
  },
  {
    sku: "NN-LMP-CORDLESS",
    title: "极简无线充电触摸台灯（三色温无极调光）",
    shopId: "shop_nordic_uk",
    shopName: "Nordic Nest UK",
    country: "UK",
    thumbKind: "lamp",
    unitsSold: 2640,
    gmvUsd: 98420,
    conversionRate: 4.76,
    refundRate: 0.9,
    knowledgeLinked: true,
    knowledgeCardId: "pk_3",
  },
  {
    sku: "AB-SERUM-VC30",
    title: "Aurora 维 C 透亮修护精华液 30ml（敏感肌适用）",
    shopId: "shop_aurora_us",
    shopName: "Aurora Beauty US",
    country: "US",
    thumbKind: "bundle",
    unitsSold: 2950,
    gmvUsd: 85550,
    conversionRate: 5.84,
    refundRate: 1.1,
    knowledgeLinked: true,
    knowledgeCardId: "pk_4",
  },
  {
    sku: "NN-TMB-40OZ-BLU",
    title: "双层真空不锈钢保温随行杯 40oz（雾霾蓝）",
    shopId: "shop_nordic_uk",
    shopName: "Nordic Nest UK",
    country: "UK",
    thumbKind: "tumbler",
    unitsSold: 1940,
    gmvUsd: 62080,
    conversionRate: 4.21,
    refundRate: 0.8,
    knowledgeLinked: true,
    knowledgeCardId: "pk_5",
  },
  {
    sku: "BL-FRIDGE-BIN4",
    title: "冰箱抽屉式透明分隔收纳盒 4 件组",
    shopId: "shop_brightloom_us",
    shopName: "Brightloom US",
    country: "US",
    thumbKind: "containers",
    unitsSold: 1580,
    gmvUsd: 54980,
    conversionRate: 3.92,
    refundRate: 1.6,
    knowledgeLinked: false,
  },
];

// ============================================================================
// 4. Product Knowledge Base Data (ProductKnowledgePageV2)
// ============================================================================

export type KnowledgeStatus = "ACTIVE" | "ARCHIVED";

export interface KnowledgeProductBinding {
  id: string;
  shopId: string;
  shopName: string;
  country: CountryCode;
  productId: string;
  productTitle: string;
  sellerSkus: string[];
  priceLabel: string;
}

export interface ProductKnowledgeItem {
  id: string;
  name: string;
  merchantPid: string;
  status: KnowledgeStatus;
  revision: number;
  thumbKind: ProductThumbKind;
  updatedAt: string;
  csCitations7d: number;
  syncToCs: boolean;
  syncToAffiliate: boolean;
  usageInstructionsMarkdown: string;
  qaMarkdown: string;
  creativeCasesMarkdown: string;
  bindings: KnowledgeProductBinding[];
}

export interface DiscoverableProductCandidate {
  shopId: string;
  shopName: string;
  country: CountryCode;
  productId: string;
  productTitle: string;
  sellerSkus: string[];
  priceLabel: string;
  existingKnowledgeId?: string;
  existingKnowledgeName?: string;
}

export const INITIAL_KNOWLEDGE_ITEMS: ProductKnowledgeItem[] = [
  {
    id: "pk_1",
    name: "厨房台面 360° 旋转调料收纳架 2 件套",
    merchantPid: "PK-BL-ORG360",
    status: "ACTIVE",
    revision: 4,
    thumbKind: "organizer",
    updatedAt: "今天 16:40",
    csCitations7d: 486,
    syncToCs: true,
    syncToAffiliate: true,
    usageInstructionsMarkdown: `## 核心卖点与材质规格
- 直径 11.5 英寸加宽托盘，单层实测承重 12 lbs（可稳放 8 瓶标准玻璃调料瓶）。
- 底部升级 304 不锈钢滚珠轴承，360° 静音顺滑旋转，单手即可取放最内层酱料。
- 食品级加厚透明 PET 材质，自带可拆卸防滑硅胶内垫，清水冲洗即可洁净。

## 适用场景与安装指引
- 开箱即用，无需螺丝或工具组装；适用厨房台面、吊柜、冰箱冷藏层与浴室梳妆台。
- 请勿放入 60°C 以上高温洗碗机，以免透明 PET 边沿变形。`,
    qaMarkdown: `## 买家高频 FAQ（AI 客服直接引用）
- **Q: 可以放进洗碗机清洗吗？**
  **A:** 不建议放洗碗机，PET 材质建议用温水加洗洁精手洗，硅胶防滑垫可拆下单独冲洗。
- **Q: 收到发现外箱挤压或亚克力/透明边缘有裂纹怎么处理？**
  **A:** 请先拍摄受损部位与物流面单照片，单件受损我们支持免费补发配件或协商部分补偿，无需退回大件。
- **Q: 2 件套可以叠放使用吗？**
  **A:** 本款为独立 2 件组（9 英寸 + 11.5 英寸各一），建议分开摆放灶台与冰箱，不建议直接叠高承重。`,
    creativeCasesMarkdown: `## 尺码退换政策与合规禁语
- 退换政策：美区 30 天内支持无理由退换；质量破损件在 $60 权限内可优先协商补发或部分赔付。
- 达人脚本切口：主打「杂乱橱柜 10 秒改造」「单手转出角落老干妈/橄榄油」前后对比画面。
- 合规红线：严禁宣称「永不破裂 / Unbreakable」「医用级抗菌」或引导买家站外加微信/改好评。`,
    bindings: [
      {
        id: "b_101",
        shopId: "shop_brightloom_us",
        shopName: "Brightloom US",
        country: "US",
        productId: "172948102944",
        productTitle: "Brightloom 2-Pack 360° Lazy Susan Spice Organizer Clear PET",
        sellerSkus: ["BL-ORG-360-2PK", "BL-ORG-360-CLR"],
        priceLabel: "$39.90",
      },
      {
        id: "b_102",
        shopId: "shop_brightloom_uk",
        shopName: "Brightloom Home UK",
        country: "UK",
        productId: "172948109812",
        productTitle: "Brightloom Rotating Kitchen Pantry Turntable Set of 2",
        sellerSkus: ["BL-UK-ORG-2PK"],
        priceLabel: "£31.90",
      },
    ],
  },
  {
    id: "pk_2",
    name: "高硼硅玻璃密封保鲜盒 6 件组",
    merchantPid: "PK-LH-GLS06",
    status: "ACTIVE",
    revision: 3,
    thumbKind: "containers",
    updatedAt: "昨天 14:22",
    csCitations7d: 312,
    syncToCs: true,
    syncToAffiliate: true,
    usageInstructionsMarkdown: `## 核心卖点与耐温参数
- 盒身采用高硼硅耐热玻璃（-20°C 至 400°C），支持冰箱冷冻、微波炉与烤箱直烤（入烤箱前务必取下盒盖）。
- 四面锁扣 + 可拆卸食品级硅胶密封圈，装汤汁倾斜不漏液，通过德国 LFGB 食品接触安全测试。

## 容量组合清单
- 含 370ml x 2、640ml x 2、1040ml x 2 共 6 只，满足单人备餐与家庭冰箱分装。`,
    qaMarkdown: `## 买家高频 FAQ（德语/英语通用口径）
- **Q: 盒盖可以一起进微波炉或烤箱吗？**
  **A:** 盒身可进烤箱与微波炉；PP 材质盒盖严禁进烤箱，微波加热时请打开锁扣或取下盖子透气。
- **Q: 硅胶圈发霉或松动如何清洁？**
  **A:** 硅胶圈可轻松抠出浸泡小苏打温水清洗，晾干后按压回凹槽即可恢复密封性。`,
    creativeCasesMarkdown: `## 政策与达人合规提示
- 德区售后：遵循欧盟 14 天无理由退货；DHL 签收退件后 24 小时内完成仓库质检放款。
- 达人创意：展示「倒置盛满番茄汤 10 秒防漏测试」与「从冰箱直接进烤箱烤焗饭」一镜到底。
- 禁语：不得宣称「绝对防摔」或「100% 永久防漏」。`,
    bindings: [
      {
        id: "b_201",
        shopId: "shop_lumen_de",
        shopName: "Lumen Home DE",
        country: "DE",
        productId: "173019284711",
        productTitle: "Lumen Borosilikatglas Frischhaltedosen 6er Set Auslaufsicher",
        sellerSkus: ["LH-GLS-6PK-DE", "LH-GLS-6PK-GRY"],
        priceLabel: "€24.98",
      },
    ],
  },
  {
    id: "pk_3",
    name: "极简无线充电触摸台灯（三色温调光）",
    merchantPid: "PK-NN-LAMP01",
    status: "ACTIVE",
    revision: 5,
    thumbKind: "lamp",
    updatedAt: "11/30 11:15",
    csCitations7d: 264,
    syncToCs: true,
    syncToAffiliate: true,
    usageInstructionsMarkdown: `## 核心卖点与续航规格
- 内置 5000mAh 锂电池，USB-C 快充 4 小时，低亮氛围档可持续照明 28 小时，高亮阅读档 10 小时。
- 顶部金属触控：轻触切换暖光 2700K / 自然光 4000K / 白光 6000K，长按无极调光。
- 航空铝合金阳极氧化机身，IP54 防泼溅，支持室内床头与户外露营餐桌使用。`,
    qaMarkdown: `## 买家高频 FAQ
- **Q: 包装里配英规插头吗？**
  **A:** 标配 1.2 米 USB-A to USB-C 充电线，可兼容任何 5V/2A 手机充电头或电脑接口，不含墙插适配器。
- **Q: 可以边充电边开灯吗？**
  **A:** 支持边充边用，内置过充保护电路，充满后指示灯由红转绿。`,
    creativeCasesMarkdown: `## 售后与合规边界
- 1 年质保：非人为进水/摔损导致无法充电，核验视频后可直接补发新灯。
- 禁语：IP54 仅防生活泼溅，严禁达人宣传「水下防水 / Waterproof」。`,
    bindings: [
      {
        id: "b_301",
        shopId: "shop_nordic_uk",
        shopName: "Nordic Nest UK",
        country: "UK",
        productId: "173829104822",
        productTitle: "Nordic Nest Cordless LED Table Lamp 5000mAh Touch Dimming",
        sellerSkus: ["NN-LMP-CORDLESS", "NN-LMP-BRASS"],
        priceLabel: "£29.99",
      },
    ],
  },
  {
    id: "pk_4",
    name: "Aurora 维 C 透亮修护精华液 30ml",
    merchantPid: "PK-AB-VC30",
    status: "ACTIVE",
    revision: 6,
    thumbKind: "bundle",
    updatedAt: "11/29 20:05",
    csCitations7d: 248,
    syncToCs: true,
    syncToAffiliate: true,
    usageInstructionsMarkdown: `## 配方亮点与使用方法
- 10% 稳定型维 C 衍生物 + 透明质酸 + 维生素 E，质地轻盈不粘腻，早晚洁面爽肤后取 3 滴轻拍吸收。
- 日间使用后建议叠加 SPF 30+ 防晒霜以获得更好肤感体验。`,
    qaMarkdown: `## 敏感肌与开封保存 FAQ
- **Q: 敏感肌或孕期可以用吗？**
  **A:** 配方无香精、无酒精，但个体肤质差异大，首次使用建议先在耳后或手腕内侧做 24 小时小面积测试；孕期请先咨询个人医生。
- **Q: 精华液略微偏淡黄色正常吗？**
  **A:** 维 C 成分接触空气后略呈淡琥珀色属正常现象，请拧紧避光存放并于开封后 6 个月内用完。`,
    creativeCasesMarkdown: `## 美妆合规红线（最高优先级）
- 严禁出现医疗及绝对效果承诺词：cure、treat acne、erase wrinkles permanently、100% effective、dermatologist guaranteed。
- 允许表述：helps brighten dull-looking skin、supports hydration、radiant glow appearance。`,
    bindings: [
      {
        id: "b_401",
        shopId: "shop_aurora_us",
        shopName: "Aurora Beauty US",
        country: "US",
        productId: "174102938477",
        productTitle: "Aurora Glow Vitamin C + Hyaluronic Daily Serum 30ml",
        sellerSkus: ["AB-SERUM-VC30"],
        priceLabel: "$28.99",
      },
    ],
  },
  {
    id: "pk_5",
    name: "双层真空不锈钢保温随行杯 40oz",
    merchantPid: "PK-NN-TMB40",
    status: "ACTIVE",
    revision: 2,
    thumbKind: "tumbler",
    updatedAt: "11/26 09:48",
    csCitations7d: 118,
    syncToCs: true,
    syncToAffiliate: false,
    usageInstructionsMarkdown: `## 核心参数与车载适配
- 304 食品级双层真空不锈钢，保冷 24 小时 / 保温 10 小时。
- 收窄底座直径 7.4cm，适配 98% 汽车中控杯架，配防尘硅胶吸管帽。`,
    qaMarkdown: `## 买家 FAQ
- **Q: 旋转吸管盖完全防漏吗？**
  **A:** 吸管口配防溅硅胶圈，日常防洒没问题，但装满热饮时请勿直接倒置放入背包。`,
    creativeCasesMarkdown: "",
    bindings: [
      {
        id: "b_501",
        shopId: "shop_nordic_uk",
        shopName: "Nordic Nest UK",
        country: "UK",
        productId: "174209184421",
        productTitle: "Nordic Nest 40oz Insulated Travel Tumbler with Handle & Straw",
        sellerSkus: ["NN-TMB-40OZ-BLU", "NN-TMB-40OZ-CRM"],
        priceLabel: "£24.90",
      },
    ],
  },
  {
    id: "pk_archived_1",
    name: "2025 冬季限定香薰蜡烛礼盒（已下架归档）",
    merchantPid: "PK-BL-CNDL25",
    status: "ARCHIVED",
    revision: 2,
    thumbKind: "bundle",
    updatedAt: "10/14 17:10",
    csCitations7d: 0,
    syncToCs: false,
    syncToAffiliate: false,
    usageInstructionsMarkdown: "## 季节限定礼盒参数\n- 天然大豆蜡 3 x 120g 礼盒装，单杯燃烧约 22 小时。",
    qaMarkdown: "## 停售说明\n- 该礼盒已结束本季销售，剩余咨询请引导买家查看 2026 新款无火香薰。",
    creativeCasesMarkdown: "## 归档记录\n- 仅保留售后保修参考，不再参与达人建联推荐。",
    bindings: [],
  },
];

export const DISCOVERABLE_SKU_CATALOG: DiscoverableProductCandidate[] = [
  {
    shopId: "shop_brightloom_us",
    shopName: "Brightloom US",
    country: "US",
    productId: "175990123456",
    productTitle: "Brightloom Fridge Drawer Clear Organizer Bins 4-Pack",
    sellerSkus: ["BL-FRIDGE-BIN4", "BL-ORG-FRIDGE"],
    priceLabel: "$34.80",
  },
  {
    shopId: "shop_brightloom_uk",
    shopName: "Brightloom Home UK",
    country: "UK",
    productId: "175990123888",
    productTitle: "Brightloom Clear Fridge Storage Organizer Set of 4 (UK)",
    sellerSkus: ["BL-FRIDGE-BIN4", "BL-UK-FRIDGE4"],
    priceLabel: "£27.90",
  },
  {
    shopId: "shop_brightloom_us",
    shopName: "Brightloom US",
    country: "US",
    productId: "172948102944",
    productTitle: "Brightloom 2-Pack 360° Lazy Susan Spice Organizer Clear PET",
    sellerSkus: ["BL-ORG-360-2PK"],
    priceLabel: "$39.90",
    existingKnowledgeId: "pk_1",
    existingKnowledgeName: "厨房台面 360° 旋转调料收纳架 2 件套",
  },
  {
    shopId: "shop_lumen_de",
    shopName: "Lumen Home DE",
    country: "DE",
    productId: "176001293844",
    productTitle: "Lumen Silikon-Deckel Ersatzset für Glasdosen (6 Stück)",
    sellerSkus: ["LH-LID-6PK-DE", "LH-GLS-ACC"],
    priceLabel: "€11.90",
  },
];
