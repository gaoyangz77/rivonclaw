import type { ProductThumbKind } from "../../data/mockWorkspace";

export type ShopName =
  | "Brightloom US"
  | "Lumen Home DE"
  | "Nordic Nest UK"
  | "Aurora Beauty US";

export type AfterSaleKind = "RETURN_AND_REFUND" | "REFUND_ONLY" | "CANCELLATION";
export type AfterSaleStatus =
  | "AWAITING_SELLER_REVIEW"
  | "AWAITING_BUYER_RETURN"
  | "RETURN_IN_TRANSIT"
  | "AWAITING_REFUND_CONFIRM"
  | "APPROVED"
  | "REJECTED";

export interface AfterSaleHistoryEvent {
  at: string;
  actor: string;
  action: string;
  note?: string;
}

export interface AfterSaleItem {
  key: string;
  requestId: string;
  orderId: string;
  shopName: ShopName;
  market: "US" | "DE" | "UK";
  kind: AfterSaleKind;
  status: AfterSaleStatus;
  needsReview: boolean;
  isQuickRefund: boolean;
  deadlineLabel: string;
  deadlineUrgency: "over" | "urgent" | "normal";
  deadlineAt: string;
  createdAt: string;
  updatedAt: string;
  buyerName: string;
  buyerHandle: string;
  productTitle: string;
  skuName: string;
  sellerSku: string;
  qty: number;
  thumbKind: ProductThumbKind;
  refundAmount: string;
  orderTotal: string;
  reason: string;
  reasonZh: string;
  sellerNextAction: string;
  carrier: string;
  trackingNo: string;
  deliveryStatus: string;
  aiRecommendation: {
    action: "APPROVE" | "REJECT" | "PARTIAL_OFFER";
    confidence: string;
    summary: string;
    riskNote: string;
  };
  evidenceNote: string;
  history: AfterSaleHistoryEvent[];
}

export const INITIAL_AFTER_SALE_ITEMS: AfterSaleItem[] = [
  {
    key: "as_9041",
    requestId: "RET-20261201-8841",
    orderId: "TKUS-88412093",
    shopName: "Brightloom US",
    market: "US",
    kind: "REFUND_ONLY",
    status: "AWAITING_SELLER_REVIEW",
    needsReview: true,
    isQuickRefund: true,
    deadlineLabel: "剩余 3h 20m",
    deadlineUrgency: "urgent",
    deadlineAt: "今天 18:00",
    createdAt: "2026-12-01 11:45",
    updatedAt: "2026-12-01 14:18",
    buyerName: "Sarah Jenkins",
    buyerHandle: "@sarah.j_home",
    productTitle: "Airtight Kitchen Pantry Containers 6-Pack",
    skuName: "Clear 6-Pack / Silicone Seal",
    sellerSku: "BL-CTN-06",
    qty: 1,
    thumbKind: "containers",
    refundAmount: "$34.90",
    orderTotal: "$34.90",
    reason: "Item arrived damaged (cracked lid silicone seal)",
    reasonZh: "商品到货破损（大号罐盖硅胶密封圈开裂）",
    sellerNextAction: "审核仅退款或协商补发",
    carrier: "USPS Ground Advantage",
    trackingNo: "94001118995620194812",
    deliveryStatus: "已签收 · 2026-12-01 11:20",
    aiRecommendation: {
      action: "PARTIAL_OFFER",
      confidence: "92%",
      summary: "罐身完好，仅大号罐盖硅胶条裂纹。建议优先通过客服协商免费补发盖子 + $5 关怀券，可挽回约 $26 货损；若买家坚持退全款则同意以避免平台判责。",
      riskNote: "买家暂未升级平台仲裁，超时 3h 20m 后将自动同意全额退款。",
    },
    evidenceNote: "买家已上传 2 张开箱高清照片，裂纹位置清晰，确认属运输挤压受损。",
    history: [
      { at: "2026-12-01 14:18", actor: "TK匠 AI 审核", action: "生成处理建议", note: "识别为轻微配件破损，建议协商补发或快速批准" },
      { at: "2026-12-01 11:45", actor: "买家 Sarah Jenkins", action: "提交仅退款申请", note: "上传开箱照片 2 张" },
    ],
  },
  {
    key: "as_9038",
    requestId: "RET-20261201-5520",
    orderId: "TKDE-55201940",
    shopName: "Lumen Home DE",
    market: "DE",
    kind: "RETURN_AND_REFUND",
    status: "AWAITING_SELLER_REVIEW",
    needsReview: true,
    isQuickRefund: false,
    deadlineLabel: "已超时 42m",
    deadlineUrgency: "over",
    deadlineAt: "今天 14:00",
    createdAt: "2026-11-30 16:30",
    updatedAt: "2026-12-01 13:55",
    buyerName: "Lukas Weber",
    buyerHandle: "@lukas_berlin",
    productTitle: "Modular Desk Organizer Pro Set",
    skuName: "Matte White / 12-Slot",
    sellerSku: "LH-ORG-12",
    qty: 1,
    thumbKind: "organizer",
    refundAmount: "€42.00",
    orderTotal: "€42.00",
    reason: "Missing accessories (small glass lid missing)",
    reasonZh: "包裹少件（缺少左侧格玻璃防尘盖）",
    sellerNextAction: "审核退货退款请求",
    carrier: "DHL Paket",
    trackingNo: "003404342991042188",
    deliveryStatus: "已签收 · Berlin 10115",
    aiRecommendation: {
      action: "APPROVE",
      confidence: "95%",
      summary: "汉堡仓出库称重比标准净重轻 118g，高度吻合漏装玻璃盖。该单已触发 2 星评价，建议立即批准退货或同步客服改发补件。",
      riskNote: "已临近平台自动裁决红线，且存在差评升级风险。",
    },
    evidenceNote: "德国海外仓复核出库重量 1.42kg（标准 1.54kg），确认为漏发配件。",
    history: [
      { at: "2026-12-01 13:55", actor: "差评监控系统", action: "关联 2 星差评预警", note: "已同步推送至客服对话队列" },
      { at: "2026-11-30 16:30", actor: "买家 Lukas Weber", action: "提交退货退款申请", note: "原因：包裹缺少配件" },
    ],
  },
  {
    key: "as_9035",
    requestId: "CAN-20261201-7712",
    orderId: "TKUK-77120411",
    shopName: "Nordic Nest UK",
    market: "UK",
    kind: "CANCELLATION",
    status: "AWAITING_SELLER_REVIEW",
    needsReview: true,
    isQuickRefund: false,
    deadlineLabel: "剩余 5h 10m",
    deadlineUrgency: "normal",
    deadlineAt: "今天 19:50",
    createdAt: "2026-12-01 13:12",
    updatedAt: "2026-12-01 13:15",
    buyerName: "Emily Clarke",
    buyerHandle: "@emilyc_uk",
    productTitle: "Insulated Matte Travel Tumbler 16oz",
    skuName: "Sage Green / 16oz",
    sellerSku: "NN-TMB-16-SG",
    qty: 2,
    thumbKind: "tumbler",
    refundAmount: "£45.00",
    orderTotal: "£45.00",
    reason: "Ordered wrong color by mistake, want to reorder Cream White",
    reasonZh: "买错颜色，希望取消后重拍奶油白色",
    sellerNextAction: "确认拦截并同意取消",
    carrier: "Evri Standard",
    trackingNo: "未揽收（待打单）",
    deliveryStatus: "仓库未发货",
    aiRecommendation: {
      action: "APPROVE",
      confidence: "98%",
      summary: "订单尚未打单出库，无物流沉没成本；买家明确表示将重拍奶油白色，建议直接同意取消。",
      riskNote: "无纠纷风险，快速同意可提升复购率。",
    },
    evidenceNote: "WMS 实时库存回执显示订单仍在拣货前队列，可直接拦截。",
    history: [
      { at: "2026-12-01 13:15", actor: "TK匠 AI 审核", action: "校验 WMS 发货状态", note: "确认未出库，建议批准取消" },
      { at: "2026-12-01 13:12", actor: "买家 Emily Clarke", action: "提交订单取消申请" },
    ],
  },
  {
    key: "as_9027",
    requestId: "RET-20261130-6604",
    orderId: "TKUS-88401822",
    shopName: "Aurora Beauty US",
    market: "US",
    kind: "REFUND_ONLY",
    status: "AWAITING_SELLER_REVIEW",
    needsReview: true,
    isQuickRefund: false,
    deadlineLabel: "剩余 1h 45m",
    deadlineUrgency: "urgent",
    deadlineAt: "今天 16:25",
    createdAt: "2026-11-30 22:10",
    updatedAt: "2026-12-01 09:05",
    buyerName: "Jessica Alvarez",
    buyerHandle: "@jess.a_beauty",
    productTitle: "Barrier Repair Serum Bundle (2x 30ml)",
    skuName: "Value Duo 2-Pack",
    sellerSku: "AB-SRM-02",
    qty: 1,
    thumbKind: "bundle",
    refundAmount: "$46.00",
    orderTotal: "$46.00",
    reason: "Package shows delivered but I didn't receive it",
    reasonZh: "物流显示已签收但买家声称未收到包裹",
    sellerNextAction: "核对签收照片并审核",
    carrier: "USPS First Class",
    trackingNo: "94001118995620188741",
    deliveryStatus: "已投递信箱 · 2026-11-30 14:12",
    aiRecommendation: {
      action: "REJECT",
      confidence: "84%",
      summary: "USPS 附带 GPS 投递坐标与前台门廊签收照片（门牌号 412 一致），且买家历史存在 2 次同类“未收到”退款记录。建议附带签收底单驳回并引导其核查物业包裹柜。",
      riskNote: "驳回需上传 USPS 投递 GPS 截图，否则买家二次申诉易判卖家败诉。",
    },
    evidenceNote: "已拉取 USPS Delivery Confirmation PDF 与 GPS 定位坐标（距收件地址 4 米内）。",
    history: [
      { at: "2026-12-01 09:05", actor: "TK匠 AI 审核", action: "完成签收底单比对", note: "GPS 与门牌号一致，建议附凭证驳回" },
      { at: "2026-11-30 22:10", actor: "买家 Jessica Alvarez", action: "提交仅退款申请", note: "原因：未收到包裹" },
    ],
  },
  {
    key: "as_9019",
    requestId: "RET-20261129-5108",
    orderId: "TKUS-88394510",
    shopName: "Brightloom US",
    market: "US",
    kind: "RETURN_AND_REFUND",
    status: "AWAITING_REFUND_CONFIRM",
    needsReview: true,
    isQuickRefund: false,
    deadlineLabel: "剩余 18h",
    deadlineUrgency: "normal",
    deadlineAt: "明天 08:40",
    createdAt: "2026-11-27 10:15",
    updatedAt: "2026-12-01 08:40",
    buyerName: "Daniel Brooks",
    buyerHandle: "@dbrooks_tx",
    productTitle: "Warm Ambient Table Lamp",
    skuName: "Walnut Base / Warm 2700K",
    sellerSku: "BL-LMP-03",
    qty: 1,
    thumbKind: "lamp",
    refundAmount: "$58.00",
    orderTotal: "$58.00",
    reason: "No longer needed (changed room decor)",
    reasonZh: "个人原因退货（更换房间装修风格）",
    sellerNextAction: "验货后确认退款",
    carrier: "UPS Ground Return",
    trackingNo: "1Z999AA10123456784",
    deliveryStatus: "退件已到达美西退货仓",
    aiRecommendation: {
      action: "APPROVE",
      confidence: "97%",
      summary: "退件已由洛杉矶仓质检入库，包装完好可二次上架，建议立即确认退款。",
      riskNote: "无异常，按 SLA 确认即可。",
    },
    evidenceNote: "洛杉矶退货仓 QC 质检单：外观 A 级，配件齐全，可转良品库存。",
    history: [
      { at: "2026-12-01 08:40", actor: "美西退货仓", action: "退件签收并完成质检", note: "质检结论：良品" },
      { at: "2026-11-28 09:20", actor: "买家 Daniel Brooks", action: "已寄出退件", note: "UPS 单号 1Z999AA10123456784" },
      { at: "2026-11-27 11:02", actor: "TK匠 AI 审核", action: "自动同意退货申请" },
    ],
  },
  {
    key: "as_9011",
    requestId: "RET-20261128-4092",
    orderId: "TKUK-77109230",
    shopName: "Nordic Nest UK",
    market: "UK",
    kind: "RETURN_AND_REFUND",
    status: "APPROVED",
    needsReview: false,
    isQuickRefund: true,
    deadlineLabel: "已完成",
    deadlineUrgency: "normal",
    deadlineAt: "2026-11-29 14:00",
    createdAt: "2026-11-28 15:20",
    updatedAt: "2026-11-28 16:05",
    buyerName: "Sophie Turner",
    buyerHandle: "@sophie.t_home",
    productTitle: "Airtight Kitchen Pantry Containers 6-Pack",
    skuName: "Clear 6-Pack",
    sellerSku: "NN-CTN-06",
    qty: 1,
    thumbKind: "containers",
    refundAmount: "£29.90",
    orderTotal: "£29.90",
    reason: "Size smaller than expected",
    reasonZh: "尺寸比预期偏小",
    sellerNextAction: "无需操作",
    carrier: "Royal Mail Tracked",
    trackingNo: "RM992018412GB",
    deliveryStatus: "已退款结案",
    aiRecommendation: {
      action: "APPROVE",
      confidence: "96%",
      summary: "已按店铺极速退款规则完成审批并退款。",
      riskNote: "已结案。",
    },
    evidenceNote: "已于 11-28 自动通过极速退款。",
    history: [
      { at: "2026-11-28 16:05", actor: "Golden（人工审核）", action: "同意退款", note: "已同步平台完成打款" },
      { at: "2026-11-28 15:20", actor: "买家 Sophie Turner", action: "提交退货退款申请" },
    ],
  },
  {
    key: "as_9005",
    requestId: "RET-20261127-3819",
    orderId: "TKDE-55198204",
    shopName: "Lumen Home DE",
    market: "DE",
    kind: "REFUND_ONLY",
    status: "REJECTED",
    needsReview: false,
    isQuickRefund: false,
    deadlineLabel: "已驳回",
    deadlineUrgency: "normal",
    deadlineAt: "2026-11-28 12:00",
    createdAt: "2026-11-27 09:40",
    updatedAt: "2026-11-27 14:15",
    buyerName: "Maximilian Koch",
    buyerHandle: "@max.koch",
    productTitle: "Warm Ambient Table Lamp",
    skuName: "Oak Base / EU Plug",
    sellerSku: "LH-LMP-EU",
    qty: 1,
    thumbKind: "lamp",
    refundAmount: "€54.00",
    orderTotal: "€54.00",
    reason: "Does not turn on (did not remove battery insulator tab)",
    reasonZh: "反馈无法通电（实际未撕除遥控器绝缘片）",
    sellerNextAction: "无需操作",
    carrier: "DHL Paket",
    trackingNo: "003404342991039100",
    deliveryStatus: "买家已确认正常使用并撤诉",
    aiRecommendation: {
      action: "REJECT",
      confidence: "94%",
      summary: "客服已发送图文排查指南，买家移除绝缘片后确认正常点亮，驳回申请并关闭。",
      riskNote: "买家已在 IM 确认满意。",
    },
    evidenceNote: "附 IM 买家确认正常使用的聊天记录截图。",
    history: [
      { at: "2026-11-27 14:15", actor: "Golden（人工审核）", action: "驳回仅退款申请", note: "买家已确认设备正常" },
      { at: "2026-11-27 09:40", actor: "买家 Maximilian Koch", action: "提交仅退款申请" },
    ],
  },
];

export type BadReviewStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "IGNORED";

export type BadReviewReplyState =
  | "NOT_CONTACTED"
  | "AWAITING_BUYER"
  | "AWAITING_SELLER"
  | "REVISED_POSITIVE";

export interface BadReviewItem {
  id: string;
  shopName: ShopName;
  market: "US" | "DE" | "UK";
  orderId: string;
  buyerName: string;
  buyerHandle: string;
  rating: 1 | 2 | 3;
  productTitle: string;
  sku: string;
  thumbKind: ProductThumbKind;
  reviewContent: string;
  reviewTranslation: string;
  reviewTime: string;
  source: "API 同步" | "表格导入" | "IM 触发";
  status: BadReviewStatus;
  replyState: BadReviewReplyState;
  inProgressDays?: number;
  aiProgress: string;
  aiDraftReply: string;
  aiDraftTranslation: string;
  conversationLinked: boolean;
  events: { at: string; status: BadReviewStatus; source: string; note?: string }[];
}

export const INITIAL_BAD_REVIEWS: BadReviewItem[] = [
  {
    id: "br_9038",
    shopName: "Lumen Home DE",
    market: "DE",
    orderId: "TKDE-55201940",
    buyerName: "Lukas Weber",
    buyerHandle: "@lukas_berlin",
    rating: 2,
    productTitle: "Modular Desk Organizer Pro Set",
    sku: "LH-ORG-12",
    thumbKind: "organizer",
    reviewContent:
      "Die Qualität der Box ist eigentlich gut, aber ein kleiner Glasdeckel hat im Paket gefehlt. Warte noch auf Antwort vom Support.",
    reviewTranslation:
      "收纳盒本身质量不错，但箱子里少了一个玻璃小盖子。目前还在等客服回复。",
    reviewTime: "今天 13:55",
    source: "API 同步",
    status: "IN_PROGRESS",
    replyState: "AWAITING_SELLER",
    inProgressDays: 1,
    aiProgress: "已生成德语致歉与补发话术",
    aiDraftReply:
      "Hallo Lukas, es tut uns sehr leid wegen des fehlenden Glasdeckels! Unser Team in Hamburg hat den Ersatzdeckel bereits für den heutigen DHL-Versand vorbereitet. Die Sendungsnummer senden wir dir direkt im Chat, plus einen 10-%-Gutschein als Entschuldigung.",
    aiDraftTranslation:
      "Lukas 你好，非常抱歉漏发了玻璃盖！我们汉堡仓已打包好补发件并安排今日 DHL 发出，单号将直接发到聊天窗口，同时附赠一张 9 折补偿券。",
    conversationLinked: true,
    events: [
      { at: "今天 13:58", status: "IN_PROGRESS", source: "AI 自动触达", note: "同步关联 IM 会话并升级至人工确认补发" },
      { at: "今天 13:55", status: "PENDING", source: "平台同步", note: "抓获 2 星新评价" },
    ],
  },
  {
    id: "br_9045",
    shopName: "Brightloom US",
    market: "US",
    orderId: "TKUS-88410287",
    buyerName: "Amanda Miller",
    buyerHandle: "@amanda.m_cook",
    rating: 1,
    productTitle: "Airtight Kitchen Pantry Containers 6-Pack",
    sku: "BL-CTN-06",
    thumbKind: "containers",
    reviewContent:
      "One of the tall canisters arrived with a hairline crack near the bottom corner. Box had zero bubble wrap inside.",
    reviewTranslation:
      "其中一个高款收纳罐底部角落有一道细裂纹，快递箱里面完全没有气泡膜缓冲。",
    reviewTime: "今天 10:18",
    source: "API 同步",
    status: "PENDING",
    replyState: "NOT_CONTACTED",
    aiProgress: "待建联（AI 已起草补发方案）",
    aiDraftReply:
      "Hi Amanda, we are truly sorry your tall canister arrived cracked! We have already shared your packaging feedback with our fulfillment center. May we send a brand-new replacement canister today free of charge, no return needed?",
    aiDraftTranslation:
      "Amanda 你好，非常抱歉高款收纳罐在运输中出现裂纹！我们已将包装防护问题反馈给仓库，今天可以免费为你补发一个全新收纳罐且无需退回原件，你看方便吗？",
    conversationLinked: false,
    events: [
      { at: "今天 10:18", status: "PENDING", source: "平台同步", note: "抓获 1 星新评价，含包装破损关键词" },
    ],
  },
  {
    id: "br_9031",
    shopName: "Aurora Beauty US",
    market: "US",
    orderId: "TKUS-88390041",
    buyerName: "Elena Rostova",
    buyerHandle: "@elena_glow",
    rating: 1,
    productTitle: "Barrier Repair Serum Bundle (2x 30ml)",
    sku: "AB-SRM-02",
    thumbKind: "bundle",
    reviewContent:
      "Outer gift box arrived slightly dented on the corner, though the glass serum bottle itself is intact.",
    reviewTranslation:
      "外层礼盒边角有点压痕，不过里面的精华玻璃瓶本身是完好的。",
    reviewTime: "昨天 19:20",
    source: "IM 触发",
    status: "IN_PROGRESS",
    replyState: "AWAITING_BUYER",
    inProgressDays: 2,
    aiProgress: "已发放 $10 券，等待买家体验后改评",
    aiDraftReply:
      "Hi Elena, checking in to make sure the serum has been working wonderfully for your skin! If you're happy with the experience now, we'd really appreciate it if you could consider updating your review.",
    aiDraftTranslation:
      "Elena 你好，回访一下精华的使用感受！如果这段时间体验满意，非常欢迎你在订单页更新一下评价支持我们。",
    conversationLinked: true,
    events: [
      { at: "今天 12:18", status: "IN_PROGRESS", source: "人工跟进", note: "已发放 $10 关怀券，买家回复致谢" },
      { at: "昨天 19:25", status: "IN_PROGRESS", source: "AI 自动触达", note: "识别外盒压痕，建立跟进单" },
    ],
  },
  {
    id: "br_9022",
    shopName: "Nordic Nest UK",
    market: "UK",
    orderId: "TKUK-77115830",
    buyerName: "James Patel",
    buyerHandle: "@jpatel_ldn",
    rating: 2,
    productTitle: "Insulated Matte Travel Tumbler 16oz",
    sku: "NN-TMB-16",
    thumbKind: "tumbler",
    reviewContent:
      "Keeps coffee hot for about 4 hours, not the 6 hours advertised on the listing page.",
    reviewTranslation:
      "咖啡大约保温 4 小时，没有商品详情页宣传的 6 小时那么久。",
    reviewTime: "2 天前 16:40",
    source: "表格导入",
    status: "PENDING",
    replyState: "NOT_CONTACTED",
    aiProgress: "待建联（AI 建议发送预热使用贴士 + 折扣券）",
    aiDraftReply:
      "Hi James, thanks for the honest feedback! Pre-warming the tumbler with hot water for 30 seconds before pouring coffee helps reach the full 6-hour retention. If the lid gasket feels loose at all, we'd be happy to send a replacement lid or £5 voucher.",
    aiDraftTranslation:
      "James 你好，感谢你的真实反馈！倒入咖啡前用热水预热 30 秒可以达到完整的 6 小时保温效果。如果杯盖密封圈有任何松动，我们很乐意为你免费更换新盖或赠送 £5 关怀券。",
    conversationLinked: false,
    events: [
      { at: "2 天前 17:00", status: "PENDING", source: "表格导入", note: "由周度差评表格批量导入" },
    ],
  },
  {
    id: "br_9014",
    shopName: "Brightloom US",
    market: "US",
    orderId: "TKUS-88381209",
    buyerName: "Kevin Brooks",
    buyerHandle: "@kbrooks_home",
    rating: 3,
    productTitle: "Warm Ambient Table Lamp",
    sku: "BL-LMP-03",
    thumbKind: "lamp",
    reviewContent:
      "Nice warm glow, but the USB-C charging cable in the box is a bit short for my nightstand.",
    reviewTranslation:
      "暖光氛围很舒服，但盒子里配的 USB-C 充电线放床头柜上稍微有点短。",
    reviewTime: "4 天前 09:12",
    source: "API 同步",
    status: "RESOLVED",
    replyState: "REVISED_POSITIVE",
    aiProgress: "已补寄 2m 编织线，买家已改为 5 星",
    aiDraftReply:
      "Thank you so much for updating your review, Kevin! Enjoy the warm ambient lighting.",
    aiDraftTranslation: "非常感谢你更新为 5 星评价，祝你使用愉快！",
    conversationLinked: true,
    events: [
      { at: "昨天 11:05", status: "RESOLVED", source: "平台同步", note: "买家已将评价由 3 星更新为 5 星" },
      { at: "3 天前 14:20", status: "IN_PROGRESS", source: "AI 自动触达", note: "确认补寄 2 米 USB-C 线" },
    ],
  },
  {
    id: "br_9008",
    shopName: "Lumen Home DE",
    market: "DE",
    orderId: "TKDE-55189910",
    buyerName: "Tobias Richter",
    buyerHandle: "@tobi_hamburg",
    rating: 2,
    productTitle: "Modular Desk Organizer Pro Set",
    sku: "LH-ORG-12",
    thumbKind: "organizer",
    reviewContent: "DHL hat das Paket 3 Tage später geliefert als angekündigt.",
    reviewTranslation: "DHL 比预计晚了 3 天才送到包裹。",
    reviewTime: "5 天前 18:30",
    source: "API 同步",
    status: "IGNORED",
    replyState: "NOT_CONTACTED",
    aiProgress: "纯物流时效吐槽，已归类为非商品问题",
    aiDraftReply:
      "Hallo Tobias, entschuldige die Verzögerung bei DHL! Wir hoffen, der Organizer gefällt dir trotzdem gut.",
    aiDraftTranslation: "Tobias 你好，抱歉 DHL 派送延迟了！希望收纳盒本身能让你满意。",
    conversationLinked: false,
    events: [
      { at: "4 天前 10:15", status: "IGNORED", source: "人工标记", note: "纯物流延误且已签收，已提交平台申诉剔除" },
    ],
  },
];

// Performance mock datasets
export interface PerfRealtimePoint {
  timeLabel: string;
  active: number;
  pending: number;
  escalated: number;
  escCreated: number;
  escResolved: number;
  sla5m: number;
  sla15m: number;
  sla30m: number;
  agentRounds: number;
  endedSessions: number;
}

export interface PerfDailyRow {
  dateKey: string;
  dateLabel: string;
  newSessions: number;
  endedSessions: number;
  aiResolvedRate: number;
  escalated: number;
  resolved: number;
  resolveRate: number;
  satisfaction: number;
  satisfaction7d: number;
  firstResponseSec: number;
  errorsPerConv: number;
  guidedGmv: number;
  guidedGmv7d: number;
}

export interface PerfShopRow {
  shopName: ShopName;
  market: "US" | "DE" | "UK";
  sessions: number;
  aiResolutionRate: number;
  firstResponseSec: number;
  escalationRate: number;
  satisfactionRate: number;
  guidedGmv: number;
}

export interface PerfUnpaidDailyRow {
  dateLabel: string;
  eligible: number;
  reached: number;
  paid: number;
}

export interface PerfUnpaidStageRow {
  stage: string;
  delay: string;
  eligible: number;
  sent: number;
  paid: number;
  units: number;
  gmv: number;
}

export const PERF_REALTIME_6H: PerfRealtimePoint[] = [
  { timeLabel: "09:00", active: 42, pending: 9, escalated: 3, escCreated: 2, escResolved: 1, sla5m: 5, sla15m: 2, sla30m: 1, agentRounds: 118, endedSessions: 31 },
  { timeLabel: "09:30", active: 48, pending: 11, escalated: 4, escCreated: 2, escResolved: 2, sla5m: 6, sla15m: 3, sla30m: 1, agentRounds: 134, endedSessions: 37 },
  { timeLabel: "10:00", active: 56, pending: 13, escalated: 5, escCreated: 3, escResolved: 2, sla5m: 8, sla15m: 3, sla30m: 1, agentRounds: 162, endedSessions: 44 },
  { timeLabel: "10:30", active: 61, pending: 12, escalated: 4, escCreated: 1, escResolved: 3, sla5m: 7, sla15m: 2, sla30m: 0, agentRounds: 175, endedSessions: 52 },
  { timeLabel: "11:00", active: 58, pending: 10, escalated: 4, escCreated: 2, escResolved: 2, sla5m: 6, sla15m: 2, sla30m: 1, agentRounds: 168, endedSessions: 49 },
  { timeLabel: "11:30", active: 64, pending: 14, escalated: 6, escCreated: 3, escResolved: 1, sla5m: 9, sla15m: 4, sla30m: 1, agentRounds: 184, endedSessions: 51 },
  { timeLabel: "12:00", active: 72, pending: 16, escalated: 5, escCreated: 2, escResolved: 3, sla5m: 10, sla15m: 4, sla30m: 2, agentRounds: 205, endedSessions: 58 },
  { timeLabel: "12:30", active: 68, pending: 13, escalated: 4, escCreated: 1, escResolved: 2, sla5m: 8, sla15m: 3, sla30m: 1, agentRounds: 196, endedSessions: 63 },
  { timeLabel: "13:00", active: 75, pending: 15, escalated: 5, escCreated: 3, escResolved: 2, sla5m: 9, sla15m: 3, sla30m: 1, agentRounds: 218, endedSessions: 66 },
  { timeLabel: "13:30", active: 71, pending: 12, escalated: 4, escCreated: 1, escResolved: 2, sla5m: 7, sla15m: 2, sla30m: 1, agentRounds: 209, endedSessions: 69 },
  { timeLabel: "14:00", active: 66, pending: 10, escalated: 3, escCreated: 1, escResolved: 2, sla5m: 6, sla15m: 2, sla30m: 0, agentRounds: 194, endedSessions: 64 },
  { timeLabel: "14:30", active: 63, pending: 8, escalated: 2, escCreated: 1, escResolved: 2, sla5m: 4, sla15m: 1, sla30m: 0, agentRounds: 188, endedSessions: 61 },
];

export const PERF_DAILY_14D: PerfDailyRow[] = [
  { dateKey: "2026-11-18", dateLabel: "11-18", newSessions: 342, endedSessions: 330, aiResolvedRate: 84.2, escalated: 38, resolved: 35, resolveRate: 92.1, satisfaction: 93.4, satisfaction7d: 93.1, firstResponseSec: 17, errorsPerConv: 0.04, guidedGmv: 3120, guidedGmv7d: 2980 },
  { dateKey: "2026-11-19", dateLabel: "11-19", newSessions: 368, endedSessions: 355, aiResolvedRate: 85.1, escalated: 41, resolved: 38, resolveRate: 92.7, satisfaction: 94.0, satisfaction7d: 93.3, firstResponseSec: 16, errorsPerConv: 0.03, guidedGmv: 3480, guidedGmv7d: 3090 },
  { dateKey: "2026-11-20", dateLabel: "11-20", newSessions: 389, endedSessions: 376, aiResolvedRate: 85.6, escalated: 40, resolved: 38, resolveRate: 95.0, satisfaction: 94.2, satisfaction7d: 93.6, firstResponseSec: 15, errorsPerConv: 0.03, guidedGmv: 3720, guidedGmv7d: 3210 },
  { dateKey: "2026-11-21", dateLabel: "11-21", newSessions: 415, endedSessions: 401, aiResolvedRate: 86.0, escalated: 44, resolved: 41, resolveRate: 93.2, satisfaction: 93.9, satisfaction7d: 93.7, firstResponseSec: 16, errorsPerConv: 0.03, guidedGmv: 4110, guidedGmv7d: 3380 },
  { dateKey: "2026-11-22", dateLabel: "11-22", newSessions: 462, endedSessions: 448, aiResolvedRate: 86.4, escalated: 47, resolved: 44, resolveRate: 93.6, satisfaction: 94.5, satisfaction7d: 93.9, firstResponseSec: 15, errorsPerConv: 0.02, guidedGmv: 4590, guidedGmv7d: 3620 },
  { dateKey: "2026-11-23", dateLabel: "11-23", newSessions: 448, endedSessions: 439, aiResolvedRate: 87.1, escalated: 42, resolved: 40, resolveRate: 95.2, satisfaction: 94.8, satisfaction7d: 94.1, firstResponseSec: 14, errorsPerConv: 0.02, guidedGmv: 4380, guidedGmv7d: 3790 },
  { dateKey: "2026-11-24", dateLabel: "11-24", newSessions: 495, endedSessions: 482, aiResolvedRate: 87.5, escalated: 45, resolved: 43, resolveRate: 95.6, satisfaction: 95.1, satisfaction7d: 94.3, firstResponseSec: 14, errorsPerConv: 0.02, guidedGmv: 4960, guidedGmv7d: 4050 },
  { dateKey: "2026-11-25", dateLabel: "11-25", newSessions: 528, endedSessions: 514, aiResolvedRate: 87.8, escalated: 48, resolved: 46, resolveRate: 95.8, satisfaction: 95.0, satisfaction7d: 94.5, firstResponseSec: 13, errorsPerConv: 0.02, guidedGmv: 5340, guidedGmv7d: 4368 },
  { dateKey: "2026-11-26", dateLabel: "11-26", newSessions: 564, endedSessions: 549, aiResolvedRate: 88.2, escalated: 51, resolved: 49, resolveRate: 96.1, satisfaction: 95.4, satisfaction7d: 94.7, firstResponseSec: 13, errorsPerConv: 0.02, guidedGmv: 5890, guidedGmv7d: 4712 },
  { dateKey: "2026-11-27", dateLabel: "11-27", newSessions: 612, endedSessions: 598, aiResolvedRate: 88.9, escalated: 52, resolved: 50, resolveRate: 96.2, satisfaction: 95.6, satisfaction7d: 94.9, firstResponseSec: 12, errorsPerConv: 0.01, guidedGmv: 6420, guidedGmv7d: 5098 },
  { dateKey: "2026-11-28", dateLabel: "11-28", newSessions: 645, endedSessions: 629, aiResolvedRate: 89.1, escalated: 54, resolved: 52, resolveRate: 96.3, satisfaction: 95.2, satisfaction7d: 95.1, firstResponseSec: 12, errorsPerConv: 0.01, guidedGmv: 6780, guidedGmv7d: 5480 },
  { dateKey: "2026-11-29", dateLabel: "11-29", newSessions: 590, endedSessions: 581, aiResolvedRate: 89.4, escalated: 47, resolved: 46, resolveRate: 97.9, satisfaction: 95.8, satisfaction7d: 95.3, firstResponseSec: 12, errorsPerConv: 0.01, guidedGmv: 6150, guidedGmv7d: 5703 },
  { dateKey: "2026-11-30", dateLabel: "11-30", newSessions: 548, endedSessions: 536, aiResolvedRate: 89.8, escalated: 42, resolved: 41, resolveRate: 97.6, satisfaction: 96.0, satisfaction7d: 95.4, firstResponseSec: 11, errorsPerConv: 0.01, guidedGmv: 5810, guidedGmv7d: 5907 },
  { dateKey: "2026-12-01", dateLabel: "12-01", newSessions: 512, endedSessions: 498, aiResolvedRate: 90.2, escalated: 39, resolved: 37, resolveRate: 94.9, satisfaction: 96.1, satisfaction7d: 95.6, firstResponseSec: 11, errorsPerConv: 0.01, guidedGmv: 5540, guidedGmv7d: 5990 },
];

export const PERF_SHOP_BREAKDOWN: PerfShopRow[] = [
  { shopName: "Brightloom US", market: "US", sessions: 2684, aiResolutionRate: 90.4, firstResponseSec: 11, escalationRate: 7.2, satisfactionRate: 96.2, guidedGmv: 28450 },
  { shopName: "Lumen Home DE", market: "DE", sessions: 1642, aiResolutionRate: 88.6, firstResponseSec: 13, escalationRate: 8.5, satisfactionRate: 95.1, guidedGmv: 16210 },
  { shopName: "Nordic Nest UK", market: "UK", sessions: 1295, aiResolutionRate: 87.9, firstResponseSec: 14, escalationRate: 8.9, satisfactionRate: 94.8, guidedGmv: 12840 },
  { shopName: "Aurora Beauty US", market: "US", sessions: 1197, aiResolutionRate: 89.2, firstResponseSec: 12, escalationRate: 7.8, satisfactionRate: 95.7, guidedGmv: 14850 },
];

export const PERF_UNPAID_DAILY: PerfUnpaidDailyRow[] = [
  { dateLabel: "11-22", eligible: 182, reached: 164, paid: 41 },
  { dateLabel: "11-23", eligible: 196, reached: 179, paid: 46 },
  { dateLabel: "11-24", eligible: 218, reached: 199, paid: 54 },
  { dateLabel: "11-25", eligible: 245, reached: 224, paid: 63 },
  { dateLabel: "11-26", eligible: 268, reached: 249, paid: 71 },
  { dateLabel: "11-27", eligible: 294, reached: 274, paid: 82 },
  { dateLabel: "11-28", eligible: 312, reached: 291, paid: 89 },
  { dateLabel: "11-29", eligible: 276, reached: 256, paid: 76 },
  { dateLabel: "11-30", eligible: 251, reached: 233, paid: 68 },
  { dateLabel: "12-01", eligible: 238, reached: 220, paid: 65 },
];

export const PERF_UNPAID_STAGES: PerfUnpaidStageRow[] = [
  { stage: "阶段 1 · 首轮温和提醒", delay: "15 分钟", eligible: 2480, sent: 2289, paid: 438, units: 526, gmv: 19240 },
  { stage: "阶段 2 · 库存紧俏提示", delay: "2 小时", eligible: 1851, sent: 1692, paid: 158, units: 194, gmv: 6980 },
  { stage: "阶段 3 · 专属小额券促单", delay: "12 小时", eligible: 1488, sent: 1324, paid: 59, units: 74, gmv: 2710 },
];

// Experiments mock datasets
export type ExperimentView = "REALTIME" | "HISTORY";
export type ExperimentType = "HOLDOUT" | "CONFIG";
export type ExperimentStatus = "RUNNING" | "FINAL" | "PAUSED";
export type ExperimentMetricKey =
  | "PAYMENT_WITHIN_WINDOW"
  | "GMV_PER_ASSIGNED_ORDER"
  | "UNITS_PER_ASSIGNED_ORDER"
  | "PAYMENT_LATENCY"
  | "MESSAGE_SEND_FAILURE_RATE";

export interface ExperimentStageConfig {
  stageIndex: number;
  delayMinutes: number;
  enabled: boolean;
  template: string;
}

export interface ExperimentVariant {
  key: string;
  label: string;
  role: "CONTROL" | "TREATMENT";
  weightPct: number;
  assignedUnits: number;
  actionLabel: string;
  color: string;
  stages: ExperimentStageConfig[];
}

export interface ExperimentComparisonRow {
  metricKey: ExperimentMetricKey;
  variantKey: string;
  variantLabel: string;
  baselineLabel: string;
  rateText: string;
  liftValue: number;
  liftText: string;
  ciText: string;
  pValue: string;
  ready: boolean;
}

export interface ExperimentCurvePoint {
  elapsedMinutes: number;
  label: string;
  control: number;
  treatmentA: number;
  treatmentB?: number;
}

export interface ExperimentTrendPoint {
  bucketLabel: string;
  control: number;
  treatmentA: number;
  treatmentB?: number;
}

export interface CsExperimentItem {
  id: string;
  view: ExperimentView;
  shopName: ShopName;
  experimentType: ExperimentType;
  displayStatus: ExperimentStatus;
  title: string;
  version: number;
  startedAt: string;
  asOf: string;
  assignedUnits: number;
  maturedUnits: number;
  srmPValue: number;
  dataStatus: "FRESH" | "MATURING" | "FINALIZED";
  variants: ExperimentVariant[];
  curvePoints: ExperimentCurvePoint[];
  trendPoints: Record<ExperimentMetricKey, ExperimentTrendPoint[]>;
  comparisons: ExperimentComparisonRow[];
}

export const CS_EXPERIMENTS_DATA: CsExperimentItem[] = [
  {
    id: "exp_us_unpaid_v4",
    view: "REALTIME",
    shopName: "Brightloom US",
    experimentType: "CONFIG",
    displayStatus: "RUNNING",
    title: "未支付订单三段催付节奏与话术对比",
    version: 4,
    startedAt: "11月24日 09:00",
    asOf: "今天 14:20",
    assignedUnits: 3420,
    maturedUnits: 2986,
    srmPValue: 0.482,
    dataStatus: "FRESH",
    variants: [
      {
        key: "CONTROL",
        label: "对照组（现网策略）",
        role: "CONTROL",
        weightPct: 34,
        assignedUnits: 1162,
        actionLabel: "沿用基础配置",
        color: "#475569",
        stages: [
          {
            stageIndex: 1,
            delayMinutes: 30,
            enabled: true,
            template: "Hi {{buyer_name}}, you left {{product_name}} in your cart. Complete checkout whenever you're ready!",
          },
          {
            stageIndex: 2,
            delayMinutes: 360,
            enabled: true,
            template: "Friendly reminder: your order {{order_id}} is still awaiting payment.",
          },
        ],
      },
      {
        key: "TREATMENT_A",
        label: "实验组 A（15m 极速提醒 + 发货承诺）",
        role: "TREATMENT",
        weightPct: 33,
        assignedUnits: 1134,
        actionLabel: "覆盖配置",
        color: "#0754AD",
        stages: [
          {
            stageIndex: 1,
            delayMinutes: 15,
            enabled: true,
            template: "Hi {{buyer_name}}! Your {{product_name}} is reserved in our US warehouse. Complete payment within 2 hours for same-day USPS dispatch!",
          },
          {
            stageIndex: 2,
            delayMinutes: 180,
            enabled: true,
            template: "Quick check-in on order {{order_id}}: stock for this pack is running low today. Let us know if you had any questions about sizing!",
          },
          {
            stageIndex: 3,
            delayMinutes: 720,
            enabled: true,
            template: "Still thinking it over? Reply here if we can help with shipping time or bundle options.",
          },
        ],
      },
      {
        key: "TREATMENT_B",
        label: "实验组 B（15m 提醒 + 2h 附 $3 券）",
        role: "TREATMENT",
        weightPct: 33,
        assignedUnits: 1124,
        actionLabel: "覆盖配置",
        color: "#086B74",
        stages: [
          {
            stageIndex: 1,
            delayMinutes: 15,
            enabled: true,
            template: "Hi {{buyer_name}}, your {{product_name}} is held for you. Complete checkout now to lock in today's batch!",
          },
          {
            stageIndex: 2,
            delayMinutes: 120,
            enabled: true,
            template: "Here's a little extra thank-you: apply $3 voucher BRIGHT3 at checkout for order {{order_id}} (valid 12h).",
          },
        ],
      },
    ],
    curvePoints: [
      { elapsedMinutes: 15, label: "15m", control: 6.4, treatmentA: 6.8, treatmentB: 6.7 },
      { elapsedMinutes: 30, label: "30m", control: 9.2, treatmentA: 12.1, treatmentB: 11.8 },
      { elapsedMinutes: 60, label: "1h", control: 13.5, treatmentA: 16.9, treatmentB: 16.4 },
      { elapsedMinutes: 120, label: "2h", control: 17.8, treatmentA: 21.6, treatmentB: 22.9 },
      { elapsedMinutes: 240, label: "4h", control: 20.4, treatmentA: 24.8, treatmentB: 27.1 },
      { elapsedMinutes: 360, label: "6h", control: 22.1, treatmentA: 26.2, treatmentB: 28.9 },
      { elapsedMinutes: 720, label: "12h", control: 23.6, treatmentA: 28.1, treatmentB: 30.4 },
      { elapsedMinutes: 1440, label: "24h", control: 24.4, treatmentA: 29.0, treatmentB: 31.2 },
    ],
    trendPoints: {
      PAYMENT_WITHIN_WINDOW: [
        { bucketLabel: "11-25", control: 23.8, treatmentA: 27.9, treatmentB: 30.1 },
        { bucketLabel: "11-26", control: 24.1, treatmentA: 28.4, treatmentB: 30.6 },
        { bucketLabel: "11-27", control: 24.9, treatmentA: 29.6, treatmentB: 31.9 },
        { bucketLabel: "11-28", control: 25.2, treatmentA: 29.8, treatmentB: 32.2 },
        { bucketLabel: "11-29", control: 24.0, treatmentA: 28.7, treatmentB: 30.8 },
        { bucketLabel: "11-30", control: 24.3, treatmentA: 29.1, treatmentB: 31.3 },
        { bucketLabel: "12-01", control: 24.6, treatmentA: 29.4, treatmentB: 31.5 },
      ],
      GMV_PER_ASSIGNED_ORDER: [
        { bucketLabel: "11-25", control: 9.4, treatmentA: 11.2, treatmentB: 11.6 },
        { bucketLabel: "11-26", control: 9.6, treatmentA: 11.5, treatmentB: 11.9 },
        { bucketLabel: "11-27", control: 10.1, treatmentA: 12.1, treatmentB: 12.4 },
        { bucketLabel: "11-28", control: 10.3, treatmentA: 12.3, treatmentB: 12.7 },
        { bucketLabel: "11-29", control: 9.8, treatmentA: 11.8, treatmentB: 12.0 },
        { bucketLabel: "11-30", control: 9.9, treatmentA: 11.9, treatmentB: 12.2 },
        { bucketLabel: "12-01", control: 10.0, treatmentA: 12.1, treatmentB: 12.5 },
      ],
      UNITS_PER_ASSIGNED_ORDER: [
        { bucketLabel: "11-25", control: 0.31, treatmentA: 0.36, treatmentB: 0.39 },
        { bucketLabel: "11-26", control: 0.32, treatmentA: 0.37, treatmentB: 0.40 },
        { bucketLabel: "11-27", control: 0.33, treatmentA: 0.39, treatmentB: 0.42 },
        { bucketLabel: "11-28", control: 0.34, treatmentA: 0.39, treatmentB: 0.42 },
        { bucketLabel: "11-29", control: 0.31, treatmentA: 0.37, treatmentB: 0.40 },
        { bucketLabel: "11-30", control: 0.32, treatmentA: 0.38, treatmentB: 0.41 },
        { bucketLabel: "12-01", control: 0.32, treatmentA: 0.38, treatmentB: 0.41 },
      ],
      PAYMENT_LATENCY: [
        { bucketLabel: "11-25", control: 112, treatmentA: 78, treatmentB: 84 },
        { bucketLabel: "11-26", control: 108, treatmentA: 75, treatmentB: 81 },
        { bucketLabel: "11-27", control: 104, treatmentA: 71, treatmentB: 79 },
        { bucketLabel: "11-28", control: 106, treatmentA: 73, treatmentB: 80 },
        { bucketLabel: "11-29", control: 110, treatmentA: 76, treatmentB: 83 },
        { bucketLabel: "11-30", control: 107, treatmentA: 74, treatmentB: 80 },
        { bucketLabel: "12-01", control: 105, treatmentA: 72, treatmentB: 78 },
      ],
      MESSAGE_SEND_FAILURE_RATE: [
        { bucketLabel: "11-25", control: 0.42, treatmentA: 0.38, treatmentB: 0.45 },
        { bucketLabel: "11-26", control: 0.40, treatmentA: 0.39, treatmentB: 0.41 },
        { bucketLabel: "11-27", control: 0.44, treatmentA: 0.36, treatmentB: 0.43 },
        { bucketLabel: "11-28", control: 0.41, treatmentA: 0.37, treatmentB: 0.40 },
        { bucketLabel: "11-29", control: 0.39, treatmentA: 0.35, treatmentB: 0.38 },
        { bucketLabel: "11-30", control: 0.38, treatmentA: 0.36, treatmentB: 0.39 },
        { bucketLabel: "12-01", control: 0.37, treatmentA: 0.34, treatmentB: 0.38 },
      ],
    },
    comparisons: [
      {
        metricKey: "PAYMENT_WITHIN_WINDOW",
        variantKey: "TREATMENT_A",
        variantLabel: "实验组 A（15m 极速提醒 + 发货承诺）",
        baselineLabel: "对照组（现网策略）",
        rateText: "29.02%",
        liftValue: 0.189,
        liftText: "+18.93%",
        ciText: "+11.40% 至 +26.46%",
        pValue: "0.0012",
        ready: true,
      },
      {
        metricKey: "PAYMENT_WITHIN_WINDOW",
        variantKey: "TREATMENT_B",
        variantLabel: "实验组 B（15m 提醒 + 2h 附 $3 券）",
        baselineLabel: "对照组（现网策略）",
        rateText: "31.24%",
        liftValue: 0.28,
        liftText: "+28.03%",
        ciText: "+20.15% 至 +35.91%",
        pValue: "0.0001",
        ready: true,
      },
      {
        metricKey: "GMV_PER_ASSIGNED_ORDER",
        variantKey: "TREATMENT_A",
        variantLabel: "实验组 A（15m 极速提醒 + 发货承诺）",
        baselineLabel: "对照组（现网策略）",
        rateText: "$11.84",
        liftValue: 0.196,
        liftText: "+19.60%",
        ciText: "+10.80% 至 +28.40%",
        pValue: "0.0024",
        ready: true,
      },
      {
        metricKey: "GMV_PER_ASSIGNED_ORDER",
        variantKey: "TREATMENT_B",
        variantLabel: "实验组 B（15m 提醒 + 2h 附 $3 券）",
        baselineLabel: "对照组（现网策略）",
        rateText: "$12.18",
        liftValue: 0.23,
        liftText: "+23.03%",
        ciText: "+14.12% 至 +31.94%",
        pValue: "0.0004",
        ready: true,
      },
      {
        metricKey: "UNITS_PER_ASSIGNED_ORDER",
        variantKey: "TREATMENT_A",
        variantLabel: "实验组 A（15m 极速提醒 + 发货承诺）",
        baselineLabel: "对照组（现网策略）",
        rateText: "0.38 件",
        liftValue: 0.187,
        liftText: "+18.75%",
        ciText: "+9.40% 至 +28.10%",
        pValue: "0.0038",
        ready: true,
      },
      {
        metricKey: "UNITS_PER_ASSIGNED_ORDER",
        variantKey: "TREATMENT_B",
        variantLabel: "实验组 B（15m 提醒 + 2h 附 $3 券）",
        baselineLabel: "对照组（现网策略）",
        rateText: "0.41 件",
        liftValue: 0.281,
        liftText: "+28.12%",
        ciText: "+18.20% 至 +38.04%",
        pValue: "0.0002",
        ready: true,
      },
      {
        metricKey: "PAYMENT_LATENCY",
        variantKey: "TREATMENT_A",
        variantLabel: "实验组 A（15m 极速提醒 + 发货承诺）",
        baselineLabel: "对照组（现网策略）",
        rateText: "74.0 分钟",
        liftValue: -0.31,
        liftText: "-31.02%",
        ciText: "-36.50% 至 -25.54%",
        pValue: "0.0001",
        ready: true,
      },
      {
        metricKey: "PAYMENT_LATENCY",
        variantKey: "TREATMENT_B",
        variantLabel: "实验组 B（15m 提醒 + 2h 附 $3 券）",
        baselineLabel: "对照组（现网策略）",
        rateText: "80.8 分钟",
        liftValue: -0.246,
        liftText: "-24.67%",
        ciText: "-30.10% 至 -19.24%",
        pValue: "0.0003",
        ready: true,
      },
      {
        metricKey: "MESSAGE_SEND_FAILURE_RATE",
        variantKey: "TREATMENT_A",
        variantLabel: "实验组 A（15m 极速提醒 + 发货承诺）",
        baselineLabel: "对照组（现网策略）",
        rateText: "0.36%",
        liftValue: -0.09,
        liftText: "-9.10%",
        ciText: "-24.20% 至 +6.00%",
        pValue: "0.2840",
        ready: false,
      },
      {
        metricKey: "MESSAGE_SEND_FAILURE_RATE",
        variantKey: "TREATMENT_B",
        variantLabel: "实验组 B（15m 提醒 + 2h 附 $3 券）",
        baselineLabel: "对照组（现网策略）",
        rateText: "0.40%",
        liftValue: 0.01,
        liftText: "+1.20%",
        ciText: "-15.40% 至 +17.80%",
        pValue: "0.8412",
        ready: false,
      },
    ],
  },
  {
    id: "exp_de_holdout_v2",
    view: "REALTIME",
    shopName: "Lumen Home DE",
    experimentType: "HOLDOUT",
    displayStatus: "RUNNING",
    title: "德国站 AI 催付长期留出（Holdout）增量验证",
    version: 2,
    startedAt: "11月19日 08:00",
    asOf: "今天 14:20",
    assignedUnits: 1840,
    maturedUnits: 1592,
    srmPValue: 0.614,
    dataStatus: "FRESH",
    variants: [
      {
        key: "CONTROL",
        label: "留出对照组（不触达）",
        role: "CONTROL",
        weightPct: 15,
        assignedUnits: 276,
        actionLabel: "不发送触达",
        color: "#475569",
        stages: [],
      },
      {
        key: "PRODUCTION_CONFIG",
        label: "生产策略组（德语双段提醒）",
        role: "TREATMENT",
        weightPct: 85,
        assignedUnits: 1564,
        actionLabel: "生产策略",
        color: "#0754AD",
        stages: [
          {
            stageIndex: 1,
            delayMinutes: 20,
            enabled: true,
            template: "Hallo {{buyer_name}}, dein {{product_name}} ist im Lager Hamburg reserviert. Jetzt Bestellung abschließen für schnellen DHL-Versand!",
          },
          {
            stageIndex: 2,
            delayMinutes: 240,
            enabled: true,
            template: "Kurze Erinnerung an deine Bestellung {{order_id}}: bei Fragen zu Maßen oder Lieferung helfen wir dir sofort weiter.",
          },
        ],
      },
    ],
    curvePoints: [
      { elapsedMinutes: 15, label: "15m", control: 5.8, treatmentA: 6.1 },
      { elapsedMinutes: 30, label: "30m", control: 8.4, treatmentA: 11.4 },
      { elapsedMinutes: 60, label: "1h", control: 11.9, treatmentA: 16.2 },
      { elapsedMinutes: 120, label: "2h", control: 14.5, treatmentA: 19.8 },
      { elapsedMinutes: 240, label: "4h", control: 16.8, treatmentA: 23.4 },
      { elapsedMinutes: 720, label: "12h", control: 18.6, treatmentA: 26.1 },
      { elapsedMinutes: 1440, label: "24h", control: 19.2, treatmentA: 27.0 },
    ],
    trendPoints: {
      PAYMENT_WITHIN_WINDOW: [
        { bucketLabel: "11-25", control: 18.9, treatmentA: 26.2 },
        { bucketLabel: "11-26", control: 19.1, treatmentA: 26.8 },
        { bucketLabel: "11-27", control: 19.6, treatmentA: 27.4 },
        { bucketLabel: "11-28", control: 19.4, treatmentA: 27.2 },
        { bucketLabel: "11-29", control: 19.0, treatmentA: 26.9 },
        { bucketLabel: "11-30", control: 19.2, treatmentA: 27.1 },
        { bucketLabel: "12-01", control: 19.3, treatmentA: 27.3 },
      ],
      GMV_PER_ASSIGNED_ORDER: [
        { bucketLabel: "11-25", control: 7.9, treatmentA: 11.0 },
        { bucketLabel: "11-26", control: 8.1, treatmentA: 11.3 },
        { bucketLabel: "11-27", control: 8.3, treatmentA: 11.6 },
        { bucketLabel: "11-28", control: 8.2, treatmentA: 11.5 },
        { bucketLabel: "11-29", control: 8.0, treatmentA: 11.2 },
        { bucketLabel: "11-30", control: 8.1, treatmentA: 11.4 },
        { bucketLabel: "12-01", control: 8.2, treatmentA: 11.5 },
      ],
      UNITS_PER_ASSIGNED_ORDER: [
        { bucketLabel: "11-25", control: 0.21, treatmentA: 0.29 },
        { bucketLabel: "11-26", control: 0.22, treatmentA: 0.30 },
        { bucketLabel: "11-27", control: 0.22, treatmentA: 0.31 },
        { bucketLabel: "11-28", control: 0.22, treatmentA: 0.30 },
        { bucketLabel: "11-29", control: 0.21, treatmentA: 0.30 },
        { bucketLabel: "11-30", control: 0.22, treatmentA: 0.31 },
        { bucketLabel: "12-01", control: 0.22, treatmentA: 0.31 },
      ],
      PAYMENT_LATENCY: [
        { bucketLabel: "11-25", control: 138, treatmentA: 88 },
        { bucketLabel: "11-26", control: 135, treatmentA: 86 },
        { bucketLabel: "11-27", control: 132, treatmentA: 84 },
        { bucketLabel: "11-28", control: 134, treatmentA: 85 },
        { bucketLabel: "11-29", control: 136, treatmentA: 87 },
        { bucketLabel: "11-30", control: 133, treatmentA: 85 },
        { bucketLabel: "12-01", control: 131, treatmentA: 83 },
      ],
      MESSAGE_SEND_FAILURE_RATE: [
        { bucketLabel: "11-25", control: 0, treatmentA: 0.28 },
        { bucketLabel: "11-26", control: 0, treatmentA: 0.25 },
        { bucketLabel: "11-27", control: 0, treatmentA: 0.29 },
        { bucketLabel: "11-28", control: 0, treatmentA: 0.26 },
        { bucketLabel: "11-29", control: 0, treatmentA: 0.24 },
        { bucketLabel: "11-30", control: 0, treatmentA: 0.25 },
        { bucketLabel: "12-01", control: 0, treatmentA: 0.23 },
      ],
    },
    comparisons: [
      {
        metricKey: "PAYMENT_WITHIN_WINDOW",
        variantKey: "PRODUCTION_CONFIG",
        variantLabel: "生产策略组（德语双段提醒）",
        baselineLabel: "留出对照组（不触达）",
        rateText: "27.04%",
        liftValue: 0.408,
        liftText: "+40.83%",
        ciText: "+26.10% 至 +55.56%",
        pValue: "0.0001",
        ready: true,
      },
      {
        metricKey: "GMV_PER_ASSIGNED_ORDER",
        variantKey: "PRODUCTION_CONFIG",
        variantLabel: "生产策略组（德语双段提醒）",
        baselineLabel: "留出对照组（不触达）",
        rateText: "€11.38",
        liftValue: 0.404,
        liftText: "+40.49%",
        ciText: "+24.80% 至 +56.18%",
        pValue: "0.0002",
        ready: true,
      },
    ],
  },
  {
    id: "exp_uk_greeting_v1",
    view: "HISTORY",
    shopName: "Nordic Nest UK",
    experimentType: "CONFIG",
    displayStatus: "FINAL",
    title: "英国站黑五售前满减引导话术实验（已结案）",
    version: 1,
    startedAt: "11月08日 10:00",
    asOf: "11月22日 23:59",
    assignedUnits: 4120,
    maturedUnits: 4120,
    srmPValue: 0.728,
    dataStatus: "FINALIZED",
    variants: [
      {
        key: "CONTROL",
        label: "对照组（标准提醒）",
        role: "CONTROL",
        weightPct: 50,
        assignedUnits: 2058,
        actionLabel: "沿用基础配置",
        color: "#475569",
        stages: [
          {
            stageIndex: 1,
            delayMinutes: 30,
            enabled: true,
            template: "Hi {{buyer_name}}, your Nordic Nest order is waiting to be completed.",
          },
        ],
      },
      {
        key: "TREATMENT_A",
        label: "实验组（黑五套装满减提醒）",
        role: "TREATMENT",
        weightPct: 50,
        assignedUnits: 2062,
        actionLabel: "已全量推线",
        color: "#0754AD",
        stages: [
          {
            stageIndex: 1,
            delayMinutes: 15,
            enabled: true,
            template: "Hi {{buyer_name}}, add one more tumbler to unlock £12 off orders over £80 with code NEST4GIFT!",
          },
        ],
      },
    ],
    curvePoints: [
      { elapsedMinutes: 15, label: "15m", control: 7.1, treatmentA: 7.4 },
      { elapsedMinutes: 30, label: "30m", control: 10.4, treatmentA: 13.8 },
      { elapsedMinutes: 60, label: "1h", control: 14.9, treatmentA: 19.2 },
      { elapsedMinutes: 120, label: "2h", control: 18.8, treatmentA: 24.5 },
      { elapsedMinutes: 360, label: "6h", control: 22.9, treatmentA: 28.8 },
      { elapsedMinutes: 1440, label: "24h", control: 25.1, treatmentA: 31.4 },
    ],
    trendPoints: {
      PAYMENT_WITHIN_WINDOW: [
        { bucketLabel: "11-10", control: 24.4, treatmentA: 30.2 },
        { bucketLabel: "11-12", control: 24.8, treatmentA: 30.9 },
        { bucketLabel: "11-14", control: 25.3, treatmentA: 31.5 },
        { bucketLabel: "11-16", control: 25.1, treatmentA: 31.4 },
        { bucketLabel: "11-18", control: 25.5, treatmentA: 32.0 },
        { bucketLabel: "11-20", control: 25.2, treatmentA: 31.6 },
        { bucketLabel: "11-22", control: 25.0, treatmentA: 31.3 },
      ],
      GMV_PER_ASSIGNED_ORDER: [
        { bucketLabel: "11-10", control: 10.2, treatmentA: 13.8 },
        { bucketLabel: "11-12", control: 10.4, treatmentA: 14.1 },
        { bucketLabel: "11-14", control: 10.6, treatmentA: 14.5 },
        { bucketLabel: "11-16", control: 10.5, treatmentA: 14.3 },
        { bucketLabel: "11-18", control: 10.7, treatmentA: 14.8 },
        { bucketLabel: "11-20", control: 10.6, treatmentA: 14.4 },
        { bucketLabel: "11-22", control: 10.5, treatmentA: 14.2 },
      ],
      UNITS_PER_ASSIGNED_ORDER: [
        { bucketLabel: "11-10", control: 0.33, treatmentA: 0.45 },
        { bucketLabel: "11-12", control: 0.34, treatmentA: 0.46 },
        { bucketLabel: "11-14", control: 0.35, treatmentA: 0.48 },
        { bucketLabel: "11-16", control: 0.34, treatmentA: 0.47 },
        { bucketLabel: "11-18", control: 0.35, treatmentA: 0.49 },
        { bucketLabel: "11-20", control: 0.34, treatmentA: 0.47 },
        { bucketLabel: "11-22", control: 0.34, treatmentA: 0.46 },
      ],
      PAYMENT_LATENCY: [
        { bucketLabel: "11-10", control: 98, treatmentA: 64 },
        { bucketLabel: "11-12", control: 96, treatmentA: 63 },
        { bucketLabel: "11-14", control: 94, treatmentA: 61 },
        { bucketLabel: "11-16", control: 95, treatmentA: 62 },
        { bucketLabel: "11-18", control: 92, treatmentA: 60 },
        { bucketLabel: "11-20", control: 94, treatmentA: 61 },
        { bucketLabel: "11-22", control: 95, treatmentA: 62 },
      ],
      MESSAGE_SEND_FAILURE_RATE: [
        { bucketLabel: "11-10", control: 0.31, treatmentA: 0.30 },
        { bucketLabel: "11-12", control: 0.29, treatmentA: 0.28 },
        { bucketLabel: "11-14", control: 0.30, treatmentA: 0.29 },
        { bucketLabel: "11-16", control: 0.32, treatmentA: 0.30 },
        { bucketLabel: "11-18", control: 0.28, treatmentA: 0.27 },
        { bucketLabel: "11-20", control: 0.29, treatmentA: 0.28 },
        { bucketLabel: "11-22", control: 0.30, treatmentA: 0.29 },
      ],
    },
    comparisons: [
      {
        metricKey: "PAYMENT_WITHIN_WINDOW",
        variantKey: "TREATMENT_A",
        variantLabel: "实验组（黑五套装满减提醒）",
        baselineLabel: "对照组（标准提醒）",
        rateText: "31.40%",
        liftValue: 0.251,
        liftText: "+25.10%",
        ciText: "+18.60% 至 +31.60%",
        pValue: "0.0001",
        ready: true,
      },
      {
        metricKey: "GMV_PER_ASSIGNED_ORDER",
        variantKey: "TREATMENT_A",
        variantLabel: "实验组（黑五套装满减提醒）",
        baselineLabel: "对照组（标准提醒）",
        rateText: "£14.32",
        liftValue: 0.364,
        liftText: "+36.38%",
        ciText: "+28.90% 至 +43.86%",
        pValue: "0.0001",
        ready: true,
      },
    ],
  },
];
