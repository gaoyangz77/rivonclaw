import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingAssistant: {
    floatingPillLabel: "Setup guide · {{completed}}/{{total}}",
    floatingPillDoneLabel: "Setup guide ✓",
    drawerTitle: "Setup guide",
    drawerSubtitle: "Follow each step in order — pause or jump back anytime.",
    closeDrawer: "Minimize guide",
    openGuideBtn: "Setup guide",
    backToAssistantBtn: "← Setup guide",
    sidebarEntryTooltip: "Setup guide",
    graduationTitle: "All setup steps complete!",
    graduationDesc:
      "We'll hide this floating guide now. Advanced settings live under Rules in the left sidebar — reopen this guide anytime from the bottom-left icon.",
    graduationHideCta: "Got it, hide guide",
    hideGuideCta: "Hide guide",
    reopenHint: "Reopen anytime from the bottom-left Setup guide icon.",
    trialAutoActiveBadge: "Free plan active",
    trialAutoNote:
      "Core AI workflows are unlocked for your store on the Free plan with no time limit — upgrade anytime as you grow.",
    handoffAffiliateTitle: "Your first creator outreach plan is live!",
    handoffAffiliateDesc:
      "Recommended next step: spend 2 minutes setting up AI Customer Service rules.",
    handoffAffiliateCta: "Continue Step 3: Set up AI Customer Service →",
    handoffCsTitle: "AI Customer Service is on!",
    handoffCsDescReady:
      "All setup steps are complete! Edit any support rule, per-store override, or unpaid order follow-up anytime in Customer support → Customer service rules.",
    handoffCsDescNeedAffiliate:
      "Edit any support rule or advanced setting anytime in Customer support → Customer service rules. Ready to grow creator traffic? Create your first outreach plan.",
    handoffCsToAffiliateCta: "Go to Step 2: First campaign →",
    handoffCsToChatCta: "Step 4: Try AI Chat →",
    stepConnectTitle: "1. Connect TikTok Shop",
    stepConnectDescConnected: "Store connected",
    stepConnectDescEmpty: "Official sign-in (~60s) — never asks for your password",
    stepConnectCtaConnected: "Manage stores",
    stepConnectCtaEmpty: "Connect store now →",
    stepAffiliateTitle: "2. Create your first creator outreach plan",
    stepAffiliateDesc:
      "Pick a store product, set starter targets, draft outreach copy with AI, and launch.",
    stepCsTitle: "3. Set up AI Customer Service",
    stepCsDesc:
      "Review tools, set store & refund rules, optionally add alerts, and turn it on.",
    stepChatTitle: "4. Try the AI Operations Assistant",
    stepChatDesc:
      "Try 3 sample questions in Chat — pull store reports, analyze GMV Max ads, and ask how any feature works.",
    statusDone: "Done",
    statusNext: "Up next",
    statusPending: "Pending",
    actionStart: "Start guided setup →",
    actionReplay: "Reopen guide",
    stuckFooterTitle: "Need to check store settings?",
    stuckFooterAction: "Open Stores",
    shopProductsPickerTitle: "Click a product from {{shopName}} to autofill",
    shopProductsLoading: "Loading store products...",
    coachStep1PickProduct: "Click a product below or enter an ID",
    coachStep1Continue: "Product ready — click Continue",
    coachStep2ApplyDefaults: "Click to fill recommended targets",
    coachStep2GuidanceOptional: "Optional: describe ideal creators in plain words (or skip)",
    coachStep2Continue: "Targets ready — click Continue",
    coachStep3GenerateAi: "Click to draft invite with AI",
    coachStep3InvitationPreview: "Live preview of what creators see on the invitation",
    coachStep3Preview: "Live preview of the message & product card creators receive",
    coachStep3Continue: "Message ready — click Continue",
    coachStep4Publish: "Click to publish your campaign",
    coachCsStep1Bind: "Connect this computer",
    coachCsStep1Next: "Click Next to set store rules",
    coachCsStep2Rules: "Pick category & refund cap below",
    coachCsStep2Next: "Rules ready — click Save rules & continue",
    coachCsStep3Escalation: "Pick an alert contact or click Skip",
    coachCsStep3Next: "Click Next to review & turn on",
    coachCsStep4Activate: "Final step — turn on AI Customer Service",
    returnToWizardBanner:
      "Once your WeChat or Lark channel is connected, click here to return and continue setup.",
    returnToWizardCta: "Return to setup wizard →",
    pkGuideCsTitle: "Setting up AI Customer Service: Add product knowledge",
    pkGuideCsBody:
      "1. Click '+ New' or open a product entry → 2. Fill in Usage instructions and Q&A (materials, sizing, shipping, warranty) so AI Customer Service can reference them → 3. Link matching store SKUs and save. Click the button on the right when done to return to support setup.",
    pkGuideCsSavedTitle: "Product knowledge saved — ready to return to AI Customer Service setup",
    pkGuideCsSavedBody:
      "You can add more top products now, or return straight to Step {{step}} of the setup wizard.",
    pkGuideAffiliateTitle: "Setting up creator outreach: Add creative cases & selling points",
    pkGuideAffiliateBody:
      "1. Click '+ New' or open a product entry → 2. Open the Creative cases tab to add key hooks, selling points, and guardrails → 3. Link matching store SKUs and save. Click the button on the right when done to return to creator outreach.",
    pkGuideAffiliateSavedTitle: "Product knowledge saved — ready to return to creator outreach",
    pkGuideAffiliateSavedBody:
      "You can add more products now, or return straight to creator outreach to finish your plan.",
    pkGuideModalEditingHint:
      "Fill in Usage instructions & Q&A (or Creative cases), link SKUs, and click Save in the top right to return to your setup wizard in one click.",
    pkGuideModalSavedHint:
      "Saved. Click the button on the right to jump back to your previous setup step.",
    pkGuideCreateBtn: "+ New product knowledge",
    pkGuideReturnCsStep: "Done, return to Step {{step}} →",
    pkGuideReturnAffiliate: "Done, return to creator outreach →",
    pkGuideStayBtn: "Stay here",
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
    graduationDesc:
      "之后不再自动弹出引导；更多规则与单店例外可在左侧「客服规则 / 达人规则」中调整，随时也可点击左下角「新手引导」重新打开。",
    graduationHideCta: "知道了，收起引导",
    hideGuideCta: "先隐藏引导",
    reopenHint: "随时可在左下角「新手引导」图标重新打开",
    trialAutoActiveBadge: "免费版生效中",
    trialAutoNote: "已自动开放核心业务能力（当前为免费版额度，不限时长，随时可升级扩容）。",
    handoffAffiliateTitle: "第 1 个达人定邀计划已生效！",
    handoffAffiliateDesc: "建议下一步：花 2 分钟配好 AI 客服和退款红线，自动回复买家咨询。",
    handoffAffiliateCta: "继续第 3 步：开启 AI 客服 →",
    handoffCsTitle: "AI 客服已配置并开启！",
    handoffCsDescReady:
      "全部核心设置都完成了！以后想改客服规则、单店例外或未付款催付等高级项，随时在左侧「客服 → 客服规则」修改。",
    handoffCsDescNeedAffiliate:
      "以后想调整客服规则或未付款催付等高级项，随时去「客服 → 客服规则」。现在还差「创建第 1 个达人定邀计划」，点下方按钮手把手带您建好。",
    handoffCsToAffiliateCta: "去完成第 2 步：建首个定邀计划 →",
    handoffCsToChatCta: "继续第 4 步：体验 AI 对话 →",
    stepConnectTitle: "1. 连接 TikTok 店铺",
    stepConnectDescConnected: "店铺已连好",
    stepConnectDescEmpty: "约 60 秒完成官方安全授权，不索要账号密码",
    stepConnectCtaConnected: "查看店铺",
    stepConnectCtaEmpty: "去连店铺 →",
    stepAffiliateTitle: "2. 创建第 1 个达人定邀计划",
    stepAffiliateDesc: "点选本店在售商品、一键填推荐目标、AI 写母语邀约信并发布。",
    stepCsTitle: "3. 开启 AI 客服与退款规则",
    stepCsDesc: "确认可用工具、选好类目和退款红线，核对即可正式启用。",
    stepChatTitle: "4. 体验 AI 经营对话助手",
    stepChatDesc:
      "试试 3 类不同问题：自动拉取经营报表、分析 GMV Max 广告、以及随时问 AI 软件怎么用。",
    statusDone: "已完成",
    statusNext: "推荐下一步",
    statusPending: "待完成",
    actionStart: "开始手把手引导 →",
    actionReplay: "重新打开",
    stuckFooterTitle: "需要查看或调整店铺配置？",
    stuckFooterAction: "去店铺",
    shopProductsPickerTitle: "点选 {{shopName}} 的在售商品（自动填入）",
    shopProductsLoading: "正在读取本店在售商品...",
    coachStep1PickProduct: "点选下方商品或填 ID 抓取",
    coachStep1Continue: "商品已选中，点「继续」下一步",
    coachStep2ApplyDefaults: "点此一键填入推荐目标和邮箱",
    coachStep2GuidanceOptional: "选填：写想找的达人画像（不填也可直接继续）",
    coachStep2Continue: "目标已填好，点「继续」写邀约信",
    coachStep3GenerateAi: "点此让 AI 自动写母语邀约信",
    coachStep3InvitationPreview: "这里可实时预览达人在合作邀请里看到的内容",
    coachStep3Preview: "这里可实时预览达人实际收到的私信与商品卡",
    coachStep3Continue: "文案好了，点「继续」最后确认",
    coachStep4Publish: "确认无误，点此立即发布计划",
    coachCsStep1Bind: "先绑定当前电脑",
    coachCsStep1Next: "点这里去设置客服与退款规则",
    coachCsStep2Rules: "选好类目和退款上限，自动生成店规",
    coachCsStep2Next: "规则好了，点「保存规则并下一步」",
    coachCsStep3Escalation: "有飞书/微信可选通知人，无则跳过",
    coachCsStep3Next: "点下一步去核对并开启 AI 客服",
    coachCsStep4Activate: "最后一步：点此立即开启 AI 客服",
    returnToWizardBanner: "连接微信 / 飞书完成后，点此返回继续配置",
    returnToWizardCta: "返回继续配置 →",
    pkGuideCsTitle: "正在配置 AI 客服：补充商品知识库",
    pkGuideCsBody:
      "① 点右侧「新建知识库」或打开已有商品条目 → ② 填写「使用说明」和「常见问答 (QA)」（如材质、尺码、发货与质保，AI 客服会自动引用）→ ③ 用卖家 SKU 绑定店铺商品并保存。完成后点右侧按钮即可返回客服引导继续配置。",
    pkGuideCsSavedTitle: "商品知识已保存，可返回继续配置 AI 客服",
    pkGuideCsSavedBody:
      "你可以继续补充其他主推款，或直接返回客服向导第 {{step}} 步继续完成配置。",
    pkGuideAffiliateTitle: "正在配置达人建联：补充创意案例与核心卖点",
    pkGuideAffiliateBody:
      "① 点右侧「新建知识库」或打开已有商品条目 → ② 在「创意案例」中填写爆款卖点、脚本角度与禁说词 → ③ 绑定商品 SKU 并保存。完成后点右侧按钮即可返回达人建联继续建计划。",
    pkGuideAffiliateSavedTitle: "商品知识已保存，可返回继续创建达人计划",
    pkGuideAffiliateSavedBody:
      "你可以继续补充其他商品卖点，或直接返回达人建联向导继续操作。",
    pkGuideModalEditingHint:
      "填完「使用说明 / 常见问答」或「创意案例」并绑定商品后，点右上角「保存」即可一键返回刚才的向导步骤。",
    pkGuideModalSavedHint: "已保存！可以直接点击右侧按钮返回刚才的向导步骤继续配置。",
    pkGuideCreateBtn: "+ 新建知识库",
    pkGuideReturnCsStep: "完成，返回客服向导第 {{step}} 步 →",
    pkGuideReturnAffiliate: "完成，返回达人建联 →",
    pkGuideStayBtn: "暂时留在这里",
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
    trialAutoActiveBadge: "Free-Tarif aktiv",
    trialAutoNote:
      "Wichtige KI-Workflows sind für deinen Shop automatisch freigeschaltet (Kontingent des Free-Tarifs ohne Zeitlimit – jederzeit erweiterbar).",
    graduationDesc:
      "Diese schwebende Anleitung wird nun ausgeblendet. Weitere Regeln findest du unter Regeln in der linken Leiste.",
    stepConnectDescConnected: "Shop verbunden",
    stepChatTitle: "4. KI-Assistenten im Chat testen",
    stepChatDesc:
      "Lass die KI per Chat Shop-Berichte abrufen, den Betrieb prüfen oder erklären, wie eine Funktion funktioniert.",
    stuckFooterAction: "Shops öffnen",
    handoffCsToAffiliateCta: "Weiter zu Schritt 2: 1. Kampagne →",
    handoffCsToChatCta: "Weiter zu Schritt 4: KI-Chat →",
  }),
  es: withEnglishFallback({
    trialAutoActiveBadge: "Plan Gratis activo",
    trialAutoNote:
      "Los flujos clave de IA quedan desbloqueados automáticamente para tu tienda (cuota del plan Gratis sin límite de tiempo; amplía cuando quieras).",
    graduationDesc:
      "Ocultaremos esta guía flotante. Tienes más configuraciones destacadas en Reglas en el menú izquierdo.",
    stepConnectDescConnected: "Tienda conectada",
    stepChatTitle: "4. Prueba el asistente de chat con IA",
    stepChatDesc:
      "Pide a la IA en el chat que extraiga informes, revise la operación de tu tienda o explique cómo usar cualquier ajuste.",
    stuckFooterAction: "Abrir Tiendas",
    handoffCsToAffiliateCta: "Ir al paso 2: 1.ª campaña →",
    handoffCsToChatCta: "Ir al paso 4: Probar Chat IA →",
  }),
  fr: withEnglishFallback({
    trialAutoActiveBadge: "Forfait Gratuit actif",
    trialAutoNote:
      "Les workflows IA clés sont débloqués automatiquement pour votre boutique (quota du forfait Gratuit sans limite de durée, évolutif à tout moment).",
    graduationDesc:
      "Ce guide flottant sera masqué. Retrouvez plus de paramètres sous Règles dans la barre latérale.",
    stepConnectDescConnected: "Boutique connectée",
    stepChatTitle: "4. Essayez l’assistant IA en discussion",
    stepChatDesc:
      "Demandez à l’IA d’extraire des rapports, de vérifier l’activité de la boutique ou d’expliquer comment utiliser l’application.",
    stuckFooterAction: "Ouvrir Boutiques",
    handoffCsToAffiliateCta: "Passer à l’étape 2 : 1re campagne →",
    handoffCsToChatCta: "Étape 4 : Essayer le chat IA →",
  }),
  id: withEnglishFallback({
    trialAutoActiveBadge: "Paket Gratis Aktif",
    trialAutoNote:
      "Alur AI inti otomatis terbuka untuk toko Anda (kuota Paket Gratis tanpa batas waktu — tingkatkan kapan saja saat bisnis berkembang).",
    graduationDesc:
      "Panduan ini akan disembunyikan. Pengaturan lanjutan ditandai di menu Aturan di bilah kiri.",
    stepConnectDescConnected: "Toko terhubung",
    stepChatTitle: "4. Coba Asisten Chat AI Operasional",
    stepChatDesc:
      "Minta AI menarik laporan toko, memeriksa kondisi operasional, atau menjelaskan cara pakai fitur apa pun.",
    stuckFooterAction: "Buka Toko",
    handoffCsToAffiliateCta: "Lanjut ke langkah 2: kampanye ke-1 →",
    handoffCsToChatCta: "Lanjut ke langkah 4: Coba Chat AI →",
  }),
  it: withEnglishFallback({
    trialAutoActiveBadge: "Piano Gratuito attivo",
    trialAutoNote:
      "I flussi IA principali sono sbloccati automaticamente per il tuo negozio (quota del Piano Gratuito senza limiti di tempo; espandibile in qualsiasi momento).",
    graduationDesc:
      "Nasconderemo questa guida. Altre impostazioni sono evidenziate sotto Regole nella barra laterale.",
    stepConnectDescConnected: "Negozio collegato",
    stepChatTitle: "4. Prova l’assistente Chat IA",
    stepChatDesc:
      "Chiedi all’IA di estrarre report, controllare l’operatività del negozio o spiegare come usare qualsiasi funzione.",
    stuckFooterAction: "Apri Negozi",
    handoffCsToAffiliateCta: "Vai al passo 2: 1ª campagna →",
    handoffCsToChatCta: "Passo 4: Prova la Chat IA →",
  }),
  th: withEnglishFallback({
    trialAutoActiveBadge: "แพ็กเกจฟรีพร้อมใช้งาน",
    trialAutoNote:
      "ปลดล็อกฟีเจอร์ AI หลักให้ร้านค้าของคุณอัตโนมัติ (โควต้าแพ็กเกจฟรีไม่จำกัดระยะเวลา อัปเกรดเพิ่มความจุได้ทุกเมื่อ)",
    graduationDesc:
      "เราจะซ่อนคู่มือนี้ไว้ สามารถดูการตั้งค่าเพิ่มเติมได้ที่เมนู กฎ ทางแถบซ้ายได้ทุกเมื่อ",
    stepConnectDescConnected: "เชื่อมต่อร้านแล้ว",
    stepChatTitle: "4. ลองใช้งานผู้ช่วยแชต AI",
    stepChatDesc:
      "สั่ง AI ดึงรายงานร้าน ตรวจสถานะงานค้าง หรือถามวิธีตั้งค่าและใช้งานซอฟต์แวร์ได้ทันที",
    stuckFooterAction: "ไปที่ร้านค้า",
    handoffCsToAffiliateCta: "ไปขั้นที่ 2: สร้างแคมเปญแรก →",
    handoffCsToChatCta: "ไปขั้นที่ 4: ลองแชต AI →",
  }),
};
