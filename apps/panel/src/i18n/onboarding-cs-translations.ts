import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingCs: {
    wizardTitle: "Set Up AI Customer Service (4 Steps)",
    wizardSubtitle:
      "Finish in 4 quick steps: check AI capabilities → set store rules → choose human alerts → review & turn on.",
    demoBadge: "No Real Store Connected",
    realShopBadge: "Store · {{shopName}}",
    stepBadge: "Step {{current}} / 4",
    stepTab1: "1. What AI can do",
    stepTab2: "2. Store Rules",
    stepTab3: "3. Human Alerts",
    stepTab4: "4. Review & Turn On",
    closeWizard: "Close",
    backStep: "Back",
    nextStep: "Next",

    // No real shop / demo state
    noRealShopTitle: "No real TikTok Shop connected yet",
    noRealShopDesc:
      "Connect a real store first to save store rules, set up alerts, and turn on live AI Customer Service.",
    connectRealShopBtn: "Connect Real Store",

    // Step 1: Device
    step1Title: "Step 1: Choose store & confirm what AI can do",
    selectShopLabel: "Store",
    deviceSectionTitle: "Computer for background replies",
    deviceSectionHint:
      "When using the desktop app, AI Customer Service runs on the bound computer to reply automatically.",
    deviceBoundThis: "Bound to this computer",
    deviceBoundOther: "Bound to another computer",
    deviceUnbound: "Not bound yet",
    deviceBindBtn: "Bind This Computer",
    deviceUnbindBtn: "Unbind",
    deviceSwitchBtn: "Switch to This Computer",
    deviceConflictTitle: "Switch AI Customer Service to this computer?",
    deviceConflictDesc:
      "This store is currently bound to another computer. Switching will stop automatic handling on the previous device.",
    deviceConflictConfirm: "Confirm Switch",
    deviceConflictCancel: "Cancel",
    deviceBridgeUnavailable:
      "You can finish setup right here. Open the desktop app later for background auto-replies.",
    deviceIdLoading: "Detecting this computer's device ID...",
    step1NextBtn: "Next: Set Store Rules",

    // Step 2: Rules & Redlines + CsRuleTemplateBuilder
    step2Title: "Step 2: Set customer service & refund rules",
    ruleBuilderTitle: "Quick Rule Helper",
    ruleBuilderSubtitle:
      "Pick your store category and a few reply rules. They are written into the AI's instructions below; the AI follows them when it replies, but the system does not enforce any limit.",
    ruleBuilderExpand: "Open Rule Helper",
    ruleBuilderCollapse: "Hide Rule Helper",
    applyRuleTemplate: "Apply Template to Rules",
    categoryLabel: "Store category",
    categories: {
      beauty: "Beauty & Skincare",
      apparel: "Apparel & Footwear",
      home: "Home & Living",
      electronics: "3C & Electronics",
      general: "General Merchandise",
    },
    redlineRefundLabel: "Refund / compensation the AI may offer on its own",
    refundCapZero: "$0 Always confirm with me",
    refundCap15: "Up to $15",
    refundCap30: "Up to $30",
    redlineDamagedLabel: "Damaged / missing / wrong item claims",
    redlineDamagedDesc:
      "Always apologize politely and ask for 1–2 photos of the damaged/wrong item before promising any payout.",
    redlineAngryLabel: "Angry buyer or bad-review threat",
    redlineAngryDesc:
      "Tell the AI to stop promising any refund or compensation and to notify you on Feishu/WeChat when a buyer threatens a 1-star review or dispute.",
    ruleSummaryTitle: "Rules written into the AI's instructions",
    ruleSummaryRefund: "Compensation the AI may offer on its own: {{value}}",
    ruleSummaryDamagedOn:
      "Damaged / wrong item: the AI politely asks for 1–2 photos before promising payout",
    ruleSummaryDamagedOff: "Damaged / wrong item: Handle via standard store after-sales workflow",
    ruleSummaryAngryOn:
      "Bad-review / dispute threat: the AI stops promising refunds and hands over to a person",
    ruleSummaryAngryOff: "Bad-review / dispute threat: De-escalate politely and hand over when needed",
    regeneratePrompt: "Regenerate from selected rules",
    generatedPromptLabel: "Store customer service rules (saved to this shop)",
    promptPlaceholder: "Enter or edit your store's customer service rules, redlines, and tone...",
    promptCharCount: "{{count}} / {{max}}",
    officialReplyReminder:
      "Tip: Turn off TikTok Seller Center's built-in auto-reply so two bots never reply simultaneously.",
    saveAndNext: "Save Rules & Next",
    savingPrompt: "Saving rules...",
    savePromptError: "Failed to save store rules. Please check your connection and try again.",
    promptEmptyWarning: "Please generate or enter store rules before saving.",

    // Step 3: Escalation Routing
    step3Title: "Step 3: Choose who to notify for special cases",
    escalationFlowTitle: "How redline escalation works",
    escalationFlowStep1:
      "1. When AI hits a redline, it pauses payout promises and sends an escalation alert to your chosen channel.",
    escalationFlowStep2:
      "2. You review the order context and reply with your decision in plain language.",
    escalationFlowStep3:
      "3. AI delivers a polite native-language reply to the buyer based on your instruction.",
    escalationChannelLabel: "Notification channel",
    escalationRecipientLabel: "Recipient",
    escalationHint:
      "Choosing a channel and recipient saves automatically to this store's alert settings.",
    escalationSavedBadge: "Alerts configured",
    escalationSavingBadge: "Saving...",
    noConnectedChannels: "No Feishu / WeChat channel connected yet",
    noConnectedChannelsHint:
      "Open Channels to connect Feishu or WeChat, then click Refresh Status — or skip for now and configure later.",
    openChannelsBtn: "Open Channels to Connect",
    refreshChannelsBtn: "Refresh Status",
    channelsUnavailableHint:
      "Channel binding is unavailable on this host; you can handle escalations directly in the Escalated tab.",
    skipEscalationBtn: "Skip for Now & Continue",
    step3NextBtn: "Next: Review & Turn On",

    // Step 4: Pre-flight Checklist & Activation
    step4Title: "Step 4: Review settings & turn on AI Customer Service",
    checklistShopLabel: "Store connection",
    checklistShopDone: "Connected: {{shopName}}",
    checklistShopMissing: "No real store connected",
    checklistDeviceLabel: "Execution device",
    checklistDeviceDone: "Bound to this computer",
    checklistDeviceOther: "Bound to another computer",
    checklistDeviceMissing: "Not bound to this computer yet",
    checklistDeviceWeb: "Browser setup (no desktop computer needed)",
    checklistPromptLabel: "Store rules & redlines",
    checklistPromptDone: "Saved ({{count}} chars)",
    checklistPromptMissing: "No store rules saved yet",
    checklistEscalationLabel: "Human alerts",
    checklistEscalationDone: "Configured: {{channel}} → {{recipient}}",
    checklistEscalationSkipped: "Skipped for now (handle in Escalated tab)",
    checklistEscalationOptional: "Not configured (optional)",
    checklistFixBtn: "Configure",
    activateCsBtn: "Turn On AI Customer Service",
    activatingCs: "Turning on AI Customer Service...",
    alreadyEnabledBadge: "AI Customer Service is On",
    finishAndViewBtn: "Done & View Conversations",
    viewConversationsBtn: "View Conversations",
    openAdvancedSettingsBtn: "Open Full Settings",
    activatedSuccess: "AI Customer Service is now on for this shop!",
    activateError: "Could not turn on AI Customer Service. Please verify your settings and retry.",
    upgradeRequiredHint: "An active subscription plan is required to save this setting.",

    // Page banner, live status bar & demo workspace labels
    bannerTitle: "Set up AI Customer Service in 4 steps",
    bannerDescription:
      "Check AI tools, set your store & refund rules, optionally add human alerts, and turn it on.",
    bannerCta: "Start 4-Step Setup",
    bannerDismiss: "Dismiss",
    liveStatusBar:
      "AI Customer Service is live for this store · Incoming buyer messages follow your saved rules and escalation settings.",
    editRulesBtn: "Edit CS Rules",
  },
};

type OnboardingCsBundle = typeof en;

const zh: OnboardingCsBundle = {
  onboardingCs: {
    wizardTitle: "开启 AI 客服（4 步）",
    wizardSubtitle:
      "4 步快速开启：确认 AI 能力 → 设置店规红线 → 按需设置人工通知 → 核对开启。",
    demoBadge: "未连接真实店铺",
    realShopBadge: "当前店铺 · {{shopName}}",
    stepBadge: "第 {{current}} / 4 步",
    stepTab1: "1. 确认 AI 能做什么",
    stepTab2: "2. 客服规则与红线",
    stepTab3: "3. 人工通知",
    stepTab4: "4. 检查并开启",
    closeWizard: "关闭",
    backStep: "上一步",
    nextStep: "下一步",

    noRealShopTitle: "尚未连接真实 TikTok 店铺",
    noRealShopDesc:
      "当前未检测到已授权的真实店铺。连接真实店铺后，即可在此保存店规、设置人工通知并开启 AI 客服。",
    connectRealShopBtn: "去连接真实店铺",

    step1Title: "第 1 步：选择店铺并确认 AI 客服能力",
    selectShopLabel: "配置店铺",
    deviceSectionTitle: "后台自动回复电脑（仅桌面端）",
    deviceSectionHint:
      "使用桌面客户端时，AI 客服会在绑定的电脑上后台自动回复买家。",
    deviceBoundThis: "已绑定当前电脑",
    deviceBoundOther: "已绑定其他电脑",
    deviceUnbound: "尚未绑定设备",
    deviceBindBtn: "绑定当前电脑",
    deviceUnbindBtn: "解除绑定",
    deviceSwitchBtn: "切换到当前电脑",
    deviceConflictTitle: "确认切换到当前电脑接管 AI 客服？",
    deviceConflictDesc:
      "该店铺当前绑定在另一台电脑上。切换后，原电脑将停止自动处理该店铺的买家消息。",
    deviceConflictConfirm: "确认切换",
    deviceConflictCancel: "取消",
    deviceBridgeUnavailable:
      "网页端可直接完成配置；如需电脑后台自动回消息，后续打开桌面端即可。",
    deviceIdLoading: "正在获取当前电脑设备 ID...",
    step1NextBtn: "下一步：设置客服规则",

    step2Title: "第 2 步：设置本店客服规则与退款红线",
    ruleBuilderTitle: "快速规则生成器",
    ruleBuilderSubtitle: "选好主营类目和几条回复原则，写成下方 AI 的客服规则。AI 回复买家时会照着做，系统不会强制执行任何限额。",
    ruleBuilderExpand: "展开规则生成器",
    ruleBuilderCollapse: "收起规则生成器",
    applyRuleTemplate: "套用模板到店规",
    categoryLabel: "店铺主营类目",
    categories: {
      beauty: "美妆个护",
      apparel: "服饰鞋包",
      home: "家居日用",
      electronics: "3C 数码",
      general: "通用百货",
    },
    redlineRefundLabel: "AI 可自行答应的退款 / 补偿额度",
    refundCapZero: "$0 全部人工确认",
    refundCap15: "≤ $15",
    refundCap30: "≤ $30",
    redlineDamagedLabel: "买家反馈破损 / 少件 / 发错货",
    redlineDamagedDesc:
      "永远先礼貌安抚并请买家拍 1–2 张破损/错发照片凭证，核实前不承诺赔付。",
    redlineAngryLabel: "买家情绪激动 / 威胁差评或投诉",
    redlineAngryDesc: "遇到买家威胁 1 星差评、投诉或争议升级时，让 AI 不再答应任何退款或补偿，并推送飞书/微信请你拍板。",
    ruleSummaryTitle: "写进 AI 指令的规则摘要",
    ruleSummaryRefund: "AI 可自行答应的补偿：{{value}}",
    ruleSummaryDamagedOn: "破损/发错货：让 AI 先礼貌请买家拍照核实，再决定是否答应赔付",
    ruleSummaryDamagedOff: "破损/发错货：安抚并按店铺常规售后流程处理",
    ruleSummaryAngryOn: "差评/投诉威胁：AI 不再答应退款，并转人工，推送飞书/微信请你拍板",
    ruleSummaryAngryOff: "差评/投诉威胁：保持温和回应，必要时转人工接管",
    regeneratePrompt: "按当前选项重新生成",
    generatedPromptLabel: "本店客服规则内容（直接保存至店铺）",
    promptPlaceholder: "在此填写或微调店铺客服规则、退换货红线与语气要求...",
    promptCharCount: "{{count}} / {{max}}",
    officialReplyReminder:
      "请确认关闭 TikTok 商家后台自带机械自动回复，避免重复回复买家。",
    saveAndNext: "保存规则并下一步",
    savingPrompt: "正在保存规则...",
    savePromptError: "保存店规失败，请检查网络连接后重试。",
    promptEmptyWarning: "请先生成或填写店铺客服规则后再保存。",

    step3Title: "第 3 步：设置人工通知（飞书 / 微信）",
    escalationFlowTitle: "AI 遇到超红线问题时如何通知人工？",
    escalationFlowStep1:
      "1. AI 命中红线后立即暂停承诺金额，并向你选择的飞书 / 微信推送待拍板通知。",
    escalationFlowStep2: "2. 你直接在手机用中文回复处理意见，无需自己写外语。",
    escalationFlowStep3: "3. TK匠 根据你的指令整理成地道得体的买家母语回复。",
    escalationChannelLabel: "通知渠道账号",
    escalationRecipientLabel: "接收人 / 通知对象",
    escalationHint: "选择渠道与接收人后会自动保存至店铺配置，命中红线时第一时间推送。",
    escalationSavedBadge: "已配置人工通知",
    escalationSavingBadge: "正在保存...",
    noConnectedChannels: "暂未检测到已连接的飞书 / 微信渠道",
    noConnectedChannelsHint:
      "你可以先前往「渠道连接」绑定飞书或微信，绑定完成后点击「刷新渠道状态」；也可以先跳过，后续随时在设置中补配。",
    openChannelsBtn: "去绑定飞书 / 微信",
    refreshChannelsBtn: "刷新渠道状态",
    channelsUnavailableHint:
      "当前端暂不支持在此跳转渠道页，可在「转人工待处理」会话列表中直接处理人工通知。",
    skipEscalationBtn: "暂不绑定，直接下一步",
    step3NextBtn: "下一步：检查并开启",

    step4Title: "第 4 步：核对无误后开启 AI 客服",
    checklistShopLabel: "店铺连接状态",
    checklistShopDone: "已连接：{{shopName}}",
    checklistShopMissing: "尚未连接真实店铺",
    checklistDeviceLabel: "后台运行电脑",
    checklistDeviceDone: "已绑定当前电脑",
    checklistDeviceOther: "已绑定其他电脑",
    checklistDeviceMissing: "尚未绑定当前电脑",
    checklistDeviceWeb: "网页端可直接开启，无需绑定电脑",
    checklistPromptLabel: "客服规则与红线",
    checklistPromptDone: "已保存店规（{{count}} 字）",
    checklistPromptMissing: "尚未保存店铺规则",
    checklistEscalationLabel: "人工通知",
    checklistEscalationDone: "已配置：{{channel}} → {{recipient}}",
    checklistEscalationSkipped: "已跳过（可在「转人工待处理」列表处理，随时补配）",
    checklistEscalationOptional: "未配置（可选，建议绑定微信/飞书）",
    checklistFixBtn: "去配置",
    activateCsBtn: "立即开启 AI 客服",
    activatingCs: "正在开启 AI 客服...",
    alreadyEnabledBadge: "AI 客服已开启",
    finishAndViewBtn: "完成并查看会话",
    viewConversationsBtn: "查看客服会话",
    openAdvancedSettingsBtn: "打开完整高级设置",
    activatedSuccess: "已为本店开启 AI 客服！",
    activateError: "开启 AI 客服失败，请确认配置后重试。",
    upgradeRequiredHint: "当前订阅套餐需要升级后才能保存该配置。",

    bannerTitle: "4 步开启 AI 客服",
    bannerDescription:
      "确认 AI 可用工具、设好店铺退款红线、按需绑定通知渠道，核对即可启用。",
    bannerCta: "开始 4 步开启",
    bannerDismiss: "暂不提示",
    liveStatusBar:
      "AI 客服已为本店正式开启 · 新买家消息将按已保存的店规与通知配置自动处理",
    editRulesBtn: "修改客服规则",
  },
};

function withEnglishFallback(
  overrides: Partial<OnboardingCsBundle["onboardingCs"]>,
): OnboardingCsBundle {
  return {
    onboardingCs: {
      ...en.onboardingCs,
      ...overrides,
    },
  };
}

export const ONBOARDING_CS_TRANSLATIONS: Record<SupportedLanguageCode, OnboardingCsBundle> = {
  en,
  zh,
  de: withEnglishFallback({
    wizardTitle: "KI-Kundenservice Einrichtungsassistent",
    stepBadge: "Schritt {{current}} / 4",
    stepTab1: "1. Gerät & Fähigkeiten",
    stepTab2: "2. Regeln & Grenzen",
    stepTab3: "3. Eskalationskanäle",
    stepTab4: "4. Prüfen & Aktivieren",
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
    saveAndNext: "Regeln speichern & weiter",
    activateCsBtn: "KI-Kundenservice aktivieren",
    closeWizard: "Schließen",
    backStep: "Zurück",
    bannerCta: "4-Schritte-Einrichtung starten",
    bannerDismiss: "Ausblenden",
    editRulesBtn: "Einrichtung anpassen",
    ruleSummaryAngryOn:
      "Drohung mit Bewertung / Streitfall: Die KI sagt keine Erstattung mehr zu und gibt an eine Person ab",
    ruleSummaryDamagedOn:
      "Beschädigt / falscher Artikel: Die KI bittet höflich um 1–2 Fotos, bevor sie etwas zusagt",
    ruleSummaryRefund: "Entschädigung, die die KI selbst zusagen darf: {{value}}",
    ruleSummaryTitle: "In die KI-Anweisungen geschriebene Regeln",
    redlineAngryDesc:
      "Die KI soll keine Erstattung oder Entschädigung mehr zusagen und dich über Feishu/WeChat benachrichtigen, wenn ein Käufer mit einer 1-Sterne-Bewertung oder einem Streitfall droht.",
    redlineRefundLabel: "Erstattung / Entschädigung, die die KI selbst zusagen darf",
    ruleBuilderSubtitle:
      "Wähle deine Shop-Kategorie und ein paar Antwortregeln. Sie werden unten in die Anweisungen der KI geschrieben; die KI befolgt sie beim Antworten, das System erzwingt aber keine Grenze.",
  }),
  es: withEnglishFallback({
    wizardTitle: "Asistente de Despliegue de Atención IA",
    stepBadge: "Paso {{current}} / 4",
    stepTab1: "1. Dispositivo y capacidades",
    stepTab2: "2. Reglas y límites",
    stepTab3: "3. Alertas de escalado",
    stepTab4: "4. Verificar y activar",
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
    saveAndNext: "Guardar reglas y continuar",
    activateCsBtn: "Activar Atención al Cliente IA",
    closeWizard: "Cerrar",
    backStep: "Atrás",
    bannerCta: "Iniciar despliegue en 4 pasos",
    bannerDismiss: "Ocultar",
    editRulesBtn: "Ajustar despliegue",
    ruleSummaryAngryOn:
      "Amenaza de reseña / disputa: la IA deja de prometer reembolsos y lo pasa a una persona",
    ruleSummaryDamagedOn:
      "Artículo dañado / equivocado: la IA pide amablemente 1–2 fotos antes de prometer un pago",
    ruleSummaryRefund: "Compensación que la IA puede ofrecer por sí sola: {{value}}",
    ruleSummaryTitle: "Reglas escritas en las instrucciones de la IA",
    redlineAngryDesc:
      "Indica a la IA que deje de prometer reembolsos o compensaciones y que te avise por Feishu/WeChat cuando un comprador amenace con una reseña de 1 estrella o una disputa.",
    redlineRefundLabel: "Reembolso / compensación que la IA puede ofrecer por sí sola",
    ruleBuilderSubtitle:
      "Elige la categoría de tu tienda y unas reglas de respuesta. Se escriben abajo en las instrucciones de la IA; la IA las sigue al responder, pero el sistema no impone ningún límite.",
  }),
  fr: withEnglishFallback({
    wizardTitle: "Assistant de Déploiement du Service Client IA",
    stepBadge: "Étape {{current}} / 4",
    stepTab1: "1. Appareil et capacités",
    stepTab2: "2. Règles et garde-fous",
    stepTab3: "3. Alertes d’escalade",
    stepTab4: "4. Vérifier et activer",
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
    saveAndNext: "Enregistrer et continuer",
    activateCsBtn: "Activer le Service Client IA",
    closeWizard: "Fermer",
    backStep: "Retour",
    bannerCta: "Démarrer le déploiement en 4 étapes",
    bannerDismiss: "Masquer",
    editRulesBtn: "Modifier le déploiement",
    ruleSummaryAngryOn:
      "Menace d'avis / de litige : l'IA ne promet plus de remboursement et passe la main à une personne",
    ruleSummaryDamagedOn:
      "Article abîmé / erroné : l'IA demande poliment 1 à 2 photos avant de promettre un remboursement",
    ruleSummaryRefund: "Compensation que l'IA peut proposer seule : {{value}}",
    ruleSummaryTitle: "Règles écrites dans les instructions de l'IA",
    redlineAngryDesc:
      "Demande à l'IA de ne plus promettre aucun remboursement ni compensation et de te prévenir sur Feishu/WeChat quand un acheteur menace d'un avis 1 étoile ou d'un litige.",
    redlineRefundLabel: "Remboursement / compensation que l'IA peut proposer seule",
    ruleBuilderSubtitle:
      "Choisis la catégorie de ta boutique et quelques règles de réponse. Elles sont écrites ci-dessous dans les instructions de l'IA ; l'IA les suit quand elle répond, mais le système n'impose aucune limite.",
  }),
  id: withEnglishFallback({
    wizardTitle: "Panduan Penerapan Layanan Pelanggan AI",
    stepBadge: "Langkah {{current}} / 4",
    stepTab1: "1. Perangkat & Kemampuan",
    stepTab2: "2. Aturan & Batas Aman",
    stepTab3: "3. Notifikasi Eskalasi",
    stepTab4: "4. Verifikasi & Aktifkan",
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
    saveAndNext: "Simpan Aturan & Lanjut",
    activateCsBtn: "Aktifkan Layanan Pelanggan AI",
    closeWizard: "Tutup",
    backStep: "Kembali",
    bannerCta: "Mulai Penerapan 4 Langkah",
    bannerDismiss: "Tutup",
    editRulesBtn: "Ubah Penerapan",
    ruleSummaryAngryOn:
      "Ancaman ulasan / sengketa: AI berhenti menjanjikan pengembalian dana dan menyerahkan ke manusia",
    ruleSummaryDamagedOn:
      "Barang rusak / salah kirim: AI dengan sopan meminta 1–2 foto sebelum menjanjikan ganti rugi",
    ruleSummaryRefund: "Kompensasi yang boleh ditawarkan AI sendiri: {{value}}",
    ruleSummaryTitle: "Aturan yang ditulis ke instruksi AI",
    redlineAngryDesc:
      "Minta AI berhenti menjanjikan pengembalian dana atau kompensasi dan memberitahumu lewat Feishu/WeChat saat pembeli mengancam ulasan 1 bintang atau sengketa.",
    redlineRefundLabel: "Pengembalian dana / kompensasi yang boleh ditawarkan AI sendiri",
    ruleBuilderSubtitle:
      "Pilih kategori tokomu dan beberapa aturan balasan. Aturan itu ditulis ke dalam instruksi AI di bawah; AI mengikutinya saat membalas, tetapi sistem tidak memaksakan batas apa pun.",
  }),
  it: withEnglishFallback({
    wizardTitle: "Procedura guidata Assistenza Clienti IA",
    stepBadge: "Passo {{current}} / 4",
    stepTab1: "1. Dispositivo e capacità",
    stepTab2: "2. Regole e limiti",
    stepTab3: "3. Avvisi di escalation",
    stepTab4: "4. Verifica e attiva",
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
    saveAndNext: "Salva regole e continua",
    activateCsBtn: "Attiva Assistenza Clienti IA",
    closeWizard: "Chiudi",
    backStep: "Indietro",
    bannerCta: "Avvia configurazione in 4 passi",
    bannerDismiss: "Chiudi",
    editRulesBtn: "Modifica configurazione",
    ruleSummaryAngryOn:
      "Minaccia di recensione / contestazione: l'IA non promette più rimborsi e passa la mano a una persona",
    ruleSummaryDamagedOn:
      "Articolo danneggiato / sbagliato: l'IA chiede con gentilezza 1–2 foto prima di promettere un rimborso",
    ruleSummaryRefund: "Compenso che l'IA può offrire da sola: {{value}}",
    ruleSummaryTitle: "Regole scritte nelle istruzioni dell'IA",
    redlineAngryDesc:
      "Di' all'IA di non promettere più rimborsi o compensi e di avvisarti su Feishu/WeChat quando un acquirente minaccia una recensione a 1 stella o una contestazione.",
    redlineRefundLabel: "Rimborso / compenso che l'IA può offrire da sola",
    ruleBuilderSubtitle:
      "Scegli la categoria del negozio e qualche regola di risposta. Vengono scritte qui sotto nelle istruzioni dell'IA; l'IA le segue quando risponde, ma il sistema non impone alcun limite.",
  }),
  th: withEnglishFallback({
    wizardTitle: "ตัวช่วยตั้งค่าเปิดใช้งาน AI ตอบลูกค้า",
    stepBadge: "ขั้นที่ {{current}} / 4",
    stepTab1: "1. อุปกรณ์และความสามารถ",
    stepTab2: "2. กติกาและเส้นแดง",
    stepTab3: "3. การแจ้งเตือนส่งต่อ",
    stepTab4: "4. ตรวจสอบและเปิดใช้งาน",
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
    saveAndNext: "บันทึกกติกาและไปต่อ",
    activateCsBtn: "เปิดใช้งาน AI ตอบลูกค้า",
    closeWizard: "ปิด",
    backStep: "ย้อนกลับ",
    bannerCta: "เริ่มตั้งค่า 4 ขั้นตอน",
    bannerDismiss: "ซ่อน",
    editRulesBtn: "แก้ไขการตั้งค่า",
    ruleSummaryAngryOn: "ขู่รีวิว / ข้อพิพาท: AI เลิกสัญญาว่าจะคืนเงินและส่งต่อให้คน",
    ruleSummaryDamagedOn: "สินค้าเสียหาย / ส่งผิด: AI ขอรูป 1–2 รูปอย่างสุภาพก่อนสัญญาว่าจะชดเชย",
    ruleSummaryRefund: "ชดเชยที่ AI เสนอได้เอง: {{value}}",
    ruleSummaryTitle: "กฎที่เขียนลงในคำสั่งของ AI",
    redlineAngryDesc:
      "สั่งให้ AI เลิกสัญญาว่าจะคืนเงินหรือชดเชย และแจ้งคุณทาง Feishu/WeChat เมื่อผู้ซื้อขู่ว่าจะให้ 1 ดาวหรือเปิดข้อพิพาท",
    redlineRefundLabel: "การคืนเงิน / ชดเชยที่ AI เสนอได้เอง",
    ruleBuilderSubtitle:
      "เลือกหมวดหมู่ร้านและกฎการตอบบางข้อ ระบบจะเขียนลงในคำสั่งของ AI ด้านล่าง AI จะทำตามเมื่อตอบ แต่ระบบไม่ได้บังคับวงเงินใดๆ",
  }),
};
