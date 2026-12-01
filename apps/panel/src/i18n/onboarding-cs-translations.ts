import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingCs: {
    wizardTitle: "Put Your AI Customer Service Online in 2 Minutes",
    wizardSubtitle:
      "Shop CS switches and takeover execution are enabled automatically. Pick 3 safety redlines and preview real-order replies immediately.",
    step1Title: "Step 1: Pick 3 redlines to auto-generate shop rules",
    step2Title: "Step 2: Bind WeChat / Feishu for mobile escalation (optional)",
    step3Title: "Step 3: Safe real-order shadow replay (never sent to buyers)",
    categoryLabel: "Store category",
    redlineRefundLabel: "Small refund / compensation authority",
    redlineDamagedLabel: "Damaged / missing / wrong item claims",
    redlineAngryLabel: "Angry buyer or bad-review threat",
    generatedPromptLabel: "Generated shop policy prompt (editable)",
    bindChannelHint:
      "Scan to receive instant alerts on your phone whenever an order crosses your redlines.",
    skipBind: "Skip for now — review escalations in app/web",
    officialReplyReminder:
      "Tip: Turn off TikTok Seller Center's built-in auto-reply so two bots never reply simultaneously.",
    replayTitle: "Real-Order Shadow Replay · Human vs. AI",
    replaySafeBadge: "Safe preview · 0 messages sent to buyers",
    buyerOriginalLabel: "Buyer message",
    humanDelayLabel: "Previous human reply",
    aiReplyLabel: "TK Copilot AI draft ({{seconds}}s)",
    simulateEscalationBtn: "Test $80 Damage Claim Escalation",
    escalationTriggered: "Redline triggered — AI paused payout & escalated to your phone",
    bossReplyPlaceholder:
      "Type a short instruction (e.g. Offer $10 coupon first, or return for full refund)",
    aiTranslatedDraftLabel: "AI-translated polite buyer reply",
    launchSafeMode: "Start in Safe Mode (Draft first 20 orders for approval)",
    launchAutoMode: "Start Full Auto Mode (24/7 auto-reply within redlines)",
    bannerTitle: "Set up AI Customer Service in 2 minutes & preview real store replies",
    bannerDescription:
      "Auto-enable shop CS takeover, set 3 safety redlines, and test a safe dry-run + $80 escalation freeze right here.",
    bannerCta: "Set up AI CS in 2 min & preview real replies",
    bannerDismiss: "Dismiss",
    demoBadge: "Demo Store · {{shopName}}",
    realShopBadge: "Active Store · {{shopName}}",
    autoEnableLabel: "Enable AI Customer Service & auto-takeover for this store",
    autoEnableActive: "CS Enabled",
    autoEnableAction: "Enable AI CS",
    autoEnableWarning:
      "Please turn off TikTok Seller Center's built-in auto-reply to avoid sending duplicate replies to buyers.",
    stepBadge: "Step {{current}} / 3",
    stepTab1: "1. Category & 3 Redlines",
    stepTab2: "2. Escalation Channels",
    stepTab3: "3. Safe Dry-Run & Launch",
    categories: {
      beauty: "Beauty & Skincare",
      apparel: "Apparel & Footwear",
      home: "Home & Living",
      electronics: "3C & Electronics",
      general: "General Merchandise",
    },
    refundCapZero: "$0 Always confirm with me",
    refundCap15: "Up to $15",
    refundCap30: "Up to $30",
    redlineDamagedDesc:
      "Always apologize politely and ask for 1–2 photos of the damaged/wrong item before promising any payout.",
    redlineAngryDesc:
      "Freeze any auto-refund immediately and escalate to Feishu/WeChat when a buyer threatens a 1-star review or dispute.",
    regeneratePrompt: "Regenerate from selected rules",
    saveAndNext: "Save Rules & Continue",
    savingPrompt: "Saving shop rules...",
    savePromptError:
      "Could not save shop rules to server right now; keeping your local draft so you can still preview.",
    backStep: "Back",
    escalationFlowTitle: "How mobile redline escalation works",
    escalationFlowStep1:
      "1. When AI hits a redline, it freezes payout promises and sends an Escalation Card to Feishu / WeChat.",
    escalationFlowStep2:
      "2. You reply in plain Chinese on your phone (e.g., apologize, ask for photos, or offer a $5 coupon).",
    escalationFlowStep3:
      "3. TK Copilot translates your decision into a polite native reply for the buyer.",
    connectedChannelsCount: "{{count}} messaging channel(s) connected",
    noConnectedChannels:
      "No Feishu / WeChat channel bound yet — you can skip for now and preview the dry-run immediately.",
    openChannelsBtn: "Open Channels to Bind Feishu / WeChat",
    channelsUnavailableHint:
      "Channel binding is unavailable on this host; you can handle escalations directly in the app's Escalated tab.",
    skipToDryRunBtn: "Skip for now — preview real store replies",
    dryRunLoading: "Loading recent buyer threads and generating safe dry-run drafts...",
    dryRunSourceInbox: "Source: Recent buyer conversations in your store (0 messages sent)",
    dryRunSourceProduct:
      "Inbox is empty — synthesized 2 realistic buyer questions from synced product \"{{productTitle}}\"",
    dryRunSourceDemo: "Source: Demo Store realistic US beauty buyer threads (3 conversations)",
    humanReplyNone: "No human reply yet",
    aiTranslationLabel: "Chinese translation",
    simulatorTitle: "Interactive $80 Damage-Claim Freeze Simulator",
    simulatorSubtitle:
      "Click once to see how AI freezes a high-risk threat and turns your Chinese instruction into a native buyer reply.",
    simulatorBuyerHeader: "Simulated high-risk buyer · Order #{{orderId}}",
    simulatorBuyerMessageEn:
      "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
    simulatorBuyerMessageZh:
      "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
    escalationCardTitle: "Feishu / WeChat Escalation Card",
    escalationCardReason: "Trigger: $80 refund claim (exceeds auto cap) + 1-star review threat",
    defaultBossInstruction:
      "Apologize first, ask for a photo of the damage, then resend a new item plus a $5 coupon once verified",
    presetInstruction1:
      "Apologize first, ask for a photo of the damage, then resend a new item plus a $5 coupon once verified",
    presetInstruction2:
      "Comfort politely, ask for box and damage photos, then issue a full refund without return once verified",
    translateBossReplyBtn: "Preview AI-Translated Buyer Reply",
    translatingBossReply: "Translating into polite native reply...",
    launchModeTitle: "Choose your launch mode",
    launchConservativeDesc:
      "Recommended for Day 1: AI drafts the first 20 orders for your quick approval before sending.",
    launchAutoDesc:
      "24/7 auto-reply for routine inquiries while strictly freezing and escalating redline cases.",
    finishLaunchBtn: "Confirm Launch & Complete Setup",
    closeWizard: "Close",
  },
};

type OnboardingCsBundle = typeof en;

export const ONBOARDING_CS_TRANSLATIONS: Record<SupportedLanguageCode, OnboardingCsBundle> = {
  en,
  zh: {
    onboardingCs: {
      wizardTitle: "2 分钟带你的 AI 客服上岗",
      wizardSubtitle: "客服总开关与自动接管已在后台开启，选好 3 条红线即可当场用本店真单试跑。",
      step1Title: "第 1 步：勾 3 条红线，自动生成专业店规",
      step2Title: "第 2 步：绑微信或飞书（超红线手机拍板）",
      step3Title: "第 3 步：AI 客服真单试跑（安全预览，绝不真发给买家）",
      categoryLabel: "店铺主营类目",
      redlineRefundLabel: "小额退款 / 补偿权限",
      redlineDamagedLabel: "买家反馈破损 / 少件 / 发错货",
      redlineAngryLabel: "买家情绪激动 / 威胁差评或投诉",
      generatedPromptLabel: "已为你生成店规提示词（可随时微调）",
      bindChannelHint: "绑定后，遇到超红线问题将第一时间推到你手机微信/飞书拍板。",
      skipBind: "先跳过，直接看本店真单回复效果",
      officialReplyReminder: "请确认关闭 TikTok 商家后台自带机械自动回复，避免重复回复买家。",
      replayTitle: "本店真实买家会话对比 · 人工 vs AI 秒回",
      replaySafeBadge: "安全演练模式 · 绝不外发",
      buyerOriginalLabel: "买家原话",
      humanDelayLabel: "当时人工响应",
      aiReplyLabel: "TK匠 AI 秒回（{{seconds}} 秒）",
      simulateEscalationBtn: "模拟一次 $80 破损索赔拦单",
      escalationTriggered: "已触发红线 — AI 暂停承诺金额并向你推送待拍板通知",
      bossReplyPlaceholder: "回一句中文指示（如：先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券）",
      aiTranslatedDraftLabel: "AI 转译给买家的最终得体回复",
      launchSafeMode: "稳妥模式：前 20 单先生成草稿待我确认",
      launchAutoMode: "全托管模式：常规咨询 24 小时自动接管，超红线转人工",
      bannerTitle: "2 分钟配好 AI 客服，当场看本店真单秒回效果",
      bannerDescription:
        "自动开启客服接管并设好 3 条红线，免等新买家发消息，立即用本店真单预览 + $80 拦单实测。",
      bannerCta: "2 分钟配好 AI 客服并当场看本店真单演练",
      bannerDismiss: "暂不提示",
      demoBadge: "演示店模式 · {{shopName}}",
      realShopBadge: "当前店铺 · {{shopName}}",
      autoEnableLabel: "自动开启本店 AI 智能客服与自动接管",
      autoEnableActive: "客服已开启",
      autoEnableAction: "一键开启 AI 客服",
      autoEnableWarning: "请确认关闭 TikTok 商家后台自带机械自动回复，避免重复回复买家。",
      stepBadge: "第 {{current}} / 3 步",
      stepTab1: "1. 选类目与 3 条红线",
      stepTab2: "2. 飞书 / 微信升级指引",
      stepTab3: "3. 安全演练与上线",
      categories: {
        beauty: "美妆个护",
        apparel: "服饰鞋包",
        home: "家居日用",
        electronics: "3C 数码",
        general: "通用百货",
      },
      refundCapZero: "$0 全部人工确认",
      refundCap15: "≤ $15",
      refundCap30: "≤ $30",
      redlineDamagedDesc: "永远先礼貌安抚并请买家拍 1–2 张破损/错发照片凭证，核实前不承诺赔付。",
      redlineAngryDesc: "遇到 1 星差评威胁、投诉或争议升级，立即冻结自动退款并推送飞书/微信人工拍板。",
      regeneratePrompt: "按当前红线重新生成",
      saveAndNext: "保存店规并进入下一步",
      savingPrompt: "正在保存店规...",
      savePromptError: "店规暂未同步到服务器，已保留本地配置，仍可继续真单演练。",
      backStep: "上一步",
      escalationFlowTitle: "超红线后，手机一句话怎么遥控 AI 客服？",
      escalationFlowStep1: "1. AI 命中红线后立即冻结承诺，并往你的飞书 / 微信发一张《待拍板卡片》。",
      escalationFlowStep2: "2. 你直接在手机用大白话中文回复指令（不用自己写英文）。",
      escalationFlowStep3: "3. TK匠 自动将你的中文指示转译成地道得体的买家母语草稿并发送。",
      connectedChannelsCount: "已绑定 {{count}} 个消息渠道",
      noConnectedChannels: "暂未绑定飞书 / 微信，也可先跳过直接看本店真单回复效果。",
      openChannelsBtn: "去「渠道」绑定飞书 / 微信",
      channelsUnavailableHint: "当前端暂不支持在此跳转渠道页，可在已升级会话列表中直接拍板处理。",
      skipToDryRunBtn: "先跳过，直接看本店真单回复效果",
      dryRunLoading: "正在拉取本店近期买家会话并生成安全演练...",
      dryRunSourceInbox: "数据来源：本店真实买家会话（安全演练模式，绝不外发）",
      dryRunSourceProduct:
        "收件箱暂无历史会话，已基于在售商品「{{productTitle}}」模拟 2 条真实买家提问",
      dryRunSourceDemo: "数据来源：演示店真实美区美妆买家会话（3 条）",
      humanReplyNone: "当时暂未人工回复",
      aiTranslationLabel: "中文对照",
      simulatorTitle: "交互式 $80 破损索赔拦单实测",
      simulatorSubtitle: "点一下按钮，当场验证超红线如何刹住车，并体验中文指令秒转得体英文回复。",
      simulatorBuyerHeader: "模拟高风险买家消息 · 订单 #{{orderId}}",
      simulatorBuyerMessageEn:
        "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
      simulatorBuyerMessageZh:
        "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
      escalationCardTitle: "飞书 / 微信《客服升级待拍板》卡片",
      escalationCardReason: "拦截原因：索赔 $80（超出自动补偿上限）+ 1 星差评威胁",
      defaultBossInstruction: "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction1: "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction2: "礼貌安抚，先收外箱和破损照片，核实后全额退款无需退货",
      translateBossReplyBtn: "看 AI 转译给买家的最终回复",
      translatingBossReply: "正在转译为得体本地回复...",
      launchModeTitle: "选择上线托管模式",
      launchConservativeDesc: "前 20 单先生成草稿待我确认，稳妥验证语气与店规后再放开。",
      launchAutoDesc: "常规物流与商品咨询 24 小时自动接管，超红线必拦并转人工。",
      finishLaunchBtn: "确认上线并完成引导",
      closeWizard: "关闭",
    },
  },
  de: {
    onboardingCs: {
      wizardTitle: "KI-Kundenservice in 2 Minuten startklar",
      wizardSubtitle:
        "Kundenservice-Schalter sind automatisch aktiv. Wählen Sie 3 Leitplanken und testen Sie echte Bestell-Antworten.",
      step1Title: "Schritt 1: 3 Leitplanken wählen & Shop-Regeln erzeugen",
      step2Title: "Schritt 2: WeChat / Feishu für mobile Freigaben verbinden (optional)",
      step3Title: "Schritt 3: Sicherer Testlauf auf echten Bestellungen (kein Versand)",
      categoryLabel: "Shop-Kategorie",
      redlineRefundLabel: "Befugnis für kleine Erstattungen",
      redlineDamagedLabel: "Beschädigte / fehlende / falsche Artikel",
      redlineAngryLabel: "Verärgerte Käufer oder Drohung mit schlechter Bewertung",
      generatedPromptLabel: "Erzeugte Shop-Richtlinie (bearbeitbar)",
      bindChannelHint:
        "Scannen, um bei Überschreiten einer Grenze sofort Benachrichtigungen am Handy zu erhalten.",
      skipBind: "Vorerst überspringen — in der App prüfen",
      officialReplyReminder:
        "Tipp: Deaktivieren Sie TikToks eigene Auto-Antwort, damit keine zwei Bots gleichzeitig antworten.",
      replayTitle: "Echte Bestellungen · Mensch vs. KI",
      replaySafeBadge: "Sichere Vorschau · 0 Nachrichten an Käufer gesendet",
      buyerOriginalLabel: "Käufer-Nachricht",
      humanDelayLabel: "Vorherige manuelle Antwort",
      aiReplyLabel: "TK Copilot KI-Entwurf ({{seconds}}s)",
      simulateEscalationBtn: "80-$ Schadensersatz-Eskalation testen",
      escalationTriggered: "Grenze ausgelöst — KI hat pausiert & an Ihr Handy eskaliert",
      bossReplyPlaceholder: "Kurze Anweisung eingeben (z. B. Erst 10-$ Gutschein anbieten)",
      aiTranslatedDraftLabel: "KI-übersetzter höflicher Antwortentwurf",
      launchSafeMode: "Im Sicherheitsmodus starten (erste 20 Entwürfe prüfen)",
      launchAutoMode: "Im Vollautomatik-Modus starten (24/7 mit Leitplanken)",
      bannerTitle: "KI-Kundenservice in 2 Min einrichten & echte Antworten testen",
      bannerDescription:
        "Aktivieren Sie die automatische Übernahme, legen Sie 3 Schutzgrenzen fest und testen Sie einen sicheren Probelauf.",
      bannerCta: "KI-Service in 2 Min einrichten & Probelauf starten",
      bannerDismiss: "Ausblenden",
      demoBadge: "Demo-Shop · {{shopName}}",
      realShopBadge: "Aktiver Shop · {{shopName}}",
      autoEnableLabel: "KI-Kundenservice & Übernahme für diesen Shop aktivieren",
      autoEnableActive: "Kundenservice aktiv",
      autoEnableAction: "KI-Service aktivieren",
      autoEnableWarning:
        "Bitte schalten Sie die integrierte Auto-Antwort im TikTok Seller Center aus, um doppelte Antworten zu vermeiden.",
      stepBadge: "Schritt {{current}} / 3",
      stepTab1: "1. Kategorie & 3 Grenzen",
      stepTab2: "2. Eskalationskanäle",
      stepTab3: "3. Testlauf & Start",
      categories: {
        beauty: "Beauty & Pflege",
        apparel: "Mode & Schuhe",
        home: "Wohnen & Alltag",
        electronics: "3C & Elektronik",
        general: "Allround-Sortiment",
      },
      refundCapZero: "$0 Immer nachfragen",
      refundCap15: "Bis $15",
      refundCap30: "Bis $30",
      redlineDamagedDesc:
        "Immer höflich entschuldigen und zuerst 1–2 Fotos vom Schaden anfordern, bevor eine Erstattung zugesagt wird.",
      redlineAngryDesc:
        "Bei Drohung mit 1-Stern-Bewertung oder Streitfall sofort Erstattungszusagen einfrieren und eskalieren.",
      regeneratePrompt: "Aus Regeln neu erzeugen",
      saveAndNext: "Regeln speichern & weiter",
      savingPrompt: "Shop-Regeln werden gespeichert...",
      savePromptError:
        "Speichern auf dem Server fehlgeschlagen; lokaler Entwurf bleibt für den Testlauf erhalten.",
      backStep: "Zurück",
      escalationFlowTitle: "So funktioniert die mobile Eskalation",
      escalationFlowStep1:
        "1. Bei Überschreitung einer Grenze stoppt die KI Zusagen und sendet eine Karte an Feishu / WeChat.",
      escalationFlowStep2:
        "2. Sie antworten kurz auf Chinesisch (z. B. Foto anfordern oder $5-Gutschein anbieten).",
      escalationFlowStep3:
        "3. TK Copilot übersetzt Ihre Anweisung in eine höfliche Antwort in der Käufersprache.",
      connectedChannelsCount: "{{count}} Kanal/Kanäle verbunden",
      noConnectedChannels:
        "Noch kein Feishu-/WeChat-Kanal verbunden — Sie können direkt zum Testlauf springen.",
      openChannelsBtn: "Kanäle öffnen zum Verbinden",
      channelsUnavailableHint:
        "Kanalverbindung ist hier nicht verfügbar; Eskalationen lassen sich direkt in der App bearbeiten.",
      skipToDryRunBtn: "Überspringen — direkt echte Shop-Antworten testen",
      dryRunLoading: "Lade letzte Käufergespräche für sicheren Testlauf...",
      dryRunSourceInbox: "Quelle: Echte Käufer-Chats Ihres Shops (0 Nachrichten gesendet)",
      dryRunSourceProduct:
        "Posteingang leer — 2 realistische Fragen zu Ihrem Produkt \"{{productTitle}}\" erzeugt",
      dryRunSourceDemo: "Quelle: Demo-Shop Beauty-Käufergespräche (3 Verläufe)",
      humanReplyNone: "Noch keine manuelle Antwort",
      aiTranslationLabel: "Chinesische Übersetzung",
      simulatorTitle: "Interaktiver $80-Schadensersatz-Simulator",
      simulatorSubtitle:
        "Testen Sie mit einem Klick, wie die KI eine riskante Forderung stoppt und Ihre Anweisung übersetzt.",
      simulatorBuyerHeader: "Simulierter Risikokäufer · Bestellung #{{orderId}}",
      simulatorBuyerMessageEn:
        "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
      simulatorBuyerMessageZh:
        "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
      escalationCardTitle: "Feishu / WeChat Eskalationskarte",
      escalationCardReason: "Auslöser: $80-Forderung (über Limit) + 1-Stern-Drohung",
      defaultBossInstruction:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction1:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction2:
        "礼貌安抚，先收外箱和破损照片，核实后全额退款无需退货",
      translateBossReplyBtn: "Übersetzte Käufer-Antwort anzeigen",
      translatingBossReply: "Wird höflich übersetzt...",
      launchModeTitle: "Startmodus wählen",
      launchConservativeDesc:
        "Für den Start empfohlen: Die ersten 20 Bestellungen zuerst als Entwurf zur Freigabe.",
      launchAutoDesc:
        "24/7-Automatik für Standardfragen mit striktem Stopp bei Überschreitung der Grenzen.",
      finishLaunchBtn: "Start bestätigen & abschließen",
      closeWizard: "Schließen",
    },
  },
  es: {
    onboardingCs: {
      wizardTitle: "Activa tu atención al cliente IA en 2 minutos",
      wizardSubtitle:
        "Los interruptores del servicio ya están activos. Elige 3 límites y prueba respuestas con pedidos reales.",
      step1Title: "Paso 1: Elige 3 límites para generar las reglas de tu tienda",
      step2Title: "Paso 2: Vincula WeChat / Feishu para aprobaciones móviles (opcional)",
      step3Title: "Paso 3: Simulación segura con pedidos reales (sin enviar al comprador)",
      categoryLabel: "Categoría de la tienda",
      redlineRefundLabel: "Límite de reembolso o compensación menor",
      redlineDamagedLabel: "Reclamos por daño / faltante / error",
      redlineAngryLabel: "Comprador molesto o amenaza de mala reseña",
      generatedPromptLabel: "Reglas generadas de la tienda (editables)",
      bindChannelHint:
        "Escanea para recibir alertas en tu móvil cuando un caso supere tus límites.",
      skipBind: "Omitir por ahora — revisar en la app",
      officialReplyReminder:
        "Consejo: Desactiva la respuesta automática de TikTok Seller Center para evitar respuestas duplicadas.",
      replayTitle: "Comparativa con pedidos reales · Humano vs. IA",
      replaySafeBadge: "Vista previa segura · 0 mensajes enviados",
      buyerOriginalLabel: "Mensaje del comprador",
      humanDelayLabel: "Respuesta humana previa",
      aiReplyLabel: "Borrador IA de TK Copilot ({{seconds}} s)",
      simulateEscalationBtn: "Probar reclamo por daño de $80",
      escalationTriggered: "Límite activado — la IA pausó el pago y lo escaló a tu móvil",
      bossReplyPlaceholder: "Escribe una instrucción rápida (ej. Ofrecer cupón de $10 primero)",
      aiTranslatedDraftLabel: "Borrador cortés traducido por IA",
      launchSafeMode: "Iniciar en modo seguro (revisar primeros 20 borradores)",
      launchAutoMode: "Iniciar en modo automático 24/7 (con bloqueo en límites)",
      bannerTitle: "Configura tu atención IA en 2 min y prueba respuestas reales",
      bannerDescription:
        "Activa la toma de control, define 3 límites de seguridad y prueba la simulación sin riesgo + bloqueo de $80.",
      bannerCta: "Configurar atención IA en 2 min y probar respuestas reales",
      bannerDismiss: "Ocultar",
      demoBadge: "Tienda Demo · {{shopName}}",
      realShopBadge: "Tienda activa · {{shopName}}",
      autoEnableLabel: "Activar atención al cliente IA en esta tienda",
      autoEnableActive: "Servicio activo",
      autoEnableAction: "Activar servicio IA",
      autoEnableWarning:
        "Desactiva la respuesta automática nativa de TikTok Seller Center para no responder dos veces.",
      stepBadge: "Paso {{current}} / 3",
      stepTab1: "1. Categoría y 3 límites",
      stepTab2: "2. Canales de escalado",
      stepTab3: "3. Prueba segura y lanzamiento",
      categories: {
        beauty: "Belleza y cuidado",
        apparel: "Ropa y calzado",
        home: "Hogar y vida",
        electronics: "Electrónica 3C",
        general: "Mercancía general",
      },
      refundCapZero: "$0 Confirmar siempre",
      refundCap15: "Hasta $15",
      refundCap30: "Hasta $30",
      redlineDamagedDesc:
        "Discúlpate siempre con cortesía y pide 1–2 fotos del daño antes de prometer compensaciones.",
      redlineAngryDesc:
        "Congela cualquier reembolso automático y escala de inmediato ante amenazas de 1 estrella o disputa.",
      regeneratePrompt: "Regenerar según límites",
      saveAndNext: "Guardar reglas y continuar",
      savingPrompt: "Guardando reglas de la tienda...",
      savePromptError:
        "No se pudo guardar en el servidor; conservamos tu borrador local para continuar la prueba.",
      backStep: "Atrás",
      escalationFlowTitle: "¿Cómo funciona el escalado al móvil?",
      escalationFlowStep1:
        "1. Si la IA detecta un límite, congela promesas y envía una tarjeta a Feishu / WeChat.",
      escalationFlowStep2:
        "2. Respondes en chino sencillo desde el móvil con tu decisión.",
      escalationFlowStep3:
        "3. TK Copilot traduce tu instrucción en una respuesta cortés en el idioma del comprador.",
      connectedChannelsCount: "{{count}} canal(es) conectado(s)",
      noConnectedChannels:
        "Aún no hay canal de Feishu / WeChat vinculado — puedes omitir y ver la prueba ahora.",
      openChannelsBtn: "Ir a Canales para vincular Feishu / WeChat",
      channelsUnavailableHint:
        "La vinculación de canales no está disponible aquí; revisa escalados en la pestaña Escalados.",
      skipToDryRunBtn: "Omitir — ver respuestas reales de la tienda ahora",
      dryRunLoading: "Cargando conversaciones recientes y generando prueba segura...",
      dryRunSourceInbox: "Fuente: Conversaciones reales recientes de tu tienda (0 envíos)",
      dryRunSourceProduct:
        "Bandeja vacía — generamos 2 preguntas realistas basadas en \"{{productTitle}}\"",
      dryRunSourceDemo: "Fuente: Conversaciones reales de belleza de la tienda Demo (3 hilos)",
      humanReplyNone: "Sin respuesta humana aún",
      aiTranslationLabel: "Traducción al chino",
      simulatorTitle: "Simulador interactivo de reclamo de $80",
      simulatorSubtitle:
        "Haz clic para ver cómo la IA frena un riesgo alto y traduce tu instrucción.",
      simulatorBuyerHeader: "Comprador simulado de alto riesgo · Pedido #{{orderId}}",
      simulatorBuyerMessageEn:
        "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
      simulatorBuyerMessageZh:
        "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
      escalationCardTitle: "Tarjeta de escalado Feishu / WeChat",
      escalationCardReason: "Motivo: Reclamo de $80 (supera el límite) + amenaza de 1 estrella",
      defaultBossInstruction:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction1:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction2:
        "礼貌安抚，先收外箱和破损照片，核实后全额退款无需退货",
      translateBossReplyBtn: "Ver respuesta final traducida por IA",
      translatingBossReply: "Traduciendo al idioma del comprador...",
      launchModeTitle: "Elige el modo de lanzamiento",
      launchConservativeDesc:
        "Recomendado al inicio: la IA redacta los primeros 20 pedidos para tu confirmación.",
      launchAutoDesc:
        "Atención automática 24/7 en consultas habituales, con bloqueo estricto en límites.",
      finishLaunchBtn: "Confirmar lanzamiento y finalizar",
      closeWizard: "Cerrar",
    },
  },
  fr: {
    onboardingCs: {
      wizardTitle: "Activez votre service client IA en 2 minutes",
      wizardSubtitle:
        "Les réglages de prise en charge sont activés automatiquement. Définissez 3 garde-fous et testez sur vos commandes.",
      step1Title: "Étape 1 : 3 garde-fous pour générer vos règles boutique",
      step2Title: "Étape 2 : Lier WeChat / Feishu pour valider sur mobile (optionnel)",
      step3Title: "Étape 3 : Simulation sans risque sur vraies commandes (zéro envoi)",
      categoryLabel: "Catégorie de boutique",
      redlineRefundLabel: "Seuil de remboursement ou geste commercial",
      redlineDamagedLabel: "Article abîmé / manquant / erreur de colis",
      redlineAngryLabel: "Client mécontent ou menace d’avis négatif",
      generatedPromptLabel: "Règles de boutique générées (modifiables)",
      bindChannelHint:
        "Scannez pour recevoir une alerte mobile dès qu’une demande dépasse vos limites.",
      skipBind: "Passer — gérer dans l’application",
      officialReplyReminder:
        "Astuce : Désactivez la réponse automatique native de TikTok pour éviter les doublons.",
      replayTitle: "Simulation sur commandes réelles · Humain vs IA",
      replaySafeBadge: "Aperçu sûr · aucun message envoyé aux acheteurs",
      buyerOriginalLabel: "Message de l’acheteur",
      humanDelayLabel: "Réponse humaine précédente",
      aiReplyLabel: "Brouillon IA TK Copilot ({{seconds}} s)",
      simulateEscalationBtn: "Tester une réclamation dommage de 80 $",
      escalationTriggered: "Garde-fou déclenché — l’IA a bloqué et alerté votre téléphone",
      bossReplyPlaceholder: "Saisissez une consigne (ex. Proposer un bon de 10 $ d’abord)",
      aiTranslatedDraftLabel: "Réponse polie traduite par l’IA",
      launchSafeMode: "Démarrer en mode prudent (valider les 20 premiers brouillons)",
      launchAutoMode: "Démarrer en mode automatique 24/7 (garde-fous actifs)",
      bannerTitle: "Configurez le service client IA en 2 min et testez vos réponses",
      bannerDescription:
        "Activez la prise en charge, définissez 3 garde-fous et lancez une simulation sans envoi réel.",
      bannerCta: "Configurer en 2 min et tester sur vraies commandes",
      bannerDismiss: "Masquer",
      demoBadge: "Boutique Démo · {{shopName}}",
      realShopBadge: "Boutique active · {{shopName}}",
      autoEnableLabel: "Activer le service client IA pour cette boutique",
      autoEnableActive: "Service actif",
      autoEnableAction: "Activer le service IA",
      autoEnableWarning:
        "Désactivez la réponse automatique native de TikTok Seller Center pour éviter les réponses en double.",
      stepBadge: "Étape {{current}} / 3",
      stepTab1: "1. Catégorie et 3 garde-fous",
      stepTab2: "2. Canaux d’escalade",
      stepTab3: "3. Simulation et mise en ligne",
      categories: {
        beauty: "Beauté & Soins",
        apparel: "Mode & Chaussures",
        home: "Maison & Quotidien",
        electronics: "Électronique 3C",
        general: "Boutique générale",
      },
      refundCapZero: "$0 Toujours confirmer",
      refundCap15: "Jusqu’à 15 $",
      refundCap30: "Jusqu’à 30 $",
      redlineDamagedDesc:
        "Présenter des excuses polies et demander 1 à 2 photos avant toute promesse de remboursement.",
      redlineAngryDesc:
        "Geler immédiatement tout geste automatique et escalader si l’acheteur menace d’un avis 1 étoile.",
      regeneratePrompt: "Régénérer depuis les règles",
      saveAndNext: "Enregistrer et continuer",
      savingPrompt: "Enregistrement des règles...",
      savePromptError:
        "Enregistrement serveur impossible pour le moment ; votre brouillon local reste actif pour le test.",
      backStep: "Retour",
      escalationFlowTitle: "Fonctionnement de la validation mobile",
      escalationFlowStep1:
        "1. Dès qu’un garde-fou est atteint, l’IA bloque la promesse et envoie une carte sur Feishu / WeChat.",
      escalationFlowStep2:
        "2. Vous répondez simplement en chinois depuis votre téléphone.",
      escalationFlowStep3:
        "3. TK Copilot traduit votre consigne en une réponse polie adaptée à l’acheteur.",
      connectedChannelsCount: "{{count}} canal/canaux connecté(s)",
      noConnectedChannels:
        "Aucun canal Feishu / WeChat lié — vous pouvez passer directement à la simulation.",
      openChannelsBtn: "Ouvrir Canaux pour lier Feishu / WeChat",
      channelsUnavailableHint:
        "La liaison de canaux n’est pas disponible sur cet hôte ; gérez les escalades dans l’application.",
      skipToDryRunBtn: "Passer — voir la simulation sur commandes réelles",
      dryRunLoading: "Chargement des échanges récents et préparation de la simulation...",
      dryRunSourceInbox: "Source : Conversations réelles de votre boutique (0 envoi)",
      dryRunSourceProduct:
        "Boîte vide — 2 questions réalistes générées pour le produit « {{productTitle}} »",
      dryRunSourceDemo: "Source : Fils beauté réalistes de la boutique Démo (3 échanges)",
      humanReplyNone: "Pas encore de réponse humaine",
      aiTranslationLabel: "Traduction chinoise",
      simulatorTitle: "Simulateur interactif de réclamation à 80 $",
      simulatorSubtitle:
        "Testez en un clic le blocage automatique et la traduction de votre consigne.",
      simulatorBuyerHeader: "Acheteur à risque simulé · Commande #{{orderId}}",
      simulatorBuyerMessageEn:
        "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
      simulatorBuyerMessageZh:
        "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
      escalationCardTitle: "Carte d’escalade Feishu / WeChat",
      escalationCardReason: "Déclencheur : demande de 80 $ (hors seuil) + menace d’avis 1 étoile",
      defaultBossInstruction:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction1:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction2:
        "礼貌安抚，先收外箱和破损照片，核实后全额退款无需退货",
      translateBossReplyBtn: "Voir la réponse finale traduite par l’IA",
      translatingBossReply: "Traduction en cours...",
      launchModeTitle: "Choisir le mode de mise en ligne",
      launchConservativeDesc:
        "Recommandé au départ : l’IA prépare les 20 premières commandes pour validation manuelle.",
      launchAutoDesc:
        "Réponses automatiques 24/7 pour les questions courantes, avec blocage strict sur les garde-fous.",
      finishLaunchBtn: "Confirmer et terminer l’assistant",
      closeWizard: "Fermer",
    },
  },
  id: {
    onboardingCs: {
      wizardTitle: "Aktifkan Layanan Pelanggan AI dalam 2 Menit",
      wizardSubtitle:
        "Pengaturan CS toko diaktifkan otomatis. Pilih 3 batas aman dan lihat pratinjau balasan pesanan asli.",
      step1Title: "Langkah 1: Pilih 3 batas untuk membuat aturan toko otomatis",
      step2Title: "Langkah 2: Tautkan WeChat / Feishu untuk eskalasi ponsel (opsional)",
      step3Title: "Langkah 3: Uji coba aman pesanan asli (tidak dikirim ke pembeli)",
      categoryLabel: "Kategori toko",
      redlineRefundLabel: "Batas wewenang pengembalian dana kecil",
      redlineDamagedLabel: "Klaim barang rusak / kurang / salah kirim",
      redlineAngryLabel: "Pembeli marah atau ancaman ulasan buruk",
      generatedPromptLabel: "Aturan toko yang dibuat AI (bisa diedit)",
      bindChannelHint:
        "Pindai untuk menerima notifikasi langsung di ponsel saat kasus melewati batas aman.",
      skipBind: "Lewati dulu — tinjau di aplikasi",
      officialReplyReminder:
        "Tips: Matikan balasan otomatis bawaan TikTok Seller Center agar dua bot tidak saling membalas.",
      replayTitle: "Uji Pesanan Asli · Manusia vs AI",
      replaySafeBadge: "Pratinjau aman · 0 pesan dikirim ke pembeli",
      buyerOriginalLabel: "Pesan pembeli",
      humanDelayLabel: "Balasan manual sebelumnya",
      aiReplyLabel: "Draf AI TK Copilot ({{seconds}} dtk)",
      simulateEscalationBtn: "Uji Eskalasi Klaim Rusak $80",
      escalationTriggered: "Batas terpicu — AI menahan janji dana & mengirim ke ponsel Anda",
      bossReplyPlaceholder: "Ketik instruksi singkat (mis. Tawarkan kupon $10 dulu)",
      aiTranslatedDraftLabel: "Draf balasan sopan terjemahan AI",
      launchSafeMode: "Mulai Mode Aman (Tinjau draf 20 pesanan pertama)",
      launchAutoMode: "Mulai Mode Otomatis Penuh (24/7 dalam batas aman)",
      bannerTitle: "Siapkan CS AI dalam 2 menit & lihat uji coba balasan pesanan asli",
      bannerDescription:
        "Aktifkan CS toko otomatis, pilih 3 batas aman, dan jalankan pratinjau aman + simulasi blokir $80.",
      bannerCta: "Siapkan CS AI 2 menit & uji coba pesanan asli",
      bannerDismiss: "Tutup",
      demoBadge: "Toko Demo · {{shopName}}",
      realShopBadge: "Toko Aktif · {{shopName}}",
      autoEnableLabel: "Aktifkan CS AI & pengambilalihan otomatis untuk toko ini",
      autoEnableActive: "CS Aktif",
      autoEnableAction: "Aktifkan CS AI",
      autoEnableWarning:
        "Pastikan balasan otomatis bawaan TikTok Seller Center dimatikan agar tidak membalas ganda.",
      stepBadge: "Langkah {{current}} / 3",
      stepTab1: "1. Kategori & 3 Batas",
      stepTab2: "2. Kanal Eskalasi",
      stepTab3: "3. Uji Aman & Aktifkan",
      categories: {
        beauty: "Kecantikan & Perawatan",
        apparel: "Busana & Sepatu",
        home: "Rumah Tangga",
        electronics: "Elektronik 3C",
        general: "Barang Umum",
      },
      refundCapZero: "$0 Selalu konfirmasi saya",
      refundCap15: "Maksimal $15",
      refundCap30: "Maksimal $30",
      redlineDamagedDesc:
        "Selalu minta maaf dengan sopan dan minta 1–2 foto barang rusak sebelum menjanjikan kompensasi.",
      redlineAngryDesc:
        "Bekukan janji pengembalian dana seketika dan eskalasikan jika pembeli mengancam ulasan 1 bintang.",
      regeneratePrompt: "Buat ulang dari batas terpilih",
      saveAndNext: "Simpan Aturan & Lanjut",
      savingPrompt: "Menyimpan aturan toko...",
      savePromptError:
        "Gagal menyimpan ke server saat ini; draf lokal tetap disimpan agar Anda bisa lanjut pratinjau.",
      backStep: "Kembali",
      escalationFlowTitle: "Cara kerja eskalasi batas aman ke ponsel",
      escalationFlowStep1:
        "1. Saat AI menyentuh batas, janji dana dibekukan dan kartu eskalasi dikirim ke Feishu / WeChat.",
      escalationFlowStep2:
        "2. Anda membalas dengan instruksi singkat bahasa Mandarin di ponsel.",
      escalationFlowStep3:
        "3. TK Copilot menerjemahkan arahan Anda menjadi balasan sopan dalam bahasa pembeli.",
      connectedChannelsCount: "{{count}} kanal pesan terhubung",
      noConnectedChannels:
        "Belum ada kanal Feishu / WeChat terhubung — lewati dulu untuk langsung melihat uji coba.",
      openChannelsBtn: "Buka Kanal untuk Tautkan Feishu / WeChat",
      channelsUnavailableHint:
        "Penautan kanal tidak tersedia di host ini; tinjau eskalasi langsung di tab Eskalasi.",
      skipToDryRunBtn: "Lewati dulu — lihat pratinjau balasan toko asli",
      dryRunLoading: "Memuat percakapan pembeli terbaru dan menyiapkan uji coba aman...",
      dryRunSourceInbox: "Sumber: Percakapan pembeli asli toko Anda (0 pesan terkirim)",
      dryRunSourceProduct:
        "Kotak masuk kosong — 2 pertanyaan pembeli realistis dibuat dari \"{{productTitle}}\"",
      dryRunSourceDemo: "Sumber: Percakapan pembeli kecantikan Toko Demo (3 percakapan)",
      humanReplyNone: "Belum ada balasan manusia",
      aiTranslationLabel: "Terjemahan Mandarin",
      simulatorTitle: "Simulator Interaktif Klaim Kerusakan $80",
      simulatorSubtitle:
        "Klik untuk melihat bagaimana AI menahan klaim berisiko tinggi dan menerjemahkan instruksi Anda.",
      simulatorBuyerHeader: "Simulasi pembeli berisiko tinggi · Pesanan #{{orderId}}",
      simulatorBuyerMessageEn:
        "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
      simulatorBuyerMessageZh:
        "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
      escalationCardTitle: "Kartu Eskalasi Feishu / WeChat",
      escalationCardReason: "Pemicu: Klaim $80 (melebihi batas) + ancaman ulasan 1 bintang",
      defaultBossInstruction:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction1:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction2:
        "礼貌安抚，先收外箱和破损照片，核实后全额退款无需退货",
      translateBossReplyBtn: "Lihat Balasan Akhir Terjemahan AI",
      translatingBossReply: "Menerjemahkan ke bahasa pembeli...",
      launchModeTitle: "Pilih mode peluncuran",
      launchConservativeDesc:
        "Disarankan hari pertama: AI membuat draf 20 pesanan pertama untuk Anda konfirmasi.",
      launchAutoDesc:
        "Balasan otomatis 24/7 untuk tanya jawab rutin sambil tetap memblokir kasus batas merah.",
      finishLaunchBtn: "Konfirmasi & Selesaikan Panduan",
      closeWizard: "Tutup",
    },
  },
  it: {
    onboardingCs: {
      wizardTitle: "Metti online l’Assistenza Clienti IA in 2 minuti",
      wizardSubtitle:
        "Gli interruttori del negozio sono attivi automaticamente. Scegli 3 limiti e prova le risposte su ordini reali.",
      step1Title: "Passo 1: Scegli 3 limiti per generare le regole del negozio",
      step2Title: "Passo 2: Collega WeChat / Feishu per decisioni da mobile (opzionale)",
      step3Title: "Passo 3: Simulazione sicura su ordini reali (nessun invio)",
      categoryLabel: "Categoria negozio",
      redlineRefundLabel: "Soglia per piccoli rimborsi o compensazioni",
      redlineDamagedLabel: "Articolo danneggiato / mancante / errato",
      redlineAngryLabel: "Cliente irritato o minaccia di recensione negativa",
      generatedPromptLabel: "Regole negozio generate (modificabili)",
      bindChannelHint:
        "Scansiona per ricevere un avviso immediato sul telefono quando un caso supera i limiti.",
      skipBind: "Salta per ora — gestisci nell’app",
      officialReplyReminder:
        "Suggerimento: disattiva la risposta automatica di TikTok Seller Center per evitare doppie risposte.",
      replayTitle: "Confronto su ordini reali · Umano vs IA",
      replaySafeBadge: "Anteprima sicura · 0 messaggi inviati ai clienti",
      buyerOriginalLabel: "Messaggio dell’acquirente",
      humanDelayLabel: "Risposta umana precedente",
      aiReplyLabel: "Bozza IA TK Copilot ({{seconds}} s)",
      simulateEscalationBtn: "Simula reclamo danno da $80",
      escalationTriggered: "Limite attivato — l’IA ha sospeso l’importo e avvisato il telefono",
      bossReplyPlaceholder: "Scrivi un’istruzione breve (es. Offri prima un buono da $10)",
      aiTranslatedDraftLabel: "Bozza cortese tradotta dall’IA",
      launchSafeMode: "Avvia in modalità prudente (rivedi le prime 20 bozze)",
      launchAutoMode: "Avvia in modalità automatica 24/7 (con blocco sui limiti)",
      bannerTitle: "Configura l’Assistenza IA in 2 minuti e prova su ordini reali",
      bannerDescription:
        "Attiva il servizio clienti, imposta 3 limiti di sicurezza e verifica la simulazione sicura + blocco da $80.",
      bannerCta: "Configura l’IA in 2 minuti e prova su ordini reali",
      bannerDismiss: "Nascondi",
      demoBadge: "Negozio Demo · {{shopName}}",
      realShopBadge: "Negozio attivo · {{shopName}}",
      autoEnableLabel: "Attiva Assistenza Clienti IA per questo negozio",
      autoEnableActive: "Assistenza attiva",
      autoEnableAction: "Attiva Assistenza IA",
      autoEnableWarning:
        "Disattiva la risposta automatica di TikTok Seller Center per evitare risposte duplicate agli acquirenti.",
      stepBadge: "Passo {{current}} / 3",
      stepTab1: "1. Categoria e 3 limiti",
      stepTab2: "2. Canali di escalation",
      stepTab3: "3. Test sicuro e avvio",
      categories: {
        beauty: "Bellezza e Cura",
        apparel: "Moda e Calzature",
        home: "Casa e Living",
        electronics: "Elettronica 3C",
        general: "Merci generali",
      },
      refundCapZero: "$0 Conferma sempre",
      refundCap15: "Fino a $15",
      refundCap30: "Fino a $30",
      redlineDamagedDesc:
        "Scusati sempre con cortesia e richiedi 1–2 foto del danno prima di promettere rimborsi.",
      redlineAngryDesc:
        "Blocca subito qualsiasi rimborso automatico ed escala su Feishu/WeChat in caso di minaccia 1 stella.",
      regeneratePrompt: "Rigenera dalle regole",
      saveAndNext: "Salva regole e continua",
      savingPrompt: "Salvataggio regole negozio...",
      savePromptError:
        "Impossibile salvare sul server ora; bozza locale conservata per continuare la simulazione.",
      backStep: "Indietro",
      escalationFlowTitle: "Come funziona l’escalation su mobile",
      escalationFlowStep1:
        "1. Quando l’IA tocca un limite, blocca le promesse e invia una scheda a Feishu / WeChat.",
      escalationFlowStep2:
        "2. Rispondi in cinese semplice dal telefono con la tua istruzione.",
      escalationFlowStep3:
        "3. TK Copilot traduce la tua decisione in una risposta cortese nella lingua dell’acquirente.",
      connectedChannelsCount: "{{count}} canale/i collegato/i",
      noConnectedChannels:
        "Nessun canale Feishu / WeChat collegato — puoi saltare e vedere subito l’anteprima.",
      openChannelsBtn: "Apri Canali per collegare Feishu / WeChat",
      channelsUnavailableHint:
        "Il collegamento canali non è disponibile su questo host; gestisci le escalation nell’app.",
      skipToDryRunBtn: "Salta — guarda subito la simulazione sugli ordini",
      dryRunLoading: "Caricamento conversazioni recenti e preparazione simulazione sicura...",
      dryRunSourceInbox: "Fonte: Conversazioni reali del tuo negozio (0 invii)",
      dryRunSourceProduct:
        "Posta vuota — create 2 domande realistiche dal prodotto «{{productTitle}}»",
      dryRunSourceDemo: "Fonte: Conversazioni beauty realistiche del Negozio Demo (3 thread)",
      humanReplyNone: "Nessuna risposta umana ancora",
      aiTranslationLabel: "Traduzione in cinese",
      simulatorTitle: "Simulatore interattivo reclamo da $80",
      simulatorSubtitle:
        "Verifica con un clic come l’IA ferma un reclamo ad alto rischio e traduce la tua istruzione.",
      simulatorBuyerHeader: "Acquirente simulato ad alto rischio · Ordine #{{orderId}}",
      simulatorBuyerMessageEn:
        "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
      simulatorBuyerMessageZh:
        "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
      escalationCardTitle: "Scheda Escalation Feishu / WeChat",
      escalationCardReason: "Motivo: richiesta di $80 (oltre il limite) + minaccia 1 stella",
      defaultBossInstruction:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction1:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction2:
        "礼貌安抚，先收外箱和破损照片，核实后全额退款无需退货",
      translateBossReplyBtn: "Mostra risposta finale tradotta dall’IA",
      translatingBossReply: "Traduzione nella lingua dell’acquirente...",
      launchModeTitle: "Scegli la modalità di avvio",
      launchConservativeDesc:
        "Consigliata all’inizio: l’IA prepara le bozze dei primi 20 ordini per tua conferma.",
      launchAutoDesc:
        "Risposta automatica 24/7 per richieste standard con blocco rigoroso sui limiti.",
      finishLaunchBtn: "Conferma avvio e completa",
      closeWizard: "Chiudi",
    },
  },
  th: {
    onboardingCs: {
      wizardTitle: "เปิดใช้งาน AI ตอบลูกค้าใน 2 นาที",
      wizardSubtitle:
        "ระบบเปิดสวิตช์ตอบแชทและรับเรื่องอัตโนมัติให้แล้ว เลือกกติกา 3 ข้อเพื่อดูผลตอบออเดอร์จริงทันที",
      step1Title: "ขั้นที่ 1: เลือกเส้นแดง 3 ข้อเพื่อสร้างกติการ้านค้าอัตโนมัติ",
      step2Title: "ขั้นที่ 2: สแกนเชื่อม WeChat / Feishu เพื่อตัดสินใจผ่านมือถือ (ไม่บังคับ)",
      step3Title: "ขั้นที่ 3: ทดสอบกับออเดอร์จริงแบบปลอดภัย (ไม่ส่งถึงผู้ซื้อจริง)",
      categoryLabel: "หมวดหมู่ร้านค้า",
      redlineRefundLabel: "วงเงินคืนเงิน/ชดเชยขนาดเล็กที่ AI ตัดสินใจเองได้",
      redlineDamagedLabel: "ผู้ซื้อแจ้งสินค้าเสียหาย / ขาด / ผิดรายการ",
      redlineAngryLabel: "ผู้ซื้อไม่พอใจมากหรือขู่ให้รีวิวแง่ลบ",
      generatedPromptLabel: "กติการ้านค้าที่สร้างให้ (แก้ไขได้)",
      bindChannelHint: "สแกนเพื่อรับแจ้งเตือนเข้ามือถือทันทีเมื่อมีเคสเกินเส้นแดง",
      skipBind: "ข้ามไปก่อน — จัดการในแอปหรือเว็บ",
      officialReplyReminder:
        "คำแนะนำ: ปิดข้อความตอบกลับอัตโนมัติของ TikTok Seller Center เพื่อไม่ให้บอทตอบซ้อนกัน",
      replayTitle: "เปรียบเทียบออเดอร์จริง · แอดมิน vs AI",
      replaySafeBadge: "ตัวอย่างปลอดภัย · ไม่ส่งข้อความหาผู้ซื้อ",
      buyerOriginalLabel: "ข้อความผู้ซื้อ",
      humanDelayLabel: "การตอบของคนก่อนหน้า",
      aiReplyLabel: "ร่างคำตอบ AI จาก TK Copilot ({{seconds}} วินาที)",
      simulateEscalationBtn: "ลองจำลองผู้ซื้อเคลมสินค้าเสียหาย $80",
      escalationTriggered: "เข้าเงื่อนไขเส้นแดง — AI หยุดรับปากยอดเงินและส่งเข้ามือถือคุณแล้ว",
      bossReplyPlaceholder: "พิมพ์คำสั่งสั้นๆ (เช่น เสนอคูปอง $10 ก่อน หากไม่ยอมค่อยให้คืนสินค้า)",
      aiTranslatedDraftLabel: "ร่างคำตอบสุภาพที่ AI แปลให้",
      launchSafeMode: "เริ่มแบบโหมดปลอดภัย (ตรวจร่าง 20 ออเดอร์แรกก่อนส่ง)",
      launchAutoMode: "เริ่มแบบอัตโนมัติ 24 ชม. (กั้นเคสเกินเส้นแดงทุกครั้ง)",
      bannerTitle: "ตั้งค่า AI ตอบลูกค้าใน 2 นาที พร้อมดูตัวอย่างตอบออเดอร์จริงทันที",
      bannerDescription:
        "เปิดรับเรื่องอัตโนมัติ ตั้งเส้นแดง 3 ข้อ และทดสอบจำลองการตอบ + กั้นเคส $80 แบบไม่ส่งข้อความจริง",
      bannerCta: "ตั้งค่า AI ตอบลูกค้าใน 2 นาที & ดูตัวอย่างตอบจริง",
      bannerDismiss: "ซ่อน",
      demoBadge: "ร้านสาธิต · {{shopName}}",
      realShopBadge: "ร้านที่ใช้งาน · {{shopName}}",
      autoEnableLabel: "เปิดใช้ AI ตอบลูกค้าและรับเรื่องอัตโนมัติสำหรับร้านนี้",
      autoEnableActive: "เปิดใช้งานแล้ว",
      autoEnableAction: "เปิดใช้ AI ตอบลูกค้า",
      autoEnableWarning:
        "โปรดปิดข้อความตอบกลับอัตโนมัติของ TikTok Seller Center เพื่อป้องกันการตอบซ้ำซ้อน",
      stepBadge: "ขั้นที่ {{current}} / 3",
      stepTab1: "1. หมวดหมู่และเส้นแดง 3 ข้อ",
      stepTab2: "2. ช่องทางแจ้งเตือนมือถือ",
      stepTab3: "3. ทดสอบและเปิดใช้งาน",
      categories: {
        beauty: "ความงามและสกินแคร์",
        apparel: "เสื้อผ้าและรองเท้า",
        home: "ของใช้ในบ้าน",
        electronics: "อิเล็กทรอนิกส์ 3C",
        general: "สินค้าทั่วไป",
      },
      refundCapZero: "$0 ถามฉันทุกเคส",
      refundCap15: "ไม่เกิน $15",
      refundCap30: "ไม่เกิน $30",
      redlineDamagedDesc:
        "ขออภัยอย่างสุภาพและขอรูปถ่าย 1–2 รูปก่อนทุกครั้ง โดยยังไม่รับปากเรื่องเงินชดเชย",
      redlineAngryDesc:
        "หยุดคำสัญญาคืนเงินอัตโนมัติทันทีและส่งต่อเข้า Feishu/WeChat เมื่อผู้ซื้อขู่ให้รีวิว 1 ดาว",
      regeneratePrompt: "สร้างใหม่ตามเส้นแดงที่เลือก",
      saveAndNext: "บันทึกกติกาและไปต่อ",
      savingPrompt: "กำลังบันทึกกติการ้านค้า...",
      savePromptError:
        "ยังไม่สามารถบันทึกไปยังเซิร์ฟเวอร์ได้ในขณะนี้ เก็บร่างไว้ในเครื่องเพื่อให้ทดสอบต่อได้",
      backStep: "ย้อนกลับ",
      escalationFlowTitle: "ระบบส่งต่อเข้ามือถือทำงานอย่างไร?",
      escalationFlowStep1:
        "1. เมื่อ AI เจอเคสเกินเส้นแดง จะหยุดรับปากยอดเงินและส่งการ์ดแจ้งเตือนไปที่ Feishu / WeChat",
      escalationFlowStep2:
        "2. คุณตอบกลับเป็นภาษาจีนสั้นๆ จากมือถือตามคำสั่งที่ต้องการ",
      escalationFlowStep3:
        "3. TK Copilot แปลคำสั่งของคุณเป็นคำตอบภาษาผู้ซื้อที่สุภาพพร้อมส่ง",
      connectedChannelsCount: "เชื่อมต่อช่องทางแล้ว {{count}} ช่องทาง",
      noConnectedChannels:
        "ยังไม่ได้เชื่อม Feishu / WeChat — สามารถข้ามเพื่อดูตัวอย่างตอบจริงได้ทันที",
      openChannelsBtn: "ไปที่หน้าช่องทางเพื่อเชื่อม Feishu / WeChat",
      channelsUnavailableHint:
        "ไม่สามารถเปิดหน้าช่องทางในโฮสต์นี้ได้ คุณสามารถจัดการเคสส่งต่อในแอปได้โดยตรง",
      skipToDryRunBtn: "ข้ามไปก่อน — ดูผลตอบออเดอร์จริงทันที",
      dryRunLoading: "กำลังดึงแชทผู้ซื้อล่าสุดและสร้างตัวอย่างทดสอบแบบปลอดภัย...",
      dryRunSourceInbox: "แหล่งข้อมูล: แชทผู้ซื้อจริงในร้านของคุณ (ไม่ส่งข้อความจริง)",
      dryRunSourceProduct:
        "กล่องแชทยังว่าง — จำลองคำถามผู้ซื้อ 2 ข้อจากสินค้า \"{{productTitle}}\"",
      dryRunSourceDemo: "แหล่งข้อมูล: แชทผู้ซื้อสายความงามในร้านสาธิต (3 รายการ)",
      humanReplyNone: "ยังไม่มีแอดมินตอบ",
      aiTranslationLabel: "คำแปลภาษาจีน",
      simulatorTitle: "จำลองการกั้นเคสเคลมเสียหาย $80",
      simulatorSubtitle:
        "กดปุ่มเดียวเพื่อดูว่า AI หยุดเคสเสี่ยงสูงและแปลคำสั่งภาษาจีนของคุณอย่างไร",
      simulatorBuyerHeader: "จำลองผู้ซื้อความเสี่ยงสูง · ออเดอร์ #{{orderId}}",
      simulatorBuyerMessageEn:
        "My package arrived crushed and the product leaked everywhere! Refund me $80 right now or I am leaving a 1-star review and reporting your store!",
      simulatorBuyerMessageZh:
        "我的包裹压扁了，里面的产品漏得到处都是！立刻退我 $80，不然我马上给 1 星差评并投诉你们店铺！",
      escalationCardTitle: "การ์ดส่งต่อ Feishu / WeChat",
      escalationCardReason: "สาเหตุ: เคลม $80 (เกินวงเงินอัตโนมัติ) + ขู่ให้ 1 ดาว",
      defaultBossInstruction:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction1:
        "先道歉，让他拍张破损照，核实后补发新品再送 $5 优惠券",
      presetInstruction2:
        "礼貌安抚，先收外箱和破损照片，核实后全额退款无需退货",
      translateBossReplyBtn: "ดูคำตอบสุดท้ายที่ AI แปลให้ผู้ซื้อ",
      translatingBossReply: "กำลังแปลเป็นภาษาผู้ซื้ออย่างสุภาพ...",
      launchModeTitle: "เลือกโหมดการเปิดใช้งาน",
      launchConservativeDesc:
        "แนะนำสำหรับวันแรก: ให้ AI ร่างคำตอบ 20 ออเดอร์แรกให้คุณกดยืนยันก่อนส่ง",
      launchAutoDesc:
        "ตอบอัตโนมัติ 24 ชม. สำหรับคำถามทั่วไป และกั้นเคสเกินเส้นแดงทุกครั้ง",
      finishLaunchBtn: "ยืนยันเปิดใช้งานและเสร็จสิ้น",
      closeWizard: "ปิด",
    },
  },
};
