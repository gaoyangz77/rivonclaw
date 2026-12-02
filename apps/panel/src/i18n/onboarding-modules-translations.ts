import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingModules: {
    chatDiagnosisTitle: "1-Click Store Diagnosis for {{shopName}}",
    chatDiagSectionSubtitle: "Click any card to run an instant store diagnosis",
    chatDiagPendingBadge: "1-Click Store Checkup",
    chatDiagCheckupLabel: "Full Store Checkup",
    chatDiagCheckupPrompt:
      "Run a full store checkup for {{shopName}}: summarize unread buyer inquiries, pending creator sample reviews, urgent after-sale risks, and the top 3 priorities I should handle today.",
    chatDiagAffiliateLabel: "Hero Product & 7-Day Seeding Plan",
    chatDiagAffiliatePrompt:
      "Analyze {{shopName}} to pick our top affiliate hero product and build a 7-day creator sample seeding plan with target creator profiles and commission advice.",
    chatDiagCsPlaybookLabel: "Buyer FAQ & Bad-Review CS Playbook",
    chatDiagCsPlaybookPrompt:
      "Review frequent buyer questions and recent bad-review root causes in {{shopName}}, and output an actionable customer service pitfalls playbook.",
    chatPromptReturns:
      "Find the top 3 returned products in {{shopName}} over the last 30 days and their reasons",
    chatPromptDailyReport:
      "Send yesterday's {{shopName}} operations summary to my Feishu every morning at 09:00",
    chatPromptBadReviews:
      "Analyze recent bad reviews in {{shopName}} and highlight product defects to fix",
    chatPromptHotProducts:
      "Which products in {{shopName}} have the best creator sample conversion rate this month?",
    afterSaleBanner:
      "Found {{count}} pending after-sale requests — click AI Suggestion on the first row to preview a compliant resolution.",
    afterSaleGuideTitle: "AI High-Risk Interception",
    afterSaleGuideBadge: "AI Interception Ready",
    afterSaleGuideDesc:
      "Flags high-risk returns before deadline while routine cases follow shop rules.",
    afterSaleGuideCta: "Inspect First Request",
    afterSaleEmptyActiveTitle:
      "No high-risk after-sale requests pending in the last 7 days — AI is monitoring live",
    afterSaleEmptyActiveDesc:
      "All recent orders are clean or within safe rules. Urgent refund, return, or cancellation requests will surface here automatically before the platform deadline.",
    afterSaleEmptyViewAllBtn: "View all historical requests",
    badReviewBanner:
      "Found {{count}} bad reviews — click AI Recovery Draft on any row for a policy-safe buyer message.",
    badReviewGuideTitle: "24h Golden Appeasement Drafting",
    badReviewGuideBadge: "Drafts Only · Never Auto-Sends",
    badReviewGuideDesc:
      "Drafts policy-safe recovery replies within 24h; nothing sends until you approve.",
    badReviewEmptyCleanTitle: "0 pending bad reviews — store reputation looks healthy",
    badReviewEmptyCleanDesc:
      "No unresolved negative reviews detected. For shops outside the US local API sync region, you can import reviews anytime with the Excel template above.",
    aiSuggestionBtn: "AI Handling Suggestion",
    compliantDraftHint:
      "Policy-safe draft: apologizes and resolves the issue without incentivized review language.",
    excelImportStep1: "1. Download non-US bad review template",
    excelImportStep2: "2. Upload completed spreadsheet",
    adsTitle: "GMV Max Ads Analytics",
    adsReadOnlyBadge: "Strict Read-Only · Never modifies your ad budgets or bids",
    adsDescription:
      "Connect to inspect true paid ROI for every creator video and spot spend-drop causes immediately.",
    adsGuideTitle: "Read-Only GMV Max Diagnostics",
    adsGuideDesc:
      "Inspects 7-day creative spend and coverage without modifying budgets or bids.",
    adsConnectBtn: "Authorize Read-Only Ads Access",
    adsQuickReportTitle: "7-Day GMV Max Spend & Creative Health Brief",
    adsHealthStripTitle: "7-Day Ads Connection & Health Overview (Read-Only)",
    adsHealthAuthorizedLabel: "Active Authorized Ad Accounts",
    adsHealthGmvMaxShopsLabel: "GMV Max Covered Shops",
    adsHealthSyncLabel: "7-Day Sync & Auth Health",
    adsHealthHealthyValue: "Healthy · Read-Only Active",
    adsHealthAttentionValue: "{{count}} account(s) need attention",
    knowledgeTitle: "Build Product Knowledge in 10 Seconds",
    knowledgeDescription:
      "Select top-selling products from your connected shop and let AI draft selling points, FAQs, and compliance limits.",
    knowledgeGuideTitle: "1-Click Selling-Point Card",
    knowledgeGuideBadge: "Shared by AI CS & Affiliate",
    knowledgeGuideDesc:
      "Extract selling points, FAQs, and compliance limits straight from synced products.",
    knowledgePickProductsBtn: "Pick products from connected shop",
    knowledgeGenerateBtn: "Generate selling points with AI",
    knowledgeOneClickBtn: "Generate First Real Selling-Point Card from Synced Product",
    knowledgeOneClickDemoBtn: "Preview Sample Selling-Point Card (Read-Only Demo)",
    knowledgeOneClickGenerating: "Generating from synced product...",
    knowledgeOneClickSuccess:
      "Created and linked “{{productTitle}}” — now live for AI CS & Affiliate.",
    knowledgeOneClickNoShop:
      "Connect a TikTok Shop or enable Demo Mode first to generate from synced products.",
    knowledgeOneClickNoProduct: "No active synced products found in your connected shop yet.",
    knowledgeDemoCardBadge: "Read-Only Demo Card (No Real Shop Connected)",
    knowledgeDemoCardHint:
      "Read-only preview generated from the demo store. Connect your real TikTok Shop to save and share across AI CS and Affiliate Outreach.",
    knowledgeDemoConnectCta: "Connect Real Shop to Activate",
    knowledgeLiveBadge: "Live · CS & Affiliate",
    knowledgeSectionBenefits: "1. Core Selling Points",
    knowledgeSectionAudience: "2. Target Audience & Usage",
    knowledgeSectionFaq: "3. Creator & Buyer FAQ",
    knowledgeSectionCompliance: "4. Forbidden Claims & Compliance",
    dismissGuide: "Got it, hide guide",
    demoBadge: "Demo Preview",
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
      chatDiagnosisTitle: "一键诊断 {{shopName}}",
      chatDiagSectionSubtitle: "点击下方任意卡片，立即按本店实况发起诊断",
      chatDiagPendingBadge: "一键店铺诊断",
      chatDiagCheckupLabel: "本店全面体检",
      chatDiagCheckupPrompt:
        "帮「{{shopName}}」做一次全面体检：汇总未读买家消息、待审达人申样、高风险售后单，并给出今天最优先处理的 Top 3 事项。",
      chatDiagAffiliateLabel: "达人主打款与 7 天建联寄样方案",
      chatDiagAffiliatePrompt:
        "分析「{{shopName}}」最适合找达人带货的主打商品，并制定一份 7 天建联寄样计划（含目标达人画像与佣金建议）。",
      chatDiagCsPlaybookLabel: "高频买家问题与差评根因 → 客服避坑指南",
      chatDiagCsPlaybookPrompt:
        "梳理「{{shopName}}」买家高频咨询与近期差评根因，整理成一份可直接落地的客服避坑指南与回复要点。",
      chatPromptReturns: "查查 {{shopName}} 近 30 天退货最多的 3 款商品和退货原因",
      chatPromptDailyReport: "每天早 9 点往我飞书发 {{shopName}} 的昨日经营日报",
      chatPromptBadReviews: "汇总 {{shopName}} 近期差评，拆解最需要改进的产品问题",
      chatPromptHotProducts: "{{shopName}} 本月哪几款商品最受达人欢迎、出单转化最高？",
      afterSaleBanner: "发现 {{count}} 笔待处理售后 — 点击第一条右侧「AI 生成处理建议」看看怎么处理。",
      afterSaleGuideTitle: "AI 售后把关",
      afterSaleGuideBadge: "高风险实时拦截",
      afterSaleGuideDesc: "超时前高亮提醒高风险退货复核，安全常规单按店规稳妥处理。",
      afterSaleGuideCta: "查看首笔待处理",
      afterSaleEmptyActiveTitle: "近 7 天暂无待拦截高风险售后，AI 已实时盯盘",
      afterSaleEmptyActiveDesc:
        "当前店铺近期订单履约平稳，暂无需要人工拍板的异常售后单。后续如有临期或高风险退货退款，系统会在超时前第一时间提醒。",
      afterSaleEmptyViewAllBtn: "查看全部历史售后",
      badReviewBanner: "发现 {{count}} 条待跟进差评 — 点击任意一条右侧生成合规安抚挽回草稿。",
      badReviewGuideTitle: "差评 24h 黄金安抚",
      badReviewGuideBadge: "只出草稿 · 不自动发送",
      badReviewGuideDesc: "24 小时内生成合规安抚草稿（无返现诱导），确认后再发送。",
      badReviewEmptyCleanTitle: "当前暂无待处理差评，店铺口碑健康",
      badReviewEmptyCleanDesc:
        "暂未检测到待跟进的差评记录。非美区本地店可随时通过上方「下载模板 → 导入 Excel」导入差评，一键生成合规安抚草稿。",
      aiSuggestionBtn: "AI 生成处理建议",
      compliantDraftHint: "合规提示：仅致歉并解决售后，不踩平台返现/诱导删改差评红线。",
      excelImportStep1: "1. 下载非美区差评模板",
      excelImportStep2: "2. 上传填好的表格",
      adsTitle: "GMV Max 广告投流分析",
      adsReadOnlyBadge: "严格只读权限 · 绝不修改你的广告预算和出价",
      adsDescription: "连接后可查每条达人视频的真实投流 ROI 与掉量原因，连上即出近 7 天素材健康快报。",
      adsGuideTitle: "只读诊断安全声明",
      adsGuideDesc: "仅读取近 7 天投流与覆盖率分析，绝不会擅自调预算、改出价或关计划。",
      adsConnectBtn: "一键安全授权（只读）",
      adsQuickReportTitle: "近 7 天 GMV Max 消耗与主力素材健康度快报",
      adsHealthStripTitle: "近 7 天广告接入与只读健康概览",
      adsHealthAuthorizedLabel: "活跃授权广告账户",
      adsHealthGmvMaxShopsLabel: "GMV Max 已覆盖店铺",
      adsHealthSyncLabel: "近 7 天同步与授权健康",
      adsHealthHealthyValue: "正常 · 只读监控中",
      adsHealthAttentionValue: "{{count}} 个账户需关注",
      knowledgeTitle: "10 秒自动填好商品知识库",
      knowledgeDescription:
        "不用手动敲十几个输入框，直接从已连店铺挑选热销商品，AI 自动提取卖点初稿供多店共用。",
      knowledgeGuideTitle: "一键生成卖点卡片",
      knowledgeGuideBadge: "客服与达人建联共用",
      knowledgeGuideDesc: "直接读取本店已同步商品生成 4 段式卖点卡，客服与达人共用。",
      knowledgePickProductsBtn: "从已连接店铺挑选商品",
      knowledgeGenerateBtn: "AI 一键生成卖点初稿",
      knowledgeOneClickBtn: "从本店已同步商品一键生成首份真实卖点卡片",
      knowledgeOneClickDemoBtn: "试生成演示商品卖点卡（只读体验）",
      knowledgeOneClickGenerating: "正在从店铺商品生成卖点卡片...",
      knowledgeOneClickSuccess: "已为「{{productTitle}}」生成并绑定真实卖点卡，客服与达人已同步生效！",
      knowledgeOneClickNoShop: "请先连接店铺或开启演示模式，再从已同步商品一键生成。",
      knowledgeOneClickNoProduct: "当前已连接店铺暂无已同步的在售商品。",
      knowledgeDemoCardBadge: "只读演示卖点卡（未连真实店铺）",
      knowledgeDemoCardHint:
        "当前为演示店模拟商品生成的只读卖点预览，不会写入线上店铺。连接真实店铺后可一键落库，供 AI 客服与达人建联共用。",
      knowledgeDemoConnectCta: "去连接真实店铺，正式生成本店卖点卡",
      knowledgeLiveBadge: "已生效 · 客服与达人共用",
      knowledgeSectionBenefits: "1. 核心卖点",
      knowledgeSectionAudience: "2. 适用人群与使用指南",
      knowledgeSectionFaq: "3. 达人及买家常见问答",
      knowledgeSectionCompliance: "4. 禁止夸大词与合规边界",
      dismissGuide: "知道了，收起提示",
      demoBadge: "演示数据",
    },
  },
  de: {
    onboardingModules: {
      chatDiagnosisTitle: "1-Klick-Shop-Diagnose für {{shopName}}",
      chatDiagSectionSubtitle: "Klicken Sie auf eine Karte für eine sofortige Shop-Diagnose",
      chatDiagPendingBadge: "1-Klick-Shop-Check",
      chatDiagCheckupLabel: "Kompletter Shop-Check",
      chatDiagCheckupPrompt:
        "Führe einen Komplett-Check für {{shopName}} durch: ungelesene Käuferanfragen, offene Musteranfragen, After-Sales-Risiken und die Top-3-Prioritäten für heute.",
      chatDiagAffiliateLabel: "Top-Produkt & 7-Tage-Seeding-Plan",
      chatDiagAffiliatePrompt:
        "Analysiere {{shopName}}, wähle das stärkste Affiliate-Produkt und erstelle einen 7-Tage-Musterversandplan samt Provisionsvorschlag.",
      chatDiagCsPlaybookLabel: "Käufer-FAQ & Fehlerleitfaden für den Support",
      chatDiagCsPlaybookPrompt:
        "Fasse häufige Käuferfragen und Ursachen negativer Bewertungen in {{shopName}} zusammen und erstelle einen praxistauglichen Support-Leitfaden.",
      chatPromptReturns:
        "Finde die 3 meistretournierten Produkte in {{shopName}} der letzten 30 Tage samt Gründen",
      chatPromptDailyReport:
        "Sende mir jeden Morgen um 09:00 den Tagesbericht für {{shopName}} an Feishu",
      chatPromptBadReviews:
        "Analysiere aktuelle negative Bewertungen in {{shopName}} nach Produktmängeln",
      chatPromptHotProducts:
        "Welche Produkte in {{shopName}} haben diesen Monat die beste Creator-Conversion?",
      afterSaleBanner:
        "{{count}} offene After-Sales-Fälle gefunden — klicken Sie auf KI-Vorschlag für einen Entwurf.",
      afterSaleGuideTitle: "KI-Risikoabfang",
      afterSaleGuideBadge: "KI-Risikoschutz aktiv",
      afterSaleGuideDesc:
        "Markiert riskante Retouren vor Fristablauf; Routinefälle folgen Ihren Shop-Regeln.",
      afterSaleGuideCta: "Ersten Fall prüfen",
      afterSaleEmptyActiveTitle:
        "Keine risikoreichen After-Sales-Fälle in den letzten 7 Tagen — KI überwacht live",
      afterSaleEmptyActiveDesc:
        "Alle aktuellen Bestellungen liegen im grünen Bereich. Dringende Erstattungen oder Retouren erscheinen hier automatisch rechtzeitig.",
      afterSaleEmptyViewAllBtn: "Alle historischen Fälle ansehen",
      badReviewBanner:
        "{{count}} negative Bewertungen gefunden — erzeugen Sie rechts einen richtlinienkonformen Antwortentwurf.",
      badReviewGuideTitle: "24h-Kulanzentwürfe",
      badReviewGuideBadge: "Nur Entwürfe · Kein Auto-Versand",
      badReviewGuideDesc:
        "Entwirft binnen 24h höfliche, konforme Antworten; Versand erst nach Ihrer Freigabe.",
      badReviewEmptyCleanTitle: "0 offene negative Bewertungen — Shop-Reputation ist gesund",
      badReviewEmptyCleanDesc:
        "Keine ungelösten negativen Bewertungen gefunden. Shops außerhalb der US-API können jederzeit per Excel-Vorlage oben importieren.",
      aiSuggestionBtn: "KI-Lösungsvorschlag",
      compliantDraftHint:
        "Richtlinienkonformer Entwurf ohne Anreize zur Bewertungsänderung.",
      excelImportStep1: "1. Vorlage für Nicht-US-Bewertungen laden",
      excelImportStep2: "2. Ausgefüllte Tabelle hochladen",
      adsTitle: "GMV Max Anzeigenanalyse",
      adsReadOnlyBadge: "Strikt schreibgeschützt · Ändert niemals Budgets oder Gebote",
      adsDescription:
        "Verbinden Sie Ihr Konto, um den echten ROI jedes Creator-Videos und Drop-Ursachen zu sehen.",
      adsGuideTitle: "Nur-Lese-Diagnose",
      adsGuideDesc:
        "Prüft 7-Tage-Ausgaben und Abdeckung schreibgeschützt, ohne Budgets zu ändern.",
      adsConnectBtn: "Schreibgeschützten Zugriff autorisieren",
      adsQuickReportTitle: "7-Tage-GMV-Max-Ausgaben & Creative-Check",
      adsHealthStripTitle: "7-Tage-Anzeigenstatus & Gesundheit (Schreibgeschützt)",
      adsHealthAuthorizedLabel: "Aktive autorisierte Werbekonten",
      adsHealthGmvMaxShopsLabel: "Abgedeckte GMV-Max-Shops",
      adsHealthSyncLabel: "7-Tage-Sync- & Auth-Status",
      adsHealthHealthyValue: "Gesund · Nur-Lese-Modus aktiv",
      adsHealthAttentionValue: "{{count}} Konto/Konten prüfen",
      knowledgeTitle: "Produktwissen in 10 Sekunden erstellen",
      knowledgeDescription:
        "Wählen Sie Bestseller aus Ihrem Shop und lassen Sie die KI Verkaufsargumente und FAQs entwerfen.",
      knowledgeGuideTitle: "1-Klick-Verkaufsargumente",
      knowledgeGuideBadge: "Für KI-Support & Affiliate",
      knowledgeGuideDesc:
        "Erstellt Vorteile, FAQs und Compliance-Grenzen direkt aus Ihren Shop-Produkten.",
      knowledgePickProductsBtn: "Produkte aus verbundenem Shop wählen",
      knowledgeGenerateBtn: "Verkaufsargumente mit KI erstellen",
      knowledgeOneClickBtn: "Erste echte Wissenskarte aus Shop-Produkt erstellen",
      knowledgeOneClickDemoBtn: "Beispiel-Wissenskarte ansehen (Nur-Lese-Demo)",
      knowledgeOneClickGenerating: "Erstelle Karte aus Shop-Produkt...",
      knowledgeOneClickSuccess:
        "„{{productTitle}}“ erstellt & verknüpft — jetzt aktiv für Support & Affiliate.",
      knowledgeOneClickNoShop:
        "Bitte zuerst einen Shop verbinden oder Demo-Modus aktivieren.",
      knowledgeOneClickNoProduct: "Keine aktiven synchronisierten Produkte im Shop gefunden.",
      knowledgeDemoCardBadge: "Nur-Lese-Demo-Karte (Kein echter Shop verbunden)",
      knowledgeDemoCardHint:
        "Nur-Lese-Vorschau aus dem Demo-Shop. Verbinden Sie Ihren echten TikTok Shop, um die Karte für KI-Support & Affiliate zu speichern.",
      knowledgeDemoConnectCta: "Echten Shop verbinden & aktivieren",
      knowledgeLiveBadge: "Aktiv · Support & Affiliate",
      knowledgeSectionBenefits: "1. Hauptvorteile",
      knowledgeSectionAudience: "2. Zielgruppe & Nutzung",
      knowledgeSectionFaq: "3. Creator- & Käufer-FAQ",
      knowledgeSectionCompliance: "4. Verbotene Aussagen & Compliance",
      dismissGuide: "Verstanden, ausblenden",
      demoBadge: "Demo-Vorschau",
    },
  },
  es: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnóstico en 1 clic para {{shopName}}",
      chatDiagSectionSubtitle: "Pulsa cualquier tarjeta para iniciar un diagnóstico inmediato",
      chatDiagPendingBadge: "Chequeo de tienda en 1 clic",
      chatDiagCheckupLabel: "Chequeo integral de tienda",
      chatDiagCheckupPrompt:
        "Realiza un chequeo completo de {{shopName}}: consultas sin leer, muestras pendientes, riesgos posventa y las 3 prioridades principales de hoy.",
      chatDiagAffiliateLabel: "Producto estrella y plan de 7 días",
      chatDiagAffiliatePrompt:
        "Analiza {{shopName}} para elegir el mejor producto estrella para afiliados y crear un plan de envío de muestras de 7 días con comisiones sugeridas.",
      chatDiagCsPlaybookLabel: "Preguntas frecuentes y guía de errores CS",
      chatDiagCsPlaybookPrompt:
        "Revisa las preguntas frecuentes y las causas de reseñas negativas en {{shopName}} y genera una guía práctica de atención al cliente.",
      chatPromptReturns:
        "Busca los 3 productos más devueltos en {{shopName}} en los últimos 30 días y sus motivos",
      chatPromptDailyReport:
        "Envía cada mañana a las 09:00 el resumen diario de {{shopName}} a mi Feishu",
      chatPromptBadReviews:
        "Analiza las reseñas negativas recientes de {{shopName}} y destaca fallos del producto",
      chatPromptHotProducts:
        "¿Qué productos de {{shopName}} convierten mejor con muestras de creadores este mes?",
      afterSaleBanner:
        "Se encontraron {{count}} casos de posventa — pulsa Sugerencia IA para ver una respuesta recomendada.",
      afterSaleGuideTitle: "Interceptación IA de riesgos",
      afterSaleGuideBadge: "Interceptación IA lista",
      afterSaleGuideDesc:
        "Marca devoluciones de riesgo antes del plazo; las rutinarias siguen tus reglas.",
      afterSaleGuideCta: "Revisar primera solicitud",
      afterSaleEmptyActiveTitle:
        "Sin casos de posventa de alto riesgo en los últimos 7 días — la IA vigila en vivo",
      afterSaleEmptyActiveDesc:
        "Todos los pedidos recientes están bajo control. Cualquier devolución o cancelación urgente aparecerá aquí antes del plazo límite.",
      afterSaleEmptyViewAllBtn: "Ver todo el historial",
      badReviewBanner:
        "Se encontraron {{count}} reseñas negativas — genera un borrador seguro sin infringir normas.",
      badReviewGuideTitle: "Borradores en 24 h",
      badReviewGuideBadge: "Solo borradores · Sin envío automático",
      badReviewGuideDesc:
        "Redacta disculpas conformes en 24 h; nada se envía sin tu aprobación previa.",
      badReviewEmptyCleanTitle: "0 reseñas negativas pendientes — reputación saludable",
      badReviewEmptyCleanDesc:
        "No hay reseñas negativas sin resolver. Para tiendas fuera de EE. UU., importa reseñas en cualquier momento con la plantilla Excel superior.",
      aiSuggestionBtn: "Sugerencia de gestión IA",
      compliantDraftHint:
        "Borrador seguro: pide disculpas y resuelve el problema sin incentivar cambios de reseña.",
      excelImportStep1: "1. Descargar plantilla fuera de EE. UU.",
      excelImportStep2: "2. Subir hoja completada",
      adsTitle: "Análisis de anuncios GMV Max",
      adsReadOnlyBadge: "Solo lectura estricto · Nunca modifica presupuestos ni pujas",
      adsDescription:
        "Conecta para ver el ROI real de cada vídeo de creador y detectar caídas de rendimiento.",
      adsGuideTitle: "Diagnóstico de solo lectura",
      adsGuideDesc:
        "Analiza gasto y cobertura de 7 días en solo lectura sin tocar presupuestos ni pujas.",
      adsConnectBtn: "Autorizar acceso de solo lectura",
      adsQuickReportTitle: "Resumen de 7 días de gasto GMV Max y salud creativa",
      adsHealthStripTitle: "Resumen de conexión y salud publicitaria de 7 días (Solo lectura)",
      adsHealthAuthorizedLabel: "Cuentas publicitarias activas",
      adsHealthGmvMaxShopsLabel: "Tiendas cubiertas por GMV Max",
      adsHealthSyncLabel: "Salud de sincronización (7 días)",
      adsHealthHealthyValue: "Saludable · Solo lectura activo",
      adsHealthAttentionValue: "{{count}} cuenta(s) requieren atención",
      knowledgeTitle: "Crea conocimiento de producto en 10 segundos",
      knowledgeDescription:
        "Elige tus productos más vendidos y deja que la IA redacte puntos clave y preguntas frecuentes.",
      knowledgeGuideTitle: "Ficha de argumentos en 1 clic",
      knowledgeGuideBadge: "Compartido entre CS y Afiliados",
      knowledgeGuideDesc:
        "Extrae beneficios, FAQ y límites legales directamente desde tus productos sincronizados.",
      knowledgePickProductsBtn: "Elegir productos de la tienda",
      knowledgeGenerateBtn: "Generar argumentos con IA",
      knowledgeOneClickBtn: "Generar primera ficha real desde producto sincronizado",
      knowledgeOneClickDemoBtn: "Previsualizar ficha de muestra (Demo solo lectura)",
      knowledgeOneClickGenerating: "Generando desde producto sincronizado...",
      knowledgeOneClickSuccess:
        "Ficha de «{{productTitle}}» creada y vinculada — ya activa en CS y Afiliados.",
      knowledgeOneClickNoShop:
        "Conecta una tienda o activa el modo demo para generar desde productos sincronizados.",
      knowledgeOneClickNoProduct: "No hay productos activos sincronizados en tu tienda todavía.",
      knowledgeDemoCardBadge: "Ficha demo de solo lectura (Sin tienda real)",
      knowledgeDemoCardHint:
        "Vista previa de solo lectura del catálogo demo. Conecta tu tienda real para guardar y compartir con CS IA y Afiliados.",
      knowledgeDemoConnectCta: "Conectar tienda real para activar",
      knowledgeLiveBadge: "Activa · CS y Afiliados",
      knowledgeSectionBenefits: "1. Puntos clave de venta",
      knowledgeSectionAudience: "2. Público objetivo y uso",
      knowledgeSectionFaq: "3. FAQ de creadores y compradores",
      knowledgeSectionCompliance: "4. Afirmaciones prohibidas y cumplimiento",
      dismissGuide: "Entendido, ocultar",
      demoBadge: "Vista demo",
    },
  },
  fr: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnostic en 1 clic pour {{shopName}}",
      chatDiagSectionSubtitle: "Cliquez sur une carte pour lancer un diagnostic immédiat",
      chatDiagPendingBadge: "Bilan boutique en 1 clic",
      chatDiagCheckupLabel: "Bilan complet de la boutique",
      chatDiagCheckupPrompt:
        "Fais un bilan complet de {{shopName}} : messages clients non lus, demandes d’échantillons en attente, risques SAV et top 3 des priorités du jour.",
      chatDiagAffiliateLabel: "Produit phare & plan d’envoi 7 jours",
      chatDiagAffiliatePrompt:
        "Analyse {{shopName}} pour choisir le meilleur produit affilié et bâtir un plan d’envoi d’échantillons sur 7 jours avec profils et commission conseillés.",
      chatDiagCsPlaybookLabel: "FAQ acheteurs & guide anti-erreurs SAV",
      chatDiagCsPlaybookPrompt:
        "Analyse les questions fréquentes et les causes d’avis négatifs sur {{shopName}}, puis génère un guide pratique pour le service client.",
      chatPromptReturns:
        "Trouve les 3 produits les plus retournés dans {{shopName}} sur 30 jours et leurs raisons",
      chatPromptDailyReport:
        "Envoie chaque matin à 09:00 le bilan quotidien de {{shopName}} sur mon Feishu",
      chatPromptBadReviews:
        "Analyse les avis négatifs récents de {{shopName}} et identifie les défauts à corriger",
      chatPromptHotProducts:
        "Quels produits de {{shopName}} convertissent le mieux via les échantillons ce mois-ci ?",
      afterSaleBanner:
        "{{count}} dossiers SAV en attente — cliquez sur Suggestion IA pour voir une résolution.",
      afterSaleGuideTitle: "Interception IA des risques",
      afterSaleGuideBadge: "Interception IA active",
      afterSaleGuideDesc:
        "Signale les retours à risque avant l’échéance ; les demandes sûres suivent vos règles.",
      afterSaleGuideCta: "Examiner le 1er dossier",
      afterSaleEmptyActiveTitle:
        "Aucun dossier SAV à risque sur les 7 derniers jours — surveillance IA en direct",
      afterSaleEmptyActiveDesc:
        "Les commandes récentes sont saines. Tout remboursement ou retour urgent apparaîtra ici automatiquement avant la date limite.",
      afterSaleEmptyViewAllBtn: "Voir tout l’historique",
      badReviewBanner:
        "{{count}} avis négatifs détectés — générez un brouillon conforme sans incitation illicite.",
      badReviewGuideTitle: "Brouillons d’apaisement 24 h",
      badReviewGuideBadge: "Brouillons seuls · Sans envoi auto",
      badReviewGuideDesc:
        "Rédige un message conforme sous 24 h ; rien n’est envoyé sans votre accord.",
      badReviewEmptyCleanTitle: "0 avis négatif en attente — réputation saine",
      badReviewEmptyCleanDesc:
        "Aucun avis négatif non résolu détecté. Hors boutique locale US, importez vos avis via le modèle Excel ci-dessus.",
      aiSuggestionBtn: "Suggestion de traitement IA",
      compliantDraftHint:
        "Brouillon conforme : excuse et résolution SAV sans demander de modifier l’avis.",
      excelImportStep1: "1. Télécharger le modèle hors US",
      excelImportStep2: "2. Importer le fichier complété",
      adsTitle: "Analyse publicitaire GMV Max",
      adsReadOnlyBadge: "Lecture seule stricte · Ne modifie jamais vos budgets ni enchères",
      adsDescription:
        "Connectez pour suivre le ROI réel de chaque vidéo créateur et repérer les baisses de volume.",
      adsGuideTitle: "Diagnostic en lecture seule",
      adsGuideDesc:
        "Analyse les performances sur 7 jours en lecture seule sans toucher budgets ni enchères.",
      adsConnectBtn: "Autoriser l’accès en lecture seule",
      adsQuickReportTitle: "Bilan 7 jours des dépenses GMV Max et santé des créas",
      adsHealthStripTitle: "Aperçu 7 jours des comptes pub et santé (Lecture seule)",
      adsHealthAuthorizedLabel: "Comptes pub autorisés actifs",
      adsHealthGmvMaxShopsLabel: "Boutiques couvertes GMV Max",
      adsHealthSyncLabel: "Santé de synchro (7 jours)",
      adsHealthHealthyValue: "Sain · Lecture seule active",
      adsHealthAttentionValue: "{{count}} compte(s) à vérifier",
      knowledgeTitle: "Créez vos fiches produits en 10 secondes",
      knowledgeDescription:
        "Sélectionnez vos meilleures ventes et laissez l’IA rédiger arguments et FAQ.",
      knowledgeGuideTitle: "Fiche produit en 1 clic",
      knowledgeGuideBadge: "Partagé SAV & Affiliation",
      knowledgeGuideDesc:
        "Extrait atouts, FAQ et mentions interdites directement depuis vos produits synchronisés.",
      knowledgePickProductsBtn: "Choisir des produits de la boutique",
      knowledgeGenerateBtn: "Générer les arguments avec l’IA",
      knowledgeOneClickBtn: "Générer la 1re fiche réelle depuis un produit synchronisé",
      knowledgeOneClickDemoBtn: "Prévisualiser une fiche exemple (Démo lecture seule)",
      knowledgeOneClickGenerating: "Génération depuis le produit synchronisé...",
      knowledgeOneClickSuccess:
        "Fiche « {{productTitle}} » créée et liée — active pour SAV & Affiliation.",
      knowledgeOneClickNoShop:
        "Connectez une boutique ou activez le mode démo pour générer depuis vos produits.",
      knowledgeOneClickNoProduct: "Aucun produit actif synchronisé trouvé dans la boutique.",
      knowledgeDemoCardBadge: "Fiche démo lecture seule (Aucune boutique réelle)",
      knowledgeDemoCardHint:
        "Aperçu en lecture seule issu du catalogue démo. Connectez votre vraie boutique pour enregistrer et partager avec le SAV IA et l’Affiliation.",
      knowledgeDemoConnectCta: "Connecter une vraie boutique pour activer",
      knowledgeLiveBadge: "Active · SAV & Affiliation",
      knowledgeSectionBenefits: "1. Atouts principaux",
      knowledgeSectionAudience: "2. Public cible & utilisation",
      knowledgeSectionFaq: "3. FAQ créateurs & acheteurs",
      knowledgeSectionCompliance: "4. Mentions interdites & conformité",
      dismissGuide: "Compris, masquer",
      demoBadge: "Aperçu démo",
    },
  },
  id: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnostik Toko 1 Klik untuk {{shopName}}",
      chatDiagSectionSubtitle: "Klik kartu mana saja untuk langsung mendiagnosis toko Anda",
      chatDiagPendingBadge: "Cek Toko 1 Klik",
      chatDiagCheckupLabel: "Pemeriksaan Menyeluruh Toko",
      chatDiagCheckupPrompt:
        "Lakukan pemeriksaan menyeluruh untuk {{shopName}}: ringkas pesan pembeli belum dibaca, pengajuan sampel tertunda, risiko purnajual, dan 3 prioritas utama hari ini.",
      chatDiagAffiliateLabel: "Produk Juara & Rencana Sampel 7 Hari",
      chatDiagAffiliatePrompt:
        "Analisis {{shopName}} untuk memilih produk unggulan afiliasi terbaik dan susun rencana pengiriman sampel kreator 7 hari beserta saran komisi.",
      chatDiagCsPlaybookLabel: "FAQ Pembeli & Panduan Anti-Kesalahan CS",
      chatDiagCsPlaybookPrompt:
        "Tinjau pertanyaan pembeli yang sering muncul dan akar masalah ulasan buruk di {{shopName}}, lalu susun panduan praktis untuk layanan pelanggan.",
      chatPromptReturns:
        "Cari 3 produk paling sering diretur di {{shopName}} selama 30 hari terakhir beserta alasannya",
      chatPromptDailyReport:
        "Kirim ringkasan operasional {{shopName}} kemarin ke Feishu saya setiap jam 09:00 pagi",
      chatPromptBadReviews:
        "Analisis ulasan buruk terbaru di {{shopName}} dan soroti masalah produk yang perlu diperbaiki",
      chatPromptHotProducts:
        "Produk apa di {{shopName}} dengan konversi sampel kreator terbaik bulan ini?",
      afterSaleBanner:
        "Ditemukan {{count}} pengajuan purnajual — klik Saran AI untuk melihat draf penyelesaian.",
      afterSaleGuideTitle: "Pencegahan Risiko AI",
      afterSaleGuideBadge: "Pemantauan Risiko AI Aktif",
      afterSaleGuideDesc:
        "Menandai retur berisiko sebelum tenggat; kasus aman mengikuti aturan toko.",
      afterSaleGuideCta: "Periksa Kasus Pertama",
      afterSaleEmptyActiveTitle:
        "Belum ada purnajual berisiko tinggi dalam 7 hari terakhir — AI memantau langsung",
      afterSaleEmptyActiveDesc:
        "Semua pesanan terbaru berjalan lancar. Pengajuan refund, retur, atau pembatalan mendesak akan muncul otomatis di sini sebelum tenggat platform.",
      afterSaleEmptyViewAllBtn: "Lihat semua riwayat",
      badReviewBanner:
        "Ditemukan {{count}} ulasan buruk — buat draf balasan aman sesuai kebijakan platform.",
      badReviewGuideTitle: "Draf Penanganan 24 Jam",
      badReviewGuideBadge: "Hanya Draf · Tidak Kirim Otomatis",
      badReviewGuideDesc:
        "Menyusun balasan patuh kebijakan dalam 24 jam; tidak terkirim sebelum Anda setujui.",
      badReviewEmptyCleanTitle: "0 ulasan buruk tertunda — reputasi toko sehat",
      badReviewEmptyCleanDesc:
        "Tidak ada ulasan negatif yang belum ditangani. Untuk toko di luar sinkronisasi API AS, impor ulasan lewat templat Excel di atas.",
      aiSuggestionBtn: "Saran Penanganan AI",
      compliantDraftHint:
        "Draf patuh kebijakan: meminta maaf dan menyelesaikan masalah tanpa iming-iming ubah ulasan.",
      excelImportStep1: "1. Unduh templat ulasan non-AS",
      excelImportStep2: "2. Unggah tabel yang sudah diisi",
      adsTitle: "Analitik Iklan GMV Max",
      adsReadOnlyBadge: "Hanya Baca Ketat · Tidak pernah mengubah anggaran atau tawaran iklan Anda",
      adsDescription:
        "Hubungkan untuk melacak ROI asli tiap video kreator dan penyebab penurunan performa.",
      adsGuideTitle: "Diagnostik Hanya-Baca",
      adsGuideDesc:
        "Memeriksa performa dan cakupan 7 hari tanpa pernah mengubah anggaran atau bid.",
      adsConnectBtn: "Otorisasi Akses Iklan (Hanya Baca)",
      adsQuickReportTitle: "Ringkasan 7 Hari Belanja GMV Max & Kesehatan Materi",
      adsHealthStripTitle: "Ringkasan Koneksi & Kesehatan Iklan 7 Hari (Hanya Baca)",
      adsHealthAuthorizedLabel: "Akun Iklan Terotorisasi Aktif",
      adsHealthGmvMaxShopsLabel: "Toko Tercakup GMV Max",
      adsHealthSyncLabel: "Kesehatan Sinkronisasi (7 Hari)",
      adsHealthHealthyValue: "Sehat · Mode Hanya-Baca Aktif",
      adsHealthAttentionValue: "{{count}} akun perlu perhatian",
      knowledgeTitle: "Susun Pengetahuan Produk dalam 10 Detik",
      knowledgeDescription:
        "Pilih produk terlaris dari toko terhubung agar AI langsung menyusun draf poin jual dan FAQ.",
      knowledgeGuideTitle: "Kartu Poin Jual 1 Klik",
      knowledgeGuideBadge: "Dipakai CS AI & Afiliasi",
      knowledgeGuideDesc:
        "Ekstrak keunggulan, FAQ, dan batas klaim langsung dari produk tersinkron.",
      knowledgePickProductsBtn: "Pilih produk dari toko terhubung",
      knowledgeGenerateBtn: "Buat poin jual dengan AI",
      knowledgeOneClickBtn: "Buat Kartu Poin Jual Nyata Pertama dari Produk Tersinkron",
      knowledgeOneClickDemoBtn: "Pratinjau Kartu Sampel (Demo Hanya Baca)",
      knowledgeOneClickGenerating: "Membuat kartu dari produk tersinkron...",
      knowledgeOneClickSuccess:
        "Kartu “{{productTitle}}” dibuat & ditautkan — kini aktif untuk CS & Afiliasi.",
      knowledgeOneClickNoShop:
        "Hubungkan toko atau aktifkan Mode Demo terlebih dahulu untuk membuat dari produk tersinkron.",
      knowledgeOneClickNoProduct: "Belum ada produk aktif yang tersinkron di toko terhubung.",
      knowledgeDemoCardBadge: "Kartu Demo Hanya-Baca (Belum Ada Toko Asli)",
      knowledgeDemoCardHint:
        "Pratinjau hanya-baca dari katalog demo. Hubungkan toko asli Anda untuk menyimpan dan memakai di CS AI & Afiliasi.",
      knowledgeDemoConnectCta: "Hubungkan Toko Asli untuk Mengaktifkan",
      knowledgeLiveBadge: "Aktif · CS & Afiliasi",
      knowledgeSectionBenefits: "1. Keunggulan Utama",
      knowledgeSectionAudience: "2. Target Pembeli & Panduan Pakai",
      knowledgeSectionFaq: "3. FAQ Kreator & Pembeli",
      knowledgeSectionCompliance: "4. Klaim Terlarang & Kepatuhan",
      dismissGuide: "Mengerti, sembunyikan",
      demoBadge: "Pratinjau Demo",
    },
  },
  it: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnosi in 1 clic per {{shopName}}",
      chatDiagSectionSubtitle: "Clicca una scheda per avviare subito la diagnosi del negozio",
      chatDiagPendingBadge: "Check-up negozio in 1 clic",
      chatDiagCheckupLabel: "Check-up completo negozio",
      chatDiagCheckupPrompt:
        "Esegui un check-up completo di {{shopName}}: riepiloga domande clienti non lette, campioni in attesa, rischi post-vendita e le 3 priorità di oggi.",
      chatDiagAffiliateLabel: "Prodotto hero e piano invio campioni 7 giorni",
      chatDiagAffiliatePrompt:
        "Analizza {{shopName}} per scegliere il miglior prodotto hero per i creator e crea un piano campioni di 7 giorni con target e commissioni consigliate.",
      chatDiagCsPlaybookLabel: "FAQ acquirenti e manuale anti-errori CS",
      chatDiagCsPlaybookPrompt:
        "Analizza le domande frequenti e le cause delle recensioni negative di {{shopName}} e genera un manuale pratico per il servizio clienti.",
      chatPromptReturns:
        "Trova i 3 prodotti più restituiti in {{shopName}} negli ultimi 30 giorni e i relativi motivi",
      chatPromptDailyReport:
        "Invia ogni mattina alle 09:00 il riepilogo di ieri per {{shopName}} su Feishu",
      chatPromptBadReviews:
        "Analizza le recensioni negative recenti di {{shopName}} ed evidenzia i difetti da risolvere",
      chatPromptHotProducts:
        "Quali prodotti di {{shopName}} convertono meglio dai campioni creator questo mese?",
      afterSaleBanner:
        "Trovate {{count}} richieste post-vendita — clicca Suggerimento IA per vedere la soluzione.",
      afterSaleGuideTitle: "Intercettazione rischi IA",
      afterSaleGuideBadge: "Intercettazione IA attiva",
      afterSaleGuideDesc:
        "Segnala i resi a rischio prima della scadenza; le richieste sicure seguono le regole.",
      afterSaleGuideCta: "Controlla la prima richiesta",
      afterSaleEmptyActiveTitle:
        "Nessun caso post-vendita ad alto rischio negli ultimi 7 giorni — monitoraggio IA attivo",
      afterSaleEmptyActiveDesc:
        "Tutti gli ordini recenti sono regolari. Eventuali rimborsi o resi urgenti appariranno qui automaticamente prima della scadenza.",
      afterSaleEmptyViewAllBtn: "Vedi tutto lo storico",
      badReviewBanner:
        "Trovate {{count}} recensioni negative — genera una bozza conforme alle regole della piattaforma.",
      badReviewGuideTitle: "Bozze di recupero 24 ore",
      badReviewGuideBadge: "Solo bozze · Nessun invio automatico",
      badReviewGuideDesc:
        "Prepara risposte conformi entro 24 ore; nulla viene inviato senza tua approvazione.",
      badReviewEmptyCleanTitle: "0 recensioni negative in attesa — reputazione sana",
      badReviewEmptyCleanDesc:
        "Nessuna recensione negativa irrisolta. Per negozi fuori dalla sincronizzazione API US, importa le recensioni con il modello Excel qui sopra.",
      aiSuggestionBtn: "Suggerimento di gestione IA",
      compliantDraftHint:
        "Bozza conforme: chiede scusa e risolve il problema senza incentivare modifiche alla recensione.",
      excelImportStep1: "1. Scarica il modello recensioni non-US",
      excelImportStep2: "2. Carica il foglio compilato",
      adsTitle: "Analisi inserzioni GMV Max",
      adsReadOnlyBadge: "Sola lettura rigorosa · Non modifica mai budget o offerte",
      adsDescription:
        "Collega per vedere il ROI reale di ogni video creator e individuare cali di spesa.",
      adsGuideTitle: "Diagnostica in sola lettura",
      adsGuideDesc:
        "Analizza copertura e stato a 7 giorni in sola lettura senza toccare budget o offerte.",
      adsConnectBtn: "Autorizza accesso in sola lettura",
      adsQuickReportTitle: "Report 7 giorni spesa GMV Max e salute creatività",
      adsHealthStripTitle: "Panoramica connessione e salute Ads a 7 giorni (Sola lettura)",
      adsHealthAuthorizedLabel: "Account pubblicitari attivi",
      adsHealthGmvMaxShopsLabel: "Negozi coperti GMV Max",
      adsHealthSyncLabel: "Salute sincronizzazione (7 giorni)",
      adsHealthHealthyValue: "Sano · Sola lettura attiva",
      adsHealthAttentionValue: "{{count}} account richiede attenzione",
      knowledgeTitle: "Crea la scheda prodotto in 10 secondi",
      knowledgeDescription:
        "Seleziona i bestseller dal negozio collegato e lascia che l’IA scriva vantaggi e FAQ.",
      knowledgeGuideTitle: "Scheda prodotto in 1 clic",
      knowledgeGuideBadge: "Condiviso tra CS IA e Affiliazione",
      knowledgeGuideDesc:
        "Estrai vantaggi, FAQ e limiti normativi direttamente dai prodotti sincronizzati.",
      knowledgePickProductsBtn: "Scegli prodotti dal negozio collegato",
      knowledgeGenerateBtn: "Genera punti di forza con IA",
      knowledgeOneClickBtn: "Genera la prima scheda reale da un prodotto sincronizzato",
      knowledgeOneClickDemoBtn: "Anteprima scheda esempio (Demo sola lettura)",
      knowledgeOneClickGenerating: "Generazione dal prodotto sincronizzato...",
      knowledgeOneClickSuccess:
        "Scheda «{{productTitle}}» creata e collegata — ora attiva per CS e Affiliazione.",
      knowledgeOneClickNoShop:
        "Collega un negozio o attiva la modalità Demo per generare dai prodotti sincronizzati.",
      knowledgeOneClickNoProduct: "Nessun prodotto attivo sincronizzato trovato nel negozio.",
      knowledgeDemoCardBadge: "Scheda demo sola lettura (Nessun negozio reale)",
      knowledgeDemoCardHint:
        "Anteprima in sola lettura dal negozio demo. Collega il tuo negozio reale per salvare e condividere con CS IA e Affiliazione.",
      knowledgeDemoConnectCta: "Collega negozio reale per attivare",
      knowledgeLiveBadge: "Attiva · CS e Affiliazione",
      knowledgeSectionBenefits: "1. Punti di forza principali",
      knowledgeSectionAudience: "2. Target e guida all’uso",
      knowledgeSectionFaq: "3. FAQ creator e acquirenti",
      knowledgeSectionCompliance: "4. Dichiarazioni vietate e conformità",
      dismissGuide: "Ho capito, nascondi",
      demoBadge: "Anteprima Demo",
    },
  },
  th: {
    onboardingModules: {
      chatDiagnosisTitle: "ตรวจสุขภาพร้านใน 1 คลิกสำหรับ {{shopName}}",
      chatDiagSectionSubtitle: "คลิกการ์ดด้านล่างเพื่อเริ่มวิเคราะห์ร้านค้าของคุณทันที",
      chatDiagPendingBadge: "ตรวจร้านใน 1 คลิก",
      chatDiagCheckupLabel: "ตรวจสุขภาพร้านแบบครบวงจร",
      chatDiagCheckupPrompt:
        "ช่วยตรวจสุขภาพร้าน {{shopName}} แบบครบวงจร: สรุปข้อความผู้ซื้อที่ยังไม่อ่าน คำขอตัวอย่างรออนุมัติ ความเสี่ยงหลังการขาย และ 3 งานด่วนที่ควรทำวันนี้",
      chatDiagAffiliateLabel: "สินค้าตัวท็อป & แผนส่งตัวอย่าง 7 วัน",
      chatDiagAffiliatePrompt:
        "วิเคราะห์ร้าน {{shopName}} เพื่อคัดสินค้าตัวท็อปสำหรับปักตะกร้า และวางแผนส่งตัวอย่างให้ครีเอเตอร์ 7 วัน พร้อมแนะนำกลุ่มครีเอเตอร์และค่าคอมมิชชัน",
      chatDiagCsPlaybookLabel: "คำถามที่พบบ่อย & คู่มือกันพลาดบริการลูกค้า",
      chatDiagCsPlaybookPrompt:
        "รวบรวมคำถามที่ผู้ซื้อถามบ่อยและสาเหตุของรีวิวแง่ลบในร้าน {{shopName}} แล้วสรุปเป็นคู่มือรับมือและข้อควรระวังสำหรับทีมบริการลูกค้า",
      chatPromptReturns:
        "ค้นหาสินค้าที่ถูกคืนมากที่สุด 3 อันดับใน {{shopName}} ช่วง 30 วันที่ผ่านมาพร้อมสาเหตุ",
      chatPromptDailyReport: "ส่งรายงานสรุปยอดเมื่อวานของ {{shopName}} เข้า Feishu ทุกเช้า 09:00 น.",
      chatPromptBadReviews: "วิเคราะห์รีวิวแง่ลบล่าสุดของ {{shopName}} และชี้จุดที่สินค้าควรปรับปรุง",
      chatPromptHotProducts: "เดือนนี้สินค้าใดใน {{shopName}} ที่ครีเอเตอร์นำไปปักตะกร้าขายดีที่สุด",
      afterSaleBanner:
        "พบคำขอหลังการขายรอตรวจ {{count}} รายการ — กด «คำแนะนำจาก AI» เพื่อดูแนวทางจัดการ",
      afterSaleGuideTitle: "คัดกรองความเสี่ยง AI",
      afterSaleGuideBadge: "AI เฝ้าระวังความเสี่ยงพร้อมใช้งาน",
      afterSaleGuideDesc:
        "แจ้งเตือนเคสคืนเงินเสี่ยงสูงก่อนหมดเวลา ส่วนเคสปกติเดินตามกฎร้านอัตโนมัติ",
      afterSaleGuideCta: "ตรวจคำขอแรก",
      afterSaleEmptyActiveTitle:
        "ช่วง 7 วันที่ผ่านมาไม่มีเคสหลังการขายเสี่ยงสูงรอสกัด — AI เฝ้าติดตามแบบเรียลไทม์",
      afterSaleEmptyActiveDesc:
        "คำสั่งซื้อล่าสุดอยู่ในเกณฑ์ปกติ หากมีเคสเร่งด่วนหรือความเสี่ยงสูง ระบบจะแจ้งเตือนที่นี่อัตโนมัติก่อนครบกำหนดแพลตฟอร์ม",
      afterSaleEmptyViewAllBtn: "ดูประวัติทั้งหมด",
      badReviewBanner:
        "พบรีวิวแง่ลบ {{count}} รายการ — กดสร้างร่างข้อความปลอบใจที่ปลอดภัยตามกฎแพลตฟอร์ม",
      badReviewGuideTitle: "ร่างข้อความใน 24 ชม.",
      badReviewGuideBadge: "ร่างอย่างเดียว · ไม่ส่งอัตโนมัติ",
      badReviewGuideDesc:
        "ร่างคำขอโทษที่ถูกกฎใน 24 ชม. โดยไม่เสนอเงินแก้รีวิว และไม่ส่งจนกว่าคุณจะอนุมัติ",
      badReviewEmptyCleanTitle: "ไม่มีรีวิวแง่ลบค้างจัดการ — ชื่อเสียงร้านอยู่ในเกณฑ์ดี",
      badReviewEmptyCleanDesc:
        "ยังไม่พบรีวิวแง่ลบที่ค้างแก้ไข สำหรับร้านนอกเขตซิงก์ API สหรัฐฯ สามารถนำเข้าด้วยเทมเพลต Excel ด้านบนได้ตลอดเวลา",
      aiSuggestionBtn: "คำแนะนำการจัดการจาก AI",
      compliantDraftHint:
        "ร่างข้อความปลอดภัยตามกฎ: ขอโทษและแก้ปัญหาโดยไม่ชักจูงให้แก้หรือลบรีวิว",
      excelImportStep1: "1. ดาวน์โหลดเทมเพลตรีวิวนอกสหรัฐฯ",
      excelImportStep2: "2. อัปโหลดไฟล์ที่กรอกแล้ว",
      adsTitle: "วิเคราะห์โฆษณา GMV Max",
      adsReadOnlyBadge: "สิทธิ์อ่านอย่างเดียว · ไม่แก้ไขงบประมาณหรือราคาประมูลของคุณเด็ดขาด",
      adsDescription:
        "เชื่อมต่อเพื่อดู ROI จริงของวิดีโอครีเอเตอร์แต่ละชิ้นและสาเหตุที่ยอดยิงตก",
      adsGuideTitle: "วิเคราะห์แบบอ่านอย่างเดียว",
      adsGuideDesc:
        "ตรวจสุขภาพแคมเปญ 7 วันแบบอ่านอย่างเดียว ไม่แก้ไขงบหรือราคาประมูลเด็ดขาด",
      adsConnectBtn: "อนุญาตสิทธิ์แบบอ่านอย่างเดียว",
      adsQuickReportTitle: "สรุปผลใช้จ่าย GMV Max และสุขภาพคลิปหลัก 7 วันล่าสุด",
      adsHealthStripTitle: "ภาพรวมการเชื่อมต่อและสุขภาพโฆษณา 7 วัน (อ่านอย่างเดียว)",
      adsHealthAuthorizedLabel: "บัญชีโฆษณาที่เชื่อมต่ออยู่",
      adsHealthGmvMaxShopsLabel: "ร้านค้าที่ครอบคลุม GMV Max",
      adsHealthSyncLabel: "สุขภาพการซิงก์และสิทธิ์ 7 วัน",
      adsHealthHealthyValue: "ปกติ · ติดตามแบบอ่านอย่างเดียว",
      adsHealthAttentionValue: "มี {{count}} บัญชีต้องตรวจสอบ",
      knowledgeTitle: "สร้างคลังข้อมูลสินค้าใน 10 วินาที",
      knowledgeDescription:
        "เลือกสินค้าขายดีจากร้านที่เชื่อมต่อแล้ว ให้ AI ร่างจุดขายและคำถามที่พบบ่อยให้ทันที",
      knowledgeGuideTitle: "สร้างการ์ดจุดขายใน 1 คลิก",
      knowledgeGuideBadge: "ใช้ร่วมกันทั้ง AI ตอบลูกค้า & ครีเอเตอร์",
      knowledgeGuideDesc:
        "ดึงจุดขาย คำถามที่พบบ่อย และข้อห้ามเคลมจากสินค้าที่ซิงก์แล้วในร้านทันที",
      knowledgePickProductsBtn: "เลือกสินค้าจากร้านที่เชื่อมต่อ",
      knowledgeGenerateBtn: "ให้ AI ร่างจุดขายสินค้า",
      knowledgeOneClickBtn: "สร้างการ์ดจุดขายจริงแรกจากสินค้าที่ซิงก์ในร้าน",
      knowledgeOneClickDemoBtn: "ดูตัวอย่างการ์ดจุดขาย (โหมดสาธิตอ่านอย่างเดียว)",
      knowledgeOneClickGenerating: "กำลังสร้างการ์ดจากสินค้าที่ซิงก์...",
      knowledgeOneClickSuccess:
        "สร้างและเชื่อมโยง “{{productTitle}}” แล้ว — ใช้งานได้ทั้ง AI ตอบลูกค้า & ครีเอเตอร์",
      knowledgeOneClickNoShop:
        "โปรดเชื่อมต่อร้านค้าหรือเปิดโหมดสาธิตก่อนสร้างจากสินค้าที่ซิงก์",
      knowledgeOneClickNoProduct: "ยังไม่พบสินค้าที่วางขายซึ่งซิงก์ไว้ในร้านของคุณ",
      knowledgeDemoCardBadge: "การ์ดตัวอย่างแบบอ่านอย่างเดียว (ยังไม่เชื่อมร้านจริง)",
      knowledgeDemoCardHint:
        "นี่คือตัวอย่างแบบอ่านอย่างเดียวจากร้านสาธิต เชื่อมต่อร้านค้าจริงของคุณเพื่อบันทึกและใช้ร่วมกันใน AI ตอบลูกค้าและครีเอเตอร์",
      knowledgeDemoConnectCta: "เชื่อมต่อร้านจริงเพื่อเปิดใช้งาน",
      knowledgeLiveBadge: "ใช้งานอยู่ · ตอบลูกค้า & ครีเอเตอร์",
      knowledgeSectionBenefits: "1. จุดขายหลัก",
      knowledgeSectionAudience: "2. กลุ่มเป้าหมาย & วิธีใช้",
      knowledgeSectionFaq: "3. คำถามที่พบบ่อยสำหรับครีเอเตอร์ & ผู้ซื้อ",
      knowledgeSectionCompliance: "4. ข้อห้ามในการเคลม & ความปลอดภัย",
      dismissGuide: "เข้าใจแล้ว ซ่อนคำแนะนำ",
      demoBadge: "ข้อมูลตัวอย่าง",
    },
  },
};
