export type ConversationCategory = "escalated" | "unanswered" | "replied";
export type MarketCode = "US" | "DE" | "UK";

export interface CsMessageItem {
  id: string;
  role: "buyer" | "ai" | "agent" | "summary" | "system";
  senderName: string;
  timestamp: string;
  content: string;
  translatedContent?: string;
  productCard?: {
    title: string;
    sku: string;
    price: string;
    thumbKind: "organizer" | "containers" | "tumbler" | "lamp" | "bundle" | "ads";
  };
}

export interface CsOrderItem {
  orderId: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  trackingNo: string;
  carrier: string;
  carrierStatus: string;
  afterSalesStatus: string;
  items: {
    title: string;
    sku: string;
    qty: number;
    price: string;
    thumbKind: "organizer" | "containers" | "tumbler" | "lamp" | "bundle" | "ads";
  }[];
}

export interface CsCouponItem {
  id: string;
  code: string;
  title: string;
  discountText: string;
  thresholdText: string;
  expiresAt: string;
  sent?: boolean;
}

export interface CsEscalationInfo {
  id: string;
  status: "open" | "resolved" | "dismissed";
  reason: string;
  context: string;
  createdAt: string;
  platformVersion: string;
  resolutionNote?: string;
}

export interface CsConversation {
  id: string;
  shopName: "Brightloom US" | "Lumen Home DE" | "Nordic Nest UK" | "Aurora Beauty US";
  market: MarketCode;
  buyerName: string;
  buyerHandle: string;
  buyerInitials: string;
  avatarGradient: string;
  category: ConversationCategory;
  aiEnabled: boolean;
  badReview: {
    hasBadReview: boolean;
    rating?: number;
    snippet?: string;
    updatedAt?: string;
  };
  escalation: CsEscalationInfo | null;
  lastMessageTimeLabel: string;
  slaLabel: string;
  slaUrgency: "over" | "urgent" | "normal";
  previewText: string;
  summaryText: string;
  messages: CsMessageItem[];
  orders: CsOrderItem[];
  coupons: CsCouponItem[];
  sessionDetail: {
    sessionId: string;
    channel: string;
    buyerLanguage: string;
    firstResponseSec: string;
    totalMessages: number;
    lastSyncedAt: string;
  };
  aiSuggestions: {
    label: string;
    zhHint: string;
    replyText: string;
  }[];
}

export const INITIAL_CS_CONVERSATIONS: CsConversation[] = [
  {
    id: "conv_us_9041",
    shopName: "Brightloom US",
    market: "US",
    buyerName: "Sarah Jenkins",
    buyerHandle: "@sarah.j_home",
    buyerInitials: "SJ",
    avatarGradient: "from-[#0754AD] to-[#20C4D4]",
    category: "escalated",
    aiEnabled: true,
    badReview: {
      hasBadReview: false,
    },
    escalation: {
      id: "ESC-20261201-9041",
      status: "open",
      reason: "买家要求破损配件补发并申请 \$8 部分赔付，超出 AI 自动授权金额上限（\$5）",
      context:
        "订单号: TKUS-88412093\n商品: 密封收纳罐 6 件套（SKU: BL-CTN-06）\nAI 判定: 买家已上传开箱照片，大号罐盖硅胶圈确有裂纹；按店铺规则可免费补发盖子或折让 \$5，买家坚持补发盖子 + \$8 补偿，触发人工升级。",
      createdAt: "今天 14:18",
      platformVersion: "TikTok Shop US v3.4",
    },
    lastMessageTimeLabel: "14:22",
    slaLabel: "升级超时 14m",
    slaUrgency: "over",
    previewText: "I uploaded the photo of the cracked lid seal, can you ship a replacement and refund \$8?",
    summaryText:
      "AI 会话总结：买家 Sarah Jenkins 反馈收到的 6 件套收纳罐（TKUS-88412093）中大号罐盖硅胶密封条开裂，已拍照提供凭证；TK匠 AI 已致歉并提出免费补发新盖子，买家接受补发但同时希望退回 \$8 差价作为等待补偿。建议人工确认“补发密封盖 + 发放 \$5 无门槛券或同意 \$8 部分退款”。",
    messages: [
      {
        id: "m1",
        role: "buyer",
        senderName: "Sarah Jenkins",
        timestamp: "14:09",
        content: "Hi, I just unboxed my 6-pack airtight containers today and noticed one large lid seal has a crack.",
        translatedContent: "你好，我今天刚拆开 6 件套密封收纳罐，发现其中一个大号罐盖的密封圈有一道裂纹。",
        productCard: {
          title: "Airtight Kitchen Pantry Containers 6-Pack",
          sku: "BL-CTN-06",
          price: "\$34.90",
          thumbKind: "containers",
        },
      },
      {
        id: "m2",
        role: "ai",
        senderName: "TK匠 AI 客服",
        timestamp: "14:10",
        content:
          "Hi Sarah! So sorry about that damaged seal. We can send you a brand-new replacement lid right away at no cost. Could you confirm if the jar body itself arrived intact?",
        translatedContent:
          "Sarah 你好！非常抱歉密封圈在运输中受损。我们可以立刻为你免费补发一个全新的罐盖，想确认一下罐身本身是否完好无损？",
      },
      {
        id: "m3",
        role: "buyer",
        senderName: "Sarah Jenkins",
        timestamp: "14:16",
        content:
          "The jar body is fine. I uploaded the photo of the cracked lid seal, can you ship a replacement and refund \$8 for the inconvenience?",
        translatedContent:
          "罐身没问题。我已经上传了裂纹密封圈的照片，你们可以补发一个盖子并退 \$8 作为不便补偿吗？",
      },
      {
        id: "m4",
        role: "system",
        senderName: "系统升级提醒",
        timestamp: "14:18",
        content: "会话已自动升级至人工审核：买家诉求金额（\$8）高于店铺 AI 自动赔付上限（\$5）。",
      },
    ],
    orders: [
      {
        orderId: "TKUS-88412093",
        status: "已签收 · 售后窗口内",
        totalAmount: "\$34.90",
        createdAt: "2026-11-26 09:42",
        trackingNo: "94001118995620194812",
        carrier: "USPS Ground Advantage",
        carrierStatus: "已投递至前门 · 2026-12-01 11:20",
        afterSalesStatus: "未发起平台纠纷（友好沟通中）",
        items: [
          {
            title: "Airtight Kitchen Pantry Containers 6-Pack",
            sku: "BL-CTN-06",
            qty: 1,
            price: "\$34.90",
            thumbKind: "containers",
          },
        ],
      },
    ],
    coupons: [
      {
        id: "cp_us_5",
        code: "BRIGHTCARE5",
        title: "售后关怀 \$5 无门槛券",
        discountText: "立减 \$5.00",
        thresholdText: "全店通用无门槛",
        expiresAt: "2026-12-31",
      },
      {
        id: "cp_us_15",
        code: "BRIGHT15OFF",
        title: "复购专属 85 折券",
        discountText: "85 折（最高减 \$15）",
        thresholdText: "满 \$30 可用",
        expiresAt: "2027-01-15",
      },
    ],
    sessionDetail: {
      sessionId: "ses_tkus_9041_a8b2",
      channel: "TikTok Shop IM · US",
      buyerLanguage: "English (US)",
      firstResponseSec: "18 秒（AI 自动首响）",
      totalMessages: 4,
      lastSyncedAt: "14:22:08",
    },
    aiSuggestions: [
      {
        label: "补发盖子 + \$5 关怀券",
        zhHint: "答应立即补发原装密封盖，并引导领取 \$5 无门槛回购券替代部分退款",
        replyText:
          "Hi Sarah, thank you for confirming! I have arranged a free replacement lid to ship out today (tracking will update within 24 hours). While our system caps partial refunds at \$5, I can issue that \$5 directly plus a \$5 no-minimum store voucher for your next order. Would that work for you?",
      },
      {
        label: "直接同意 \$8 退差",
        zhHint: "店长特批同意补发盖子并退回 \$8，快速安抚结案",
        replyText:
          "Hi Sarah, we completely understand the hassle. We have approved both the free replacement lid and an \$8 partial refund to your original payment method. You will see the refund processed within 2-3 business days.",
      },
    ],
  },
  {
    id: "conv_de_9038",
    shopName: "Lumen Home DE",
    market: "DE",
    buyerName: "Lukas Weber",
    buyerHandle: "@lukas_berlin",
    buyerInitials: "LW",
    avatarGradient: "from-[#086B74] to-[#20C4D4]",
    category: "escalated",
    aiEnabled: true,
    badReview: {
      hasBadReview: true,
      rating: 2,
      snippet: "Ein Glasdeckel hat im Paket gefehlt, warte noch auf Rückmeldung vom Support.",
      updatedAt: "今天 13:55",
    },
    escalation: {
      id: "ESC-20261201-9038",
      status: "open",
      reason: "检测到买家留有 2 星差评且反馈漏发配件，需优先人工跟进并引导改评",
      context:
        "订单号: TKDE-55201940\n商品: 模块化桌面收纳盒套装（SKU: LH-ORG-12）\n差评内容: 包裹少发一个玻璃防尘盖。\nAI 建议: 核对德国海外仓称重记录，若确认漏装则从汉堡仓直发补件。",
      createdAt: "今天 13:58",
      platformVersion: "TikTok Shop DE v2.9",
    },
    lastMessageTimeLabel: "13:58",
    slaLabel: "待响应 8m",
    slaUrgency: "urgent",
    previewText: "Hallo, im Karton fehlt leider der kleine Glasdeckel für das Fach links.",
    summaryText:
      "AI 会话总结：德国站买家 Lukas Weber（历史订单 2 单）收到收纳盒套装后发现缺少左侧格子的玻璃防尘盖，并于 13:55 留下 2 星评价。目前尚未发起平台退货，建议立即确认德国本地仓补发。",
    messages: [
      {
        id: "m1de",
        role: "buyer",
        senderName: "Lukas Weber",
        timestamp: "13:49",
        content: "Hallo, im Karton fehlt leider der kleine Glasdeckel für das Fach links. Könnt ihr den nachsenden?",
        translatedContent: "你好，箱子里遗憾地少了左侧格子的玻璃小盖子。你们能补发一个吗？",
        productCard: {
          title: "Modular Desk Organizer Pro Set",
          sku: "LH-ORG-12",
          price: "€42.00",
          thumbKind: "organizer",
        },
      },
      {
        id: "m2de",
        role: "ai",
        senderName: "TK匠 AI 客服",
        timestamp: "13:50",
        content:
          "Hallo Lukas, es tut uns sehr leid, dass der Glasdeckel fehlt! Ich leite das sofort an unser Lagerteam in Hamburg weiter, damit wir die Nachsendung prüfen.",
        translatedContent:
          "Lukas 你好，非常抱歉漏发了玻璃盖！我已立刻同步给汉堡仓库团队核查并安排补寄事宜。",
      },
      {
        id: "m3de",
        role: "system",
        senderName: "差评预警与升级",
        timestamp: "13:58",
        content: "检测到关联订单新增 2 星评价，已标记高优升级，等待人工确认补发单号。",
      },
    ],
    orders: [
      {
        orderId: "TKDE-55201940",
        status: "已签收 · 关联 2 星评价",
        totalAmount: "€42.00",
        createdAt: "2026-11-28 16:10",
        trackingNo: "003404342991042188",
        carrier: "DHL Paket",
        carrierStatus: "已签收 · Berlin 10115",
        afterSalesStatus: "待确认补发配件",
        items: [
          {
            title: "Modular Desk Organizer Pro Set",
            sku: "LH-ORG-12",
            qty: 1,
            price: "€42.00",
            thumbKind: "organizer",
          },
        ],
      },
    ],
    coupons: [
      {
        id: "cp_de_10",
        code: "LUMENDE10",
        title: "德国站 10% 补偿优惠券",
        discountText: "9 折优惠",
        thresholdText: "满 €25 可用",
        expiresAt: "2026-12-31",
      },
    ],
    sessionDetail: {
      sessionId: "ses_tkde_9038_c41f",
      channel: "TikTok Shop IM · DE",
      buyerLanguage: "Deutsch",
      firstResponseSec: "14 秒（AI 自动首响）",
      totalMessages: 3,
      lastSyncedAt: "13:58:12",
    },
    aiSuggestions: [
      {
        label: "确认汉堡仓今日补发（德语）",
        zhHint: "通知买家已从汉堡仓加急寄出玻璃盖，附带 9 折补偿券",
        replyText:
          "Hallo Lukas, gute Nachrichten: Unser Team in Hamburg hat den fehlenden Glasdeckel bereits für den heutigen DHL-Versand verpackt. Die Sendungsnummer folgt in Kürze. Als kleine Entschuldigung legen wir einen 10-%-Gutschein bei.",
      },
    ],
  },
  {
    id: "conv_uk_9032",
    shopName: "Nordic Nest UK",
    market: "UK",
    buyerName: "Chloe Bennett",
    buyerHandle: "@chloeb_london",
    buyerInitials: "CB",
    avatarGradient: "from-blue-700 to-sky-500",
    category: "unanswered",
    aiEnabled: false,
    badReview: {
      hasBadReview: false,
    },
    escalation: null,
    lastMessageTimeLabel: "13:41",
    slaLabel: "待回复 19m",
    slaUrgency: "urgent",
    previewText: "Are the matte ceramic mugs dishwasher safe, and is there a bundle code for 4?",
    summaryText:
      "AI 会话总结：英国站售前买家 Chloe Bennett 咨询磨砂陶瓷杯是否支持洗碗机清洗，并询问购买 4 件套装是否有额外折扣码。当前会话已切为人工接管。",
    messages: [
      {
        id: "m1uk",
        role: "buyer",
        senderName: "Chloe Bennett",
        timestamp: "13:41",
        content:
          "Hi there! Are the matte ceramic travel mugs dishwasher safe, and is there a bundle code if I order 4 as Christmas gifts?",
        translatedContent:
          "你好！请问这款磨砂陶瓷随行杯可以用洗碗机清洗吗？另外如果我买 4 个当圣诞礼物，有套装优惠码吗？",
        productCard: {
          title: "Insulated Matte Travel Tumbler 16oz",
          sku: "NN-TMB-16",
          price: "£22.50",
          thumbKind: "tumbler",
        },
      },
    ],
    orders: [],
    coupons: [
      {
        id: "cp_uk_bundle",
        code: "NEST4GIFT",
        title: "英国站 4 件满减券",
        discountText: "立减 £12.00",
        thresholdText: "满 £80 可用",
        expiresAt: "2026-12-25",
      },
    ],
    sessionDetail: {
      sessionId: "ses_tkuk_9032_f19e",
      channel: "TikTok Shop IM · UK",
      buyerLanguage: "English (UK)",
      firstResponseSec: "待人工首响",
      totalMessages: 1,
      lastSyncedAt: "13:41:05",
    },
    aiSuggestions: [
      {
        label: "确认支持洗碗机 + 推 £12 满减券",
        zhHint: "说明杯身可上层洗碗机清洗（木纹盖建议手洗），并推荐 NEST4GIFT 优惠码",
        replyText:
          "Hi Chloe! Yes, the ceramic tumbler body is top-rack dishwasher safe (we recommend hand-washing the silicone-sealed lid to keep it pristine). For 4 mugs, you can apply code NEST4GIFT at checkout for £12 off orders over £80!",
      },
    ],
  },
  {
    id: "conv_us_9029",
    shopName: "Brightloom US",
    market: "US",
    buyerName: "Marcus Vance",
    buyerHandle: "@marcus.v",
    buyerInitials: "MV",
    avatarGradient: "from-slate-700 to-slate-500",
    category: "replied",
    aiEnabled: true,
    badReview: {
      hasBadReview: false,
    },
    escalation: null,
    lastMessageTimeLabel: "13:15",
    slaLabel: "AI 已回复",
    slaUrgency: "normal",
    previewText: "Thank you, that tracking update helps a lot!",
    summaryText:
      "AI 会话总结：买家询问美国东部暴雪导致的物流延迟节点，TK匠 AI 已自动核对 USPS 最新扫描记录并回复预计周四送达，买家表示认可。",
    messages: [
      {
        id: "m1mv",
        role: "buyer",
        senderName: "Marcus Vance",
        timestamp: "13:02",
        content: "My package hasn't moved since Saturday in Newark. Is it lost?",
        translatedContent: "我的包裹周六在纽瓦克之后就没更新物流了，是不是丢件了？",
      },
      {
        id: "m2mv",
        role: "ai",
        senderName: "TK匠 AI 客服",
        timestamp: "13:02",
        content:
          "Hi Marcus! I checked your USPS tracking (94001118995620190021). It cleared the Newark distribution hub at 06:40 AM today and is scheduled for delivery this Thursday.",
        translatedContent:
          "Marcus 你好！我核查了你的 USPS 物流单号（94001118995620190021），包裹已在今天早上 06:40 离开纽瓦克分拨中心，预计本周四派送。",
      },
      {
        id: "m3mv",
        role: "buyer",
        senderName: "Marcus Vance",
        timestamp: "13:15",
        content: "Thank you, that tracking update helps a lot!",
        translatedContent: "谢谢，这条物流更新帮了大忙！",
      },
      {
        id: "m4mv",
        role: "ai",
        senderName: "TK匠 AI 客服",
        timestamp: "13:15",
        content: "You're very welcome! Let us know anytime once it arrives.",
        translatedContent: "不客气！收货后如有任何需要欢迎随时联系我们。",
      },
    ],
    orders: [
      {
        orderId: "TKUS-88409112",
        status: "运输中 · 正常派送",
        totalAmount: "\$58.00",
        createdAt: "2026-11-27 18:30",
        trackingNo: "94001118995620190021",
        carrier: "USPS Priority",
        carrierStatus: "已离开 Newark NJ 分拨中心 · 今日 06:40",
        afterSalesStatus: "无售后",
        items: [
          {
            title: "Warm Ambient Table Lamp",
            sku: "BL-LMP-03",
            qty: 1,
            price: "\$58.00",
            thumbKind: "lamp",
          },
        ],
      },
    ],
    coupons: [],
    sessionDetail: {
      sessionId: "ses_tkus_9029_77d1",
      channel: "TikTok Shop IM · US",
      buyerLanguage: "English (US)",
      firstResponseSec: "9 秒（AI 自动首响）",
      totalMessages: 4,
      lastSyncedAt: "13:15:30",
    },
    aiSuggestions: [
      {
        label: "礼貌结束跟进",
        zhHint: "无需额外动作，仅确认包裹如期到达后可随时反馈",
        replyText: "Always happy to help, Marcus! Have a great rest of your week.",
      },
    ],
  },
  {
    id: "conv_us_9024",
    shopName: "Aurora Beauty US",
    market: "US",
    buyerName: "Elena Rostova",
    buyerHandle: "@elena_glow",
    buyerInitials: "ER",
    avatarGradient: "from-blue-800 to-blue-500",
    category: "replied",
    aiEnabled: false,
    badReview: {
      hasBadReview: true,
      rating: 1,
      snippet: "Packaging arrived slightly dented, though the serum bottle is intact.",
      updatedAt: "昨天 19:20",
    },
    escalation: {
      id: "ESC-20261130-8994",
      status: "resolved",
      reason: "外盒压痕差评安抚与补偿券发放",
      context: "人工已回复并发送 \$10 关怀券，买家确认瓶身完好并将考虑修改评价。",
      createdAt: "昨天 19:25",
      platformVersion: "TikTok Shop US v3.4",
      resolutionNote: "已人工发送致歉说明与 \$10 补偿券，买家已接受。",
    },
    lastMessageTimeLabel: "12:40",
    slaLabel: "人工已跟进",
    slaUrgency: "normal",
    previewText: "Got the voucher, thanks for following up so quickly.",
    summaryText:
      "AI 会话总结：Aurora Beauty US 买家 Elena 此前因外纸盒运输压痕给出一星评价；运营已人工介入并赠送 \$10 无门槛券，买家于 12:40 回复致谢。",
    messages: [
      {
        id: "m1er",
        role: "agent",
        senderName: "Golden（人工客服）",
        timestamp: "12:18",
        content:
          "Hi Elena, I saw your note about the dented outer box. Even though the glass serum bottle is fine, we want your unboxing experience to feel special, so I just sent a \$10 voucher to your account.",
        translatedContent:
          "Elena 你好，看到你反馈外纸盒有压痕。虽然精华玻璃瓶完好，我们还是希望你的开箱体验足够完美，刚刚已为你的账户发放了一张 \$10 关怀券。",
      },
      {
        id: "m2er",
        role: "buyer",
        senderName: "Elena Rostova",
        timestamp: "12:40",
        content: "Got the voucher, thanks for following up so quickly.",
        translatedContent: "券收到了，感谢你们这么快跟进处理。",
      },
    ],
    orders: [
      {
        orderId: "TKUS-88390041",
        status: "已签收",
        totalAmount: "\$46.00",
        createdAt: "2026-11-24 11:05",
        trackingNo: "94001118995620185519",
        carrier: "USPS First Class",
        carrierStatus: "已签收 · Los Angeles CA",
        afterSalesStatus: "已发放补偿券解决",
        items: [
          {
            title: "Barrier Repair Serum Bundle",
            sku: "AB-SRM-02",
            qty: 1,
            price: "\$46.00",
            thumbKind: "bundle",
          },
        ],
      },
    ],
    coupons: [
      {
        id: "cp_ab_10",
        code: "AURORA10CARE",
        title: "Aurora \$10 专属赔付券",
        discountText: "立减 \$10.00",
        thresholdText: "无门槛",
        expiresAt: "2027-01-31",
        sent: true,
      },
    ],
    sessionDetail: {
      sessionId: "ses_tkus_9024_9e0c",
      channel: "TikTok Shop IM · US",
      buyerLanguage: "English (US)",
      firstResponseSec: "2 分 10 秒（人工接入）",
      totalMessages: 2,
      lastSyncedAt: "12:40:19",
    },
    aiSuggestions: [
      {
        label: "温和邀请体验后改评",
        zhHint: "确认无误后礼貌提示若产品使用满意欢迎更新评分",
        replyText:
          "Glad it reached you! Once you try the serum for a few days, if you love how it feels on your skin, we'd truly appreciate an updated review on the order page.",
      },
    ],
  },
  {
    id: "conv_uk_9018",
    shopName: "Nordic Nest UK",
    market: "UK",
    buyerName: "Oliver Wright",
    buyerHandle: "@oliver.wright",
    buyerInitials: "OW",
    avatarGradient: "from-teal-700 to-teal-500",
    category: "unanswered",
    aiEnabled: true,
    badReview: {
      hasBadReview: false,
    },
    escalation: null,
    lastMessageTimeLabel: "11:52",
    slaLabel: "待回复 1h+",
    slaUrgency: "over",
    previewText: "Looking to purchase 20 lamp sets for our boutique hotel, can you offer B2B invoice?",
    summaryText:
      "AI 会话总结：高客单售前询盘。英国精品酒店采购方询问一次性下单 20 套台灯的阶梯报价及 VAT 发票开具方式，等待运营确认批量供货价。",
    messages: [
      {
        id: "m1ow",
        role: "buyer",
        senderName: "Oliver Wright",
        timestamp: "11:52",
        content:
          "Hi! We're looking to purchase 20 warm ambient lamp sets for our boutique hotel rooms in Manchester. Can you offer a trade discount and UK VAT invoice?",
        translatedContent:
          "你好！我们曼彻斯特的精品酒店客房打算采购 20 套氛围台灯，请问可以给商业采购折扣并开具英国 VAT 发票吗？",
        productCard: {
          title: "Warm Ambient Table Lamp",
          sku: "NN-LMP-03",
          price: "£48.00",
          thumbKind: "lamp",
        },
      },
    ],
    orders: [],
    coupons: [
      {
        id: "cp_uk_b2b",
        code: "NORDICPRO15",
        title: "大单 85 折测试码",
        discountText: "85 折",
        thresholdText: "满 £400 可用",
        expiresAt: "2026-12-31",
      },
    ],
    sessionDetail: {
      sessionId: "ses_tkuk_9018_33b9",
      channel: "TikTok Shop IM · UK",
      buyerLanguage: "English (UK)",
      firstResponseSec: "待回复",
      totalMessages: 1,
      lastSyncedAt: "11:52:44",
    },
    aiSuggestions: [
      {
        label: "支持 VAT 发票 + 引导大单报价",
        zhHint: "告知支持开具 UK VAT 发票，20 套可给 85 折或线下阶梯报价",
        replyText:
          "Hi Oliver, thank you for reaching out! Yes, we provide official UK VAT invoices for business orders, and 20 lamp sets qualify for our 15% trade discount. I can also check our Manchester-region warehouse stock right away. Which finish color do you prefer?",
      },
    ],
  },
  {
    id: "conv_de_9012",
    shopName: "Lumen Home DE",
    market: "DE",
    buyerName: "Hannah Becker",
    buyerHandle: "@hannah_muc",
    buyerInitials: "HB",
    avatarGradient: "from-indigo-800 to-blue-500",
    category: "replied",
    aiEnabled: true,
    badReview: {
      hasBadReview: false,
    },
    escalation: null,
    lastMessageTimeLabel: "昨天 21:05",
    slaLabel: "AI 已回复",
    slaUrgency: "normal",
    previewText: "Perfekt, danke für die schnelle Antwort!",
    summaryText:
      "AI 会话总结：买家询问收纳盒尺寸是否匹配 IKEA Alex 抽屉，TK匠 AI 对比商品参数表后准确答复尺寸（24cm×16cm），买家满意结束咨询。",
    messages: [
      {
        id: "m1hb",
        role: "buyer",
        senderName: "Hannah Becker",
        timestamp: "昨天 20:58",
        content: "Passt das Set in eine IKEA Alex Schublade?",
        translatedContent: "这套收纳盒能放进宜家 Alex 抽屉吗？",
      },
      {
        id: "m2hb",
        role: "ai",
        senderName: "TK匠 AI 客服",
        timestamp: "昨天 20:59",
        content:
          "Ja, sehr gut sogar! Die Module sind 24 x 16 x 5,5 cm groß und passen ideal in die Standard-Schubladen von IKEA Alex (Innenmaß ca. 29 x 52 cm).",
        translatedContent:
          "完全可以！这套模块单格尺寸为 24 × 16 × 5.5 cm，非常适合放入宜家 Alex 标准抽屉（内径约 29 × 52 cm）。",
      },
      {
        id: "m3hb",
        role: "buyer",
        senderName: "Hannah Becker",
        timestamp: "昨天 21:05",
        content: "Perfekt, danke für die schnelle Antwort!",
        translatedContent: "太棒了，谢谢这么快回复！",
      },
    ],
    orders: [],
    coupons: [],
    sessionDetail: {
      sessionId: "ses_tkde_9012_11a0",
      channel: "TikTok Shop IM · DE",
      buyerLanguage: "Deutsch",
      firstResponseSec: "11 秒（AI 自动首响）",
      totalMessages: 3,
      lastSyncedAt: "昨天 21:05:14",
    },
    aiSuggestions: [
      {
        label: "发送礼貌结语",
        zhHint: "无需回复或简短祝好",
        replyText: "Sehr gerne, Hannah! Viel Freude beim Einrichten.",
      },
    ],
  },
];
