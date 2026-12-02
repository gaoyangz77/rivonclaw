export type ItemCategory = "cs" | "aff" | "ops";
export type CountryCode = "US" | "DE" | "UK";
export type ProductThumbKind = "organizer" | "containers" | "tumbler" | "lamp" | "bundle" | "ads";

export interface ChatBubble {
  sender: "buyer" | "ai" | "system";
  time: string;
  original: string;
  translation?: string;
}

export interface DecisionChoice {
  label: string;
  primary?: boolean;
  tone?: "primary" | "ai" | "default";
}

export interface QueueItem {
  id: string;
  cat: ItemCategory;
  shop: string;
  country: CountryCode;
  personName: string;
  personHandle: string;
  avatarInitials: string;
  avatarGradient: string;
  productName: string;
  productPrice: string;
  thumbKind: ProductThumbKind;
  title: string;
  moduleTag: string;
  aiLabel: string;
  aiReason: string;
  deadline: string;
  urgency: "over" | "urgent" | "normal";
  action: string;
  orderId: string;
  metricsRow: { label: string; value: string }[];
  conversation: ChatBubble[];
  choices: DecisionChoice[];
}

export interface ShopHealth {
  name: string;
  country: CountryCode;
  marketLabel: string;
  aiRate: number;
  todayChats: number;
  gmvLabel: string;
}

export interface TrendPoint {
  day: string;
  aiSolved: number;
  humanHandled: number;
  sampleApproved: number;
  outreachCount: number;
}

export interface AiLogEntry {
  id: string;
  time: string;
  shop: string;
  country: CountryCode;
  summary: string;
  tag: string;
}

export interface AskMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  links?: { label: string; shop: string }[];
}

export const SHOPS_HEALTH: ShopHealth[] = [
  { name: "Brightloom US", country: "US", marketLabel: "美国站", aiRate: 89, todayChats: 112, gmvLabel: "$18,420" },
  { name: "Lumen Home DE", country: "DE", marketLabel: "德国站", aiRate: 84, todayChats: 46, gmvLabel: "€6,890" },
  { name: "Nordic Nest UK", country: "UK", marketLabel: "英国站", aiRate: 88, todayChats: 34, gmvLabel: "£5,120" },
  { name: "Aurora Beauty US", country: "US", marketLabel: "美国站", aiRate: 91, todayChats: 22, gmvLabel: "$4,310" },
];

export const TREND_DATA: TrendPoint[] = [
  { day: "11/25", aiSolved: 142, humanHandled: 31, sampleApproved: 295, outreachCount: 5400 },
  { day: "11/26", aiSolved: 151, humanHandled: 29, sampleApproved: 320, outreachCount: 5980 },
  { day: "11/27", aiSolved: 159, humanHandled: 27, sampleApproved: 348, outreachCount: 6320 },
  { day: "11/28", aiSolved: 168, humanHandled: 28, sampleApproved: 365, outreachCount: 6810 },
  { day: "11/29", aiSolved: 174, humanHandled: 26, sampleApproved: 382, outreachCount: 7190 },
  { day: "11/30", aiSolved: 180, humanHandled: 29, sampleApproved: 398, outreachCount: 7510 },
  { day: "12/01", aiSolved: 186, humanHandled: 28, sampleApproved: 412, outreachCount: 7842 },
];

export const AI_LOGS: AiLogEntry[] = [
  {
    id: "l1",
    time: "2 分钟前",
    shop: "Nordic Nest UK",
    country: "UK",
    summary: "自动回复买家尺码与材质咨询，买家已确认下单",
    tag: "AI 独立成单",
  },
  {
    id: "l2",
    time: "6 分钟前",
    shop: "Brightloom US",
    country: "US",
    summary: "批量初筛通过 8 位家居垂类达人申样并自动推送寄样信息",
    tag: "达人自动放行",
  },
  {
    id: "l3",
    time: "11 分钟前",
    shop: "Brightloom US",
    country: "US",
    summary: "识别 Sonia W. 整单退款超 $60 红线，已整理证据并暂停等待拍板",
    tag: "越界升级拦截",
  },
  {
    id: "l4",
    time: "18 分钟前",
    shop: "Aurora Beauty US",
    country: "US",
    summary: "对 14 笔未付款订单发送温和礼貌催付，已成功挽回 3 单",
    tag: "催付挽单",
  },
];

export const INITIAL_QUEUE_ITEMS: QueueItem[] = [
  {
    id: "q1",
    cat: "cs",
    shop: "Brightloom US",
    country: "US",
    personName: "Sonia Williams",
    personHandle: "买家 · 复购 2 次",
    avatarInitials: "SW",
    avatarGradient: "from-sky-500 to-blue-700",
    productName: "厨房台面 360° 旋转调料收纳架 2 件套",
    productPrice: "$134.97",
    thumbKind: "organizer",
    title: "Sonia W. 要求整单退款 $134.97",
    moduleTag: "客服 · 售后升级",
    aiLabel: "AI 停下",
    aiReason: "超过自动审批上限 $60，且买家未上传破损照片",
    deadline: "剩 2h",
    urgency: "urgent",
    action: "发送 $45 方案",
    orderId: "#TT-904821",
    metricsRow: [
      { label: "实付金额", value: "$134.97" },
      { label: "签收天数", value: "1 天" },
      { label: "AI 建议赔付", value: "$45.00" },
    ],
    conversation: [
      {
        sender: "buyer",
        time: "19:42",
        original: "Hi, the box arrived crushed and two acrylic lids are cracked. I just want a full refund.",
        translation: "外箱被压扁了，有两个亚克力盖子裂开，我希望直接全额退款。",
      },
      {
        sender: "ai",
        time: "19:42",
        original: "I'm really sorry about the cracked lids, Sonia! Could you snap a quick photo so I can resolve this right away?",
        translation: "TK匠 AI 自动回复：非常抱歉盖子受损，请拍一张照片发我，我马上为您处理。",
      },
      {
        sender: "buyer",
        time: "19:45",
        original: "I already threw the outer carton away. Can you just process the refund or offer a partial credit?",
        translation: "外箱我已经扔掉了，你们能不能直接退款或者给部分补偿？",
      },
    ],
    choices: [
      { label: "发送 $45 部分退款方案", primary: true, tone: "primary" },
      { label: "让 AI 继续引导拍照", tone: "ai" },
      { label: "批准整单退款 $134.97", tone: "default" },
    ],
  },
  {
    id: "q2",
    cat: "cs",
    shop: "Lumen Home DE",
    country: "DE",
    personName: "Lukas Meyer",
    personHandle: "买家 · 德国站",
    avatarInitials: "LM",
    avatarGradient: "from-amber-500 to-rose-600",
    productName: "高硼硅玻璃密封保鲜盒 6 件组",
    productPrice: "€24.98",
    thumbKind: "containers",
    title: "Lumen Home DE 退货退款待确认收货",
    moduleTag: "客服 · 退货核验",
    aiLabel: "AI 停下",
    aiReason: "DHL 显示退件已于 11月20日签收，需人工确认入库后放款 €24.98",
    deadline: "已超时 40m",
    urgency: "over",
    action: "确认收货",
    orderId: "#AS-44109",
    metricsRow: [
      { label: "退款金额", value: "€24.98" },
      { label: "物流状态", value: "DHL 已签收" },
      { label: "平台倒计时", value: "已超时 40m" },
    ],
    conversation: [
      {
        sender: "buyer",
        time: "18:10",
        original: "Paket wurde laut DHL am 20.11. zugestellt. Wann bekomme ich mein Geld zurück?",
        translation: "DHL 显示包裹已在 11月20日送达你们仓库，请问什么时候退款？",
      },
      {
        sender: "ai",
        time: "18:10",
        original: "Danke für Ihre Geduld! Unsere Lagerbestätigung liegt vor, ein Mitarbeiter gibt die Erstattung sofort frei.",
        translation: "TK匠 AI 自动回复：感谢您的耐心等待，系统已核对到入库轨迹，专员正为您确认放款。",
      },
    ],
    choices: [
      { label: "确认收货并放款 €24.98", primary: true, tone: "primary" },
      { label: "标记仓库复检后再放款", tone: "default" },
    ],
  },
  {
    id: "q3",
    cat: "aff",
    shop: "Brightloom US",
    country: "US",
    personName: "Maya Lin",
    personHandle: "@maya.homefinds · 18.4万粉",
    avatarInitials: "ML",
    avatarGradient: "from-teal-500 to-emerald-700",
    productName: "台面旋转收纳架 2 件套（样品）",
    productPrice: "$39.90 · 18% 佣金",
    thumbKind: "organizer",
    title: "@maya.homefinds 高价值达人申样待拍板",
    moduleTag: "达人 · 申样审批",
    aiLabel: "AI 评估",
    aiReason: "近 30 天 GMV $28,400，履约率 94%，触发高价值达人复核",
    deadline: "剩 3h",
    urgency: "urgent",
    action: "批准放样",
    orderId: "#SP-88210",
    metricsRow: [
      { label: "近 30 天 GMV", value: "$28,400" },
      { label: "样品履约率", value: "94% (15/16)" },
      { label: "均播与预估 ROI", value: "4.6万 / 4.8x" },
    ],
    conversation: [
      {
        sender: "buyer",
        time: "17:20",
        original: "Love the rotating spice rack! Shooting a kitchen reset video this Friday and would love to feature it.",
        translation: "达人私信：非常喜欢这款旋转收纳架，本周五要拍一期厨房整理视频，希望能寄样挂车。",
      },
      {
        sender: "ai",
        time: "17:21",
        original: "TK匠 AI 评分 96/100：该达人近 3 期家居好物挂车转化率 4.2%，无跑单记录，建议立即放样。",
        translation: "已自动锁定样品库存，批准后将直接下发云仓寄样单号。",
      },
    ],
    choices: [
      { label: "批准放样并自动发物流", primary: true, tone: "primary" },
      { label: "批准放样并附带口播要点", tone: "ai" },
      { label: "暂缓并转为纯佣合作", tone: "default" },
    ],
  },
  {
    id: "q4",
    cat: "aff",
    shop: "Nordic Nest UK",
    country: "UK",
    personName: "UK 出单达人组 (3位)",
    personHandle: "@uk_clean_home 等 3 人",
    avatarInitials: "UK",
    avatarGradient: "from-indigo-500 to-blue-700",
    productName: "便携真空保温咖啡杯（定向佣金计划）",
    productPrice: "12% 提至 18%",
    thumbKind: "tumbler",
    title: "上调 3 位出单达人定向佣金至 18%",
    moduleTag: "达人 · Agent 提案",
    aiLabel: "AI 依据",
    aiReason: "近 7 天带单 142 件，提佣预计拉升 35% 复推率",
    deadline: "剩 6h",
    urgency: "normal",
    action: "批准提案",
    orderId: "#CP-3019",
    metricsRow: [
      { label: "7 天带单", value: "142 件" },
      { label: "带来 GMV", value: "£4,180" },
      { label: "预计增量", value: "+35% 复推" },
    ],
    conversation: [
      {
        sender: "ai",
        time: "16:05",
        original: "Agent 自动巡检提案：@uk_clean_home、@emma.kitchen、@harry_finds 近 7 天转化稳居英区前 5%。",
        translation: "当前毛利空间可覆盖 18% 定向激励，批准后将自动发送 Target Collaboration 邀约。",
      },
    ],
    choices: [
      { label: "批准提佣至 18% 并自动触达", primary: true, tone: "primary" },
      { label: "调整为 15% 后执行", tone: "default" },
    ],
  },
  {
    id: "q5",
    cat: "cs",
    shop: "Brightloom US",
    country: "US",
    personName: "物流延误差评聚类",
    personHandle: "3 位美区买家 · 1 星评价",
    avatarInitials: "3★",
    avatarGradient: "from-rose-500 to-orange-600",
    productName: "极简床头感应氛围台灯",
    productPrice: "拟赔付 $10 券",
    thumbKind: "lamp",
    title: "3 条新增 1 星物流差评待确认安抚方案",
    moduleTag: "客服 · 差评挽回",
    aiLabel: "AI 停下",
    aiReason: "涉赔付 $10 优惠券，确认后由 AI 自动回访删改差评",
    deadline: "剩 8h",
    urgency: "normal",
    action: "交由 AI 跟进",
    orderId: "#RV-Batch-12",
    metricsRow: [
      { label: "涉及评价", value: "3 条 (1星)" },
      { label: "共同原因", value: "尾程延误 4 天" },
      { label: "同类挽回率", value: "42%" },
    ],
    conversation: [
      {
        sender: "buyer",
        time: "15:18",
        original: "Lamp works fine, but USPS took 9 days to deliver. Very disappointed with shipping.",
        translation: "评价摘要：灯本身没问题，但尾程物流拖了 9 天，非常失望。",
      },
      {
        sender: "ai",
        time: "15:20",
        original: "已为 3 位买家生成差异化英文致歉私信 + $10 无门槛复购券，等待授权后立即发送并跟进改评。",
        translation: "历史数据显示此方案在美区 14 天内改评成功率达 42%。",
      },
    ],
    choices: [
      { label: "批准发 $10 券并由 AI 回访", primary: true, tone: "primary" },
      { label: "仅致歉说明不发券", tone: "default" },
    ],
  },
  {
    id: "q6",
    cat: "ops",
    shop: "Nordic Nest UK",
    country: "UK",
    personName: "TikTok Business Center",
    personHandle: "广告账户授权预警",
    avatarInitials: "AD",
    avatarGradient: "from-slate-600 to-slate-800",
    productName: "英区 3 条在投 GMV Max 计划",
    productPrice: "授权即将过期",
    thumbKind: "ads",
    title: "Nordic Nest UK 广告账户授权即将过期",
    moduleTag: "经营 · 授权告警",
    aiLabel: "AI 提醒",
    aiReason: "过期后 GMV Max 预算与 ROI 监控将暂停",
    deadline: "剩 14h",
    urgency: "normal",
    action: "重新授权",
    orderId: "#BC-UK-09",
    metricsRow: [
      { label: "关联计划", value: "3 条在投" },
      { label: "剩余有效期", value: "14 小时" },
      { label: "日耗预算", value: "£620/天" },
    ],
    conversation: [
      {
        sender: "ai",
        time: "14:00",
        original: "检测到 Nordic Nest UK 广告令牌将于明日 08:00 到期，请点击一键安全 OAuth 续期。",
        translation: "续期全程不影响达人建联与客服托管进程。",
      },
    ],
    choices: [
      { label: "立即安全刷新广告授权", primary: true, tone: "primary" },
      { label: "通知店铺管理员处理", tone: "default" },
    ],
  },
];

export const INITIAL_ASK_MESSAGES: AskMessage[] = [
  {
    id: "m1",
    role: "user",
    text: "帮我汇总今天最先要拍板的跨店异常",
  },
  {
    id: "m2",
    role: "ai",
    text: "今天共有 2 项高优资金与履约决策：Lumen Home DE 有 1 笔 €24.98 退货已签收且超时 40 分钟；Brightloom US 买家 Sonia W. 申请 $134.97 整单退款但缺少破损图。",
    links: [
      { label: "定位 Brightloom US", shop: "Brightloom US" },
      { label: "定位 Lumen Home DE", shop: "Lumen Home DE" },
    ],
  },
];

export function generateAiReply(question: string): { text: string; links: { label: string; shop: string }[] } {
  if (question.includes("超时")) {
    return {
      text: "当前超时风险最高的是 Lumen Home DE €24.98 退货确认（已超时 40 分钟），其次是 Brightloom US Sonia W. $134.97 退款升级（剩 2 小时）和达人 @maya.homefinds 申样（剩 3 小时）。",
      links: [
        { label: "筛选 Lumen Home DE", shop: "Lumen Home DE" },
        { label: "筛选 Brightloom US", shop: "Brightloom US" },
      ],
    };
  }
  if (question.includes("解决率") || question.includes("美区")) {
    return {
      text: "今日 AI 独立解决率：美区 Brightloom US 为 89%（112 单），德区 Lumen Home DE 为 84%（46 单），英区 Nordic Nest UK 为 88%（34 单）。德区偏低主因是退货需人工核对入库节点。",
      links: [{ label: "查看全部店铺", shop: "all" }],
    };
  }
  if (question.includes("达人") || question.includes("GMV")) {
    return {
      text: "近 30 天 GMV 超 $10,000 待审达人有 1 位：@maya.homefinds（$28,400，履约率 94%），另有一份上调 3 位英区出单达人佣金至 18% 的 Agent 提案待批准。",
      links: [{ label: "筛选 Brightloom US", shop: "Brightloom US" }],
    };
  }
  return {
    text: "已检索 6 家授权店铺实时状态：今日 AI 共计处理 186 单买家会话与 412 个达人申样，节省人工约 14.2 小时。点左侧任意条目可直接核验原文证据并完成结案。",
    links: [{ label: "回到跨店全部待办", shop: "all" }],
  };
}
