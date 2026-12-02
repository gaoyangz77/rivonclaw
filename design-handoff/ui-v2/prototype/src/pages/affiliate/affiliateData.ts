import type { ProductThumbKind } from "../../data/mockWorkspace";

export interface AffiliatePageProps {
  onNotify: (msg: string) => void;
  onNavigate: (path: string) => void;
}

export const AFFILIATE_SHOPS = [
  { id: "all", label: "全部授权店铺 (4)", region: "ALL" },
  { id: "Brightloom US", label: "Brightloom US · 美国站", region: "US" },
  { id: "Aurora Beauty US", label: "Aurora Beauty US · 美国站", region: "US" },
  { id: "Nordic Nest UK", label: "Nordic Nest UK · 英国站", region: "UK" },
  { id: "Lumen Home DE", label: "Lumen Home DE · 德国站", region: "DE" },
] as const;

export type CampaignStatus = "ACTIVE" | "PAUSED" | "DRAFT" | "COMPLETED" | "ARCHIVED";

export interface AffiliateCampaignItem {
  id: string;
  name: string;
  shopName: string;
  market: "US" | "UK" | "DE";
  status: CampaignStatus;
  strategy: "AI 智能筛选" | "定向达人名单" | "高转化回流";
  ruleSummary: string;
  dailyTarget: number;
  sentToday: number;
  totalInvited: number;
  repliedCount: number;
  sampleApproved: number;
  commissionRate: number;
  sampleBudgetUsed: number;
  sampleBudgetLimit: number;
  productTitle: string;
  productSku: string;
  productThumb: ProductThumbKind;
  createdBy: string;
  templateVersion: number;
  updatedAt: string;
  sendingWindow: string;
  aiAutoApproveSample: boolean;
  note: string;
}

export interface CampaignFunnelMetrics {
  scanned: number;
  evaluated: number;
  qualified: number;
  scheduled: number;
  sent: number;
  searchPlanCount: number;
  activeDays: number;
  shopDailyUsed: number;
  shopDailyLimit: number;
  duplicateFiltered: number;
  protectedFiltered: number;
  policyBlocked: number;
  aiRejected: number;
  ruleRejected: number;
  deliveryFailed: number;
  deliveryFailureReasons: { label: string; count: number }[];
  listProgress?: {
    total: number;
    resolved: number;
    pendingLookup: number;
    notFound: number;
    ambiguous: number;
    fed: number;
  };
}

export type CampaignCreatorStateStatus =
  | "SENT"
  | "SCHEDULED"
  | "REPLIED"
  | "FILTERED"
  | "FAILED";

export interface CampaignCreatorEntry {
  id: string;
  creatorName: string;
  handle: string;
  followers: string;
  status: CampaignCreatorStateStatus;
  sentAt: string;
  responseText: string;
  selectionBasis: string;
  matchScore: number;
}

export function buildCampaignDetailData(campaign: AffiliateCampaignItem): {
  funnel: CampaignFunnelMetrics;
  firstMessage: string;
  creators: CampaignCreatorEntry[];
} {
  const isDraft = campaign.status === "DRAFT";
  const sent = campaign.sentToday;
  const scheduled = isDraft ? 0 : Math.max(sent, campaign.dailyTarget);
  const qualified = isDraft ? 0 : Math.round(scheduled * 1.28);
  const evaluated = isDraft ? 0 : Math.round(qualified * 1.85);
  const scanned = isDraft ? 0 : Math.round(evaluated * 1.52);
  const duplicateFiltered = isDraft ? 0 : Math.round((scanned - evaluated) * 0.48);
  const protectedFiltered = isDraft ? 0 : Math.round((scanned - evaluated) * 0.24);
  const policyBlocked = isDraft ? 0 : Math.max(0, scanned - evaluated - duplicateFiltered - protectedFiltered);
  const rejectedTotal = Math.max(0, evaluated - qualified);
  const aiRejected =
    campaign.strategy === "定向达人名单" ? 0 : Math.round(rejectedTotal * 0.68);
  const ruleRejected = Math.max(0, rejectedTotal - aiRejected);
  const deliveryFailed = isDraft ? 0 : Math.max(0, Math.round(sent * 0.04));

  const funnel: CampaignFunnelMetrics = {
    scanned,
    evaluated,
    qualified,
    scheduled,
    sent,
    searchPlanCount: campaign.strategy === "定向达人名单" ? 1 : 4,
    activeDays: isDraft ? 0 : campaign.status === "ARCHIVED" ? 32 : 14,
    shopDailyUsed: isDraft ? 142 : Math.min(480, sent + 170),
    shopDailyLimit: 500,
    duplicateFiltered,
    protectedFiltered,
    policyBlocked,
    aiRejected,
    ruleRejected,
    deliveryFailed,
    deliveryFailureReasons:
      deliveryFailed > 0
        ? [
            { label: "达人站内信接收受限", count: Math.max(1, Math.ceil(deliveryFailed * 0.6)) },
            { label: "联盟邀约额度重试中", count: Math.max(0, deliveryFailed - Math.ceil(deliveryFailed * 0.6)) },
          ].filter((r) => r.count > 0)
        : [],
    listProgress:
      campaign.strategy === "定向达人名单"
        ? {
            total: 320,
            resolved: 294,
            pendingLookup: 6,
            notFound: 14,
            ambiguous: 6,
            fed: 268,
          }
        : undefined,
  };

  const firstMessage = `Hi {{creator_name}}! We loved your recent videos on TikTok Shop ${campaign.market}. We are inviting select creators to try our ${campaign.productTitle} with ${campaign.commissionRate}% targeted commission + free sample. Reply if you would like priority shipping!`;

  const creators: CampaignCreatorEntry[] = [
    {
      id: `${campaign.id}_c1`,
      creatorName: "Chloe Martinez",
      handle: "@chloehomefinds",
      followers: "148K",
      status: "REPLIED",
      sentAt: "今天 09:14",
      responseText: "已申请样品并询问 20% 阶梯佣金",
      selectionBasis: "AI 预测出单 46 单 · 近 30 天居家类目出单 18 次",
      matchScore: 96,
    },
    {
      id: `${campaign.id}_c2`,
      creatorName: "Maya Lin",
      handle: "@mayacleanhome",
      followers: "184K",
      status: "SENT",
      sentAt: "今天 09:42",
      responseText: "等待达人查看邀约卡片",
      selectionBasis: "AI 预测出单 52 单 · 历史履约率 95%",
      matchScore: 95,
    },
    {
      id: `${campaign.id}_c3`,
      creatorName: "Liam O'Connor",
      handle: "@liamfitnessdaily",
      followers: "96K",
      status: "SENT",
      sentAt: "今天 10:05",
      responseText: "已读站内信，暂未回复",
      selectionBasis: "垂直健身场景高匹配 · 30天 GMV $16.8K",
      matchScore: 88,
    },
    {
      id: `${campaign.id}_c4`,
      creatorName: "Elena Rossi",
      handle: "@elenahomestyle",
      followers: "115K",
      status: "SCHEDULED",
      sentAt: "预计 14:30 发送",
      responseText: "已排入今日均匀发送窗口",
      selectionBasis: "高客单居家达人 · 历史复购出单 134 单",
      matchScore: 92,
    },
    {
      id: `${campaign.id}_c5`,
      creatorName: "Noah Kim",
      handle: "@noahgearlab",
      followers: "78K",
      status: "SCHEDULED",
      sentAt: "预计 15:15 发送",
      responseText: "已排入今日均匀发送窗口",
      selectionBasis: "测评向高完播达人 · 均播 31K",
      matchScore: 85,
    },
    {
      id: `${campaign.id}_c6`,
      creatorName: "Tyler Brooks",
      handle: "@tylerdailyclips",
      followers: "18K",
      status: "FILTERED",
      sentAt: "今日 08:50 筛除",
      responseText: "未发送（AI 预筛选拦截）",
      selectionBasis: "AI 预期销量低于阈值 · 近 30 天无电商挂车记录",
      matchScore: 41,
    },
    {
      id: `${campaign.id}_c7`,
      creatorName: "Mina Park",
      handle: "@minastylebox",
      followers: "62K",
      status: "FAILED",
      sentAt: "今天 09:28 重试中",
      responseText: "站内信未开启陌生商家接收",
      selectionBasis: "符合条件 · 建议转 WhatsApp 或邮件建联",
      matchScore: 84,
    },
  ];

  return { funnel, firstMessage, creators };
}

export const INITIAL_CAMPAIGNS: AffiliateCampaignItem[] = [
  {
    id: "camp_01",
    name: "美区夏季冰杯爆款建联计划",
    shopName: "Brightloom US",
    market: "US",
    status: "ACTIVE",
    strategy: "AI 智能筛选",
    ruleSummary: "粉丝 10K 至 200K · 美妆家居类目 · 30天出单 >= 5",
    dailyTarget: 180,
    sentToday: 142,
    totalInvited: 2460,
    repliedCount: 418,
    sampleApproved: 116,
    commissionRate: 18,
    sampleBudgetUsed: 116,
    sampleBudgetLimit: 200,
    productTitle: "40oz 车载保温冰霸杯 奶油白套装",
    productSku: "BL-TUMB-40CR",
    productThumb: "tumbler",
    createdBy: "林晓峰 (主管)",
    templateVersion: 4,
    updatedAt: "今天 10:25",
    sendingWindow: "08:00 至 22:00 (美西时间)",
    aiAutoApproveSample: true,
    note: "重点覆盖健身与通勤口播达人，优先审批近30天视频完播率大于 22% 的申请。",
  },
  {
    id: "camp_02",
    name: "亚克力桌面收纳盒 · 腰部达人冲刺",
    shopName: "Brightloom US",
    market: "US",
    status: "ACTIVE",
    strategy: "AI 智能筛选",
    ruleSummary: "粉丝 25K 至 500K · 居家收纳 · 履约率 >= 85%",
    dailyTarget: 120,
    sentToday: 96,
    totalInvited: 1840,
    repliedCount: 332,
    sampleApproved: 89,
    commissionRate: 20,
    sampleBudgetUsed: 89,
    sampleBudgetLimit: 150,
    productTitle: "双层旋转亚克力美妆收纳盒",
    productSku: "BL-ORG-204",
    productThumb: "organizer",
    createdBy: "林晓峰 (主管)",
    templateVersion: 3,
    updatedAt: "今天 09:40",
    sendingWindow: "08:00 至 22:00 (美西时间)",
    aiAutoApproveSample: true,
    note: "支持高佣定向链接，达人带货 GMV 超 $3,000 可追加 3% 阶梯佣金。",
  },
  {
    id: "camp_03",
    name: "德区厨房保鲜盒高复购定向名单",
    shopName: "Lumen Home DE",
    market: "DE",
    status: "ACTIVE",
    strategy: "定向达人名单",
    ruleSummary: "导入 CSV 达人 320 人 · 德语原生口播",
    dailyTarget: 90,
    sentToday: 74,
    totalInvited: 910,
    repliedCount: 194,
    sampleApproved: 62,
    commissionRate: 15,
    sampleBudgetUsed: 62,
    sampleBudgetLimit: 100,
    productTitle: "12件套密封玻璃保鲜盒 德标无铅",
    productSku: "LH-CONT-12GL",
    productThumb: "containers",
    createdBy: "陈佳宁 (BD)",
    templateVersion: 2,
    updatedAt: "昨天 18:15",
    sendingWindow: "08:00 至 21:00 (中欧时间)",
    aiAutoApproveSample: false,
    note: "已排除近 60 天未履约达人，由德语 BD 复核高客单样品。",
  },
  {
    id: "camp_04",
    name: "英区氛围台灯 Q4 提前测款",
    shopName: "Nordic Nest UK",
    market: "UK",
    status: "PAUSED",
    strategy: "高转化回流",
    ruleSummary: "历史已出单达人二次建联 · 佣金 22%",
    dailyTarget: 60,
    sentToday: 0,
    totalInvited: 520,
    repliedCount: 128,
    sampleApproved: 41,
    commissionRate: 22,
    sampleBudgetUsed: 41,
    sampleBudgetLimit: 80,
    productTitle: "无线触控护眼氛围床头台灯",
    productSku: "NN-LAMP-09W",
    productThumb: "lamp",
    createdBy: "周叙 (区域管理员)",
    templateVersion: 2,
    updatedAt: "3天前",
    sendingWindow: "09:00 至 21:00 (伦敦时间)",
    aiAutoApproveSample: false,
    note: "英国海外仓补货在途，预计周四恢复每日发送配额。",
  },
  {
    id: "camp_05",
    name: "美区护发精华新品冷启动草案",
    shopName: "Aurora Beauty US",
    market: "US",
    status: "DRAFT",
    strategy: "AI 智能筛选",
    ruleSummary: "粉丝 5K 至 80K · 美妆护肤 · 互动率 >= 4.5%",
    dailyTarget: 150,
    sentToday: 0,
    totalInvited: 0,
    repliedCount: 0,
    sampleApproved: 0,
    commissionRate: 25,
    sampleBudgetUsed: 0,
    sampleBudgetLimit: 250,
    productTitle: "摩洛哥坚果修护护发精油 100ml",
    productSku: "AB-SERUM-100",
    productThumb: "bundle",
    createdBy: "王语桐 (BD)",
    templateVersion: 1,
    updatedAt: "昨天 14:10",
    sendingWindow: "08:00 至 22:00 (美西时间)",
    aiAutoApproveSample: true,
    note: "等待产品主图更新后开启投放。",
  },
  {
    id: "camp_06",
    name: "秋季家居收纳组合冲刺计划",
    shopName: "Brightloom US",
    market: "US",
    status: "COMPLETED",
    strategy: "AI 智能筛选",
    ruleSummary: "粉丝 15K+ · 家居好物 · 已达标结案",
    dailyTarget: 100,
    sentToday: 100,
    totalInvited: 3120,
    repliedCount: 586,
    sampleApproved: 175,
    commissionRate: 16,
    sampleBudgetUsed: 175,
    sampleBudgetLimit: 180,
    productTitle: "衣柜叠放分层收纳篮 4件组",
    productSku: "BL-ORG-088",
    productThumb: "organizer",
    createdBy: "林晓峰 (主管)",
    templateVersion: 5,
    updatedAt: "2026-11-18",
    sendingWindow: "08:00 至 22:00 (美西时间)",
    aiAutoApproveSample: true,
    note: "累计产生 $48,200 达人 GMV，履约率 84.6%。",
  },
  {
    id: "camp_07",
    name: "春季车载保温杯测款归档",
    shopName: "Brightloom US",
    market: "US",
    status: "ARCHIVED",
    strategy: "定向达人名单",
    ruleSummary: "首轮种子达人 180 人 · 历史归档",
    dailyTarget: 80,
    sentToday: 0,
    totalInvited: 640,
    repliedCount: 142,
    sampleApproved: 54,
    commissionRate: 15,
    sampleBudgetUsed: 54,
    sampleBudgetLimit: 60,
    productTitle: "40oz 车载保温冰霸杯 经典黑",
    productSku: "BL-TUMB-40BK",
    productThumb: "tumbler",
    createdBy: "林晓峰 (主管)",
    templateVersion: 2,
    updatedAt: "2026-09-24",
    sendingWindow: "08:00 至 22:00 (美西时间)",
    aiAutoApproveSample: false,
    note: "已完成历史复盘并归档。",
  },
];

export type AttentionTabKind = "PENDING_AGENT" | "ESCALATIONS" | "ALL_AGENT";
export type ProposalType = "SAMPLE_REVIEW" | "SEND_MESSAGE" | "COMMISSION_NEGOTIATION";
export type ProposalStatus = "PENDING" | "APPROVED" | "REJECTED" | "REVISION";

export interface AttentionMessage {
  id: string;
  sender: "creator" | "ai" | "bd";
  senderName: string;
  time: string;
  text: string;
  translation?: string;
}

export interface AffiliateAttentionItem {
  id: string;
  creatorName: string;
  creatorHandle: string;
  initials: string;
  shopName: string;
  bdOwner: string;
  channel: "TikTok 站内信" | "WhatsApp" | "Outlook 邮件";
  tabKind: "PENDING_AGENT" | "ESCALATIONS";
  proposalType: ProposalType;
  status: ProposalStatus;
  urgency: "high" | "normal";
  updatedAt: string;
  followers: string;
  thirtyDayGmv: string;
  fulfillmentRate: string;
  predictedOrders: number;
  productTitle: string;
  productSku: string;
  productStock: number;
  productThumb: ProductThumbKind;
  sampleStatus: "待审核" | "已通过" | "已拒绝" | "无申样";
  requestedCommission?: string;
  aiSummary: string;
  aiDraftReply: string;
  escalationReason?: string;
  messages: AttentionMessage[];
}

export const INITIAL_ATTENTION_ITEMS: AffiliateAttentionItem[] = [
  {
    id: "att_01",
    creatorName: "Chloe Martinez",
    creatorHandle: "@chloehomefinds",
    initials: "CM",
    shopName: "Brightloom US",
    bdOwner: "王语桐",
    channel: "TikTok 站内信",
    tabKind: "PENDING_AGENT",
    proposalType: "SAMPLE_REVIEW",
    status: "PENDING",
    urgency: "high",
    updatedAt: "8 分钟前",
    followers: "148K",
    thirtyDayGmv: "$31,400",
    fulfillmentRate: "94%",
    predictedOrders: 46,
    productTitle: "40oz 车载保温冰霸杯 奶油白套装",
    productSku: "BL-TUMB-40CR",
    productStock: 312,
    productThumb: "tumbler",
    sampleStatus: "待审核",
    requestedCommission: "20% (当前计划 18%)",
    aiSummary: "AI 预测该达人单条视频预期出单 46 单，高于同类均值 2.3 倍，建议批准寄样并附带 20% 阶梯佣金定向链接。",
    aiDraftReply:
      "Hi Chloe! Love your kitchen organization videos. We just approved your 40oz Cream Tumbler sample and upgraded your target link to 20% commission. Once it arrives, feel free to highlight the 24h ice retention test!",
    messages: [
      {
        id: "m1",
        sender: "ai",
        senderName: "TK匠 AI 建联",
        time: "昨天 14:20",
        text: "Hi Chloe, we noticed your viral cup review hit 240K views! Would love to send you our new 40oz Insulated Tumbler with 18% commission.",
        translation: "你好 Chloe，看到你之前的杯子测评视频播放破 24 万，想邀请你体验新款 40oz 保温杯，基础佣金 18%。",
      },
      {
        id: "m2",
        sender: "creator",
        senderName: "Chloe Martinez",
        time: "今天 10:12",
        text: "Hey! Just submitted a sample request for the Cream White one. Could you bump commission to 20%? I can film a 24-hour ice test reel this weekend.",
        translation: "嗨，我刚提交了奶油白款的申样。佣金能提到 20% 吗？这周末我就能拍一条 24 小时保冰实测视频。",
      },
    ],
  },
  {
    id: "att_02",
    creatorName: "Marcus Vance",
    creatorHandle: "@marcusdesksetup",
    initials: "MV",
    shopName: "Brightloom US",
    bdOwner: "王语桐",
    channel: "WhatsApp",
    tabKind: "ESCALATIONS",
    proposalType: "COMMISSION_NEGOTIATION",
    status: "PENDING",
    urgency: "high",
    updatedAt: "21 分钟前",
    followers: "312K",
    thirtyDayGmv: "$54,800",
    fulfillmentRate: "91%",
    predictedOrders: 78,
    productTitle: "双层旋转亚克力美妆收纳盒",
    productSku: "BL-ORG-204",
    productStock: 145,
    productThumb: "organizer",
    sampleStatus: "待审核",
    requestedCommission: "25% + $300 坑位费",
    aiSummary: "达人索要 $300 固定坑位费，超出 AI 自动审批红线（上限 $0 固定费），已触发升级等待主管或 BD 确认。",
    escalationReason: "达人提出固定坑位费 ($300)，超出 AI 自动决策权限。",
    aiDraftReply:
      "Hi Marcus, thanks for getting back! For first-time collaborations we do not offer flat retainers, but we can unlock a 24% exclusive commission plus a $200 bonus once the video crosses 80 orders.",
    messages: [
      {
        id: "m3",
        sender: "ai",
        senderName: "TK匠 AI 建联",
        time: "昨天 16:05",
        text: "Hi Marcus, our rotating acrylic organizer fits your desk makeover series. Happy to send 2 units and set 20% open commission.",
        translation: "你好 Marcus，我们的旋转亚克力收纳盒很适合你的桌面改造系列，可寄 2 件样品并提供 20% 佣金。",
      },
      {
        id: "m4",
        sender: "creator",
        senderName: "Marcus Vance",
        time: "今天 09:59",
        text: "Looks sleek! My standard dedicated video rate is $300 + 25% commission. Let me know if your brand has budget for that.",
        translation: "看着很有质感。我的单条定制视频报价是 $300 坑位费加 25% 佣金，看下你们品牌有没有预算。",
      },
    ],
  },
  {
    id: "att_03",
    creatorName: "Hannah Weber",
    creatorHandle: "@hannahkueche_de",
    initials: "HW",
    shopName: "Lumen Home DE",
    bdOwner: "陈佳宁",
    channel: "Outlook 邮件",
    tabKind: "PENDING_AGENT",
    proposalType: "SEND_MESSAGE",
    status: "PENDING",
    urgency: "normal",
    updatedAt: "45 分钟前",
    followers: "64K",
    thirtyDayGmv: "$12,900",
    fulfillmentRate: "88%",
    predictedOrders: 24,
    productTitle: "12件套密封玻璃保鲜盒 德标无铅",
    productSku: "LH-CONT-12GL",
    productStock: 88,
    productThumb: "containers",
    sampleStatus: "已通过",
    aiSummary: "样品已于 3 天前签收，AI 草拟德语温和催片消息并附带 3 个高完播开场脚本。",
    aiDraftReply:
      "Hallo Hannah! Wir haben gesehen, dass das Glas-Frischhaltedosen-Set sicher angekommen ist. Hast du schon eine Idee für das Meal-Prep-Video? Gerne senden wir dir 3 kurze Hook-Ideen.",
    messages: [
      {
        id: "m5",
        sender: "creator",
        senderName: "Hannah Weber",
        time: "3 天前",
        text: "Danke! Das Paket ist heute angekommen, die Qualität wirkt super stabil.",
        translation: "谢谢，包裹今天已经收到了，质感看起来非常扎实。",
      },
    ],
  },
  {
    id: "att_04",
    creatorName: "Sienna Brooks",
    creatorHandle: "@siennaglowup",
    initials: "SB",
    shopName: "Aurora Beauty US",
    bdOwner: "张明远",
    channel: "TikTok 站内信",
    tabKind: "PENDING_AGENT",
    proposalType: "SAMPLE_REVIEW",
    status: "PENDING",
    urgency: "normal",
    updatedAt: "1 小时前",
    followers: "42K",
    thirtyDayGmv: "$8,650",
    fulfillmentRate: "96%",
    predictedOrders: 19,
    productTitle: "摩洛哥坚果修护护发精油 100ml",
    productSku: "AB-SERUM-100",
    productStock: 420,
    productThumb: "bundle",
    sampleStatus: "待审核",
    aiSummary: "达人垂直护发标签匹配度 95%，历史 14 次申样全部在 7 天内成片，建议直接通过。",
    aiDraftReply:
      "Hi Sienna! Your hair care routine videos are awesome. Your Argan Repair Serum sample is approved and shipping out tomorrow with tracking.",
    messages: [
      {
        id: "m6",
        sender: "creator",
        senderName: "Sienna Brooks",
        time: "1 小时前",
        text: "Hi! Requested the Argan Serum sample. I have bleached wavy hair so a before/after glossy test would perform really well!",
        translation: "嗨，我申请了护发精油样品。我是漂染卷发，拍前后柔顺对比实测效果应该会很好。",
      },
    ],
  },
  {
    id: "att_05",
    creatorName: "Oliver Grant",
    creatorHandle: "@oliverlivinguk",
    initials: "OG",
    shopName: "Nordic Nest UK",
    bdOwner: "陈佳宁",
    channel: "WhatsApp",
    tabKind: "ESCALATIONS",
    proposalType: "SAMPLE_REVIEW",
    status: "PENDING",
    urgency: "high",
    updatedAt: "2 小时前",
    followers: "89K",
    thirtyDayGmv: "$19,200",
    fulfillmentRate: "79%",
    predictedOrders: 31,
    productTitle: "无线触控护眼氛围床头台灯",
    productSku: "NN-LAMP-09W",
    productStock: 12,
    productThumb: "lamp",
    sampleStatus: "待审核",
    escalationReason: "英国仓当前可售库存仅剩 12 件，低于安全寄样阈值 (20 件)。",
    aiSummary: "库存预警拦截自动寄样，建议确认海外仓补货节奏后再放行，或先引导预约下周批次。",
    aiDraftReply:
      "Hi Oliver! Our UK stock for the Touch Bedside Lamp is restocking this Thursday. Would you like us to reserve 1 sample unit from the fresh batch for you?",
    messages: [
      {
        id: "m7",
        sender: "creator",
        senderName: "Oliver Grant",
        time: "2 小时前",
        text: "Applied for the bedside lamp! Planning a cosy autumn bedroom tour next week.",
        translation: "我申请了床头灯样品，计划下周拍一期温馨秋季卧室布置。",
      },
    ],
  },
  {
    id: "att_06",
    creatorName: "Elena Rossi",
    creatorHandle: "@elenahomestyle",
    initials: "ER",
    shopName: "Brightloom US",
    bdOwner: "王语桐",
    channel: "TikTok 站内信",
    tabKind: "PENDING_AGENT",
    proposalType: "SEND_MESSAGE",
    status: "APPROVED",
    urgency: "normal",
    updatedAt: "3 小时前",
    followers: "115K",
    thirtyDayGmv: "$27,100",
    fulfillmentRate: "92%",
    predictedOrders: 38,
    productTitle: "40oz 车载保温冰霸杯 奶油白套装",
    productSku: "BL-TUMB-40CR",
    productStock: 312,
    productThumb: "tumbler",
    sampleStatus: "已通过",
    aiSummary: "已批准并自动发出定制定向邀约卡片，等待达人点击接受。",
    aiDraftReply:
      "Hi Elena! We sent over the targeted collaboration card with 20% commission. Looking forward to your reel!",
    messages: [
      {
        id: "m8",
        sender: "bd",
        senderName: "王语桐 (BD)",
        time: "3 小时前",
        text: "Approved and sent targeted invite card (20% commission).",
        translation: "已审批通过并发送 20% 定向合作卡片。",
      },
    ],
  },
];

export interface ManualSampleQueueItem {
  id: string;
  creatorName: string;
  creatorHandle: string;
  shopName: string;
  productTitle: string;
  productSku: string;
  productThumb: ProductThumbKind;
  bdOwner: string;
  followers: string;
  thirtyDayGmv: string;
  fulfillmentRate: string;
  tier: "S 级优选" | "A 级潜力" | "B 级观察";
  deadlineLabel: string;
  deadlineUrgency: "over" | "urgent" | "normal";
  sampleStatus: "待审样" | "已通过" | "已拒审";
  origin: "公开计划" | "定向邀约";
  tags: string[];
}

export const INITIAL_MANUAL_SAMPLES: ManualSampleQueueItem[] = [
  {
    id: "ms_01",
    creatorName: "Maya Lin",
    creatorHandle: "@mayacleanhome",
    shopName: "Brightloom US",
    productTitle: "40oz 车载保温冰霸杯 奶油白套装",
    productSku: "BL-TUMB-40CR",
    productThumb: "tumbler",
    bdOwner: "王语桐",
    followers: "184K",
    thirtyDayGmv: "$41,200",
    fulfillmentRate: "95%",
    tier: "S 级优选",
    deadlineLabel: "剩余 4 小时",
    deadlineUrgency: "urgent",
    sampleStatus: "待审样",
    origin: "定向邀约",
    tags: ["高转化", "居家爆款"],
  },
  {
    id: "ms_02",
    creatorName: "Liam O'Connor",
    creatorHandle: "@liamfitnessdaily",
    shopName: "Brightloom US",
    productTitle: "40oz 车载保温冰霸杯 奶油白套装",
    productSku: "BL-TUMB-40CR",
    productThumb: "tumbler",
    bdOwner: "张明远",
    followers: "96K",
    thirtyDayGmv: "$16,800",
    fulfillmentRate: "89%",
    tier: "A 级潜力",
    deadlineLabel: "剩余 9 小时",
    deadlineUrgency: "urgent",
    sampleStatus: "待审样",
    origin: "公开计划",
    tags: ["健身场景"],
  },
  {
    id: "ms_03",
    creatorName: "Sophie Laurent",
    creatorHandle: "@sophievanityuk",
    shopName: "Nordic Nest UK",
    productTitle: "双层旋转亚克力美妆收纳盒",
    productSku: "BL-ORG-204",
    productThumb: "organizer",
    bdOwner: "陈佳宁",
    followers: "73K",
    thirtyDayGmv: "$11,500",
    fulfillmentRate: "91%",
    tier: "A 级潜力",
    deadlineLabel: "剩余 1 天",
    deadlineUrgency: "normal",
    sampleStatus: "待审样",
    origin: "定向邀约",
    tags: ["美妆桌面"],
  },
  {
    id: "ms_04",
    creatorName: "Jonas Richter",
    creatorHandle: "@jonas_mealprep",
    shopName: "Lumen Home DE",
    productTitle: "12件套密封玻璃保鲜盒 德标无铅",
    productSku: "LH-CONT-12GL",
    productThumb: "containers",
    bdOwner: "陈佳宁",
    followers: "52K",
    thirtyDayGmv: "$9,400",
    fulfillmentRate: "86%",
    tier: "A 级潜力",
    deadlineLabel: "剩余 2 天",
    deadlineUrgency: "normal",
    sampleStatus: "待审样",
    origin: "公开计划",
    tags: ["德语原生"],
  },
  {
    id: "ms_05",
    creatorName: "Ava Patel",
    creatorHandle: "@avabeautybox",
    shopName: "Aurora Beauty US",
    productTitle: "摩洛哥坚果修护护发精油 100ml",
    productSku: "AB-SERUM-100",
    productThumb: "bundle",
    bdOwner: "王语桐",
    followers: "28K",
    thirtyDayGmv: "$3,200",
    fulfillmentRate: "72%",
    tier: "B 级观察",
    deadlineLabel: "剩余 2 天",
    deadlineUrgency: "normal",
    sampleStatus: "待审样",
    origin: "公开计划",
    tags: ["新品测款"],
  },
];

export interface OutreachTemplate {
  id: string;
  name: string;
  scenario: "首次建联" | "寄样跟进" | "催片提醒" | "爆单复投";
  channel: "TikTok 站内信" | "WhatsApp" | "Outlook 邮件";
  commissionHint: string;
  body: string;
}

export const OUTREACH_TEMPLATES: OutreachTemplate[] = [
  {
    id: "tpl_01",
    name: "美区爆款首触达 · 高佣直邀",
    scenario: "首次建联",
    channel: "TikTok 站内信",
    commissionHint: "20% 定向佣金 + 免费寄样",
    body: "Hi {{creator_name}}! Loved your recent lifestyle reel. We are launching our 40oz Insulated Tumbler on TikTok Shop US and would love to send you a free sample plus a 20% targeted commission link. Reply YES and we will prioritize your shipment today!",
  },
  {
    id: "tpl_02",
    name: "样品签收 48h 催片与脚本包",
    scenario: "催片提醒",
    channel: "WhatsApp",
    commissionHint: "附 3 条高完播 Hook",
    body: "Hey {{creator_name}}, saw your package was delivered! Here are 3 top-converting 3-second hooks from our best videos this week. Let us know when your draft goes live so we can boost it with Spark Ads!",
  },
  {
    id: "tpl_03",
    name: "老达人复投 · 阶梯佣金激励",
    scenario: "爆单复投",
    channel: "Outlook 邮件",
    commissionHint: "满 50 单升至 24% 佣金",
    body: "Hi {{creator_name}}, your last video brought amazing orders! We just unlocked an exclusive 24% commission tier for our new Acrylic Organizer bundle. Want us to ship the upgraded set this week?",
  },
];

export interface AffiliateCreatorRecord {
  id: string;
  name: string;
  handle: string;
  initials: string;
  region: "US" | "UK" | "DE";
  category: "居家收纳" | "厨房好物" | "美妆个护" | "健身户外";
  followersNum: number;
  followersLabel: string;
  avgViewsNum: number;
  avgViewsLabel: string;
  gmv30dNum: number;
  gmv30dLabel: string;
  matchScore: number;
  fulfillmentRate: number;
  sampleTier: "S 级" | "A 级" | "B 级";
  cooperationShops: string[];
  status: "合作中" | "已寄样" | "可建联" | "待跟进";
  bdOwner: string;
  protectedCreator: boolean;
  tags: string[];
  email: string;
  whatsapp: string;
  recentVideoHook: string;
  totalOrdersWithUs: number;
}

export const INITIAL_CREATORS: AffiliateCreatorRecord[] = [
  {
    id: "cr_01",
    name: "Chloe Martinez",
    handle: "@chloehomefinds",
    initials: "CM",
    region: "US",
    category: "居家收纳",
    followersNum: 148000,
    followersLabel: "148K",
    avgViewsNum: 58000,
    avgViewsLabel: "58.0K",
    gmv30dNum: 31400,
    gmv30dLabel: "$31,400",
    matchScore: 96,
    fulfillmentRate: 94,
    sampleTier: "S 级",
    cooperationShops: ["Brightloom US", "Aurora Beauty US"],
    status: "已寄样",
    bdOwner: "王语桐",
    protectedCreator: true,
    tags: ["高转化", "保冰实测", "口播自然"],
    email: "chloe.finds@creatorhub.io",
    whatsapp: "+1 (310) 555-0194",
    recentVideoHook: "24小时冰块挑战：为什么这款杯子在我车里暴晒还不化？",
    totalOrdersWithUs: 182,
  },
  {
    id: "cr_02",
    name: "Marcus Vance",
    handle: "@marcusdesksetup",
    initials: "MV",
    region: "US",
    category: "居家收纳",
    followersNum: 312000,
    followersLabel: "312K",
    avgViewsNum: 112000,
    avgViewsLabel: "112K",
    gmv30dNum: 54800,
    gmv30dLabel: "$54,800",
    matchScore: 93,
    fulfillmentRate: 91,
    sampleTier: "S 级",
    cooperationShops: ["Brightloom US"],
    status: "待跟进",
    bdOwner: "王语桐",
    protectedCreator: true,
    tags: ["极简桌面", "高客单"],
    email: "booking@marcusdesk.co",
    whatsapp: "+1 (415) 555-0122",
    recentVideoHook: "30秒整理杂乱桌面：只靠一个双层旋转盒",
    totalOrdersWithUs: 96,
  },
  {
    id: "cr_03",
    name: "Maya Lin",
    handle: "@mayacleanhome",
    initials: "ML",
    region: "US",
    category: "厨房好物",
    followersNum: 184000,
    followersLabel: "184K",
    avgViewsNum: 74000,
    avgViewsLabel: "74.0K",
    gmv30dNum: 41200,
    gmv30dLabel: "$41,200",
    matchScore: 95,
    fulfillmentRate: 95,
    sampleTier: "S 级",
    cooperationShops: ["Brightloom US"],
    status: "合作中",
    bdOwner: "王语桐",
    protectedCreator: true,
    tags: ["收纳狂魔", "复购爆单"],
    email: "maya@cleanhomestudio.com",
    whatsapp: "+1 (213) 555-0188",
    recentVideoHook: "冰箱收纳大改造：玻璃保鲜盒比塑料好在哪里？",
    totalOrdersWithUs: 248,
  },
  {
    id: "cr_04",
    name: "Hannah Weber",
    handle: "@hannahkueche_de",
    initials: "HW",
    region: "DE",
    category: "厨房好物",
    followersNum: 64000,
    followersLabel: "64K",
    avgViewsNum: 29000,
    avgViewsLabel: "29.0K",
    gmv30dNum: 12900,
    gmv30dLabel: "$12,900",
    matchScore: 90,
    fulfillmentRate: 88,
    sampleTier: "A 级",
    cooperationShops: ["Lumen Home DE"],
    status: "已寄样",
    bdOwner: "陈佳宁",
    protectedCreator: false,
    tags: ["德语原生", "备餐达人"],
    email: "hannah@kueche-daily.de",
    whatsapp: "+49 170 5550142",
    recentVideoHook: "5天健康备餐盒防漏实测：装汤倒置完全不漏",
    totalOrdersWithUs: 64,
  },
  {
    id: "cr_05",
    name: "Sienna Brooks",
    handle: "@siennaglowup",
    initials: "SB",
    region: "US",
    category: "美妆个护",
    followersNum: 42000,
    followersLabel: "42K",
    avgViewsNum: 21500,
    avgViewsLabel: "21.5K",
    gmv30dNum: 8650,
    gmv30dLabel: "$8,650",
    matchScore: 91,
    fulfillmentRate: 96,
    sampleTier: "A 级",
    cooperationShops: ["Aurora Beauty US"],
    status: "合作中",
    bdOwner: "张明远",
    protectedCreator: false,
    tags: ["护发垂直", "履约极快"],
    email: "sienna@glowupmedia.us",
    whatsapp: "+1 (646) 555-0149",
    recentVideoHook: "漂染干枯发质 3 天对比：1 滴坚果精油的光泽感",
    totalOrdersWithUs: 53,
  },
  {
    id: "cr_06",
    name: "Liam O'Connor",
    handle: "@liamfitnessdaily",
    initials: "LO",
    region: "US",
    category: "健身户外",
    followersNum: 96000,
    followersLabel: "96K",
    avgViewsNum: 38000,
    avgViewsLabel: "38.0K",
    gmv30dNum: 16800,
    gmv30dLabel: "$16,800",
    matchScore: 88,
    fulfillmentRate: 89,
    sampleTier: "A 级",
    cooperationShops: ["Brightloom US"],
    status: "可建联",
    bdOwner: "公海池 (AI)",
    protectedCreator: false,
    tags: ["健身补水", "强种草"],
    email: "liam@fitdaily.co",
    whatsapp: "+1 (512) 555-0167",
    recentVideoHook: "健身房必带 40oz 冰杯：练完 2 小时还是冰的",
    totalOrdersWithUs: 19,
  },
  {
    id: "cr_07",
    name: "Oliver Grant",
    handle: "@oliverlivinguk",
    initials: "OG",
    region: "UK",
    category: "居家收纳",
    followersNum: 89000,
    followersLabel: "89K",
    avgViewsNum: 34200,
    avgViewsLabel: "34.2K",
    gmv30dNum: 19200,
    gmv30dLabel: "$19,200",
    matchScore: 89,
    fulfillmentRate: 79,
    sampleTier: "A 级",
    cooperationShops: ["Nordic Nest UK"],
    status: "待跟进",
    bdOwner: "陈佳宁",
    protectedCreator: true,
    tags: ["英区氛围感", "家居改造"],
    email: "oliver@livinguk.co.uk",
    whatsapp: "+44 7700 900412",
    recentVideoHook: "伦敦小公寓卧室改造：无线暖光台灯氛围拉满",
    totalOrdersWithUs: 71,
  },
  {
    id: "cr_08",
    name: "Elena Rossi",
    handle: "@elenahomestyle",
    initials: "ER",
    region: "US",
    category: "居家收纳",
    followersNum: 115000,
    followersLabel: "115K",
    avgViewsNum: 46500,
    avgViewsLabel: "46.5K",
    gmv30dNum: 27100,
    gmv30dLabel: "$27,100",
    matchScore: 92,
    fulfillmentRate: 92,
    sampleTier: "S 级",
    cooperationShops: ["Brightloom US", "Nordic Nest UK"],
    status: "合作中",
    bdOwner: "王语桐",
    protectedCreator: true,
    tags: ["高客单", "多店合作"],
    email: "elena@homestyle.tv",
    whatsapp: "+1 (305) 555-0177",
    recentVideoHook: "厨房台面清空挑战：全靠这套隐形收纳",
    totalOrdersWithUs: 134,
  },
  {
    id: "cr_09",
    name: "Noah Kim",
    handle: "@noahgearlab",
    initials: "NK",
    region: "US",
    category: "健身户外",
    followersNum: 78000,
    followersLabel: "78K",
    avgViewsNum: 31000,
    avgViewsLabel: "31.0K",
    gmv30dNum: 14300,
    gmv30dLabel: "$14,300",
    matchScore: 85,
    fulfillmentRate: 87,
    sampleTier: "B 级",
    cooperationShops: ["Brightloom US"],
    status: "可建联",
    bdOwner: "公海池 (AI)",
    protectedCreator: false,
    tags: ["测评向", "露营好物"],
    email: "noah@gearlab.us",
    whatsapp: "+1 (206) 555-0133",
    recentVideoHook: "实测 3 款爆火保温杯：哪款最耐摔不漏水？",
    totalOrdersWithUs: 0,
  },
];

export type CollabStage = "INVITED" | "REPLIED" | "SAMPLE_SHIPPED" | "VIDEO_POSTED" | "GMV_GENERATED";

export interface AffiliateHistoryRecord {
  id: string;
  collaborationName: string;
  collabType: "定向合作" | "公开计划";
  creatorName: string;
  creatorHandle: string;
  shopName: string;
  productTitle: string;
  productSku: string;
  productThumb: ProductThumbKind;
  commissionRate: number;
  stage: CollabStage;
  bdOwner: string;
  invitedAt: string;
  updatedAt: string;
  trackingNumber?: string;
  carrier?: string;
  deliveryStatus?: string;
  videoTitle?: string;
  videoViews?: string;
  ordersCount: number;
  gmvAmount: number;
  commissionPaid: number;
}

export const INITIAL_HISTORY_RECORDS: AffiliateHistoryRecord[] = [
  {
    id: "his_01",
    collaborationName: "40oz 冰杯定向高佣合作 #TC-9041",
    collabType: "定向合作",
    creatorName: "Maya Lin",
    creatorHandle: "@mayacleanhome",
    shopName: "Brightloom US",
    productTitle: "40oz 车载保温冰霸杯 奶油白套装",
    productSku: "BL-TUMB-40CR",
    productThumb: "tumbler",
    commissionRate: 20,
    stage: "GMV_GENERATED",
    bdOwner: "王语桐",
    invitedAt: "2026-11-12",
    updatedAt: "今天 09:15",
    trackingNumber: "USPS9400111899223841",
    carrier: "USPS Priority",
    deliveryStatus: "已签收 (11-16)",
    videoTitle: "My honest 24h ice test in Texas heat! Worth every penny",
    videoViews: "318.4K",
    ordersCount: 164,
    gmvAmount: 5412,
    commissionPaid: 1082,
  },
  {
    id: "his_02",
    collaborationName: "美妆旋转收纳盒定向计划 #TC-9038",
    collabType: "定向合作",
    creatorName: "Elena Rossi",
    creatorHandle: "@elenahomestyle",
    shopName: "Brightloom US",
    productTitle: "双层旋转亚克力美妆收纳盒",
    productSku: "BL-ORG-204",
    productThumb: "organizer",
    commissionRate: 20,
    stage: "GMV_GENERATED",
    bdOwner: "王语桐",
    invitedAt: "2026-11-10",
    updatedAt: "昨天 21:40",
    trackingNumber: "UPS1Z999AA1012345678",
    carrier: "UPS Ground",
    deliveryStatus: "已签收 (11-14)",
    videoTitle: "Vanity reset in 60 seconds with this rotating organizer",
    videoViews: "204.2K",
    ordersCount: 118,
    gmvAmount: 3894,
    commissionPaid: 778,
  },
  {
    id: "his_03",
    collaborationName: "护发精油公开申样履约 #OC-7721",
    collabType: "公开计划",
    creatorName: "Sienna Brooks",
    creatorHandle: "@siennaglowup",
    shopName: "Aurora Beauty US",
    productTitle: "摩洛哥坚果修护护发精油 100ml",
    productSku: "AB-SERUM-100",
    productThumb: "bundle",
    commissionRate: 22,
    stage: "VIDEO_POSTED",
    bdOwner: "张明远",
    invitedAt: "2026-11-18",
    updatedAt: "昨天 16:05",
    trackingNumber: "USPS9400111899228910",
    carrier: "USPS First Class",
    deliveryStatus: "已签收 (11-22)",
    videoTitle: "3-day frizz transformation using cold-pressed argan oil",
    videoViews: "48.6K",
    ordersCount: 29,
    gmvAmount: 841,
    commissionPaid: 185,
  },
  {
    id: "his_04",
    collaborationName: "德区玻璃保鲜盒定向合作 #TC-8892",
    collabType: "定向合作",
    creatorName: "Hannah Weber",
    creatorHandle: "@hannahkueche_de",
    shopName: "Lumen Home DE",
    productTitle: "12件套密封玻璃保鲜盒 德标无铅",
    productSku: "LH-CONT-12GL",
    productThumb: "containers",
    commissionRate: 15,
    stage: "SAMPLE_SHIPPED",
    bdOwner: "陈佳宁",
    invitedAt: "2026-11-21",
    updatedAt: "2 天前",
    trackingNumber: "DHL0034043416109404",
    carrier: "DHL Paket DE",
    deliveryStatus: "已签收 (11-26) · 待发布视频",
    ordersCount: 0,
    gmvAmount: 0,
    commissionPaid: 0,
  },
  {
    id: "his_05",
    collaborationName: "40oz 冰杯夏季冲刺 #TC-9115",
    collabType: "定向合作",
    creatorName: "Chloe Martinez",
    creatorHandle: "@chloehomefinds",
    shopName: "Brightloom US",
    productTitle: "40oz 车载保温冰霸杯 奶油白套装",
    productSku: "BL-TUMB-40CR",
    productThumb: "tumbler",
    commissionRate: 20,
    stage: "REPLIED",
    bdOwner: "王语桐",
    invitedAt: "2026-11-29",
    updatedAt: "8 分钟前",
    ordersCount: 0,
    gmvAmount: 0,
    commissionPaid: 0,
  },
  {
    id: "his_06",
    collaborationName: "英区氛围台灯测款合作 #TC-8944",
    collabType: "定向合作",
    creatorName: "Oliver Grant",
    creatorHandle: "@oliverlivinguk",
    shopName: "Nordic Nest UK",
    productTitle: "无线触控护眼氛围床头台灯",
    productSku: "NN-LAMP-09W",
    productThumb: "lamp",
    commissionRate: 22,
    stage: "INVITED",
    bdOwner: "陈佳宁",
    invitedAt: "2026-11-30",
    updatedAt: "2 小时前",
    ordersCount: 0,
    gmvAmount: 0,
    commissionPaid: 0,
  },
  {
    id: "his_07",
    collaborationName: "桌面改造高客单公开计划 #OC-7690",
    collabType: "公开计划",
    creatorName: "Marcus Vance",
    creatorHandle: "@marcusdesksetup",
    shopName: "Brightloom US",
    productTitle: "双层旋转亚克力美妆收纳盒",
    productSku: "BL-ORG-204",
    productThumb: "organizer",
    commissionRate: 20,
    stage: "GMV_GENERATED",
    bdOwner: "王语桐",
    invitedAt: "2026-11-04",
    updatedAt: "4 天前",
    trackingNumber: "UPS1Z999AA1087654321",
    carrier: "UPS Ground",
    deliveryStatus: "已签收 (11-08)",
    videoTitle: "Clean desk setup essentials under $40",
    videoViews: "276.0K",
    ordersCount: 142,
    gmvAmount: 4970,
    commissionPaid: 994,
  },
];

export const ANALYTICS_TREND_30D = [
  { date: "11-05", invited: 420, replied: 76, samples: 28, gmv: 6200, aiApproved: 22, manualApproved: 6 },
  { date: "11-09", invited: 480, replied: 89, samples: 34, gmv: 7850, aiApproved: 27, manualApproved: 7 },
  { date: "11-13", invited: 530, replied: 102, samples: 41, gmv: 9400, aiApproved: 33, manualApproved: 8 },
  { date: "11-17", invited: 590, replied: 118, samples: 46, gmv: 11200, aiApproved: 37, manualApproved: 9 },
  { date: "11-21", invited: 640, replied: 132, samples: 52, gmv: 13650, aiApproved: 43, manualApproved: 9 },
  { date: "11-25", invited: 710, replied: 151, samples: 60, gmv: 16420, aiApproved: 49, manualApproved: 11 },
  { date: "11-29", invited: 760, replied: 168, samples: 66, gmv: 18940, aiApproved: 55, manualApproved: 11 },
];

export const ANALYTICS_FUNNEL_DATA = [
  { stage: "已发邀约", count: 5730, rate: "100%" },
  { stage: "达人回复", count: 1072, rate: "18.7%" },
  { stage: "审批寄样", count: 384, rate: "35.8%" },
  { stage: "履约成片", count: 326, rate: "84.9%" },
  { stage: "产生出单", count: 248, rate: "76.1%" },
];

export const ANALYTICS_TOP_CREATORS = [
  {
    id: "tc_1",
    name: "Maya Lin",
    handle: "@mayacleanhome",
    shop: "Brightloom US",
    videos: 4,
    orders: 248,
    gmv: "$8,184",
    sampleCost: "$36",
    roi: "22.7x",
    bd: "王语桐",
  },
  {
    id: "tc_2",
    name: "Marcus Vance",
    handle: "@marcusdesksetup",
    shop: "Brightloom US",
    videos: 3,
    orders: 196,
    gmv: "$6,860",
    sampleCost: "$42",
    roi: "16.3x",
    bd: "王语桐",
  },
  {
    id: "tc_3",
    name: "Chloe Martinez",
    handle: "@chloehomefinds",
    shop: "Brightloom US",
    videos: 3,
    orders: 182,
    gmv: "$6,006",
    sampleCost: "$34",
    roi: "17.6x",
    bd: "王语桐",
  },
  {
    id: "tc_4",
    name: "Elena Rossi",
    handle: "@elenahomestyle",
    shop: "Brightloom US",
    videos: 2,
    orders: 134,
    gmv: "$4,422",
    sampleCost: "$28",
    roi: "15.8x",
    bd: "王语桐",
  },
  {
    id: "tc_5",
    name: "Oliver Grant",
    handle: "@oliverlivinguk",
    shop: "Nordic Nest UK",
    videos: 2,
    orders: 71,
    gmv: "$3,195",
    sampleCost: "$38",
    roi: "8.4x",
    bd: "陈佳宁",
  },
  {
    id: "tc_6",
    name: "Hannah Weber",
    handle: "@hannahkueche_de",
    shop: "Lumen Home DE",
    videos: 2,
    orders: 64,
    gmv: "$2,880",
    sampleCost: "$32",
    roi: "9.0x",
    bd: "陈佳宁",
  },
];

export type TeamRoleKind = "主管" | "区域管理员" | "团队组长" | "商务 BD";

export interface AffiliateTeamMember {
  id: string;
  name: string;
  creatorDisplayName: string;
  role: TeamRoleKind;
  regionScope: string;
  shops: string[];
  acceptingCreators: boolean;
  weeklyLimit: number;
  weeklyUsed: number;
  monthlyLimit: number;
  monthlyUsed: number;
  managedCreators: number;
  protectedCreators: number;
  whatsappConnected: number;
  whatsappTotal: number;
  emailConnected: number;
  emailTotal: number;
  workMode: "AI 辅助托管" | "仅人工跟进";
  monthlyGmv: string;
  responseRate: string;
  permissions: string[];
}

export const INITIAL_TEAM_MEMBERS: AffiliateTeamMember[] = [
  {
    id: "bd_01",
    name: "林晓峰",
    creatorDisplayName: "Leo from Brightloom",
    role: "主管",
    regionScope: "全区域 (US / UK / DE)",
    shops: ["Brightloom US", "Aurora Beauty US", "Nordic Nest UK", "Lumen Home DE"],
    acceptingCreators: true,
    weeklyLimit: 120,
    weeklyUsed: 78,
    monthlyLimit: 500,
    monthlyUsed: 312,
    managedCreators: 42,
    protectedCreators: 18,
    whatsappConnected: 2,
    whatsappTotal: 2,
    emailConnected: 2,
    emailTotal: 2,
    workMode: "AI 辅助托管",
    monthlyGmv: "$48,600",
    responseRate: "24.1%",
    permissions: ["全部活动管理", "团队配置", "达人分配", "样品终审", "数据全量导出"],
  },
  {
    id: "bd_02",
    name: "王语桐",
    creatorDisplayName: "Yuki · Brightloom Partnerships",
    role: "团队组长",
    regionScope: "美国站 (US)",
    shops: ["Brightloom US", "Aurora Beauty US"],
    acceptingCreators: true,
    weeklyLimit: 100,
    weeklyUsed: 86,
    monthlyLimit: 400,
    monthlyUsed: 344,
    managedCreators: 168,
    protectedCreators: 54,
    whatsappConnected: 3,
    whatsappTotal: 3,
    emailConnected: 2,
    emailTotal: 2,
    workMode: "AI 辅助托管",
    monthlyGmv: "$36,920",
    responseRate: "21.8%",
    permissions: ["达人建联", "样品审批", "团队工作台查看", "达人保护期申领"],
  },
  {
    id: "bd_03",
    name: "陈佳宁",
    creatorDisplayName: "Janie · EU Creator Desk",
    role: "区域管理员",
    regionScope: "欧洲站 (UK / DE)",
    shops: ["Nordic Nest UK", "Lumen Home DE"],
    acceptingCreators: true,
    weeklyLimit: 80,
    weeklyUsed: 61,
    monthlyLimit: 320,
    monthlyUsed: 245,
    managedCreators: 112,
    protectedCreators: 31,
    whatsappConnected: 2,
    whatsappTotal: 3,
    emailConnected: 2,
    emailTotal: 2,
    workMode: "AI 辅助托管",
    monthlyGmv: "$19,480",
    responseRate: "19.4%",
    permissions: ["欧区活动管理", "达人建联", "样品审批", "欧区报表查看"],
  },
  {
    id: "bd_04",
    name: "张明远",
    creatorDisplayName: "Ming · Aurora Beauty Team",
    role: "商务 BD",
    regionScope: "美国站 (US)",
    shops: ["Aurora Beauty US", "Brightloom US"],
    acceptingCreators: true,
    weeklyLimit: 70,
    weeklyUsed: 49,
    monthlyLimit: 280,
    monthlyUsed: 196,
    managedCreators: 84,
    protectedCreators: 19,
    whatsappConnected: 1,
    whatsappTotal: 1,
    emailConnected: 1,
    emailTotal: 1,
    workMode: "AI 辅助托管",
    monthlyGmv: "$11,840",
    responseRate: "17.6%",
    permissions: ["定向名单活动", "达人建联", "样品初审"],
  },
  {
    id: "bd_05",
    name: "周叙",
    creatorDisplayName: "Zack · UK VIP Desk",
    role: "商务 BD",
    regionScope: "英国站 (UK)",
    shops: ["Nordic Nest UK"],
    acceptingCreators: false,
    weeklyLimit: 50,
    weeklyUsed: 12,
    monthlyLimit: 200,
    monthlyUsed: 74,
    managedCreators: 39,
    protectedCreators: 14,
    whatsappConnected: 1,
    whatsappTotal: 1,
    emailConnected: 1,
    emailTotal: 1,
    workMode: "仅人工跟进",
    monthlyGmv: "$6,410",
    responseRate: "15.2%",
    permissions: ["达人建联", "样品初审"],
  },
];

export interface ViralSignalItem {
  id: string;
  creatorHandle: string;
  creatorName: string;
  region: "US" | "UK" | "DE";
  category: string;
  hookFormula: string;
  videoTitle: string;
  views24h: string;
  estGmv7d: string;
  competitorBrand: string;
  opportunityScore: number;
  watchlisted: boolean;
}

export const INITIAL_VIRAL_SIGNALS: ViralSignalItem[] = [
  {
    id: "sig_01",
    creatorHandle: "@sarahcarfinds",
    creatorName: "Sarah Jenkins",
    region: "US",
    category: "车载保温杯",
    hookFormula: "暴晒实测对比 · 3 秒开盖听冰块声",
    videoTitle: "Left this tumbler in a 102F car for 14 hours, listen to the ice",
    views24h: "412K",
    estGmv7d: "$24,600",
    competitorBrand: "HydroPeak US",
    opportunityScore: 96,
    watchlisted: true,
  },
  {
    id: "sig_02",
    creatorHandle: "@tidywithclaire",
    creatorName: "Claire Dawson",
    region: "US",
    category: "美妆桌面收纳",
    hookFormula: "前后 5 秒极限对比 · 痛点直击",
    videoTitle: "Stop stacking skincare bottles on your sink, try this 360 spin rack",
    views24h: "289K",
    estGmv7d: "$18,900",
    competitorBrand: "NeatSpace Shop",
    opportunityScore: 94,
    watchlisted: false,
  },
  {
    id: "sig_03",
    creatorHandle: "@lisa_kuechetipps",
    creatorName: "Lisa Braun",
    region: "DE",
    category: "玻璃密封保鲜盒",
    hookFormula: "倒置防漏测试 + 微波炉直热演示",
    videoTitle: "Kein Plastik mehr im Kuehlschrank: Mein Auslauf-Test mit Suppe",
    views24h: "146K",
    estGmv7d: "$9,800",
    competitorBrand: "FrischBox DE",
    opportunityScore: 91,
    watchlisted: false,
  },
  {
    id: "sig_04",
    creatorHandle: "@glossyhair_tina",
    creatorName: "Tina Morales",
    region: "US",
    category: "护发精油",
    hookFormula: "逆光发丝拉丝感 + 7天打卡对比",
    videoTitle: "Salon keratin results at home for under $25? Day 7 check-in",
    views24h: "365K",
    estGmv7d: "$21,400",
    competitorBrand: "SilkDrop Official",
    opportunityScore: 92,
    watchlisted: true,
  },
  {
    id: "sig_05",
    creatorHandle: "@cozyflat_london",
    creatorName: "Amelia Wright",
    region: "UK",
    category: "无线氛围台灯",
    hookFormula: "租房免打孔改造 · 关灯前后反差",
    videoTitle: "Renter-friendly lighting upgrade that changed my entire bedroom",
    views24h: "178K",
    estGmv7d: "$11,200",
    competitorBrand: "GlowHaus UK",
    opportunityScore: 89,
    watchlisted: false,
  },
];

export const INTELLIGENCE_MODELS = [
  {
    key: "user",
    label: "账号全局模型 (全店铺)",
    scope: "全站融合",
    modelExpectedUnits: 1420,
    humanExpectedUnits: 1030,
    liftPercent: "+37.9%",
    outperformanceProb: "96.4%",
    confidenceRange: "1.26x 至 1.51x",
    foundationLevel: "样本充足 (4,820 条历史申样)",
    sampleCount: 4820,
  },
  {
    key: "shop:Brightloom US",
    label: "Brightloom US · 美国站",
    scope: "单店精调",
    modelExpectedUnits: 980,
    humanExpectedUnits: 695,
    liftPercent: "+41.0%",
    outperformanceProb: "97.8%",
    confidenceRange: "1.29x 至 1.54x",
    foundationLevel: "样本充足 (2,910 条历史申样)",
    sampleCount: 2910,
  },
  {
    key: "shop:Lumen Home DE",
    label: "Lumen Home DE · 德国站",
    scope: "区域回退",
    modelExpectedUnits: 265,
    humanExpectedUnits: 208,
    liftPercent: "+27.4%",
    outperformanceProb: "91.2%",
    confidenceRange: "1.14x 至 1.42x",
    foundationLevel: "成长中 (940 条历史申样)",
    sampleCount: 940,
  },
  {
    key: "shop:Nordic Nest UK",
    label: "Nordic Nest UK · 英国站",
    scope: "区域回退",
    modelExpectedUnits: 175,
    humanExpectedUnits: 127,
    liftPercent: "+37.8%",
    outperformanceProb: "93.5%",
    confidenceRange: "1.18x 至 1.52x",
    foundationLevel: "成长中 (680 条历史申样)",
    sampleCount: 680,
  },
];

export const CATEGORY_OPPORTUNITIES = [
  {
    id: "cat_01",
    category: "车载保温杯 · 夏季保冰场景",
    market: "US",
    growth: "+64% 周环比",
    avgCommission: "18% 至 22%",
    topHook: "车内高温实测 + 冰块清脆声 ASMR",
    creatorGap: "腰部 50K 至 150K 达人竞争度低",
  },
  {
    id: "cat_02",
    category: "玻璃密封保鲜盒 · 备餐减脂",
    market: "DE",
    growth: "+42% 周环比",
    avgCommission: "15% 至 18%",
    topHook: "装汤倒置不漏 + 一周 Meal Prep",
    creatorGap: "德语原生女性厨房博主供给充沛",
  },
  {
    id: "cat_03",
    category: "护发精油 · 漂染修护实测",
    market: "US",
    growth: "+51% 周环比",
    avgCommission: "20% 至 25%",
    topHook: "室内自然光发丝对比 + 干湿两用",
    creatorGap: "中腰部美妆素人投产 ROI 最高",
  },
];
