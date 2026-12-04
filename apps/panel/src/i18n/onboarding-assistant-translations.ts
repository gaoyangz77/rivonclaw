import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingAssistant: {
    floatingPillLabel: "Setup Guide · {{completed}}/{{total}}",
    floatingPillDoneLabel: "Setup Guide ✓",
    drawerTitle: "Setup Guide",
    drawerSubtitle: "Follow each step in order — pause or jump back anytime.",
    closeDrawer: "Minimize guide",
    openGuideBtn: "Setup Guide",
    backToAssistantBtn: "← Setup Guide",
    sidebarEntryTooltip: "Setup Guide",
    graduationTitle: "All setup steps complete!",
    graduationDesc:
      "We'll hide this floating guide now. Reopen it anytime from the Setup Guide icon in the bottom-left sidebar.",
    graduationHideCta: "Got it, hide guide",
    hideGuideCta: "Hide guide",
    reopenHint: "Reopen anytime from the bottom-left Setup Guide icon.",
    trialAutoActiveBadge: "Trial",
    trialAutoNote:
      "Accounts that connect their first shop can get a 14-day trial covering AI Customer Service and the account's AI allowance.",
    handoffAffiliateTitle: "1st Creator Outreach Plan is live!",
    handoffAffiliateDesc:
      "Next recommended step: spend 2 minutes setting up AI Customer Service rules.",
    handoffAffiliateCta: "Continue Step 3: Set Up AI CS →",
    handoffCsTitle: "AI Customer Service is on!",
    handoffCsDescReady:
      "All setup steps are done. You can close this guide now or reopen any step anytime.",
    handoffCsDescNeedAffiliate:
      "Want creator traffic too? Jump into the guided 1st Creator Outreach Plan.",
    handoffCsToAffiliateCta: "Go to Step 2: 1st Creator Plan →",
    stepConnectTitle: "1. Connect TikTok Shop",
    stepConnectDescConnected: "Shop connected",
    stepConnectDescEmpty: "Official sign-in (~60s) — never asks for your password",
    stepConnectCtaConnected: "Manage shops",
    stepConnectCtaEmpty: "Connect store now →",
    stepAffiliateTitle: "2. Create 1st Creator Outreach Plan",
    stepAffiliateDesc:
      "Pick a shop product, fill starter targets, draft outreach copy with AI, and launch.",
    stepCsTitle: "3. Set Up AI Customer Service",
    stepCsDesc:
      "Review tools, set store & refund rules, optionally add alerts, and turn it on.",
    stepChatTitle: "4. Run Store Health Check in Chat",
    stepChatDesc: "Ask the assistant to highlight today's top store priorities.",
    statusDone: "Done",
    statusNext: "Up next",
    statusPending: "Pending",
    actionStart: "Start guided setup →",
    actionReplay: "Reopen guide",
    stuckFooterTitle: "Need to check shop settings?",
    stuckFooterAction: "Open Shop Settings",
    shopProductsPickerTitle: "Click a product from {{shopName}} to auto-fill",
    shopProductsLoading: "Loading shop products...",
    coachStep1PickProduct: "Click a product below or enter ID",
    coachStep1Continue: "Product ready — click Continue",
    coachStep2ApplyDefaults: "Click to fill recommended targets",
    coachStep2Continue: "Targets ready — click Continue",
    coachStep3GenerateAi: "Click to draft invite with AI",
    coachStep3Continue: "Message ready — click Continue",
    coachStep4Publish: "Click to publish your campaign",
    coachCsStep1BindOrProfile: "Pick an AI template or bind device",
    coachCsStep1Next: "Click Next to set store rules",
    coachCsStep2Rules: "Pick category & refund cap below",
    coachCsStep2Next: "Rules ready — click Save & Next",
    coachCsStep3Escalation: "Pick alert contact or click Skip",
    coachCsStep3Next: "Click Next to review & turn on",
    coachCsStep4Activate: "Final step — turn on AI Customer Service",
  },
};

type OnboardingAssistantBundle = typeof en;

const zh: OnboardingAssistantBundle = {
  onboardingAssistant: {
    floatingPillLabel: "新手引导 · {{completed}}/{{total}}",
    floatingPillDoneLabel: "新手引导 ✓",
    drawerTitle: "新手引导助手",
    drawerSubtitle: "按顺序轻松跑通核心设置，随时可暂停或重走任意一步。",
    closeDrawer: "收起",
    openGuideBtn: "新手引导",
    backToAssistantBtn: "← 返回引导",
    sidebarEntryTooltip: "新手引导",
    graduationTitle: "🎉 新手设置全部完成！",
    graduationDesc: "之后不再自动弹出引导；随时可点击左下角「新手引导」图标重新打开。",
    graduationHideCta: "知道了，收起引导",
    hideGuideCta: "先隐藏引导",
    reopenHint: "随时可在左下角「新手引导」图标重新打开",
    trialAutoActiveBadge: "试用",
    trialAutoNote: "首次连接店铺的账号可获赠 14 天试用，涵盖 AI 客服和账号的 AI 额度。",
    handoffAffiliateTitle: "第 1 个达人定邀计划已生效！",
    handoffAffiliateDesc: "建议下一步：花 2 分钟配好 AI 客服和退款红线，自动回复买家咨询。",
    handoffAffiliateCta: "继续第 3 步：开启 AI 客服 →",
    handoffCsTitle: "AI 客服已配置并开启！",
    handoffCsDescReady: "全部核心设置都完成了！可以收起引导，以后随时从左下角图标打开。",
    handoffCsDescNeedAffiliate: "还差「创建第 1 个达人定邀计划」，点下方按钮手把手带您建好。",
    handoffCsToAffiliateCta: "去完成第 2 步：建首个达人计划 →",
    stepConnectTitle: "1. 连接 TikTok 店铺",
    stepConnectDescConnected: "店铺已连好",
    stepConnectDescEmpty: "约 60 秒完成官方安全授权，不索要账号密码",
    stepConnectCtaConnected: "查看店铺",
    stepConnectCtaEmpty: "去连店铺 →",
    stepAffiliateTitle: "2. 创建第 1 个达人定邀计划",
    stepAffiliateDesc: "点选本店在售商品、一键填推荐目标、AI 写母语邀约信并发布。",
    stepCsTitle: "3. 开启 AI 客服与退款规则",
    stepCsDesc: "确认可用工具、选好类目和退款红线，核对即可正式启用。",
    stepChatTitle: "4. 让 AI 对话做一次全店体检",
    stepChatDesc: "让 AI 帮您梳理本店今天最优先处理的事项。",
    statusDone: "已完成",
    statusNext: "推荐下一步",
    statusPending: "待完成",
    actionStart: "开始手把手引导 →",
    actionReplay: "重新打开",
    stuckFooterTitle: "需要查看或调整店铺配置？",
    stuckFooterAction: "去店铺管理",
    shopProductsPickerTitle: "点选 {{shopName}} 的在售商品（自动填入）",
    shopProductsLoading: "正在读取本店在售商品...",
    coachStep1PickProduct: "点选下方商品或填 ID 抓取",
    coachStep1Continue: "商品已选中，点「继续」下一步",
    coachStep2ApplyDefaults: "点此一键填入推荐目标和邮箱",
    coachStep2Continue: "目标已填好，点「继续」写邀约信",
    coachStep3GenerateAi: "点此让 AI 自动写母语邀约信",
    coachStep3Continue: "文案好了，点「继续」最后确认",
    coachStep4Publish: "确认无误，点此立即发布计划",
    coachCsStep1BindOrProfile: "选好 AI 权限模板即可点下一步",
    coachCsStep1Next: "点这里去设置客服与退款规则",
    coachCsStep2Rules: "选好类目和退款上限，自动生成店规",
    coachCsStep2Next: "规则好了，点「保存规则并下一步」",
    coachCsStep3Escalation: "有飞书/微信可选通知人，无则跳过",
    coachCsStep3Next: "点下一步去核对并开启 AI 客服",
    coachCsStep4Activate: "最后一步：点此立即开启 AI 客服",
  },
};

/** The other locales still show English for the guide text; only the claims below are translated. */
function withEnglishFallback(
  overrides: Partial<OnboardingAssistantBundle["onboardingAssistant"]>,
): OnboardingAssistantBundle {
  return { onboardingAssistant: { ...en.onboardingAssistant, ...overrides } };
}

export const ONBOARDING_ASSISTANT_TRANSLATIONS: Record<
  SupportedLanguageCode,
  OnboardingAssistantBundle
> = {
  en,
  zh,
  de: withEnglishFallback({
    trialAutoActiveBadge: "Test",
    trialAutoNote: "Konten, die ihren ersten Shop verbinden, können 14 Tage Test erhalten, der den KI-Kundenservice und das KI-Kontingent des Kontos umfasst.",
    stepConnectDescConnected: "Shop verbunden",
  }),
  es: withEnglishFallback({
    trialAutoActiveBadge: "Prueba",
    trialAutoNote: "Las cuentas que conectan su primera tienda pueden recibir una prueba de 14 días que incluye la atención al cliente con IA y la cuota de IA de la cuenta.",
    stepConnectDescConnected: "Tienda conectada",
  }),
  fr: withEnglishFallback({
    trialAutoActiveBadge: "Essai",
    trialAutoNote: "Les comptes qui connectent leur première boutique peuvent obtenir un essai de 14 jours couvrant le service client IA et le quota d'IA du compte.",
    stepConnectDescConnected: "Boutique connectée",
  }),
  id: withEnglishFallback({
    trialAutoActiveBadge: "Uji coba",
    trialAutoNote: "Akun yang menghubungkan toko pertamanya bisa mendapat uji coba 14 hari yang mencakup Layanan Pelanggan AI dan kuota AI akun.",
    stepConnectDescConnected: "Toko terhubung",
  }),
  it: withEnglishFallback({
    trialAutoActiveBadge: "Prova",
    trialAutoNote: "Gli account che collegano il primo negozio possono ottenere una prova di 14 giorni che copre il servizio clienti IA e la quota IA dell'account.",
    stepConnectDescConnected: "Negozio collegato",
  }),
  th: withEnglishFallback({
    trialAutoActiveBadge: "ทดลองใช้",
    trialAutoNote: "บัญชีที่เชื่อมต่อร้านแรกอาจได้รับทดลองใช้ 14 วัน ครอบคลุมบริการลูกค้า AI และโควต้า AI ของบัญชี",
    stepConnectDescConnected: "เชื่อมต่อร้านแล้ว",
  }),
};
