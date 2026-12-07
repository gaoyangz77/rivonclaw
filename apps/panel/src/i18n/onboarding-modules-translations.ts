import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingModules: {
    chatDiagnosisTitle: "Try Asking AI in Chat · {{shopName}}",
    chatDiagSectionSubtitle:
      "Pull live store reports, inspect shop status, or ask how any setting works",
    chatDiagPendingBadge: "Try AI Chat",
    chatDiagCheckupLabel: "Pull Store Performance Report",
    chatDiagCheckupPrompt:
      "Pull the 7-day operations report for {{shopName}} (orders, affiliate sales, after-sale & refund rate) and highlight today's top 3 priorities.",
    chatDiagAffiliateLabel: "Check CS & Affiliate Queue",
    chatDiagAffiliatePrompt:
      "Check unread buyer inquiries, pending creator sample requests, and urgent after-sale deadlines in {{shopName}} right now.",
    chatDiagCsPlaybookLabel: "Ask How TK Copilot Works",
    chatDiagCsPlaybookPrompt:
      "Explain how CS Rules and Creator Rules work in TK Copilot with account defaults vs. per-shop overrides, and which settings I should check first.",
    chatDiagGuidedFocusLabel: "Pick an example below or ask anything",
    rulesNuxNavPill: "More rules",
    rulesNuxNavTooltip:
      "Configure account defaults and per-shop overrides here — open to view details for every rule",
    csRulesGuideBadge: "Full Settings",
    csRulesGuideTitle: "Configure every AI Customer Service rule here",
    csRulesGuideDesc:
      "Rules use Account Defaults + Per-Shop Overrides: set shared defaults above, then add exceptions only for shops that differ. Each item on the left explains its behavior (AI switch, tone, auto-refund & after-sale limits, bad-review follow-up, escalation alerts, and unpaid reminders) — or ask AI in Chat anytime.",
    affiliateRulesGuideBadge: "Full Settings",
    affiliateRulesGuideTitle: "Configure every AI Creator rule here",
    affiliateRulesGuideDesc:
      "Rules use Account Defaults + Per-Shop Overrides: set shared defaults across all shops and add exceptions only where needed. Select any rule on the left to read full details (AI Creator switch, sample thresholds, reply tone, daily outreach limit, post-fulfillment follow-up, approvals, and BD rules) — or ask AI in Chat anytime.",
    chatPromptReturns:
      "Find the top 3 returned products in {{shopName}} over the last 30 days and their reasons",
    chatPromptDailyReport:
      "Send yesterday's {{shopName}} operations summary to my Feishu every morning at 09:00",
    chatPromptBadReviews:
      "Analyze recent bad reviews in {{shopName}} and highlight product defects to fix",
    chatPromptHotProducts:
      "Which products in {{shopName}} have the best creator sample conversion rate this month?",
    afterSaleGuideTitle: "After-Sale Review",
    afterSaleGuideBadge: "Deadlines highlighted",
    afterSaleGuideDesc:
      "Lists after-sale requests waiting for your decision. Requests close to their deadline are highlighted.",
    afterSaleGuideCta: "Inspect First Request",
    afterSaleEmptyActiveTitle: "No after-sale requests are waiting for you",
    afterSaleEmptyActiveDesc:
      "New requests appear here as they arrive. Requests close to their deadline are highlighted.",
    afterSaleEmptyViewAllBtn: "View all historical requests",
    badReviewGuideTitle: "Bad-Review Follow-up",
    badReviewGuideDesc:
      "Bad-review follow-up is a switch in Customer Service rules and is off until you turn it on. When it is on in AI mode, the AI contacts the buyer by itself: up to 3 messages, 4, 8 and 16 hours apart. In manual mode a person handles it. Only reviews at or below the configured stars within the configured recent days are followed up (default: 3 stars, 7 days).",
    badReviewEmptyCleanTitle: "No bad reviews waiting under the current filters",
    badReviewEmptyCleanDesc:
      "Change the filters to see more. Only US local shops sync reviews automatically; for shops in other regions, import bad reviews with the Excel template above.",
    aiSuggestionBtn: "Open first bad review",
    excelImportStep1: "1. Download non-US bad review template",
    excelImportStep2: "2. Upload completed spreadsheet",
    adsTitle: "GMV Max Ads Analytics",
    adsReadOnlyBadge: "Strict Read-Only · Never modifies your ad budgets or bids",
    adsGuideTitle: "Read-Only GMV Max Diagnostics",
    adsGuideDesc:
      "Read-only view of your ad accounts and GMV Max data. It never changes budgets, bids or campaigns.",
    adsConnectBtn: "Authorize Read-Only Ads Access",
    adsHealthStripTitle: "Ads Connection & Sync Overview (Read-Only)",
    adsHealthAuthorizedLabel: "Authorized Ad Accounts",
    adsHealthGmvMaxShopsLabel: "GMV Max Covered Shops",
    adsHealthSyncLabel: "Sync & Authorization Status",
    adsHealthHealthyValue: "Healthy · Read-Only",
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
      chatDiagSectionSubtitle: "可自动拉取经营报表、查看店铺实况，对软件有任何疑问也能直接问 AI",
      chatDiagPendingBadge: "体验 AI 对话",
      chatDiagCheckupLabel: "自动拉取店铺经营报表",
      chatDiagCheckupPrompt:
        "帮我拉取「{{shopName}}」近 7 天的核心经营报表（订单销量、达人带货表现、售后退款概况），并总结今天最优先处理的 3 件事。",
      chatDiagAffiliateLabel: "盘点客服与达人待办实况",
      chatDiagAffiliatePrompt:
        "帮我查一下「{{shopName}}」当前未读买家咨询、待审达人申样和临近时限的售后单，告诉我哪些最紧急。",
      chatDiagCsPlaybookLabel: "软件怎么用？随时问 AI",
      chatDiagCsPlaybookPrompt:
        "帮我介绍一下 TK匠 的「客服规则」和「达人规则」怎么用全账号默认和单店例外来配置，新手最建议先看哪几项？",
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
        "Shop-Berichte abrufen, aktuellen Betrieb prüfen oder Fragen zur App stellen",
      chatDiagPendingBadge: "KI-Chat testen",
      chatDiagCheckupLabel: "Shop-Bericht automatisch abrufen",
      chatDiagCheckupPrompt:
        "Erstelle einen 7-Tage-Bericht für {{shopName}} (Bestellungen, Creator-Umsatz, Retouren) und nenne die Top-3-Prioritäten für heute.",
      chatDiagAffiliateLabel: "Support- & Creator-Status prüfen",
      chatDiagAffiliatePrompt:
        "Prüfe offene Käuferfragen, ausstehende Musteranfragen und dringende After-Sales-Fälle in {{shopName}}.",
      chatDiagCsPlaybookLabel: "Wie funktioniert die App?",
      chatDiagCsPlaybookPrompt:
        "Erkläre mir, wie Kontostandards und Shop-Ausnahmen bei Kundenservice- und Creator-Regeln funktionieren und was ich zuerst prüfen sollte.",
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
        "Extrae informes reales, revisa el estado de la tienda o pregunta cómo usar la app",
      chatDiagPendingBadge: "Probar Chat IA",
      chatDiagCheckupLabel: "Extraer informe operativo",
      chatDiagCheckupPrompt:
        "Genera el informe de los últimos 7 días de {{shopName}} (pedidos, ventas con creadores y posventa) y resume las 3 prioridades de hoy.",
      chatDiagAffiliateLabel: "Revisar cola de CS y creadores",
      chatDiagAffiliatePrompt:
        "Revisa consultas sin leer, solicitudes de muestras pendientes y plazos urgentes de posventa en {{shopName}}.",
      chatDiagCsPlaybookLabel: "¿Cómo funciona la app?",
      chatDiagCsPlaybookPrompt:
        "Explícame cómo configurar valores predeterminados de cuenta y excepciones por tienda en Reglas de CS y de Creadores.",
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
        "Extrayez des rapports, vérifiez l’état de la boutique ou posez vos questions sur l’outil",
      chatDiagPendingBadge: "Essayer le Chat IA",
      chatDiagCheckupLabel: "Extraire le rapport d’activité",
      chatDiagCheckupPrompt:
        "Extrais le rapport des 7 derniers jours de {{shopName}} (commandes, ventes créateurs, SAV) et résume les 3 priorités du jour.",
      chatDiagAffiliateLabel: "Vérifier l’état SAV & créateurs",
      chatDiagAffiliatePrompt:
        "Vérifie les messages clients non lus, les demandes d’échantillons en attente et les échéances SAV urgentes pour {{shopName}}.",
      chatDiagCsPlaybookLabel: "Comment utiliser l’application ?",
      chatDiagCsPlaybookPrompt:
        "Explique-moi comment configurer les règles par défaut du compte et les exceptions par boutique pour le SAV et les créateurs.",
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
        "Tarik laporan toko otomatis, cek kondisi operasional, atau tanya cara pakai fitur apa pun",
      chatDiagPendingBadge: "Coba Chat AI",
      chatDiagCheckupLabel: "Tarik Laporan Performa Toko",
      chatDiagCheckupPrompt:
        "Tarik laporan operasional 7 hari terakhir untuk {{shopName}} (pesanan, penjualan kreator, retur) dan rangkum 3 prioritas hari ini.",
      chatDiagAffiliateLabel: "Cek Antrean CS & Kreator",
      chatDiagAffiliatePrompt:
        "Periksa pesan pembeli yang belum dibaca, pengajuan sampel tertunda, dan batas waktu purna jual mendesak di {{shopName}}.",
      chatDiagCsPlaybookLabel: "Tanya Cara Pakai Aplikasi",
      chatDiagCsPlaybookPrompt:
        "Jelaskan cara mengatur default akun dan pengecualian per toko di Aturan CS serta Aturan Kreator, lalu fitur mana yang sebaiknya dicek lebih dulu.",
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
        "Estrai report automatici, controlla lo stato del negozio o chiedi come usare ogni funzione",
      chatDiagPendingBadge: "Prova Chat IA",
      chatDiagCheckupLabel: "Estrai report operativo negozio",
      chatDiagCheckupPrompt:
        "Estrai il report operativo degli ultimi 7 giorni per {{shopName}} (ordini, vendite creator, post-vendita) e indica le 3 priorità di oggi.",
      chatDiagAffiliateLabel: "Controlla code CS e Creator",
      chatDiagAffiliatePrompt:
        "Controlla domande clienti non lette, richieste campioni in attesa e scadenze post-vendita urgenti in {{shopName}}.",
      chatDiagCsPlaybookLabel: "Chiedi come funziona l’app",
      chatDiagCsPlaybookPrompt:
        "Spiegami come configurare i valori predefiniti dell’account e le eccezioni per negozio nelle Regole CS e Regole Creator.",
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
        "ดึงรายงานธุรกิจอัตโนมัติ ตรวจสถานะร้าน หรือถามวิธีตั้งค่าและใช้งานซอฟต์แวร์ได้ทันที",
      chatDiagPendingBadge: "ลองแชต AI",
      chatDiagCheckupLabel: "ดึงรายงานยอดขายและร้านค้า",
      chatDiagCheckupPrompt:
        "ช่วยดึงรายงานผลดำเนินงาน 7 วันล่าสุดของร้าน {{shopName}} (คำสั่งซื้อ ยอดขายครีเอเตอร์ การคืนเงิน/คืนสินค้า) และสรุป 3 งานด่วนวันนี้",
      chatDiagAffiliateLabel: "ตรวจคิวบริการลูกค้าและครีเอเตอร์",
      chatDiagAffiliatePrompt:
        "ช่วยตรวจข้อความผู้ซื้อที่ยังไม่อ่าน คำขอตัวอย่างรออนุมัติ และเคสหลังการขายที่ใกล้ครบกำหนดในร้าน {{shopName}}",
      chatDiagCsPlaybookLabel: "ถามวิธีใช้งานซอฟต์แวร์",
      chatDiagCsPlaybookPrompt:
        "ช่วยอธิบายวิธีตั้งค่ากฎเริ่มต้นทั้งบัญชีและข้อยกเว้นรายร้านในหน้า กฎบริการลูกค้า และ กฎครีเอเตอร์ พร้อมแนะนำจุดที่ควรดูเป็นอันดับแรก",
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
