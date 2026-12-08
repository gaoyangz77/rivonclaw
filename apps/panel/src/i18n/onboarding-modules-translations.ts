import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingModules: {
    chatDiagnosisTitle: "Try asking AI in Chat · {{shopName}}",
    chatDiagSectionSubtitle:
      "Try all 3 question types below (reports, ads, app Q&A) to see what AI can do",
    chatDiagSectionProgressSubtitle:
      "Tried {{done}}/{{total}} capabilities — try {{remaining}} more to finish onboarding",
    chatDiagSectionFinishingSubtitle:
      "All {{total}} capabilities tried — onboarding completes once this reply finishes",
    chatDiagPendingBadge: "Try {{done}}/{{total}}",
    chatDiagCardTriedBadge: "Tried ✓",
    chatDiagGuidedFocusRemaining: "Try {{remaining}} more question type(s) below",
    chatDiagCheckupLabel: "Pull store performance report",
    chatDiagCheckupPrompt:
      "Pull the 7-day operations report for {{shopName}} (orders, affiliate sales, return & refund rate) and highlight today's top 3 priorities.",
    chatDiagAdsLabel: "Analyze GMV Max ads",
    chatDiagAdsPrompt:
      "Analyze recent GMV Max ad spend, ROI, and top-converting products for {{shopName}}, and highlight campaigns worth scaling or adjusting.",
    chatDiagCsPlaybookLabel: "Ask how TK Copilot works",
    chatDiagCsPlaybookPrompt:
      "Explain how Customer service rules and Creator rules work in TK Copilot with account defaults vs. per-store overrides, and which settings I should review first.",
    completionEyebrow: "TK Copilot · Onboarding complete",
    completionTitle: "🎉 You've completed all onboarding steps",
    completionSubtitle:
      "Your store, creator outreach, AI Customer Service, and AI Chat are ready. Explore deeper rules and the official user guide below whenever you're ready.",
    completionBadgeShop: "Store connected",
    completionBadgeAffiliate: "Creator plan ready",
    completionBadgeCs: "AI support ready",
    completionBadgeChat: "AI Chat tried",
    completionExploreHeading: "Where to explore next",
    completionCardCsRulesTitle: "Customer service rules",
    completionCardCsRulesDesc:
      "Fine-tune account defaults and per-store overrides for reply tone, auto-refund guardrails, low-rating review follow-up, and escalation alerts.",
    completionCardCsRulesCta: "Open Customer service rules →",
    completionCardAffiliateRulesTitle: "Creator rules",
    completionCardAffiliateRulesDesc:
      "Adjust sample approval thresholds, daily outreach limits, post-fulfillment follow-ups, and Creator Manager approval policies.",
    completionCardAffiliateRulesCta: "Open Creator rules →",
    completionCardKnowledgeTitle: "Product knowledge base",
    completionCardKnowledgeDesc:
      "Add SKU usage instructions, buyer FAQs, and winning selling points used by both AI Customer Service and creator outreach.",
    completionCardKnowledgeCta: "Open Knowledge base →",
    completionCardManualTitle: "Official user guide",
    completionCardManualDesc:
      "Read task-based guides covering AI Customer Service, creator outreach, analytics reports, scheduled tasks, and WeChat/Lark alerts.",
    completionCardManualCta: "Read user guide ↗",
    completionChatTip:
      "Anytime you have a question about how TK Copilot works — or want to pull reports, analyze GMV Max ads, or check operations — just ask AI in Chat.",
    completionPrimaryCta: "Start using TK Copilot",
    completionKeepGuideCta: "Keep Setup guide icon",
    completionReopenBtn: "View completion guide & docs",
    chatDiagGuidedFocusLabel: "Pick an example below or ask anything",
    rulesNuxNavPill: "More rules",
    rulesNuxNavTooltip:
      "Configure account defaults and per-store overrides here — open to view details for every rule",
    csRulesGuideBadge: "All settings",
    csRulesGuideTitle: "Configure every AI Customer Service rule here",
    csRulesGuideDesc:
      "Rules use Account defaults + Per-store overrides: set shared defaults above, then add exceptions only for stores that differ. Select any item on the left to see how it works (AI switch, tone, auto-refund & return guardrails, low-rating review follow-up, escalation alerts, and unpaid order follow-ups) — or ask AI in Chat anytime.",
    affiliateRulesGuideBadge: "All settings",
    affiliateRulesGuideTitle: "Configure every AI Creator rule here",
    affiliateRulesGuideDesc:
      "Rules use Account defaults + Per-store overrides: set shared defaults across all stores and add exceptions only where needed. Select any rule on the left for full details (AI Creators switch, sample thresholds, reply tone, daily outreach limit, post-fulfillment follow-up, approvals, and Creator Manager rules) — or ask AI in Chat anytime.",
    chatPromptReturns:
      "Find the top 3 returned products in {{shopName}} over the last 30 days and their reasons",
    chatPromptDailyReport:
      "Send yesterday's {{shopName}} operations summary to my Lark every morning at 9:00 AM",
    chatPromptBadReviews:
      "Analyze recent low-rating reviews in {{shopName}} and highlight product issues to fix",
    chatPromptHotProducts:
      "Which products in {{shopName}} have the highest creator sample conversion rate this month?",
    afterSaleGuideTitle: "Returns & refunds",
    afterSaleGuideBadge: "Deadlines highlighted",
    afterSaleGuideDesc:
      "Lists return and refund requests waiting for your decision. Requests nearing their deadline are highlighted.",
    afterSaleGuideCta: "Inspect first request",
    afterSaleEmptyActiveTitle: "No return or refund requests waiting for you",
    afterSaleEmptyActiveDesc:
      "New requests appear here as they arrive. Requests nearing their deadline are highlighted.",
    afterSaleEmptyViewAllBtn: "View all historical requests",
    badReviewGuideTitle: "Low-rating review follow-up",
    badReviewGuideDesc:
      "Low-rating review follow-up is a switch in Customer service rules and stays off until you turn it on. In AI mode, AI messages the buyer automatically — up to 3 messages, spaced 4, 8, and 16 hours apart. In manual mode, your team handles it. Only reviews at or below your star threshold within the lookback window are followed up (default: 3 stars, 7 days).",
    badReviewEmptyCleanTitle: "No low-rating reviews match the current filters",
    badReviewEmptyCleanDesc:
      "Adjust your filters to see more. Only US local stores sync reviews automatically; for stores in other regions, import low-rating reviews using the Excel template above.",
    aiSuggestionBtn: "Open first low-rating review",
    excelImportStep1: "1. Download non-US review template",
    excelImportStep2: "2. Upload completed spreadsheet",
    adsTitle: "GMV Max Ads Analytics",
    adsReadOnlyBadge: "Strict read-only · Never modifies ad budgets or bids",
    adsGuideTitle: "Read-only GMV Max diagnostics",
    adsGuideDesc:
      "Read-only view of your ad accounts and GMV Max performance. Never modifies budgets, bids, or campaigns.",
    adsConnectBtn: "Authorize read-only ads access",
    adsHealthStripTitle: "Ads connection & sync overview (read-only)",
    adsHealthAuthorizedLabel: "Authorized ad accounts",
    adsHealthGmvMaxShopsLabel: "GMV Max covered stores",
    adsHealthSyncLabel: "Sync & authorization status",
    adsHealthHealthyValue: "Healthy · Read-only",
    adsHealthAttentionValue: "{{count}} account(s) need attention",
    dismissGuide: "Got it, hide guide",
  },
};

type OnboardingModulesBundle = typeof en;

export const ONBOARDING_MODULES_TRANSLATIONS: Record<
  SupportedLanguageCode,
  OnboardingModulesBundle
> = {
  en,
  zh: {
    onboardingModules: {
      chatDiagnosisTitle: "试试让 AI 帮你干活 · {{shopName}}",
      chatDiagSectionSubtitle: "依次试试下面 3 类不同问题（拉报表 / 看广告 / 问软件用法），体验完 3 类即可完成引导",
      chatDiagSectionProgressSubtitle: "已体验 {{done}}/{{total}} 类能力，再试试另外 {{remaining}} 类问题即可完成引导",
      chatDiagSectionFinishingSubtitle: "已体验全部 {{total}} 类核心能力，本轮回复完成后将自动结束引导",
      chatDiagPendingBadge: "体验进度 {{done}}/{{total}}",
      chatDiagCardTriedBadge: "已体验 ✓",
      chatDiagGuidedFocusRemaining: "再试试另外 {{remaining}} 类问题，体验完 3 类即可完成引导",
      chatDiagCheckupLabel: "自动拉取店铺经营报表",
      chatDiagCheckupPrompt:
        "帮我拉取「{{shopName}}」近 7 天的核心经营报表（订单销量、达人带货表现、售后退款概况），并总结今天最优先处理的 3 件事。",
      chatDiagAdsLabel: "分析 GMV Max 广告投流",
      chatDiagAdsPrompt:
        "帮我分析「{{shopName}}」近期 GMV Max 广告花费、ROI 和核心出单商品，指出哪些计划值得放量或需要调整。",
      chatDiagCsPlaybookLabel: "软件怎么用？随时问 AI",
      chatDiagCsPlaybookPrompt:
        "帮我介绍一下 TK匠 的「客服规则」和「达人规则」怎么用全账号默认和单店例外来配置，新手最建议先看哪几项？",
      completionEyebrow: "TK匠 · 新手引导完成",
      completionTitle: "🎉 恭喜你完成了所有新手引导！",
      completionSubtitle:
        "店铺授权、达人建联、AI 客服与 AI 对话都已跑通。接下来可以按需查看下方设置项与官方手册，更深入地发挥产品能力。",
      completionBadgeShop: "已连接店铺",
      completionBadgeAffiliate: "已建达人计划",
      completionBadgeCs: "已开启 AI 客服",
      completionBadgeChat: "已体验 AI 对话",
      completionExploreHeading: "接下来推荐深入探索",
      completionCardCsRulesTitle: "客服规则（全店默认 + 单店例外）",
      completionCardCsRulesDesc:
        "细调回复口吻、自动退款与售后红线、差评跟进、未付款催单和手机端转人工通知，所有配置项都有详细说明。",
      completionCardCsRulesCta: "去查看客服规则 →",
      completionCardAffiliateRulesTitle: "达人规则与审批标准",
      completionCardAffiliateRulesDesc:
        "调整寄样预测销量门槛、每日建联上限、履约后销量跟进以及人工审批和 BD 团队协作规则。",
      completionCardAffiliateRulesCta: "去查看达人规则 →",
      completionCardKnowledgeTitle: "跨店商品知识库",
      completionCardKnowledgeDesc:
        "补充主推 SKU 的使用说明、常见问答与爆款卖点，AI 客服回复买家和达人建联写邀约都会自动引用。",
      completionCardKnowledgeCta: "去补充知识库 →",
      completionCardManualTitle: "官方用户手册（Manual）",
      completionCardManualDesc:
        "按业务场景整理的完整图文手册，涵盖客服、达人、数据报表、定时任务和微信/飞书通知配置。",
      completionCardManualCta: "打开官方手册 ↗",
      completionChatTip:
        "平时对软件有任何不会用的地方，或想拉取经营报表、分析 GMV Max 广告与订单数据，随时回到左侧「对话」直接问 AI。",
      completionPrimaryCta: "开始使用 TK匠",
      completionKeepGuideCta: "保留引导入口",
      completionReopenBtn: "查看完成指引与手册",
      chatDiagGuidedFocusLabel: "点任意示例立即体验，或直接提问",
      rulesNuxNavPill: "更多配置",
      rulesNuxNavTooltip: "这里可配置全账号默认规则与单店例外，点进去查看每项详细说明",
      csRulesGuideBadge: "进阶配置",
      csRulesGuideTitle: "这里可以精细配置 AI 客服的全部规则",
      csRulesGuideDesc:
        "采用「全账号默认 + 单店例外」机制：先在上方定一份全店通用规则，个别店铺需要特殊口径再点「添加例外」。左侧每一项都有清晰说明（含 AI 开关、回复口吻、自动退款/售后权限、差评跟进、转人工通知与未付款催单），不清楚怎么配随时可在左侧「对话」直接问 AI。",
      affiliateRulesGuideBadge: "进阶配置",
      affiliateRulesGuideTitle: "这里可以精细配置 AI 达人建联的全部规则",
      affiliateRulesGuideDesc:
        "采用「全账号默认 + 单店例外」机制：统一设定所有店铺默认标准，个别店铺差异再单独加例外。左侧涵盖 AI 达人开关、样品审核门槛、回复口吻、每日建联上限、履约后销量跟进以及人工审批/BD 团队规则，点选即可查看说明；有疑问随时在「对话」直接问 AI。",
      chatPromptReturns: "查查 {{shopName}} 近 30 天退货最多的 3 款商品和退货原因",
      chatPromptDailyReport: "每天早 9 点往我飞书发 {{shopName}} 的昨日经营日报",
      chatPromptBadReviews: "汇总 {{shopName}} 近期差评，拆解最需要改进的产品问题",
      chatPromptHotProducts: "{{shopName}} 本月哪几款商品最受达人欢迎、出单转化最高？",
      afterSaleGuideTitle: "售后审核",
      afterSaleGuideBadge: "临近时限会高亮",
      afterSaleGuideDesc: "这里列出等你决定的售后申请；临近处理时限的会高亮显示。",
      afterSaleGuideCta: "查看首笔待处理",
      afterSaleEmptyActiveTitle: "当前没有等你处理的售后申请",
      afterSaleEmptyActiveDesc: "有新的申请进来时会出现在这里；临近处理时限的会高亮显示。",
      afterSaleEmptyViewAllBtn: "查看全部历史售后",
      badReviewGuideTitle: "差评跟进",
      badReviewGuideDesc:
        "差评跟进是「客服规则」里的开关，默认关闭。开启后，AI 模式下由 AI 自己联系买家，最多发 3 条，间隔 4、8、16 小时；人工模式下由人处理。只跟进达到设定星级、且在设定天数内的差评（默认 3 星及以下、最近 7 天）。",
      badReviewEmptyCleanTitle: "当前筛选条件下没有待处理的差评",
      badReviewEmptyCleanDesc: "换个筛选条件可能会看到更多。只有美国本土店能自动同步评价，其他站点的店铺请用上方的 Excel 模板导入差评。",
      aiSuggestionBtn: "打开第一条差评去处理",
      excelImportStep1: "1. 下载非美区差评模板",
      excelImportStep2: "2. 上传填好的表格",
      adsTitle: "GMV Max 广告投流分析",
      adsReadOnlyBadge: "严格只读权限 · 绝不修改你的广告预算和出价",
      adsGuideTitle: "只读诊断安全声明",
      adsGuideDesc: "只读查看你的广告账户和 GMV Max 数据，不会修改预算、出价或广告计划。",
      adsConnectBtn: "一键安全授权（只读）",
      adsHealthStripTitle: "广告接入与同步概览（只读）",
      adsHealthAuthorizedLabel: "已授权广告账户",
      adsHealthGmvMaxShopsLabel: "GMV Max 已覆盖店铺",
      adsHealthSyncLabel: "同步与授权状态",
      adsHealthHealthyValue: "正常 · 只读",
      adsHealthAttentionValue: "{{count}} 个账户需关注",
      dismissGuide: "知道了，收起提示",
    },
  },
  de: {
    onboardingModules: {
      chatDiagnosisTitle: "KI im Chat testen · {{shopName}}",
      chatDiagSectionSubtitle:
        "Probiere alle 3 Fragetypen aus (Berichte, Anzeigen, App-Fragen)",
      chatDiagSectionProgressSubtitle:
        "{{done}}/{{total}} getestet — probiere noch {{remaining}} weitere Kategorie(n)",
      chatDiagSectionFinishingSubtitle:
        "Alle {{total}} getestet — Einführung endet nach dieser Antwort",
      chatDiagPendingBadge: "Fortschritt {{done}}/{{total}}",
      chatDiagCardTriedBadge: "Getestet ✓",
      chatDiagGuidedFocusRemaining: "Noch {{remaining}} Fragetyp(en) unten ausprobieren",
      chatDiagCheckupLabel: "Shop-Bericht automatisch abrufen",
      chatDiagCheckupPrompt:
        "Erstelle einen 7-Tage-Bericht für {{shopName}} (Bestellungen, Creator-Umsatz, Retouren) und nenne die Top-3-Prioritäten für heute.",
      chatDiagAdsLabel: "GMV-Max-Anzeigen analysieren",
      chatDiagAdsPrompt:
        "Analysiere aktuelle GMV-Max-Werbeausgaben, ROI und Top-Produkte für {{shopName}} und zeige Kampagnen zum Skalieren oder Anpassen.",
      chatDiagCsPlaybookLabel: "Wie funktioniert die App?",
      chatDiagCsPlaybookPrompt:
        "Erkläre mir, wie Kontostandards und Shop-Ausnahmen bei Kundenservice- und Creator-Regeln funktionieren und was ich zuerst prüfen sollte.",
      completionEyebrow: "TK Copilot · Einrichtung abgeschlossen",
      completionTitle: "🎉 Glückwunsch! Alle Einrichtungsschritte sind abgeschlossen",
      completionSubtitle:
        "Shop, Creator-Outreach, KI-Kundenservice und KI-Chat sind bereit. Unten findest du vertiefende Einstellungen und das offizielle Handbuch.",
      completionBadgeShop: "Shop verbunden",
      completionBadgeAffiliate: "Creator-Plan bereit",
      completionBadgeCs: "KI-Support bereit",
      completionBadgeChat: "KI-Chat getestet",
      completionExploreHeading: "Was du als Nächstes entdecken kannst",
      completionCardCsRulesTitle: "Kundenserviceregeln",
      completionCardCsRulesDesc:
        "Verfeinere Kontostandards und Shop-Ausnahmen für Tonfall, Erstattungsgrenzen, Bewertungs-Follow-up und Eskalationen.",
      completionCardCsRulesCta: "Kundenserviceregeln öffnen →",
      completionCardAffiliateRulesTitle: "Creator-Regeln",
      completionCardAffiliateRulesDesc:
        "Passe Musterschwellen, Tageslimits, Verkaufs-Follow-up sowie Freigabe- und BD-Regeln an.",
      completionCardAffiliateRulesCta: "Creator-Regeln öffnen →",
      completionCardKnowledgeTitle: "Produktwissensdatenbank",
      completionCardKnowledgeDesc:
        "Hinterlege SKU-Anleitungen, FAQs und Verkaufsargumente für KI-Support und Creator-Ansprache.",
      completionCardKnowledgeCta: "Wissensdatenbank öffnen →",
      completionCardManualTitle: "Offizielles Benutzerhandbuch",
      completionCardManualDesc:
        "Schritt-für-Schritt-Anleitungen zu Kundenservice, Creator-Outreach, Berichten und Benachrichtigungen.",
      completionCardManualCta: "Handbuch öffnen ↗",
      completionChatTip:
        "Bei Fragen zur App – oder für Berichte und Anzeigenanalysen – frag die KI jederzeit direkt im Chat.",
      completionPrimaryCta: "Mit TK Copilot starten",
      completionKeepGuideCta: "Anleitung sichtbar lassen",
      completionReopenBtn: "Abschluss-Übersicht & Handbuch",
      chatDiagGuidedFocusLabel: "Beispiel wählen oder direkt unten fragen",
      rulesNuxNavPill: "Mehr Regeln",
      rulesNuxNavTooltip: "Kontostandards und Shop-Ausnahmen konfigurieren",
      csRulesGuideBadge: "Alle Regeln",
      csRulesGuideTitle: "Alle KI-Kundenserviceregeln im Detail konfigurieren",
      csRulesGuideDesc:
        "Prinzip Kontostandard + Shop-Ausnahme: Oben gilt die Regel für alle Shops, abweichende Shops erhalten eine Ausnahme. Wähle links eine Gruppe für Details – oder frag die KI jederzeit im Chat.",
      affiliateRulesGuideBadge: "Alle Regeln",
      affiliateRulesGuideTitle: "Alle KI-Creator-Regeln im Detail konfigurieren",
      affiliateRulesGuideDesc:
        "Prinzip Kontostandard + Shop-Ausnahme: Definiere Standards für alle Shops und füge bei Bedarf Shop-Ausnahmen hinzu. Jede Gruppe links erklärt ihre Wirkung – oder frag die KI jederzeit im Chat.",
      chatPromptReturns:
        "Finde die 3 meistretournierten Produkte in {{shopName}} der letzten 30 Tage samt Gründen",
      chatPromptDailyReport:
        "Sende mir jeden Morgen um 09:00 den Tagesbericht für {{shopName}} an Feishu",
      chatPromptBadReviews:
        "Analysiere aktuelle negative Bewertungen in {{shopName}} nach Produktmängeln",
      chatPromptHotProducts:
        "Welche Produkte in {{shopName}} haben diesen Monat die beste Creator-Conversion?",
      afterSaleGuideTitle: "After-Sales-Prüfung",
      afterSaleGuideBadge: "Fristen hervorgehoben",
      afterSaleGuideDesc:
        "Hier stehen After-Sales-Anfragen, über die du entscheidest. Anfragen kurz vor der Frist werden hervorgehoben.",
      afterSaleGuideCta: "Ersten Fall prüfen",
      afterSaleEmptyActiveTitle: "Keine After-Sales-Anfragen warten auf dich",
      afterSaleEmptyActiveDesc:
        "Neue Anfragen erscheinen hier, sobald sie eingehen. Anfragen kurz vor der Frist werden hervorgehoben.",
      afterSaleEmptyViewAllBtn: "Alle historischen Fälle ansehen",
      badReviewGuideTitle: "Nachverfolgung negativer Bewertungen",
      badReviewGuideDesc:
        "Die Nachverfolgung negativer Bewertungen ist ein Schalter in den Regeln für den Kundenservice und standardmäßig aus. Im KI-Modus schreibt die KI den Käufer selbst an: höchstens 3 Nachrichten im Abstand von 4, 8 und 16 Stunden. Im manuellen Modus bearbeitet eine Person den Fall. Nachverfolgt werden nur Bewertungen mit höchstens der eingestellten Sternezahl innerhalb der eingestellten letzten Tage (Standard: 3 Sterne, 7 Tage).",
      badReviewEmptyCleanTitle: "Unter den aktuellen Filtern warten keine negativen Bewertungen",
      badReviewEmptyCleanDesc:
        "Ändere die Filter, um mehr zu sehen. Nur US-Shops synchronisieren Bewertungen automatisch; bei Shops in anderen Regionen importierst du negative Bewertungen mit der Excel-Vorlage oben.",
      aiSuggestionBtn: "Erste negative Bewertung öffnen",
      excelImportStep1: "1. Vorlage für Nicht-US-Bewertungen laden",
      excelImportStep2: "2. Ausgefüllte Tabelle hochladen",
      adsTitle: "GMV Max Anzeigenanalyse",
      adsReadOnlyBadge: "Strikt schreibgeschützt · Ändert niemals Budgets oder Gebote",
      adsGuideTitle: "Nur-Lese-Diagnose",
      adsGuideDesc:
        "Schreibgeschützte Ansicht deiner Werbekonten und GMV-Max-Daten. Budgets, Gebote und Kampagnen werden nie geändert.",
      adsConnectBtn: "Schreibgeschützten Zugriff autorisieren",
      adsHealthStripTitle: "Übersicht zu Werbeanbindung und Synchronisierung (schreibgeschützt)",
      adsHealthAuthorizedLabel: "Autorisierte Werbekonten",
      adsHealthGmvMaxShopsLabel: "Abgedeckte GMV-Max-Shops",
      adsHealthSyncLabel: "Status von Synchronisierung & Autorisierung",
      adsHealthHealthyValue: "In Ordnung · schreibgeschützt",
      adsHealthAttentionValue: "{{count}} Konto/Konten prüfen",
      dismissGuide: "Verstanden, ausblenden",
    },
  },
  es: {
    onboardingModules: {
      chatDiagnosisTitle: "Prueba el asistente IA en Chat · {{shopName}}",
      chatDiagSectionSubtitle:
        "Prueba los 3 tipos de preguntas (informes, anuncios y dudas de la app)",
      chatDiagSectionProgressSubtitle:
        "{{done}}/{{total}} probados — prueba {{remaining}} tipo(s) más para completar",
      chatDiagSectionFinishingSubtitle:
        "Los {{total}} probados — la guía finalizará al terminar esta respuesta",
      chatDiagPendingBadge: "Progreso {{done}}/{{total}}",
      chatDiagCardTriedBadge: "Probado ✓",
      chatDiagGuidedFocusRemaining: "Prueba {{remaining}} tipo(s) de pregunta más abajo",
      chatDiagCheckupLabel: "Extraer informe operativo",
      chatDiagCheckupPrompt:
        "Genera el informe de los últimos 7 días de {{shopName}} (pedidos, ventas con creadores y posventa) y resume las 3 prioridades de hoy.",
      chatDiagAdsLabel: "Analizar anuncios GMV Max",
      chatDiagAdsPrompt:
        "Analiza el gasto, ROI y productos con más ventas en GMV Max para {{shopName}} y destaca qué campañas escalar o ajustar.",
      chatDiagCsPlaybookLabel: "¿Cómo funciona la app?",
      chatDiagCsPlaybookPrompt:
        "Explícame cómo configurar valores predeterminados de cuenta y excepciones por tienda en Reglas de CS y de Creadores.",
      completionEyebrow: "TK Copilot · Onboarding completado",
      completionTitle: "🎉 ¡Felicidades! Completaste toda la configuración inicial",
      completionSubtitle:
        "Tu tienda, plan de creadores, atención con IA y chat IA están listos. Explora las reglas avanzadas o el manual oficial cuando quieras.",
      completionBadgeShop: "Tienda conectada",
      completionBadgeAffiliate: "Plan de creadores listo",
      completionBadgeCs: "Atención IA lista",
      completionBadgeChat: "Chat IA probado",
      completionExploreHeading: "Dónde profundizar a continuación",
      completionCardCsRulesTitle: "Reglas de atención al cliente",
      completionCardCsRulesDesc:
        "Ajusta reglas globales y excepciones por tienda para tono, límites de reembolso, reseñas negativas y avisos.",
      completionCardCsRulesCta: "Ver reglas de CS →",
      completionCardAffiliateRulesTitle: "Reglas de creadores",
      completionCardAffiliateRulesDesc:
        "Configura umbrales de muestras, límite diario de contacto, seguimiento de ventas y aprobaciones.",
      completionCardAffiliateRulesCta: "Ver reglas de creadores →",
      completionCardKnowledgeTitle: "Base de conocimiento",
      completionCardKnowledgeDesc:
        "Añade guías de uso, preguntas frecuentes y argumentos de venta que usa la IA al responder.",
      completionCardKnowledgeCta: "Abrir base de conocimiento →",
      completionCardManualTitle: "Manual oficial de usuario",
      completionCardManualDesc:
        "Guías completas por escenario para atención al cliente, creadores, informes BI y notificaciones.",
      completionCardManualCta: "Abrir manual oficial ↗",
      completionChatTip:
        "Si tienes dudas sobre la app o quieres extraer informes y analizar anuncios GMV Max, pregúntale a la IA en el Chat.",
      completionPrimaryCta: "Empezar a usar TK Copilot",
      completionKeepGuideCta: "Mantener acceso a la guía",
      completionReopenBtn: "Ver resumen final y manual",
      chatDiagGuidedFocusLabel: "Elige un ejemplo o escribe tu duda abajo",
      rulesNuxNavPill: "Más reglas",
      rulesNuxNavTooltip: "Configura reglas predeterminadas y excepciones por tienda",
      csRulesGuideBadge: "Configuración",
      csRulesGuideTitle: "Configura aquí todas las reglas de Atención al Cliente IA",
      csRulesGuideDesc:
        "Funciona con Predeterminado de cuenta + Excepciones por tienda: define una base común y añade excepciones solo donde cambie. Cada opción de la izquierda detalla para qué sirve, o pregunta a la IA en el Chat.",
      affiliateRulesGuideBadge: "Configuración",
      affiliateRulesGuideTitle: "Configura aquí todas las reglas de Creadores IA",
      affiliateRulesGuideDesc:
        "Funciona con Predeterminado de cuenta + Excepciones por tienda: ajusta estándares comunes y añade excepciones por tienda si hace falta. Cada grupo a la izquierda explica su función.",
      chatPromptReturns:
        "Busca los 3 productos más devueltos en {{shopName}} en los últimos 30 días y sus motivos",
      chatPromptDailyReport:
        "Envía cada mañana a las 09:00 el resumen diario de {{shopName}} a mi Feishu",
      chatPromptBadReviews:
        "Analiza las reseñas negativas recientes de {{shopName}} y destaca fallos del producto",
      chatPromptHotProducts:
        "¿Qué productos de {{shopName}} convierten mejor con muestras de creadores este mes?",
      afterSaleGuideTitle: "Revisión de posventa",
      afterSaleGuideBadge: "Plazos destacados",
      afterSaleGuideDesc:
        "Aquí aparecen las solicitudes de posventa que esperan tu decisión. Las más cercanas a su plazo se destacan.",
      afterSaleGuideCta: "Revisar primera solicitud",
      afterSaleEmptyActiveTitle: "No hay solicitudes de posventa esperando tu decisión",
      afterSaleEmptyActiveDesc:
        "Las solicitudes nuevas aparecen aquí al llegar. Las más cercanas a su plazo se destacan.",
      afterSaleEmptyViewAllBtn: "Ver todo el historial",
      badReviewGuideTitle: "Seguimiento de reseñas negativas",
      badReviewGuideDesc:
        "El seguimiento de reseñas negativas es un interruptor en las reglas de atención al cliente y está desactivado hasta que lo actives. En modo IA, la IA contacta al comprador por sí sola: hasta 3 mensajes, con 4, 8 y 16 horas de diferencia. En modo manual lo gestiona una persona. Solo se siguen las reseñas con la puntuación configurada o inferior dentro de los últimos días configurados (por defecto: 3 estrellas, 7 días).",
      badReviewEmptyCleanTitle: "Con los filtros actuales no hay reseñas negativas pendientes",
      badReviewEmptyCleanDesc:
        "Cambia los filtros para ver más. Solo las tiendas locales de EE. UU. sincronizan las reseñas automáticamente; en otras regiones, importa las reseñas negativas con la plantilla de Excel de arriba.",
      aiSuggestionBtn: "Abrir la primera reseña negativa",
      excelImportStep1: "1. Descargar plantilla fuera de EE. UU.",
      excelImportStep2: "2. Subir hoja completada",
      adsTitle: "Análisis de anuncios GMV Max",
      adsReadOnlyBadge: "Solo lectura estricto · Nunca modifica presupuestos ni pujas",
      adsGuideTitle: "Diagnóstico de solo lectura",
      adsGuideDesc:
        "Vista de solo lectura de tus cuentas publicitarias y datos de GMV Max. Nunca cambia presupuestos, pujas ni campañas.",
      adsConnectBtn: "Autorizar acceso de solo lectura",
      adsHealthStripTitle: "Resumen de conexión y sincronización de anuncios (solo lectura)",
      adsHealthAuthorizedLabel: "Cuentas publicitarias autorizadas",
      adsHealthGmvMaxShopsLabel: "Tiendas cubiertas por GMV Max",
      adsHealthSyncLabel: "Estado de sincronización y autorización",
      adsHealthHealthyValue: "Correcto · solo lectura",
      adsHealthAttentionValue: "{{count}} cuenta(s) requieren atención",
      dismissGuide: "Entendido, ocultar",
    },
  },
  fr: {
    onboardingModules: {
      chatDiagnosisTitle: "Essayez l’IA dans le Chat · {{shopName}}",
      chatDiagSectionSubtitle:
        "Testez les 3 types de questions (rapports, publicités et aide sur l’app)",
      chatDiagSectionProgressSubtitle:
        "{{done}}/{{total}} testés — essayez encore {{remaining}} type(s) pour terminer",
      chatDiagSectionFinishingSubtitle:
        "Les {{total}} testés — le guide se terminera après cette réponse",
      chatDiagPendingBadge: "Progression {{done}}/{{total}}",
      chatDiagCardTriedBadge: "Testé ✓",
      chatDiagGuidedFocusRemaining: "Essayez encore {{remaining}} type(s) de question ci-dessous",
      chatDiagCheckupLabel: "Extraire le rapport d’activité",
      chatDiagCheckupPrompt:
        "Extrais le rapport des 7 derniers jours de {{shopName}} (commandes, ventes créateurs, SAV) et résume les 3 priorités du jour.",
      chatDiagAdsLabel: "Analyser les pubs GMV Max",
      chatDiagAdsPrompt:
        "Analyse les dépenses GMV Max, le ROI et les meilleurs produits de {{shopName}}, et indique les campagnes à renforcer ou ajuster.",
      chatDiagCsPlaybookLabel: "Comment utiliser l’application ?",
      chatDiagCsPlaybookPrompt:
        "Explique-moi comment configurer les règles par défaut du compte et les exceptions par boutique pour le SAV et les créateurs.",
      completionEyebrow: "TK Copilot · Prise en main terminée",
      completionTitle: "🎉 Félicitations ! Vous avez terminé toute la prise en main",
      completionSubtitle:
        "Votre boutique, l’affiliation, le SAV IA et le Chat IA sont prêts. Explorez les règles détaillées et le manuel officiel ci-dessous.",
      completionBadgeShop: "Boutique connectée",
      completionBadgeAffiliate: "Plan créateurs prêt",
      completionBadgeCs: "SAV IA prêt",
      completionBadgeChat: "Chat IA testé",
      completionExploreHeading: "Pour aller plus loin",
      completionCardCsRulesTitle: "Règles du service client",
      completionCardCsRulesDesc:
        "Affinez les règles du compte et exceptions par boutique : ton, remboursements, avis négatifs et alertes.",
      completionCardCsRulesCta: "Ouvrir les règles SAV →",
      completionCardAffiliateRulesTitle: "Règles créateurs",
      completionCardAffiliateRulesDesc:
        "Ajustez seuils d’échantillons, limites quotidiennes, relances de ventes et validations humaines.",
      completionCardAffiliateRulesCta: "Ouvrir les règles créateurs →",
      completionCardKnowledgeTitle: "Base de connaissances produit",
      completionCardKnowledgeDesc:
        "Ajoutez notices SKU, FAQ et arguments clés réutilisés par le SAV IA et les messages créateurs.",
      completionCardKnowledgeCta: "Ouvrir la base produit →",
      completionCardManualTitle: "Manuel utilisateur officiel",
      completionCardManualDesc:
        "Guides complets par usage : SAV IA, prospection créateurs, rapports d’activité et alertes.",
      completionCardManualCta: "Ouvrir le manuel ↗",
      completionChatTip:
        "Pour toute question sur l’application ou pour analyser vos ventes et pubs GMV Max, demandez à l’IA dans le Chat.",
      completionPrimaryCta: "Commencer avec TK Copilot",
      completionKeepGuideCta: "Conserver le raccourci guide",
      completionReopenBtn: "Voir le guide de fin & manuel",
      chatDiagGuidedFocusLabel: "Choisissez un exemple ou posez votre question",
      rulesNuxNavPill: "Plus de règles",
      rulesNuxNavTooltip: "Configurer les règles du compte et exceptions par boutique",
      csRulesGuideBadge: "Paramètres",
      csRulesGuideTitle: "Configurez ici toutes les règles du Service Client IA",
      csRulesGuideDesc:
        "Principe Défaut du compte + Exceptions par boutique : définissez la base commune puis ajoutez des exceptions ciblées. Chaque section à gauche explique son rôle — ou demandez à l’IA dans le Chat.",
      affiliateRulesGuideBadge: "Paramètres",
      affiliateRulesGuideTitle: "Configurez ici toutes les règles Créateurs IA",
      affiliateRulesGuideDesc:
        "Principe Défaut du compte + Exceptions par boutique : fixez les standards globaux et ajustez par boutique si besoin. Chaque groupe à gauche explique son fonctionnement.",
      chatPromptReturns:
        "Trouve les 3 produits les plus retournés dans {{shopName}} sur 30 jours et leurs raisons",
      chatPromptDailyReport:
        "Envoie chaque matin à 09:00 le bilan quotidien de {{shopName}} sur mon Feishu",
      chatPromptBadReviews:
        "Analyse les avis négatifs récents de {{shopName}} et identifie les défauts à corriger",
      chatPromptHotProducts:
        "Quels produits de {{shopName}} convertissent le mieux via les échantillons ce mois-ci ?",
      afterSaleGuideTitle: "Examen SAV",
      afterSaleGuideBadge: "Échéances mises en évidence",
      afterSaleGuideDesc:
        "Voici les demandes SAV qui attendent ta décision. Celles proches de leur échéance sont mises en évidence.",
      afterSaleGuideCta: "Examiner le 1er dossier",
      afterSaleEmptyActiveTitle: "Aucune demande SAV n'attend ta décision",
      afterSaleEmptyActiveDesc:
        "Les nouvelles demandes apparaissent ici dès leur arrivée. Celles proches de leur échéance sont mises en évidence.",
      afterSaleEmptyViewAllBtn: "Voir tout l’historique",
      badReviewGuideTitle: "Suivi des avis négatifs",
      badReviewGuideDesc:
        "Le suivi des avis négatifs est un interrupteur des règles du service client, désactivé tant que tu ne l'actives pas. En mode IA, l'IA contacte elle-même l'acheteur : 3 messages au maximum, espacés de 4, 8 et 16 heures. En mode manuel, une personne s'en charge. Seuls les avis ayant au plus le nombre d'étoiles défini, dans les derniers jours définis, sont suivis (par défaut : 3 étoiles, 7 jours).",
      badReviewEmptyCleanTitle: "Aucun avis négatif en attente avec les filtres actuels",
      badReviewEmptyCleanDesc:
        "Modifie les filtres pour en voir davantage. Seules les boutiques locales américaines synchronisent les avis automatiquement ; pour les autres régions, importe les avis négatifs avec le modèle Excel ci-dessus.",
      aiSuggestionBtn: "Ouvrir le premier avis négatif",
      excelImportStep1: "1. Télécharger le modèle hors US",
      excelImportStep2: "2. Importer le fichier complété",
      adsTitle: "Analyse publicitaire GMV Max",
      adsReadOnlyBadge: "Lecture seule stricte · Ne modifie jamais vos budgets ni enchères",
      adsGuideTitle: "Diagnostic en lecture seule",
      adsGuideDesc:
        "Vue en lecture seule de tes comptes publicitaires et des données GMV Max. Elle ne modifie jamais budgets, enchères ni campagnes.",
      adsConnectBtn: "Autoriser l’accès en lecture seule",
      adsHealthStripTitle: "Aperçu de la connexion et de la synchronisation des pubs (lecture seule)",
      adsHealthAuthorizedLabel: "Comptes publicitaires autorisés",
      adsHealthGmvMaxShopsLabel: "Boutiques couvertes GMV Max",
      adsHealthSyncLabel: "État de synchronisation et d'autorisation",
      adsHealthHealthyValue: "Normal · lecture seule",
      adsHealthAttentionValue: "{{count}} compte(s) à vérifier",
      dismissGuide: "Compris, masquer",
    },
  },
  id: {
    onboardingModules: {
      chatDiagnosisTitle: "Coba Minta Bantuan AI · {{shopName}}",
      chatDiagSectionSubtitle:
        "Coba 3 jenis pertanyaan berbeda (laporan, iklan, dan cara pakai aplikasi)",
      chatDiagSectionProgressSubtitle:
        "{{done}}/{{total}} dicoba — coba {{remaining}} jenis lagi untuk menyelesaikan panduan",
      chatDiagSectionFinishingSubtitle:
        "Semua {{total}} dicoba — panduan selesai setelah balasan ini",
      chatDiagPendingBadge: "Progres {{done}}/{{total}}",
      chatDiagCardTriedBadge: "Dicoba ✓",
      chatDiagGuidedFocusRemaining: "Coba {{remaining}} jenis pertanyaan lagi di bawah",
      chatDiagCheckupLabel: "Tarik Laporan Performa Toko",
      chatDiagCheckupPrompt:
        "Tarik laporan operasional 7 hari terakhir untuk {{shopName}} (pesanan, penjualan kreator, retur) dan rangkum 3 prioritas hari ini.",
      chatDiagAdsLabel: "Analisis Iklan GMV Max",
      chatDiagAdsPrompt:
        "Analisis biaya iklan GMV Max, ROI, dan produk terlaris {{shopName}} baru-baru ini, lalu soroti kampanye yang layak ditingkatkan atau disesuaikan.",
      chatDiagCsPlaybookLabel: "Tanya Cara Pakai Aplikasi",
      chatDiagCsPlaybookPrompt:
        "Jelaskan cara mengatur default akun dan pengecualian per toko di Aturan CS serta Aturan Kreator, lalu fitur mana yang sebaiknya dicek lebih dulu.",
      completionEyebrow: "TK Copilot · Panduan Selesai",
      completionTitle: "🎉 Selamat! Semua langkah panduan awal telah selesai",
      completionSubtitle:
        "Toko, jangkauan kreator, CS AI, dan Chat AI sudah siap. Anda dapat menjelajahi pengaturan lanjutan dan panduan resmi di bawah ini.",
      completionBadgeShop: "Toko Terhubung",
      completionBadgeAffiliate: "Rencana Kreator Siap",
      completionBadgeCs: "CS AI Siap",
      completionBadgeChat: "Chat AI Dicoba",
      completionExploreHeading: "Langkah lanjutan yang direkomendasikan",
      completionCardCsRulesTitle: "Aturan Layanan Pelanggan",
      completionCardCsRulesDesc:
        "Sesuaikan default akun dan pengecualian toko untuk gaya balasan, batas refund, ulasan buruk, dan notifikasi.",
      completionCardCsRulesCta: "Buka Aturan CS →",
      completionCardAffiliateRulesTitle: "Aturan Kreator",
      completionCardAffiliateRulesDesc:
        "Atur ambang batas sampel, kuota harian, tindak lanjut penjualan, serta persetujuan tim BD.",
      completionCardAffiliateRulesCta: "Buka Aturan Kreator →",
      completionCardKnowledgeTitle: "Basis Pengetahuan Produk",
      completionCardKnowledgeDesc:
        "Tambahkan panduan SKU, FAQ, dan keunggulan produk yang dipakai otomatis oleh CS AI dan jangkauan kreator.",
      completionCardKnowledgeCta: "Buka Basis Pengetahuan →",
      completionCardManualTitle: "Panduan Resmi (Manual)",
      completionCardManualDesc:
        "Dokumentasi lengkap berdasarkan skenario kerja: CS AI, kreator, laporan analitik, dan saluran notifikasi.",
      completionCardManualCta: "Buka Manual Resmi ↗",
      completionChatTip:
        "Kapan pun ada pertanyaan soal aplikasi atau ingin menarik laporan dan analisis iklan GMV Max, langsung tanya AI di Chat.",
      completionPrimaryCta: "Mulai Pakai TK Copilot",
      completionKeepGuideCta: "Simpan Ikon Panduan",
      completionReopenBtn: "Lihat Panduan Akhir & Manual",
      chatDiagGuidedFocusLabel: "Pilih contoh di bawah atau tanya langsung",
      rulesNuxNavPill: "Aturan lain",
      rulesNuxNavTooltip: "Atur default akun dan pengecualian per toko di sini",
      csRulesGuideBadge: "Pengaturan",
      csRulesGuideTitle: "Atur semua aturan Layanan Pelanggan AI di sini",
      csRulesGuideDesc:
        "Memakai pola Default Akun + Pengecualian per Toko: tetapkan standar umum lalu tambahkan pengecualian hanya untuk toko yang berbeda. Setiap menu di kiri menjelaskan fungsinya — atau tanya AI di Chat.",
      affiliateRulesGuideBadge: "Pengaturan",
      affiliateRulesGuideTitle: "Atur semua aturan Kreator AI di sini",
      affiliateRulesGuideDesc:
        "Memakai pola Default Akun + Pengecualian per Toko: atur standar bersama untuk semua toko dan pengecualian bila perlu. Pilih tiap menu di kiri untuk melihat penjelasan lengkapnya.",
      chatPromptReturns:
        "Cari 3 produk paling sering diretur di {{shopName}} selama 30 hari terakhir beserta alasannya",
      chatPromptDailyReport:
        "Kirim ringkasan operasional {{shopName}} kemarin ke Feishu saya setiap jam 09:00 pagi",
      chatPromptBadReviews:
        "Analisis ulasan buruk terbaru di {{shopName}} dan soroti masalah produk yang perlu diperbaiki",
      chatPromptHotProducts:
        "Produk apa di {{shopName}} dengan konversi sampel kreator terbaik bulan ini?",
      afterSaleGuideTitle: "Tinjauan Purna Jual",
      afterSaleGuideBadge: "Tenggat disorot",
      afterSaleGuideDesc:
        "Daftar permintaan purna jual yang menunggu keputusanmu. Yang mendekati tenggat disorot.",
      afterSaleGuideCta: "Periksa Kasus Pertama",
      afterSaleEmptyActiveTitle: "Tidak ada permintaan purna jual yang menunggu keputusanmu",
      afterSaleEmptyActiveDesc:
        "Permintaan baru muncul di sini saat masuk. Yang mendekati tenggat disorot.",
      afterSaleEmptyViewAllBtn: "Lihat semua riwayat",
      badReviewGuideTitle: "Tindak Lanjut Ulasan Buruk",
      badReviewGuideDesc:
        "Tindak lanjut ulasan buruk adalah sakelar di aturan layanan pelanggan dan mati sampai kamu menyalakannya. Pada mode AI, AI menghubungi pembeli sendiri: maksimal 3 pesan dengan jeda 4, 8, dan 16 jam. Pada mode manual, seseorang yang menanganinya. Hanya ulasan dengan bintang sama atau di bawah yang ditetapkan, dalam beberapa hari terakhir yang ditetapkan, yang ditindaklanjuti (bawaan: 3 bintang, 7 hari).",
      badReviewEmptyCleanTitle: "Tidak ada ulasan buruk yang menunggu dengan filter saat ini",
      badReviewEmptyCleanDesc:
        "Ubah filter untuk melihat lebih banyak. Hanya toko lokal AS yang menyinkronkan ulasan otomatis; untuk toko di wilayah lain, impor ulasan buruk dengan templat Excel di atas.",
      aiSuggestionBtn: "Buka ulasan buruk pertama",
      excelImportStep1: "1. Unduh templat ulasan non-AS",
      excelImportStep2: "2. Unggah tabel yang sudah diisi",
      adsTitle: "Analitik Iklan GMV Max",
      adsReadOnlyBadge: "Hanya Baca Ketat · Tidak pernah mengubah anggaran atau tawaran iklan Anda",
      adsGuideTitle: "Diagnostik Hanya-Baca",
      adsGuideDesc:
        "Tampilan baca-saja untuk akun iklan dan data GMV Max-mu. Tidak pernah mengubah anggaran, tawaran, atau kampanye.",
      adsConnectBtn: "Otorisasi Akses Iklan (Hanya Baca)",
      adsHealthStripTitle: "Ringkasan Koneksi & Sinkronisasi Iklan (Baca-saja)",
      adsHealthAuthorizedLabel: "Akun Iklan yang Diotorisasi",
      adsHealthGmvMaxShopsLabel: "Toko Tercakup GMV Max",
      adsHealthSyncLabel: "Status Sinkronisasi & Otorisasi",
      adsHealthHealthyValue: "Sehat · baca-saja",
      adsHealthAttentionValue: "{{count}} akun perlu perhatian",
      dismissGuide: "Mengerti, sembunyikan",
    },
  },
  it: {
    onboardingModules: {
      chatDiagnosisTitle: "Prova l’assistente IA in Chat · {{shopName}}",
      chatDiagSectionSubtitle:
        "Prova tutti e 3 i tipi di domande (report, annunci e guida all’app)",
      chatDiagSectionProgressSubtitle:
        "{{done}}/{{total}} provati — prova altri {{remaining}} tipi per completare",
      chatDiagSectionFinishingSubtitle:
        "Tutti e {{total}} provati — la guida terminerà dopo questa risposta",
      chatDiagPendingBadge: "Avanzamento {{done}}/{{total}}",
      chatDiagCardTriedBadge: "Provato ✓",
      chatDiagGuidedFocusRemaining: "Prova altri {{remaining}} tipi di domande qui sotto",
      chatDiagCheckupLabel: "Estrai report operativo negozio",
      chatDiagCheckupPrompt:
        "Estrai il report operativo degli ultimi 7 giorni per {{shopName}} (ordini, vendite creator, post-vendita) e indica le 3 priorità di oggi.",
      chatDiagAdsLabel: "Analizza annunci GMV Max",
      chatDiagAdsPrompt:
        "Analizza spesa, ROI e prodotti più convertiti su GMV Max per {{shopName}} e indica le campagne da scalare o rivedere.",
      chatDiagCsPlaybookLabel: "Chiedi come funziona l’app",
      chatDiagCsPlaybookPrompt:
        "Spiegami come configurare i valori predefiniti dell’account e le eccezioni per negozio nelle Regole CS e Regole Creator.",
      completionEyebrow: "TK Copilot · Onboarding completato",
      completionTitle: "🎉 Congratulazioni! Hai completato tutto l’onboarding",
      completionSubtitle:
        "Negozio, outreach creator, CS IA e Chat IA sono pronti. Qui sotto puoi approfondire le impostazioni e consultare il manuale ufficiale.",
      completionBadgeShop: "Negozio collegato",
      completionBadgeAffiliate: "Piano creator pronto",
      completionBadgeCs: "CS IA pronto",
      completionBadgeChat: "Chat IA provata",
      completionExploreHeading: "Cosa puoi esplorare adesso",
      completionCardCsRulesTitle: "Regole servizio clienti",
      completionCardCsRulesDesc:
        "Rifinisci regole account ed eccezioni per negozio: tono, soglie rimborso, recensioni negative e avvisi.",
      completionCardCsRulesCta: "Apri regole CS →",
      completionCardAffiliateRulesTitle: "Regole creator",
      completionCardAffiliateRulesDesc:
        "Regola soglie campioni, limiti giornalieri, follow-up vendite e approvazioni del team BD.",
      completionCardAffiliateRulesCta: "Apri regole creator →",
      completionCardKnowledgeTitle: "Knowledge base prodotti",
      completionCardKnowledgeDesc:
        "Aggiungi guide SKU, FAQ e punti di forza riutilizzati da CS IA e messaggi ai creator.",
      completionCardKnowledgeCta: "Apri knowledge base →",
      completionCardManualTitle: "Manuale utente ufficiale",
      completionCardManualDesc:
        "Guide complete per ogni flusso: CS IA, creator, report BI, attività pianificate e notifiche.",
      completionCardManualCta: "Apri il manuale ↗",
      completionChatTip:
        "Per qualsiasi dubbio sull’app o per estrarre report e analizzare annunci GMV Max, chiedi pure all’IA nella Chat.",
      completionPrimaryCta: "Inizia a usare TK Copilot",
      completionKeepGuideCta: "Mantieni icona guida",
      completionReopenBtn: "Apri riepilogo finale e manuale",
      chatDiagGuidedFocusLabel: "Scegli un esempio qui sotto o chiedi pure",
      rulesNuxNavPill: "Altre regole",
      rulesNuxNavTooltip: "Configura regole account ed eccezioni per negozio",
      csRulesGuideBadge: "Impostazioni",
      csRulesGuideTitle: "Configura qui tutte le regole del Servizio Clienti IA",
      csRulesGuideDesc:
        "Usa Predefinito account + Eccezioni per negozio: imposta la regola comune e aggiungi eccezioni solo dove serve. Ogni voce a sinistra spiega il comportamento — o chiedi all’IA in Chat.",
      affiliateRulesGuideBadge: "Impostazioni",
      affiliateRulesGuideTitle: "Configura qui tutte le regole Creator IA",
      affiliateRulesGuideDesc:
        "Usa Predefinito account + Eccezioni per negozio: definisci gli standard comuni e aggiungi eccezioni per singolo negozio. Seleziona ogni voce a sinistra per leggere i dettagli.",
      chatPromptReturns:
        "Trova i 3 prodotti più restituiti in {{shopName}} negli ultimi 30 giorni e i relativi motivi",
      chatPromptDailyReport:
        "Invia ogni mattina alle 09:00 il riepilogo di ieri per {{shopName}} su Feishu",
      chatPromptBadReviews:
        "Analizza le recensioni negative recenti di {{shopName}} ed evidenzia i difetti da risolvere",
      chatPromptHotProducts:
        "Quali prodotti di {{shopName}} convertono meglio dai campioni creator questo mese?",
      afterSaleGuideTitle: "Revisione assistenza post-vendita",
      afterSaleGuideBadge: "Scadenze evidenziate",
      afterSaleGuideDesc:
        "Qui trovi le richieste di assistenza post-vendita in attesa della tua decisione. Quelle vicine alla scadenza sono evidenziate.",
      afterSaleGuideCta: "Controlla la prima richiesta",
      afterSaleEmptyActiveTitle: "Nessuna richiesta di assistenza post-vendita in attesa",
      afterSaleEmptyActiveDesc:
        "Le nuove richieste compaiono qui appena arrivano. Quelle vicine alla scadenza sono evidenziate.",
      afterSaleEmptyViewAllBtn: "Vedi tutto lo storico",
      badReviewGuideTitle: "Follow-up delle recensioni negative",
      badReviewGuideDesc:
        "Il follow-up delle recensioni negative è un interruttore nelle regole del servizio clienti ed è spento finché non lo attivi. In modalità IA, l'IA contatta da sola l'acquirente: al massimo 3 messaggi a distanza di 4, 8 e 16 ore. In modalità manuale se ne occupa una persona. Vengono seguite solo le recensioni con il numero di stelle impostato o inferiore negli ultimi giorni impostati (predefinito: 3 stelle, 7 giorni).",
      badReviewEmptyCleanTitle: "Con i filtri attuali nessuna recensione negativa è in attesa",
      badReviewEmptyCleanDesc:
        "Cambia i filtri per vedere altro. Solo i negozi locali USA sincronizzano le recensioni in automatico; per gli altri paesi importa le recensioni negative con il modello Excel qui sopra.",
      aiSuggestionBtn: "Apri la prima recensione negativa",
      excelImportStep1: "1. Scarica il modello recensioni non-US",
      excelImportStep2: "2. Carica il foglio compilato",
      adsTitle: "Analisi inserzioni GMV Max",
      adsReadOnlyBadge: "Sola lettura rigorosa · Non modifica mai budget o offerte",
      adsGuideTitle: "Diagnostica in sola lettura",
      adsGuideDesc:
        "Vista in sola lettura dei tuoi account pubblicitari e dei dati GMV Max. Non modifica mai budget, offerte o campagne.",
      adsConnectBtn: "Autorizza accesso in sola lettura",
      adsHealthStripTitle: "Panoramica collegamento e sincronizzazione annunci (sola lettura)",
      adsHealthAuthorizedLabel: "Account pubblicitari autorizzati",
      adsHealthGmvMaxShopsLabel: "Negozi coperti GMV Max",
      adsHealthSyncLabel: "Stato di sincronizzazione e autorizzazione",
      adsHealthHealthyValue: "Regolare · sola lettura",
      adsHealthAttentionValue: "{{count}} account richiede attenzione",
      dismissGuide: "Ho capito, nascondi",
    },
  },
  th: {
    onboardingModules: {
      chatDiagnosisTitle: "ลองสั่ง AI ช่วยทำงานในแชต · {{shopName}}",
      chatDiagSectionSubtitle:
        "ลองถามทั้ง 3 หมวดคำถาม (ดึงรายงาน วิเคราะห์โฆษณา และถามวิธีใช้แอป)",
      chatDiagSectionProgressSubtitle:
        "ลองแล้ว {{done}}/{{total}} หมวด — ลองอีก {{remaining}} หมวดเพื่อจบการแนะนำ",
      chatDiagSectionFinishingSubtitle:
        "ลองครบ {{total}} หมวดแล้ว — จะจบการแนะนำเมื่อ AI ตอบรอบนี้เสร็จ",
      chatDiagPendingBadge: "ความคืบหน้า {{done}}/{{total}}",
      chatDiagCardTriedBadge: "ลองแล้ว ✓",
      chatDiagGuidedFocusRemaining: "ลองอีก {{remaining}} หมวดคำถามด้านล่าง",
      chatDiagCheckupLabel: "ดึงรายงานยอดขายและร้านค้า",
      chatDiagCheckupPrompt:
        "ช่วยดึงรายงานผลดำเนินงาน 7 วันล่าสุดของร้าน {{shopName}} (คำสั่งซื้อ ยอดขายครีเอเตอร์ การคืนเงิน/คืนสินค้า) และสรุป 3 งานด่วนวันนี้",
      chatDiagAdsLabel: "วิเคราะห์โฆษณา GMV Max",
      chatDiagAdsPrompt:
        "ช่วยวิเคราะห์ค่าโฆษณา GMV Max ค่า ROI และสินค้าที่ทำยอดหลักของร้าน {{shopName}} พร้อมชี้แคมเปญที่ควรเพิ่มงบหรือปรับแก้",
      chatDiagCsPlaybookLabel: "ถามวิธีใช้งานซอฟต์แวร์",
      chatDiagCsPlaybookPrompt:
        "ช่วยอธิบายวิธีตั้งค่ากฎเริ่มต้นทั้งบัญชีและข้อยกเว้นรายร้านในหน้า กฎบริการลูกค้า และ กฎครีเอเตอร์ พร้อมแนะนำจุดที่ควรดูเป็นอันดับแรก",
      completionEyebrow: "TK Copilot · ตั้งค่าเริ่มต้นครบแล้ว",
      completionTitle: "🎉 ยินดีด้วย! คุณทำขั้นตอนแนะนำเริ่มต้นครบทั้งหมดแล้ว",
      completionSubtitle:
        "ร้านค้า แผนชวนครีเอเตอร์ AI บริการลูกค้า และแชต AI พร้อมใช้งานแล้ว สามารถสำรวจการตั้งค่าเพิ่มเติมและคู่มือทางการด้านล่างได้ทุกเมื่อ",
      completionBadgeShop: "เชื่อมต่อร้านแล้ว",
      completionBadgeAffiliate: "แผนครีเอเตอร์พร้อม",
      completionBadgeCs: "AI บริการลูกค้าพร้อม",
      completionBadgeChat: "ลองแชต AI แล้ว",
      completionExploreHeading: "แนะนำจุดที่ควรสำรวจต่อ",
      completionCardCsRulesTitle: "กฎบริการลูกค้า",
      completionCardCsRulesDesc:
        "ปรับละเอียดทั้งกฎหลักและข้อยกเว้นรายร้าน เช่น น้ำเสียงตอบแชต วงเงินคืนเงิน ติดตามรีวิวแย่ และการแจ้งเตือน",
      completionCardCsRulesCta: "เปิดหน้ากฎบริการลูกค้า →",
      completionCardAffiliateRulesTitle: "กฎครีเอเตอร์",
      completionCardAffiliateRulesDesc:
        "ตั้งเกณฑ์อนุมัติตัวอย่าง โควตาติดต่อรายวัน การติดตามยอดขายหลังส่งตัวอย่าง และกฎอนุมัติทีม BD",
      completionCardAffiliateRulesCta: "เปิดหน้ากฎครีเอเตอร์ →",
      completionCardKnowledgeTitle: "คลังความรู้สินค้า",
      completionCardKnowledgeDesc:
        "เพิ่มวิธีใช้งาน คำถามที่พบบ่อย และจุดขาย SKU เพื่อให้ทั้ง AI บริการลูกค้าและแชตชวนครีเอเตอร์นำไปอ้างอิง",
      completionCardKnowledgeCta: "เปิดคลังความรู้ →",
      completionCardManualTitle: "คู่มือใช้งานทางการ (Manual)",
      completionCardManualDesc:
        "คู่มือครบทุกสถานการณ์ ทั้ง AI บริการลูกค้า ครีเอเตอร์ รายงานวิเคราะห์ งานตั้งเวลา และการแจ้งเตือน",
      completionCardManualCta: "เปิดคู่มือทางการ ↗",
      completionChatTip:
        "หากสงสัยวิธีใช้งานส่วนไหน หรืออยากดึงรายงานและวิเคราะห์โฆษณา GMV Max สามารถกลับมาถาม AI ในหน้า แชต ได้ตลอดเวลา",
      completionPrimaryCta: "เริ่มใช้งาน TK Copilot",
      completionKeepGuideCta: "เก็บปุ่มคู่มือไว้ที่แถบซ้าย",
      completionReopenBtn: "ดูสรุปหลังตั้งค่า & คู่มือ",
      chatDiagGuidedFocusLabel: "เลือกตัวอย่างด้านล่างหรือพิมพ์ถามได้ทันที",
      rulesNuxNavPill: "ตั้งค่าเพิ่ม",
      rulesNuxNavTooltip: "ตั้งค่ากฎเริ่มต้นของบัญชีและข้อยกเว้นเฉพาะร้านได้ที่นี่",
      csRulesGuideBadge: "ตั้งค่าละเอียด",
      csRulesGuideTitle: "ตั้งค่ากฎบริการลูกค้า AI ทั้งหมดได้ที่นี่",
      csRulesGuideDesc:
        "ใช้ระบบค่าเริ่มต้นทั้งบัญชี + ข้อยกเว้นรายร้าน: ตั้งค่าหลักด้านบน แล้วเพิ่มข้อยกเว้นเฉพาะร้านที่แตกต่าง แต่ละหัวข้อด้านซ้ายมีคำอธิบายครบ หรือถาม AI ในแชตได้ตลอดเวลา",
      affiliateRulesGuideBadge: "ตั้งค่าละเอียด",
      affiliateRulesGuideTitle: "ตั้งค่ากฎครีเอเตอร์ AI ทั้งหมดได้ที่นี่",
      affiliateRulesGuideDesc:
        "ใช้ระบบค่าเริ่มต้นทั้งบัญชี + ข้อยกเว้นรายร้าน: ตั้งเกณฑ์มาตรฐานร่วมกันและปรับเฉพาะร้านได้ตามต้องการ คลิกดูคำอธิบายแต่ละหัวข้อด้านซ้าย หรือถาม AI ในแชตได้ทุกเมื่อ",
      chatPromptReturns:
        "ค้นหาสินค้าที่ถูกคืนมากที่สุด 3 อันดับใน {{shopName}} ช่วง 30 วันที่ผ่านมาพร้อมสาเหตุ",
      chatPromptDailyReport: "ส่งรายงานสรุปยอดเมื่อวานของ {{shopName}} เข้า Feishu ทุกเช้า 09:00 น.",
      chatPromptBadReviews: "วิเคราะห์รีวิวแง่ลบล่าสุดของ {{shopName}} และชี้จุดที่สินค้าควรปรับปรุง",
      chatPromptHotProducts: "เดือนนี้สินค้าใดใน {{shopName}} ที่ครีเอเตอร์นำไปปักตะกร้าขายดีที่สุด",
      afterSaleGuideTitle: "ตรวจสอบหลังการขาย",
      afterSaleGuideBadge: "เน้นรายการใกล้ครบกำหนด",
      afterSaleGuideDesc:
        "รายการคำขอหลังการขายที่รอให้คุณตัดสินใจ รายการที่ใกล้ครบกำหนดจะถูกเน้น",
      afterSaleGuideCta: "ตรวจคำขอแรก",
      afterSaleEmptyActiveTitle: "ไม่มีคำขอหลังการขายที่รอคุณดำเนินการ",
      afterSaleEmptyActiveDesc:
        "คำขอใหม่จะแสดงที่นี่เมื่อเข้ามา รายการที่ใกล้ครบกำหนดจะถูกเน้น",
      afterSaleEmptyViewAllBtn: "ดูประวัติทั้งหมด",
      badReviewGuideTitle: "ติดตามรีวิวแย่",
      badReviewGuideDesc:
        "การติดตามรีวิวแย่เป็นสวิตช์ในกฎบริการลูกค้า และปิดอยู่จนกว่าคุณจะเปิด เมื่อเปิดในโหมด AI ตัว AI จะติดต่อผู้ซื้อเอง สูงสุด 3 ข้อความ ห่างกัน 4, 8 และ 16 ชั่วโมง ส่วนโหมดแมนนวลให้คนดูแลเอง ระบบจะติดตามเฉพาะรีวิวที่ได้ดาวไม่เกินที่ตั้งไว้ภายในจำนวนวันล่าสุดที่ตั้งไว้ (ค่าเริ่มต้น: 3 ดาว, 7 วัน)",
      badReviewEmptyCleanTitle: "ไม่มีรีวิวแย่ที่รอดำเนินการตามตัวกรองปัจจุบัน",
      badReviewEmptyCleanDesc:
        "ลองเปลี่ยนตัวกรองเพื่อดูเพิ่มเติม เฉพาะร้านในสหรัฐฯ เท่านั้นที่ซิงก์รีวิวอัตโนมัติ ร้านในภูมิภาคอื่นให้นำเข้ารีวิวแย่ด้วยเทมเพลต Excel ด้านบน",
      aiSuggestionBtn: "เปิดรีวิวแย่รายการแรก",
      excelImportStep1: "1. ดาวน์โหลดเทมเพลตรีวิวนอกสหรัฐฯ",
      excelImportStep2: "2. อัปโหลดไฟล์ที่กรอกแล้ว",
      adsTitle: "วิเคราะห์โฆษณา GMV Max",
      adsReadOnlyBadge: "สิทธิ์อ่านอย่างเดียว · ไม่แก้ไขงบประมาณหรือราคาประมูลของคุณเด็ดขาด",
      adsGuideTitle: "วิเคราะห์แบบอ่านอย่างเดียว",
      adsGuideDesc: "ดูบัญชีโฆษณาและข้อมูล GMV Max แบบอ่านอย่างเดียว ไม่แก้ไขงบประมาณ ราคาประมูล หรือแคมเปญ",
      adsConnectBtn: "อนุญาตสิทธิ์แบบอ่านอย่างเดียว",
      adsHealthStripTitle: "ภาพรวมการเชื่อมต่อและการซิงก์โฆษณา (อ่านอย่างเดียว)",
      adsHealthAuthorizedLabel: "บัญชีโฆษณาที่อนุญาตแล้ว",
      adsHealthGmvMaxShopsLabel: "ร้านค้าที่ครอบคลุม GMV Max",
      adsHealthSyncLabel: "สถานะการซิงก์และการอนุญาต",
      adsHealthHealthyValue: "ปกติ · อ่านอย่างเดียว",
      adsHealthAttentionValue: "มี {{count}} บัญชีต้องตรวจสอบ",
      dismissGuide: "เข้าใจแล้ว ซ่อนคำแนะนำ",
    },
  },
};
