import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingAffiliate: {
    bannerTitle: "Create your 1st creator outreach plan with guided tips",
    bannerDescription:
      "Finish 4 quick steps: pick a product from your shop, fill starter targets, write outreach messages with AI, and launch.",
    bannerCta: "Start guided campaign setup",
    bannerDismiss: "Dismiss guide",
    guidedBadge: "Step {{step}}/4",
    guidedExit: "Hide tips",
    guidedEmptyCta: "Guided setup (recommended)",
    guidedSplitHint:
      "Two parts: Campaigns handle active outreach (finding creators & sending invitations/DMs); AI Affiliate handles auto-replies & sample reviews.",
    guidedStep1Title: "Pick a product & commission",
    guidedStep1Body: "Click a product below (or fetch by ID), then confirm rates.",
    step1KnowledgeTitle: "Boost AI outreach copy with Product Knowledge",
    step1KnowledgeBody:
      "Adding selling points and viral video references in Product Knowledge → Popular videos & creative cases helps AI write higher-converting creator pitches across all shops.",
    step1KnowledgeCta: "Open Product Knowledge",
    guidedStep2Title: "Set daily target & email",
    guidedStep2Body: "Click Apply Starter Defaults on the right, or adjust below.",
    step2RulesTitle: "Daily limit protects your shop; manage multi-shop rules centrally",
    step2RulesBody:
      "The daily outreach limit guards your shop against over-sending. Multi-shop sellers can batch-manage daily outreach limits, sample review criteria, reply tone, and post-fulfillment sales follow-ups (plus per-shop exceptions) in Affiliate → Creator Rules.",
    step2RulesCta: "Open Creator Rules",
    step2GuidanceNoteTitle: "Optional: Tell AI what creators you want — and review Step 2 settings",
    step2GuidanceNoteBody:
      "Describe preferred content styles, follower thresholds, or exclusions in plain words below. This field is completely optional — leaving it blank still matches creators by product category. Before moving on, check Selection Strategy, Daily Target & End Days, Contact Email, Sample Exemption, and Vertical Creators Only above.",
    step2GuidanceNoteCta: "Got it, ready for Next →",
    applyStarterDefaults: "Apply Starter Defaults",
    starterDefaultsApplied:
      "Starter defaults applied (30/day, 30 days). Review or adjust any field before continuing.",
    guidedStep3Title: "Draft outreach copy with AI",
    guidedStep3Body: "Click the AI button below to generate editable native copy.",
    step3PacingTitle: "08:00–22:00 local window & uniform pacing keep outreach safe",
    step3PacingBody:
      "Uniform pacing spaces invitations and direct messages evenly between 08:00 and 22:00 in the shop/creator local timezone instead of bursting all at once, reducing spam risk and protecting account health.",
    guidedStep4Title: "Review & launch plan",
    guidedStep4Body: "Check product, rates, and daily target, then click Create & Activate.",
    step4TwoHalvesTitle: "How Active Outreach & AI Affiliate work together",
    step4OutreachHalfLabel: "Campaign (Active outreach)",
    step4OutreachHalfBody:
      "Finds matching creators and sends collaboration invitations and first-touch DMs.",
    step4AiHalfLabel: "AI Affiliate (Auto-reply & sample review)",
    step4AiOnBody:
      "AI Affiliate is ON for this shop. Creator replies and sample requests are handled automatically per your Creator Rules, with escalations sent to the workbench.",
    step4AiOffBody:
      "AI Affiliate is OFF for this shop. The campaign still finds creators and sends invitations, while you handle creator replies and sample requests yourself in the workbench—or turn it on in one click.",
    step4AiEnablingOnLaunchBadge: "On with launch",
    step4AiWillEnableBody:
      "AI Affiliate will turn on automatically for this shop when you launch this plan, handling creator replies and sample requests per your Creator Rules (uncheck below if you prefer to handle replies manually).",
    step4EnableAiOnLaunchLabel:
      "Also turn on AI Affiliate for this shop on launch (auto-reply to creator DMs & review samples; can be turned off anytime in Creator Rules)",
    step4RoadmapTitle: "After launch: where to monitor & fine-tune",
    step4RoadmapSubtitle: "Jump directly to any module below for advanced tuning and daily operations.",
    roadmapRulesTitle: "Affiliate → Creator Rules",
    roadmapRulesDesc:
      "Toggle AI Affiliate and batch-manage daily limits, sample review criteria, reply tone, and post-fulfillment sales follow-ups across shops (with per-shop exceptions).",
    roadmapWorkbenchTitle: "Affiliate → Workbench",
    roadmapWorkbenchDesc:
      "Review sample applications, reply to creator messages, and handle AI pending approvals or escalations.",
    roadmapCreatorsTitle: "Affiliate → Creators",
    roadmapCreatorsDesc:
      "Manage creator CRM, protected creator lists, bulk imports, and platform collaboration history.",
    roadmapAnalyticsTitle: "Affiliate → Data",
    roadmapAnalyticsDesc:
      "Track outreach funnel overview, creator exploration, detailed metrics, and AI intelligence insights.",
    roadmapTeamTitle: "Affiliate → Team",
    roadmapTeamDesc:
      "Configure BD owners, outreach accounts, and team hierarchy permissions.",
    roadmapKnowledgeTitle: "Product Knowledge",
    roadmapKnowledgeDesc:
      "Maintain product selling points, Q&A, and popular video creative cases to improve AI outreach pitches.",
    guidedNoShopTitle: "Connect a real TikTok Shop first",
    guidedNoShopBody:
      "No real TikTok Shop is connected yet. A campaign uses the products in your shop, so connect a shop first, then come back to create it.",
    guidedNoShopCta: "Connect real shop",
    guidedPrereqTitle: "Shop prerequisites needed before launch",
    guidedPrereqOutreachLimit:
      "Daily creator outreach limit is not set on this shop (required to advance past Step 2).",
    guidedPrereqAction: "Set default limit (30/day)",
    guidedPrereqFixing: "Configuring shop...",
    guidedPrereqConfigured: "Daily outreach limit set for this shop.",
    aiOffNoticeTitle: "AI Affiliate is off for this shop",
    aiOffNoticeBody: "When AI Affiliate is on, the AI replies to creators and reviews sample requests for you. It is off now: the plan still finds creators and sends invitations, and you handle creator replies and sample requests yourself in the workbench.",
    aiOffNoticeAction: "Turn on AI Affiliate",
    aiOffNoticeEnabled: "AI Affiliate is now on for this shop.",
    aiOffNoticeEnableFailed: "Could not turn on AI Affiliate: {{message}}",
    guidedPrereqConfigureFailed:
      "Could not auto-configure shop prerequisites: {{message}}. You can also configure them in Shop Settings.",
    demoPageSectionTitle: "Demo Outreach Plans (Read-Only Preview)",
    demoPageSectionBadge: "Read-only demo preview",
    demoPageConnectCta: "Connect real shop to enable",
    justCreatedBadge: "Just created",
    usCrossBorderTitle: "Creator Outreach for US cross-border shops is coming soon",
    usCrossBorderBody:
      "US cross-border shop(s) detected ({{shops}}). Creator Outreach is not supported for US cross-border shops yet and will be available soon. AI Customer Service and other shop features work normally.",
  },
};

type OnboardingAffiliateBundle = typeof en;

export const ONBOARDING_AFFILIATE_TRANSLATIONS: Record<
  SupportedLanguageCode,
  OnboardingAffiliateBundle
> = {
  en,
  zh: {
    onboardingAffiliate: {
      bannerTitle: "手把手创建第 1 个达人定邀计划",
      bannerDescription:
        "只需 4 步：点选本店在售商品、填入新手推荐目标、让 AI 写好母语邀约信，确认即可发布。",
      bannerCta: "开启新手引导创建首个计划",
      bannerDismiss: "暂不提示",
      guidedBadge: "第 {{step}}/4 步",
      guidedExit: "收起引导",
      guidedEmptyCta: "跟随引导创建首个计划（推荐）",
      guidedSplitHint:
        "两部分分工：定邀计划负责主动建联（找达人 + 发邀约/私信）；「AI 达人」负责自动回复达人 + 自动审样。",
      guidedStep1Title: "点选商品并设好佣金",
      guidedStep1Body: "点选下方在售商品（或填 ID 点抓取），确认佣金即可继续。",
      step1KnowledgeTitle: "去「知识库」补充卖点与爆款视频参考，AI 邀约更有说服力",
      step1KnowledgeBody:
        "在「知识库 → 热门视频与创作案例」补充商品核心卖点与爆款视频参考，AI 会据此为名下各店铺生成转化率更高的达人邀约话术。",
      step1KnowledgeCta: "去补充知识库",
      guidedStep2Title: "设置每日目标与联系邮箱",
      guidedStep2Body: "点右侧「填入新手推荐参数」一键填好，也可按需微调。",
      step2RulesTitle: "每日建联上限保护店铺安全；多店规则可去「达人规则」批量管理",
      step2RulesBody:
        "每日建联上限是防止超额触达的店铺安全护栏。多店卖家可前往「达人 → 达人规则」统一批量管理所有店铺的每日建联上限、寄样审核标准、回复口吻与履约后销量跟进（也支持单店例外）。",
      step2RulesCta: "打开达人规则",
      step2GuidanceNoteTitle: "选填（Optional）：告诉 AI 想找哪类达人，同时确认本页关键配置",
      step2GuidanceNoteBody:
        "下方可用自然语言写你偏好的内容风格、粉丝门槛或排除条件；完全选填，不填也没关系，系统会默认按商品类目自动匹配。继续前也可顺手核对上方「选人策略、每日目标与截止天数、联系邮箱、免审样、仅找垂类达人」是否符合你的预期。",
      step2GuidanceNoteCta: "已了解，去下一步 →",
      applyStarterDefaults: "填入新手推荐参数",
      starterDefaultsApplied:
        "已填入新手推荐参数（每日 30 人、30 天有效期），所有字段均可自由调整。",
      guidedStep3Title: "让 AI 生成母语邀约信",
      guidedStep3Body: "点下方 AI 按钮一键写好邀约与私信草稿，支持自由修改。",
      step3PacingTitle: "08:00–22:00 当地时段均匀发送，避免集中群发触发风险",
      step3PacingBody:
        "默认「均匀节奏」会在店铺/达人当地时间 08:00–22:00 之间平滑间隔发送邀约与私信，不会一口气集中群发，兼顾触达效果与店铺账号安全。",
      guidedStep4Title: "核对配置并发布",
      guidedStep4Body: "确认商品、佣金与每日人数无误后，点右下角「创建并开启」。",
      step4TwoHalvesTitle: "确认「主动建联」与「AI 达人」协同状态",
      step4OutreachHalfLabel: "本次定邀计划（主动建联）",
      step4OutreachHalfBody: "负责按目标找达人，并自动发送合作邀约与首次私信。",
      step4AiHalfLabel: "AI 达人（自动回复 + 自动审样）",
      step4AiOnBody:
        "当前店铺已开启「AI 达人」：达人回消息和寄样申请会按「达人规则」自动处理，需要人工拍板的升级件会转入工作台。",
      step4AiOffBody:
        "当前店铺的「AI 达人」尚未开启：计划仍会正常找达人、发邀约，达人回复与样品申请需你在「工作台」手工处理；也可以下方一键开启。",
      step4AiEnablingOnLaunchBadge: "随计划开启",
      step4AiWillEnableBody:
        "点击「创建并启用」时将顺手为本店铺开启 AI 达人自动跟进，自动回复达人私信并按达人规则审样；如希望纯人工跟进，取消下方勾选即可。",
      step4EnableAiOnLaunchLabel:
        "同步开启本店铺 AI 达人（自动回复达人私信与处理申样，随时可在「达人规则」中关闭）",
      step4RoadmapTitle: "发布后去哪看 & 高级调优",
      step4RoadmapSubtitle: "点击下方模块即可直达对应工作区，随时查看数据或做精细调整。",
      roadmapRulesTitle: "达人 → 达人规则",
      roadmapRulesDesc:
        "开关 AI 达人，统一或分店设置每日建联上限、寄样审核标准、回复口吻与履约后销量跟进。",
      roadmapWorkbenchTitle: "达人 → 工作台",
      roadmapWorkbenchDesc:
        "处理样品申请、回复达人消息，复核 AI 待确认动作与升级件。",
      roadmapCreatorsTitle: "达人 → 合作达人",
      roadmapCreatorsDesc:
        "管理合作达人 CRM、保护名单、批量导入与平台历史合作记录。",
      roadmapAnalyticsTitle: "达人 → 数据",
      roadmapAnalyticsDesc:
        "查看建联漏斗总览、达人探索、明细报表与智能分析洞察。",
      roadmapTeamTitle: "达人 → 团队",
      roadmapTeamDesc:
        "配置 BD 商务人员、外联渠道账号与团队层级权限。",
      roadmapKnowledgeTitle: "知识库",
      roadmapKnowledgeDesc:
        "补充商品卖点、常见问答与热门视频创作案例，让 AI 跨店话术更精准。",
      guidedNoShopTitle: "请先连接真实 TikTok Shop 店铺",
      guidedNoShopBody:
        "还没有连接真实的 TikTok Shop 店铺。创建定邀计划要用到你店铺里的商品，请先连接店铺，再回来创建。",
      guidedNoShopCta: "去连接真实店铺",
      guidedPrereqTitle: "发布前需完成店铺前置配置",
      guidedPrereqOutreachLimit:
        "当前店铺尚未配置每日达人建联上限（第 2 步校验必需）。",
      guidedPrereqAction: "设为默认上限（30/天）",
      guidedPrereqFixing: "正在配置店铺...",
      guidedPrereqConfigured: "已设置这个店铺的每日建联上限。",
      aiOffNoticeTitle: "这个店铺的 AI 达人没有打开",
      aiOffNoticeBody: "打开 AI 达人后，AI 会自动回复达人、审核样品申请。现在没打开：定邀计划照常找达人、发邀约，达人回复和样品申请要你在工作台里自己处理。",
      aiOffNoticeAction: "打开 AI 达人",
      aiOffNoticeEnabled: "已打开这个店铺的 AI 达人。",
      aiOffNoticeEnableFailed: "未能打开 AI 达人：{{message}}",
      guidedPrereqConfigureFailed:
        "未能自动配置店铺前置项：{{message}}。你也可以前往店铺设置手动开启。",
      demoPageSectionTitle: "演示建联计划预览（只读）",
      demoPageSectionBadge: "只读演示预览",
      demoPageConnectCta: "连接真实店铺正式启用",
      justCreatedBadge: "刚刚创建",
      usCrossBorderTitle: "美区跨境店达人建联即将支持",
      usCrossBorderBody:
        "检测到已接入美区跨境店（{{shops}}）。美区跨境店的达人建联功能暂未开放，相关接口正在接入中，很快就会支持；该店铺的 AI 客服及其他店铺能力均可正常使用。",
    },
  },
  de: {
    onboardingAffiliate: {
      bannerTitle: "Erste echte Creator-Kampagne mit geführter Einrichtung starten",
      bannerDescription:
        "Durchlaufen Sie den echten 4-Schritte-Ablauf: TikTok-Produkt-ID prüfen, Starter-Standards anwenden, KI-Nachricht erstellen und live schalten.",
      bannerCta: "Geführte Kampagnenerstellung starten",
      bannerDismiss: "Hinweis ausblenden",
      guidedBadge: "Geführter Modus · Schritt {{step}}/4",
      guidedExit: "Tipps ausblenden",
      guidedEmptyCta: "Geführte Einrichtung (Empfohlen)",
      guidedSplitHint:
        "Zwei Teile: Kampagnen übernehmen die aktive Ansprache (Creator finden + Einladungen/DMs senden); KI für Creator übernimmt automatische Antworten & Musterprüfungen.",
      guidedStep1Title: "Shop wählen, Produkt-ID prüfen & Provisionen festlegen",
      guidedStep1Body:
        "Wählen Sie einen autorisierten Shop, fügen Sie die TikTok-Produkt-ID aus dem TikTok Seller Center ein, klicken Sie auf Abrufen und legen Sie Standard- sowie Shop-Ads-Provisionen fest.",
      step1KnowledgeTitle: "KI-Ansprache mit Produktwissen verbessern",
      step1KnowledgeBody:
        "Verkaufsargumente und virale Video-Referenzen unter Produktwissen → Beliebte Videos & kreative Beispiele helfen der KI, überzeugendere Creator-Pitches für alle Shops zu schreiben.",
      step1KnowledgeCta: "Produktwissen öffnen",
      guidedStep2Title: "Tagesziel, Auswahlstrategie & Kontakt-E-Mail festlegen",
      guidedStep2Body:
        "Tragen Sie Ihre Verkäufer-E-Mail, das Tagesziel und die Auswahlstrategie ein – oder wenden Sie unten die Starter-Standards transparent auf alle echten Felder an.",
      step2RulesTitle: "Tageslimit schützt Ihren Shop; Multi-Shop-Regeln zentral verwalten",
      step2RulesBody:
        "Das tägliche Outreach-Limit schützt vor Überlastung. Mit mehreren Shops können Sie Tageslimits, Musterprüfungs-Kriterien, Antwortton und Nachverfolgung nach Erfüllung (samt Shop-Ausnahmen) unter Creator → Creator-Regeln gebündelt verwalten.",
      step2RulesCta: "Creator-Regeln öffnen",
      step2GuidanceNoteTitle: "Optional: Wunschkriterien für Creator angeben & Einstellungen prüfen",
      step2GuidanceNoteBody:
        "Beschreiben Sie unten in eigenen Worten Stil, Follower-Mindestzahl oder Ausschlüsse. Das Feld ist komplett optional – leer gelassen sucht die KI automatisch nach Produktkategorie. Prüfen Sie zuvor Strategie, Tagesziel, Kontakt-E-Mail und Filter oben.",
      step2GuidanceNoteCta: "Verstanden, weiter →",
      applyStarterDefaults: "Starter-Standards anwenden",
      starterDefaultsApplied:
        "Starter-Standards angewendet (30/Tag, 30 Tage). Sie können jedes Feld vor dem Weitergehen anpassen.",
      guidedStep3Title: "Erstkontakt-Modus wählen & KI-Text generieren",
      guidedStep3Body:
        "Entscheiden Sie, ob zusätzlich zur Einladung eine Direktnachricht gesendet wird, und nutzen Sie oben den KI-Button für einen bearbeitbaren Entwurf.",
      step3PacingTitle: "08:00–22:00 Ortszeit & gleichmäßiges Tempo schützen Ihr Konto",
      step3PacingBody:
        "Im gleichmäßigen Tempo werden Einladungen und Direktnachrichten zwischen 08:00 und 22:00 Uhr Ortszeit (Shop/Creator) gleichmäßig verteilt statt auf einmal gesendet – das vermeidet Spam-Spitzen.",
      guidedStep4Title: "Echte Einstellungen prüfen & starten",
      guidedStep4Body:
        "Prüfen Sie Produkt, Provisionen, Tagesziel und Versandfenster. Mit Erstellen & Aktivieren starten Sie Ihre echte Kampagne und schließen diesen Schritt ab.",
      step4TwoHalvesTitle: "Zusammenspiel von aktiver Ansprache & KI für Creator",
      step4OutreachHalfLabel: "Kampagne (Aktive Ansprache)",
      step4OutreachHalfBody:
        "Findet passende Creator und sendet Kooperationseinladungen sowie Erstkontakt-DMs.",
      step4AiHalfLabel: "KI für Creator (Auto-Antwort & Musterprüfung)",
      step4AiOnBody:
        "KI für Creator ist für diesen Shop EIN. Creator-Antworten und Musteranfragen werden gemäß Ihren Creator-Regeln automatisch bearbeitet; Eskalationen landen im Arbeitsbereich.",
      step4AiOffBody:
        "KI für Creator ist für diesen Shop AUS. Die Kampagne findet weiterhin Creator und sendet Einladungen; Antworten und Musteranfragen bearbeiten Sie selbst im Arbeitsbereich – oder schalten die KI per Klick ein.",
      step4AiEnablingOnLaunchBadge: "Beim Start aktiv",
      step4AiWillEnableBody:
        "KI für Creator wird beim Starten dieses Plans automatisch für diesen Shop aktiviert und bearbeitet Creator-Antworten sowie Musteranfragen nach Ihren Regeln (unten abwählen für manuelle Bearbeitung).",
      step4EnableAiOnLaunchLabel:
        "KI für Creator beim Starten mit aktivieren (Creator-DMs & Muster automatisch bearbeiten; jederzeit in den Creator-Regeln abschaltbar)",
      step4RoadmapTitle: "Nach dem Start: Kontrolle & Feintuning",
      step4RoadmapSubtitle: "Klicken Sie auf ein Modul, um direkt zu Berichten oder erweiterten Regeln zu springen.",
      roadmapRulesTitle: "Creator → Creator-Regeln",
      roadmapRulesDesc:
        "KI für Creator schalten sowie Tageslimits, Musterprüfung, Antwortton und Nachverfolgung für alle Shops (samt Ausnahmen) verwalten.",
      roadmapWorkbenchTitle: "Creator → Arbeitsbereich",
      roadmapWorkbenchDesc:
        "Musteranfragen prüfen, Creator-Nachrichten beantworten und KI-Eskalationen freigeben.",
      roadmapCreatorsTitle: "Creator → Kooperations-Creator",
      roadmapCreatorsDesc:
        "Creator-CRM, Schutzlisten, Massenimporte und Plattform-Kooperationshistorie verwalten.",
      roadmapAnalyticsTitle: "Creator → Daten",
      roadmapAnalyticsDesc:
        "Outreach-Funnel, Creator-Exploration, Detailmetriken und KI-Analysen einsehen.",
      roadmapTeamTitle: "Creator → Team",
      roadmapTeamDesc:
        "BD-Zuständigkeiten, Kontaktkanäle und Team-Hierarchie einrichten.",
      roadmapKnowledgeTitle: "Produktwissen",
      roadmapKnowledgeDesc:
        "Verkaufsargumente, Q&A und beliebte Video-Beispiele pflegen, damit KI bessere Texte schreibt.",
      guidedNoShopTitle: "Zuerst einen echten TikTok Shop verbinden",
      guidedNoShopBody:
        "Es ist noch kein echter TikTok Shop verbunden. Eine Kampagne nutzt die Produkte aus Ihrem Shop – verbinden Sie zuerst einen Shop und kehren Sie dann zurück.",
      guidedNoShopCta: "Echten Shop verbinden",
      guidedPrereqTitle: "Shop-Voraussetzungen vor dem Start erforderlich",
      guidedPrereqOutreachLimit:
        "Das tägliche Creator-Outreach-Limit ist für diesen Shop noch nicht festgelegt (für Schritt 2 erforderlich).",
      guidedPrereqAction: "Standardlimit setzen (30/Tag)",
      guidedPrereqFixing: "Shop wird konfiguriert...",
      guidedPrereqConfigured: "Das tägliche Outreach-Limit für diesen Shop wurde gesetzt.",
      aiOffNoticeTitle: "KI für Creator ist für diesen Shop aus",
      aiOffNoticeBody: "Mit eingeschalteter KI für Creator antwortet die KI Creatorn und prüft Musteranfragen für dich. Aktuell ist sie aus: Der Plan findet trotzdem Creator und verschickt Einladungen; Antworten von Creatorn und Musteranfragen bearbeitest du selbst im Arbeitsbereich.",
      aiOffNoticeAction: "KI für Creator einschalten",
      aiOffNoticeEnabled: "KI für Creator ist für diesen Shop jetzt eingeschaltet.",
      aiOffNoticeEnableFailed: "KI für Creator konnte nicht eingeschaltet werden: {{message}}",
      guidedPrereqConfigureFailed:
        "Automatische Einrichtung fehlgeschlagen: {{message}}. Sie können dies auch in den Shop-Einstellungen konfigurieren.",
      demoPageSectionTitle: "Demo-Outreach-Pläne (Schreibgeschützte Vorschau)",
      demoPageSectionBadge: "Nur-Lese-Demo-Vorschau",
      demoPageConnectCta: "Echten Shop verbinden",
      justCreatedBadge: "Gerade erstellt",
      usCrossBorderTitle: "Creator-Outreach für US-Cross-Border-Shops kommt bald",
      usCrossBorderBody:
        "US-Cross-Border-Shop(s) erkannt ({{shops}}). Creator-Outreach wird für US-Cross-Border-Shops derzeit noch nicht unterstützt und folgt in Kürze. KI-Kundenservice und alle weiteren Shop-Funktionen laufen normal.",
    },
  },
  es: {
    onboardingAffiliate: {
      bannerTitle: "Crea tu primera campaña real con creadores con ayuda paso a paso",
      bannerDescription:
        "Recorre el flujo real de 4 pasos: verifica tu ID de producto de TikTok, aplica valores iniciales recomendados, redacta el mensaje con IA y lanza.",
      bannerCta: "Iniciar configuración guiada",
      bannerDismiss: "Ocultar guía",
      guidedBadge: "Modo guiado · Paso {{step}}/4",
      guidedExit: "Ocultar consejos",
      guidedEmptyCta: "Configuración guiada (recomendado)",
      guidedSplitHint:
        "Dos partes: las campañas gestionan el contacto activo (buscar creadores y enviar invitaciones/MD); la IA de creators gestiona respuestas automáticas y revisión de muestras.",
      guidedStep1Title: "Elige tienda, verifica ID de producto y comisiones",
      guidedStep1Body:
        "Selecciona tu tienda autorizada, pega el ID de producto de TikTok (desde TikTok Seller Center → Productos), haz clic en Obtener y fija la comisión estándar y de Shop Ads.",
      step1KnowledgeTitle: "Mejora los mensajes de IA con Conocimiento del producto",
      step1KnowledgeBody:
        "Añadir puntos de venta y videos virales de referencia en Conocimiento del producto → Videos populares y casos creativos ayuda a la IA a redactar mejores propuestas en todas tus tiendas.",
      step1KnowledgeCta: "Abrir Conocimiento",
      guidedStep2Title: "Define objetivo diario, estrategia y correo de contacto",
      guidedStep2Body:
        "Completa el correo del vendedor, objetivo diario y estrategia de selección, o aplica los valores iniciales recomendados para rellenar los campos reales de forma transparente.",
      step2RulesTitle: "El límite diario protege tu tienda; gestiona reglas multitienda en lote",
      step2RulesBody:
        "El límite diario evita envíos excesivos. Si gestionas varias tiendas, configura en lote límites diarios, criterios de muestras, tono de respuesta y seguimiento posenvío (con excepciones por tienda) en Afiliados → Reglas de creadores.",
      step2RulesCta: "Abrir Reglas de creadores",
      step2GuidanceNoteTitle: "Opcional: indica qué creadores buscas y revisa los ajustes clave",
      step2GuidanceNoteBody:
        "Puedes describir abajo estilo de contenido, mínimo de seguidores o exclusiones. Es totalmente opcional: si lo dejas vacío, la IA buscará por categoría de producto. Antes de seguir, revisa estrategia, objetivo diario, correo y filtros arriba.",
      step2GuidanceNoteCta: "Entendido, siguiente →",
      applyStarterDefaults: "Aplicar valores iniciales",
      starterDefaultsApplied:
        "Valores iniciales aplicados (30/día, 30 días). Puedes revisar o ajustar cualquier campo.",
      guidedStep3Title: "Elige primer contacto y genera el mensaje con IA",
      guidedStep3Body:
        "Define si enviarás mensaje directo junto a la invitación y pulsa el botón de sugerencia IA para redactar una propuesta editable en el idioma local.",
      step3PacingTitle: "Horario local 08:00–22:00 y ritmo uniforme para cuidar tu cuenta",
      step3PacingBody:
        "Con el ritmo uniforme, las invitaciones y mensajes se distribuyen de forma gradual entre las 08:00 y las 22:00 hora local de la tienda/creador en lugar de enviarse de golpe, reduciendo riesgos de spam.",
      guidedStep4Title: "Revisa la configuración real y lanza",
      guidedStep4Body:
        "Confirma producto, comisiones, objetivo diario y horario de envío. Al crear y activar se lanza tu campaña real y se completa este paso de bienvenida.",
      step4TwoHalvesTitle: "Cómo colaboran el contacto activo y la IA de creators",
      step4OutreachHalfLabel: "Campaña (Contacto activo)",
      step4OutreachHalfBody:
        "Busca creadores compatibles y envía invitaciones de colaboración y mensajes directos iniciales.",
      step4AiHalfLabel: "IA de creators (Respuestas y muestras automáticas)",
      step4AiOnBody:
        "La IA de creators está ACTIVADA en esta tienda. Las respuestas y solicitudes de muestras se gestionan automáticamente según tus reglas, enviando solo casos escalados al área de trabajo.",
      step4AiOffBody:
        "La IA de creators está DESACTIVADA en esta tienda. La campaña seguirá buscando creadores y enviando invitaciones, y tú gestionarás respuestas y muestras manualmente en el área de trabajo (o actívala en un clic).",
      step4AiEnablingOnLaunchBadge: "Activa al lanzar",
      step4AiWillEnableBody:
        "La IA de creators se activará automáticamente en esta tienda al lanzar este plan y gestionará respuestas y muestras según tus reglas (desmarca abajo si prefieres hacerlo manualmente).",
      step4EnableAiOnLaunchLabel:
        "Activar también la IA de creators al lanzar (responde mensajes y revisa muestras; puedes desactivarla cuando quieras en Reglas de creadores)",
      step4RoadmapTitle: "Tras lanzar: dónde revisar y ajustar en detalle",
      step4RoadmapSubtitle: "Haz clic en cualquier módulo para ir directamente a las herramientas avanzadas.",
      roadmapRulesTitle: "Afiliados → Reglas de creadores",
      roadmapRulesDesc:
        "Activa la IA de creators y gestiona límites diarios, revisión de muestras, tono de respuesta y seguimiento posenvío por cuenta o tienda.",
      roadmapWorkbenchTitle: "Afiliados → Área de trabajo",
      roadmapWorkbenchDesc:
        "Revisa solicitudes de muestras, responde mensajes de creadores y aprueba casos escalados por la IA.",
      roadmapCreatorsTitle: "Afiliados → Creadores",
      roadmapCreatorsDesc:
        "Gestiona tu CRM de creadores, listas protegidas, importaciones masivas e historial de colaboraciones.",
      roadmapAnalyticsTitle: "Afiliados → Datos",
      roadmapAnalyticsDesc:
        "Consulta el embudo de contacto, exploración de creadores, métricas detalladas y análisis inteligente.",
      roadmapTeamTitle: "Afiliados → Equipo",
      roadmapTeamDesc:
        "Configura responsables BD, cuentas de contacto y jerarquía de permisos del equipo.",
      roadmapKnowledgeTitle: "Conocimiento del producto",
      roadmapKnowledgeDesc:
        "Añade argumentos de venta, preguntas frecuentes y casos de video exitosos para afinar los textos de IA.",
      guidedNoShopTitle: "Conecta primero una tienda real de TikTok Shop",
      guidedNoShopBody:
        "Aún no hay una tienda TikTok Shop real conectada. Una campaña usa los productos de tu tienda, así que conecta primero una tienda y vuelve para crearla.",
      guidedNoShopCta: "Conectar tienda real",
      guidedPrereqTitle: "Requisitos de tienda necesarios antes de lanzar",
      guidedPrereqOutreachLimit:
        "El límite diario de contacto con creadores no está configurado en esta tienda (obligatorio en el Paso 2).",
      guidedPrereqAction: "Fijar límite inicial (30/día)",
      guidedPrereqFixing: "Configurando tienda...",
      guidedPrereqConfigured: "Se ha fijado el límite diario de contactos de esta tienda.",
      aiOffNoticeTitle: "La IA de creators está desactivada en esta tienda",
      aiOffNoticeBody: "Con la IA de creators activada, la IA responde a los creadores y revisa las solicitudes de muestras por ti. Ahora está desactivada: el plan sigue buscando creadores y enviando invitaciones, y tú gestionas las respuestas y las solicitudes de muestras en el área de trabajo.",
      aiOffNoticeAction: "Activar la IA de creators",
      aiOffNoticeEnabled: "La IA de creators está activada en esta tienda.",
      aiOffNoticeEnableFailed: "No se pudo activar la IA de creators: {{message}}",
      guidedPrereqConfigureFailed:
        "No se pudieron configurar automáticamente los requisitos: {{message}}. También puedes ajustarlos en Configuración de tienda.",
      demoPageSectionTitle: "Planes de prueba demo (Solo lectura)",
      demoPageSectionBadge: "Vista previa demo solo lectura",
      demoPageConnectCta: "Conectar tienda real",
      justCreatedBadge: "Recién creado",
      usCrossBorderTitle:
        "El contacto con creadores para tiendas transfronterizas de EE. UU. llegará pronto",
      usCrossBorderBody:
        "Se detectaron tiendas transfronterizas de EE. UU. ({{shops}}). El contacto con creadores aún no está disponible para tiendas transfronterizas de EE. UU. y llegará muy pronto. El servicio al cliente con IA y el resto de funciones funcionan con normalidad.",
    },
  },
  fr: {
    onboardingAffiliate: {
      bannerTitle: "Lancez votre 1re vraie campagne créateurs en mode guidé",
      bannerDescription:
        "Suivez le vrai parcours en 4 étapes : vérifiez l’ID produit TikTok, appliquez les réglages de départ, générez votre message avec l’IA et lancez.",
      bannerCta: "Démarrer la configuration guidée",
      bannerDismiss: "Masquer le guide",
      guidedBadge: "Mode guidé · Étape {{step}}/4",
      guidedExit: "Masquer les conseils",
      guidedEmptyCta: "Configuration guidée (recommandé)",
      guidedSplitHint:
        "Deux volets : la campagne gère la prospection active (trouver des créateurs + envoyer invitations/DM) ; l’IA créateurs gère les réponses auto + l’examen des échantillons.",
      guidedStep1Title: "Choisir la boutique, vérifier l’ID produit et les commissions",
      guidedStep1Body:
        "Sélectionnez votre boutique autorisée, collez l’ID produit TikTok (depuis TikTok Seller Center → Produits), cliquez sur Récupérer puis définissez les commissions standard et Shop Ads.",
      step1KnowledgeTitle: "Enrichissez les messages IA via la Base produits",
      step1KnowledgeBody:
        "Ajouter des arguments de vente et des vidéos virales de référence dans Base produits → Vidéos populaires et cas créatifs aide l’IA à rédiger des approches plus performantes sur toutes vos boutiques.",
      step1KnowledgeCta: "Ouvrir la Base produits",
      guidedStep2Title: "Définir l’objectif quotidien, la stratégie et l’e-mail vendeur",
      guidedStep2Body:
        "Renseignez l’e-mail de contact vendeur, l’objectif quotidien et la stratégie de sélection — ou appliquez les réglages de départ ci-dessous de manière transparente.",
      step2RulesTitle: "La limite quotidienne protège la boutique ; gérez vos règles multi-boutiques",
      step2RulesBody:
        "La limite quotidienne évite la sur-sollicitation. Avec plusieurs boutiques, gérez en lot limites quotidiennes, critères d’échantillons, ton des réponses et suivi des ventes post-livraison (avec exceptions par boutique) dans Affiliation → Règles créateurs.",
      step2RulesCta: "Ouvrir Règles créateurs",
      step2GuidanceNoteTitle: "Optionnel : décrivez vos créateurs idéaux et vérifiez les réglages clés",
      step2GuidanceNoteBody:
        "Indiquez ci-dessous style de contenu, seuil d’abonnés ou exclusions. Ce champ est totalement facultatif : vide, l’IA associe automatiquement selon la catégorie du produit. Vérifiez aussi stratégie, objectif quotidien, e-mail et options ci-dessus.",
      step2GuidanceNoteCta: "Compris, continuer →",
      applyStarterDefaults: "Appliquer les réglages de départ",
      starterDefaultsApplied:
        "Réglages de départ appliqués (30/jour, 30 jours). Vous pouvez ajuster chaque champ librement.",
      guidedStep3Title: "Choisir le premier contact et générer le message IA",
      guidedStep3Body:
        "Choisissez si un message direct accompagne l’invitation, puis cliquez sur le bouton IA pour rédiger un brouillon localisé modifiable.",
      step3PacingTitle: "Fenêtre 08:00–22:00 heure locale & rythme uniforme pour la sécurité du compte",
      step3PacingBody:
        "En rythme uniforme, les invitations et DM sont étalés régulièrement entre 08:00 et 22:00 (heure locale boutique/créateur) au lieu d’être envoyés en masse d’un coup, réduisant tout risque de spam.",
      guidedStep4Title: "Vérifier vos paramètres réels et lancer",
      guidedStep4Body:
        "Vérifiez le produit, les commissions, l’objectif quotidien et la fenêtre d’envoi. Créer et activer lance votre vraie campagne et valide cette étape.",
      step4TwoHalvesTitle: "Complémentarité Prospection active & IA créateurs",
      step4OutreachHalfLabel: "Campagne (Prospection active)",
      step4OutreachHalfBody:
        "Recherche les créateurs adaptés et envoie les invitations de collaboration et premiers DM.",
      step4AiHalfLabel: "IA créateurs (Réponses auto & examen d’échantillons)",
      step4AiOnBody:
        "L’IA créateurs est ACTIVÉE pour cette boutique. Les réponses et demandes d’échantillons sont traitées automatiquement selon vos Règles créateurs, avec remontée des cas complexes dans l’espace de travail.",
      step4AiOffBody:
        "L’IA créateurs est DÉSACTIVÉE pour cette boutique. La campagne continue de trouver des créateurs et d’envoyer des invitations, mais vous gérez réponses et échantillons manuellement dans l’espace de travail — ou activez-la en un clic.",
      step4AiEnablingOnLaunchBadge: "Activée au lancement",
      step4AiWillEnableBody:
        "L’IA créateurs s’activera automatiquement pour cette boutique lors du lancement du plan, pour traiter les réponses et demandes d’échantillons selon vos règles (décochez ci-dessous pour gérer manuellement).",
      step4EnableAiOnLaunchLabel:
        "Activer aussi l’IA créateurs au lancement (réponses auto aux messages et gestion des échantillons ; désactivable à tout moment dans Règles créateurs)",
      step4RoadmapTitle: "Après le lancement : où suivre et affiner",
      step4RoadmapSubtitle: "Cliquez sur un module ci-dessous pour accéder aux réglages avancés.",
      roadmapRulesTitle: "Affiliation → Règles créateurs",
      roadmapRulesDesc:
        "Activer l’IA créateurs et gérer limites quotidiennes, critères d’échantillons, ton et suivi post-livraison par compte ou par boutique.",
      roadmapWorkbenchTitle: "Affiliation → Espace de travail",
      roadmapWorkbenchDesc:
        "Examiner les demandes d’échantillons, répondre aux créateurs et valider les actions en attente de l’IA.",
      roadmapCreatorsTitle: "Affiliation → Créateurs",
      roadmapCreatorsDesc:
        "Gérer le CRM créateurs, les listes protégées, les imports et l’historique des collaborations plateforme.",
      roadmapAnalyticsTitle: "Affiliation → Données",
      roadmapAnalyticsDesc:
        "Suivre l’entonnoir de prospection, l’exploration créateurs, les détails et les analyses IA.",
      roadmapTeamTitle: "Affiliation → Équipe",
      roadmapTeamDesc:
        "Configurer les chargés BD, les comptes de prise de contact et la hiérarchie de l’équipe.",
      roadmapKnowledgeTitle: "Base produits",
      roadmapKnowledgeDesc:
        "Compléter arguments produit, Q&A et cas vidéo populaires pour affiner les messages générés par l’IA.",
      guidedNoShopTitle: "Connectez d’abord une vraie boutique TikTok Shop",
      guidedNoShopBody:
        "Aucune vraie boutique TikTok Shop n’est encore connectée. Une campagne utilise les produits de votre boutique : connectez d’abord une boutique, puis revenez la créer.",
      guidedNoShopCta: "Connecter une vraie boutique",
      guidedPrereqTitle: "Prérequis boutique requis avant le lancement",
      guidedPrereqOutreachLimit:
        "La limite quotidienne de prospection créateurs n’est pas définie sur cette boutique (requise à l’étape 2).",
      guidedPrereqAction: "Définir la limite par défaut (30/jour)",
      guidedPrereqFixing: "Configuration de la boutique...",
      guidedPrereqConfigured: "La limite quotidienne de prise de contact est définie pour cette boutique.",
      aiOffNoticeTitle: "L’IA créateurs est désactivée pour cette boutique",
      aiOffNoticeBody: "Quand l’IA créateurs est activée, l’IA répond aux créateurs et valide les demandes d’échantillons à votre place. Elle est désactivée : le plan trouve quand même des créateurs et envoie des invitations, et vous traitez vous-même les réponses et les demandes d’échantillons dans l’espace de travail.",
      aiOffNoticeAction: "Activer l’IA créateurs",
      aiOffNoticeEnabled: "L’IA créateurs est activée pour cette boutique.",
      aiOffNoticeEnableFailed: "Impossible d’activer l’IA créateurs : {{message}}",
      guidedPrereqConfigureFailed:
        "Configuration automatique impossible : {{message}}. Vous pouvez aussi les régler dans Paramètres de la boutique.",
      demoPageSectionTitle: "Plans démo (Aperçu lecture seule)",
      demoPageSectionBadge: "Aperçu démo lecture seule",
      demoPageConnectCta: "Connecter une vraie boutique",
      justCreatedBadge: "Nouveau",
      usCrossBorderTitle:
        "La prospection créateurs pour les boutiques transfrontalières US arrive bientôt",
      usCrossBorderBody:
        "Boutique(s) transfrontalière(s) US détectée(s) ({{shops}}). La prospection créateurs n’est pas encore prise en charge pour les boutiques transfrontalières US et sera bientôt disponible. Le service client IA et les autres fonctionnalités restent pleinement opérationnels.",
    },
  },
  id: {
    onboardingAffiliate: {
      bannerTitle: "Buat kampanye jangkauan kreator nyata pertama dengan panduan",
      bannerDescription:
        "Ikuti alur 4 langkah nyata: verifikasi ID Produk TikTok, terapkan pengaturan awal pemula, buat pesan dengan AI, lalu luncurkan.",
      bannerCta: "Mulai panduan buat kampanye",
      bannerDismiss: "Tutup panduan",
      guidedBadge: "Mode Panduan · Langkah {{step}}/4",
      guidedExit: "Sembunyikan tips",
      guidedEmptyCta: "Pengaturan terpandu (disarankan)",
      guidedSplitHint:
        "Dua bagian: Kampanye menangani jangkauan aktif (cari kreator + kirim undangan/DM); AI Kreator menangani balasan otomatis + tinjauan sampel.",
      guidedStep1Title: "Pilih toko, verifikasi ID Produk & atur komisi",
      guidedStep1Body:
        "Pilih toko resmi, tempel ID Produk TikTok (dari TikTok Seller Center → Kelola Produk), klik Ambil untuk verifikasi snapshot, lalu atur komisi reguler dan Shop Ads.",
      step1KnowledgeTitle: "Tingkatkan pesan AI lewat Pengetahuan Produk",
      step1KnowledgeBody:
        "Menambahkan keunggulan produk dan referensi video viral di Pengetahuan Produk → Video populer & kasus kreatif membantu AI menulis penawaran kreator yang lebih menarik di semua toko.",
      step1KnowledgeCta: "Buka Pengetahuan Produk",
      guidedStep2Title: "Atur target harian, strategi seleksi & email penjual",
      guidedStep2Body:
        "Isi email kontak penjual, target harian, dan strategi seleksi kreator—atau terapkan pengaturan awal di bawah agar seluruh kolom terisi transparan.",
      step2RulesTitle: "Batas harian menjaga toko; kelola aturan multi-toko secara massal",
      step2RulesBody:
        "Batas jangkauan harian melindungi toko dari pengiriman berlebih. Penjual multi-toko dapat mengatur batas harian, standar tinjauan sampel, gaya balasan, dan tindak lanjut penjualan pasca-pengiriman (serta pengecualian per toko) di Afiliasi → Aturan Kreator.",
      step2RulesCta: "Buka Aturan Kreator",
      step2GuidanceNoteTitle: "Opsional: jelaskan kriteria kreator & tinjau pengaturan utama",
      step2GuidanceNoteBody:
        "Anda dapat menulis gaya konten, batas minimal pengikut, atau pengecualian di bawah ini. Sepenuhnya opsional — jika dikosongkan, AI tetap mencocokkan berdasarkan kategori produk. Sebelum lanjut, periksa strategi, target harian, email, dan opsi di atas.",
      step2GuidanceNoteCta: "Mengerti, lanjut →",
      applyStarterDefaults: "Terapkan Pengaturan Awal",
      starterDefaultsApplied:
        "Pengaturan awal diterapkan (30/hari, 30 hari). Anda tetap dapat mengubah setiap kolom.",
      guidedStep3Title: "Pilih mode kontak pertama & buat pesan AI",
      guidedStep3Body:
        "Tentukan apakah pesan langsung dikirim bersama undangan kolaborasi, lalu klik tombol saran AI untuk membuat draf pesan lokal yang bisa diedit.",
      step3PacingTitle: "Jendela 08:00–22:00 waktu lokal & ritme merata menjaga keamanan akun",
      step3PacingBody:
        "Dengan ritme merata, undangan dan DM disebar secara bertahap antara 08:00–22:00 waktu lokal toko/kreator alih-alih dikirim sekaligus, sehingga aman dari risiko spam.",
      guidedStep4Title: "Tinjau pengaturan nyata & luncurkan",
      guidedStep4Body:
        "Periksa kembali produk, komisi, target harian, dan jendela kirim. Klik Buat & Aktifkan untuk meluncurkan kampanye nyata dan menyelesaikan panduan ini.",
      step4TwoHalvesTitle: "Cara Jangkauan Aktif & AI Kreator bekerja bersama",
      step4OutreachHalfLabel: "Kampanye (Jangkauan aktif)",
      step4OutreachHalfBody:
        "Mencari kreator yang cocok dan mengirim undangan kolaborasi serta DM pertama.",
      step4AiHalfLabel: "AI Kreator (Balasan otomatis & tinjauan sampel)",
      step4AiOnBody:
        "AI Kreator AKTIF di toko ini. Balasan kreator dan permintaan sampel diproses otomatis sesuai Aturan Kreator Anda, dan eskalasi masuk ke ruang kerja.",
      step4AiOffBody:
        "AI Kreator NONAKTIF di toko ini. Kampanye tetap mencari kreator dan mengirim undangan, sementara balasan dan sampel Anda tangani manual di ruang kerja—atau aktifkan dengan satu klik.",
      step4AiEnablingOnLaunchBadge: "Aktif saat rilis",
      step4AiWillEnableBody:
        "AI Kreator akan aktif otomatis untuk toko ini saat Anda meluncurkan rencana ini guna menangani balasan kreator & sampel sesuai aturan Anda (hapus centang di bawah jika ingin menangani secara manual).",
      step4EnableAiOnLaunchLabel:
        "Sekalian aktifkan AI Kreator untuk toko ini saat rilis (balas DM kreator & tinjau sampel otomatis; dapat dimatikan kapan saja di Aturan Kreator)",
      step4RoadmapTitle: "Setelah rilis: tempat memantau & penyetelan lanjutan",
      step4RoadmapSubtitle: "Klik modul mana pun di bawah untuk membuka ruang kerja atau aturan lanjutan.",
      roadmapRulesTitle: "Afiliasi → Aturan Kreator",
      roadmapRulesDesc:
        "Aktifkan AI Kreator serta atur batas harian, tinjauan sampel, gaya balasan, dan tindak lanjut penjualan untuk semua toko atau per toko.",
      roadmapWorkbenchTitle: "Afiliasi → Ruang Kerja",
      roadmapWorkbenchDesc:
        "Tinjau pengajuan sampel, balas pesan kreator, dan setujui tindakan tertunda atau eskalasi AI.",
      roadmapCreatorsTitle: "Afiliasi → Kreator",
      roadmapCreatorsDesc:
        "Kelola CRM kreator, daftar perlindungan, impor massal, dan riwayat kolaborasi platform.",
      roadmapAnalyticsTitle: "Afiliasi → Data",
      roadmapAnalyticsDesc:
        "Pantau funnel jangkauan, eksplorasi kreator, metrik detail, dan wawasan analitik AI.",
      roadmapTeamTitle: "Afiliasi → Tim",
      roadmapTeamDesc:
        "Atur anggota BD, akun jangkauan, dan struktur izin tim.",
      roadmapKnowledgeTitle: "Pengetahuan Produk",
      roadmapKnowledgeDesc:
        "Tambahkan poin jual produk, Q&A, dan kasus video populer agar draf AI makin tajam.",
      guidedNoShopTitle: "Hubungkan TikTok Shop asli terlebih dahulu",
      guidedNoShopBody:
        "Belum ada TikTok Shop nyata yang terhubung. Kampanye memakai produk di toko Anda, jadi hubungkan toko lebih dulu, lalu kembali untuk membuatnya.",
      guidedNoShopCta: "Hubungkan toko asli",
      guidedPrereqTitle: "Prasyarat toko diperlukan sebelum peluncuran",
      guidedPrereqOutreachLimit:
        "Batas harian jangkauan kreator belum diatur di toko ini (diperlukan di Langkah 2).",
      guidedPrereqAction: "Atur batas awal (30/hari)",
      guidedPrereqFixing: "Mengatur toko...",
      guidedPrereqConfigured: "Batas penjangkauan harian untuk toko ini sudah diatur.",
      aiOffNoticeTitle: "AI kreator belum aktif di toko ini",
      aiOffNoticeBody: "Saat AI kreator aktif, AI membalas kreator dan meninjau permintaan sampel untuk Anda. Sekarang belum aktif: rencana tetap mencari kreator dan mengirim undangan, sedangkan balasan kreator dan permintaan sampel Anda tangani sendiri di ruang kerja.",
      aiOffNoticeAction: "Aktifkan AI kreator",
      aiOffNoticeEnabled: "AI kreator sudah aktif di toko ini.",
      aiOffNoticeEnableFailed: "Gagal mengaktifkan AI kreator: {{message}}",
      guidedPrereqConfigureFailed:
        "Gagal mengatur prasyarat toko secara otomatis: {{message}}. Anda juga dapat mengaturnya di Pengaturan Toko.",
      demoPageSectionTitle: "Rencana Demo (Pratinjau Baca-Saja)",
      demoPageSectionBadge: "Pratinjau demo baca-saja",
      demoPageConnectCta: "Hubungkan toko asli",
      justCreatedBadge: "Baru dibuat",
      usCrossBorderTitle: "Penjangkauan kreator untuk toko lintas batas AS segera hadir",
      usCrossBorderBody:
        "Toko lintas batas AS terdeteksi ({{shops}}). Penjangkauan kreator belum tersedia untuk toko lintas batas AS dan akan segera didukung. Layanan pelanggan AI serta fitur toko lainnya tetap berjalan normal.",
    },
  },
  it: {
    onboardingAffiliate: {
      bannerTitle: "Avvia la tua prima campagna creator reale con la guida passo-passo",
      bannerDescription:
        "Segui il flusso reale in 4 passaggi: verifica l’ID prodotto TikTok, applica i parametri iniziali, genera il messaggio con l’IA e attiva.",
      bannerCta: "Avvia configurazione guidata",
      bannerDismiss: "Nascondi guida",
      guidedBadge: "Modalità guidata · Passo {{step}}/4",
      guidedExit: "Nascondi suggerimenti",
      guidedEmptyCta: "Configurazione guidata (consigliata)",
      guidedSplitHint:
        "Due parti: la campagna gestisce il contatto attivo (trova creator e invia inviti/DM); l’IA creator gestisce risposte automatiche e verifica campioni.",
      guidedStep1Title: "Seleziona negozio, verifica ID prodotto e commissioni",
      guidedStep1Body:
        "Scegli un negozio autorizzato, incolla l’ID prodotto TikTok (da TikTok Seller Center → Gestisci prodotti), clicca Recupera per verificare lo snapshot e imposta le commissioni.",
      step1KnowledgeTitle: "Migliora i testi IA con la Conoscenza prodotto",
      step1KnowledgeBody:
        "Aggiungere punti di forza e video virali di riferimento in Conoscenza prodotto → Video popolari e casi creativi aiuta l’IA a scrivere proposte più efficaci per tutti i negozi.",
      step1KnowledgeCta: "Apri Conoscenza prodotto",
      guidedStep2Title: "Imposta obiettivo giornaliero, strategia ed e-mail venditore",
      guidedStep2Body:
        "Compila e-mail del venditore, obiettivo giornaliero e strategia di selezione, oppure applica i valori iniziali consigliati sui campi reali qui sotto.",
      step2RulesTitle: "Il limite giornaliero protegge il negozio; gestisci regole multi-negozio in blocco",
      step2RulesBody:
        "Il limite giornaliero previene invii eccessivi. Se gestisci più negozi, imposta in blocco limiti giornalieri, criteri campioni, tono di risposta e follow-up post-evasione (con eccezioni per negozio) in Affiliati → Regole creator.",
      step2RulesCta: "Apri Regole creator",
      step2GuidanceNoteTitle: "Facoltativo: descrivi i creator ideali e controlla le impostazioni chiave",
      step2GuidanceNoteBody:
        "Puoi descrivere stile dei contenuti, soglia follower o esclusioni qui sotto. È del tutto facoltativo: lasciandolo vuoto l’IA abbina per categoria di prodotto. Prima di proseguire controlla strategia, obiettivo giornaliero, email e opzioni sopra.",
      step2GuidanceNoteCta: "Capito, avanti →",
      applyStarterDefaults: "Applica parametri iniziali",
      starterDefaultsApplied:
        "Parametri iniziali applicati (30/giorno, 30 giorni). Puoi modificare liberamente ogni campo.",
      guidedStep3Title: "Scegli il primo contatto e genera il testo con l’IA",
      guidedStep3Body:
        "Decidi se inviare un messaggio diretto oltre all’invito e usa il pulsante IA in alto per creare una bozza localizzata modificabile.",
      step3PacingTitle: "Finestra 08:00–22:00 ora locale e ritmo uniforme per la sicurezza dell’account",
      step3PacingBody:
        "Con il ritmo uniforme, inviti e DM vengono distribuiti regolarmente tra le 08:00 e le 22:00 ora locale di negozio/creator anziché essere inviati tutti insieme, riducendo i rischi di spam.",
      guidedStep4Title: "Controlla le impostazioni reali e avvia",
      guidedStep4Body:
        "Verifica prodotto, commissioni, obiettivo giornaliero e fascia oraria. Cliccando Crea e attiva avvii la campagna reale e completi questo passaggio.",
      step4TwoHalvesTitle: "Come collaborano Contatto attivo e IA creator",
      step4OutreachHalfLabel: "Campagna (Contatto attivo)",
      step4OutreachHalfBody:
        "Individua i creator adatti e invia inviti di collaborazione e primi messaggi diretti.",
      step4AiHalfLabel: "IA creator (Risposte auto & verifica campioni)",
      step4AiOnBody:
        "L’IA creator è ATTIVA per questo negozio. Risposte e richieste campioni sono gestite automaticamente in base alle Regole creator, con escalation nell’area di lavoro.",
      step4AiOffBody:
        "L’IA creator è DISATTIVATA per questo negozio. La campagna continua a trovare creator e inviare inviti, mentre risposte e campioni li gestisci tu nell’area di lavoro—oppure attivala in un clic.",
      step4AiEnablingOnLaunchBadge: "Attiva al lancio",
      step4AiWillEnableBody:
        "L’IA creator si attiverà automaticamente per questo negozio al lancio del piano, gestendo risposte e richieste campioni secondo le tue regole (deseleziona sotto se preferisci gestire manualmente).",
      step4EnableAiOnLaunchLabel:
        "Attiva anche l’IA creator per questo negozio al lancio (risposte automatiche ai DM e gestione campioni; disattivabile in qualsiasi momento in Regole creator)",
      step4RoadmapTitle: "Dopo il lancio: dove monitorare e ottimizzare",
      step4RoadmapSubtitle: "Clicca su un modulo qui sotto per aprire subito controlli avanzati e report.",
      roadmapRulesTitle: "Affiliati → Regole creator",
      roadmapRulesDesc:
        "Attiva l’IA creator e gestisci limiti giornalieri, verifica campioni, tono e follow-up vendite per account o singolo negozio.",
      roadmapWorkbenchTitle: "Affiliati → Area di lavoro",
      roadmapWorkbenchDesc:
        "Esamina richieste campioni, rispondi ai creator e approva azioni o escalation dell’IA.",
      roadmapCreatorsTitle: "Affiliati → Creator",
      roadmapCreatorsDesc:
        "Gestisci CRM creator, liste protette, importazioni e storico collaborazioni sulla piattaforma.",
      roadmapAnalyticsTitle: "Affiliati → Dati",
      roadmapAnalyticsDesc:
        "Monitora funnel contatti, esplorazione creator, metriche dettagliate e analisi IA.",
      roadmapTeamTitle: "Affiliati → Team",
      roadmapTeamDesc:
        "Configura responsabili BD, account di contatto e gerarchia permessi del team.",
      roadmapKnowledgeTitle: "Conoscenza prodotto",
      roadmapKnowledgeDesc:
        "Aggiorna punti di forza, Q&A e casi video popolari per migliorare i testi generati dall’IA.",
      guidedNoShopTitle: "Collega prima un negozio TikTok Shop reale",
      guidedNoShopBody:
        "Nessun vero negozio TikTok Shop è ancora collegato. Una campagna usa i prodotti del tuo negozio: collega prima un negozio, poi torna qui per crearla.",
      guidedNoShopCta: "Collega negozio reale",
      guidedPrereqTitle: "Prerequisiti del negozio necessari prima del lancio",
      guidedPrereqOutreachLimit:
        "Il limite giornaliero di contatto creator non è impostato su questo negozio (richiesto al Passo 2).",
      guidedPrereqAction: "Imposta limite predefinito (30/giorno)",
      guidedPrereqFixing: "Configurazione negozio...",
      guidedPrereqConfigured: "Il limite giornaliero di contatti per questo negozio è stato impostato.",
      aiOffNoticeTitle: "L’IA per i creator è disattivata per questo negozio",
      aiOffNoticeBody: "Con l’IA per i creator attiva, l’IA risponde ai creator e verifica le richieste di campioni al posto tuo. Ora è disattivata: il piano trova comunque creator e invia inviti, mentre risposte e richieste di campioni le gestisci tu nell’area di lavoro.",
      aiOffNoticeAction: "Attiva l’IA per i creator",
      aiOffNoticeEnabled: "L’IA per i creator è ora attiva per questo negozio.",
      aiOffNoticeEnableFailed: "Impossibile attivare l’IA per i creator: {{message}}",
      guidedPrereqConfigureFailed:
        "Impossibile configurare automaticamente i prerequisiti: {{message}}. Puoi comunque impostarli nelle Impostazioni negozio.",
      demoPageSectionTitle: "Piani demo (Anteprima sola lettura)",
      demoPageSectionBadge: "Anteprima demo sola lettura",
      demoPageConnectCta: "Collega negozio reale",
      justCreatedBadge: "Appena creato",
      usCrossBorderTitle: "Il contatto creator per i negozi cross-border USA arriverà presto",
      usCrossBorderBody:
        "Rilevati negozi cross-border USA ({{shops}}). Il contatto creator non è ancora supportato per i negozi cross-border USA e sarà disponibile a breve. Il servizio clienti IA e le altre funzioni del negozio funzionano normalmente.",
    },
  },
  th: {
    onboardingAffiliate: {
      bannerTitle: "สร้างแคมเปญติดต่อครีเอเตอร์จริงครั้งแรกแบบมีคำแนะนำทีละขั้น",
      bannerDescription:
        "ทำตามขั้นตอนจริง 4 ขั้นตอน: ยืนยันรหัสสินค้า TikTok ใส่ค่าแนะนำสำหรับผู้เริ่มต้น สร้างข้อความด้วย AI และเปิดใช้งานจริง",
      bannerCta: "เริ่มสร้างแคมเปญแบบมีคำแนะนำ",
      bannerDismiss: "ซ่อนคำแนะนำ",
      guidedBadge: "โหมดแนะนำ · ขั้นที่ {{step}}/4",
      guidedExit: "ซ่อนคำแนะนำ",
      guidedEmptyCta: "สร้างแบบมีคำแนะนำ (แนะนำ)",
      guidedSplitHint:
        "แบ่งเป็น 2 ส่วน: แคมเปญทำหน้าที่ติดต่อเชิงรุก (หาครีเอเตอร์ + ส่งคำเชิญ/DM); AI ครีเอเตอร์ทำหน้าที่ตอบกลับอัตโนมัติ + ตรวจตัวอย่างอัตโนมัติ",
      guidedStep1Title: "เลือกร้าน ยืนยันรหัสสินค้า TikTok และตั้งค่าคอมมิชชัน",
      guidedStep1Body:
        "เลือกร้านที่เชื่อมต่อแล้ว วางรหัสสินค้า TikTok (จาก TikTok Seller Center → จัดการสินค้า) กดดึงข้อมูลเพื่อยืนยันสินค้า จากนั้นตั้งค่าคอมมิชชันปกติและ Shop Ads",
      step1KnowledgeTitle: "เพิ่มจุดขายและวิดีโอยอดนิยมในคลังความรู้ เพื่อช่วยให้ AI เขียนคำเชิญได้ดีขึ้น",
      step1KnowledgeBody:
        "การเพิ่มจุดขายสินค้าและตัวอย่างวิดีโอยอดนิยมใน คลังความรู้ → วิดีโอยอดนิยมและกรณีสร้างสรรค์ จะช่วยให้ AI เขียนข้อความเชิญครีเอเตอร์ที่ปิดดีลได้สูงขึ้นในทุกร้าน",
      step1KnowledgeCta: "ไปที่คลังความรู้",
      guidedStep2Title: "ตั้งเป้าหมายรายวัน กลยุทธ์คัดเลือก และอีเมลผู้ขาย",
      guidedStep2Body:
        "กรอกอีเมลติดต่อผู้ขาย เป้าหมายรายวัน และกลยุทธ์คัดเลือกครีเอเตอร์ หรือกดปุ่มด้านล่างเพื่อใส่ค่าแนะนำเริ่มต้นลงในช่องจริงทันที",
      step2RulesTitle: "เพดานรายวันช่วยปกป้องร้าน และจัดการกฎหลายร้านได้พร้อมกัน",
      step2RulesBody:
        "ขีดจำกัดการติดต่อรายวันช่วยป้องกันการส่งเกินพอดี ผู้ขายหลายร้านสามารถตั้งค่ารวมทั้งบัญชี (พร้อมข้อยกเว้นรายร้าน) สำหรับเพดานรายวัน เกณฑ์อนุมัติตัวอย่าง น้ำเสียงการตอบ และการติดตามยอดขายหลังส่งตัวอย่างได้ที่ ครีเอเตอร์ → กฎครีเอเตอร์",
      step2RulesCta: "เปิดกฎครีเอเตอร์",
      step2GuidanceNoteTitle: "ไม่บังคับ (Optional): ระบุแนวครีเอเตอร์ที่ต้องการและตรวจค่าหลักในหน้านี้",
      step2GuidanceNoteBody:
        "พิมพ์อธิบายสไตล์คอนเทนต์ ขั้นต่ำผู้ติดตาม หรือเงื่อนไขที่ต้องการด้านล่างได้ตามสะดวก หากเว้นว่างไว้ระบบยังคัดกรองตามหมวดหมู่สินค้าให้อัตโนมัติ และตรวจดูกลยุทธ์ เป้าหมายรายวัน อีเมล และตัวเลือกด้านบนก่อนไปขั้นถัดไป",
      step2GuidanceNoteCta: "เข้าใจแล้ว ไปต่อ →",
      applyStarterDefaults: "ใส่ค่าแนะนำเริ่มต้น",
      starterDefaultsApplied:
        "ใส่ค่าแนะนำเริ่มต้นแล้ว (30 คน/วัน, 30 วัน) คุณสามารถปรับแก้ทุกช่องได้อย่างอิสระ",
      guidedStep3Title: "เลือกวิธีติดต่อครั้งแรกและให้ AI ร่างข้อความ",
      guidedStep3Body:
        "เลือกว่าจะส่งข้อความตรงพร้อมคำเชิญร่วมงานหรือไม่ จากนั้นกดปุ่มแนะนำด้วย AI ด้านบนเพื่อร่างข้อความภาษาท้องถิ่นและแก้ไขได้ตามต้องการ",
      step3PacingTitle: "ส่งสม่ำเสมอช่วง 08:00–22:00 เวลาท้องถิ่น เพื่อความปลอดภัยของร้าน",
      step3PacingBody:
        "โหมดจังหวะสม่ำเสมอจะกระจายส่งคำเชิญและข้อความระหว่าง 08:00–22:00 ตามเวลาท้องถิ่นของร้าน/ครีเอเตอร์ แทนการส่งรวดเดียว ลดความเสี่ยงสแปมและถนอมสุขภาพบัญชี",
      guidedStep4Title: "ตรวจสอบการตั้งค่าจริงและเปิดใช้งาน",
      guidedStep4Body:
        "ตรวจสอบสินค้า ค่าคอมมิชชัน เป้าหมายรายวัน และช่วงเวลาส่ง กดสร้างและเปิดใช้งานเพื่อเริ่มแคมเปญจริงและเสร็จสิ้นขั้นตอนนี้",
      step4TwoHalvesTitle: "การทำงานร่วมกันระหว่างการติดต่อเชิงรุกและ AI ครีเอเตอร์",
      step4OutreachHalfLabel: "แคมเปญ (ติดต่อเชิงรุก)",
      step4OutreachHalfBody:
        "ค้นหาครีเอเตอร์ที่ตรงกลุ่มและส่งคำเชิญร่วมงานพร้อมข้อความตรงครั้งแรก",
      step4AiHalfLabel: "AI ครีเอเตอร์ (ตอบกลับอัตโนมัติ + ตรวจตัวอย่าง)",
      step4AiOnBody:
        "AI ครีเอเตอร์ของร้านนี้เปิดอยู่ คำตอบและคำขอตัวอย่างจะถูกจัดการอัตโนมัติตามกฎครีเอเตอร์ โดยส่งเคสพิเศษมาที่พื้นที่ทำงาน",
      step4AiOffBody:
        "AI ครีเอเตอร์ของร้านนี้ยังปิดอยู่ แคมเปญยังคงหาครีเอเตอร์และส่งคำเชิญตามปกติ ส่วนคำตอบและคำขอตัวอย่างคุณจัดการเองในพื้นที่ทำงาน หรือกดเปิดได้ทันทีด้านล่าง",
      step4AiEnablingOnLaunchBadge: "เปิดพร้อมแคมเปญ",
      step4AiWillEnableBody:
        "ระบบจะเปิด AI ครีเอเตอร์ให้ร้านนี้อัตโนมัติเมื่อคุณกดสร้างและเปิดใช้งานแคมเปญ เพื่อตอบกลับครีเอเตอร์และพิจารณาคำขอตัวอย่างตามกฎ (ยกเลิกเครื่องหมายด้านล่างได้หากต้องการจัดการเอง)",
      step4EnableAiOnLaunchLabel:
        "เปิดใช้ AI ครีเอเตอร์สำหรับร้านนี้พร้อมกันเมื่อเปิดแคมเปญ (ตอบแชตและตรวจคำขอตัวอย่างอัตโนมัติ ปิดได้ทุกเมื่อในกฎครีเอเตอร์)",
      step4RoadmapTitle: "หลังเปิดใช้งาน: ดูผลและปรับแต่งขั้นสูงได้ที่ไหน",
      step4RoadmapSubtitle: "คลิกแต่ละเมนูด้านล่างเพื่อไปยังพื้นที่ทำงานหรือการตั้งค่าขั้นสูงได้ทันที",
      roadmapRulesTitle: "ครีเอเตอร์ → กฎครีเอเตอร์",
      roadmapRulesDesc:
        "เปิดปิด AI ครีเอเตอร์ และตั้งค่าเพดานรายวัน เกณฑ์ตรวจตัวอย่าง น้ำเสียงตอบกลับ และการติดตามยอดขายแบบรวมหรือรายร้าน",
      roadmapWorkbenchTitle: "ครีเอเตอร์ → พื้นที่ทำงาน",
      roadmapWorkbenchDesc:
        "ตรวจคำขอตัวอย่าง ตอบข้อความครีเอเตอร์ และอนุมัติรายการรอตรวจหรือเคสที่ AI ส่งต่อ",
      roadmapCreatorsTitle: "ครีเอเตอร์ → ครีเอเตอร์ที่ร่วมงาน",
      roadmapCreatorsDesc:
        "จัดการ CRM ครีเอเตอร์ รายชื่อคุ้มครอง การนำเข้า และประวัติความร่วมมือบนแพลตฟอร์ม",
      roadmapAnalyticsTitle: "ครีเอเตอร์ → ข้อมูล",
      roadmapAnalyticsDesc:
        "ดูภาพรวม Funnel การติดต่อ การสำรวจครีเอเตอร์ สถิติรายตัว และบทวิเคราะห์อัจฉริยะ",
      roadmapTeamTitle: "ครีเอเตอร์ → ทีม",
      roadmapTeamDesc:
        "ตั้งค่าพนักงาน BD บัญชีติดต่อ และโครงสร้างสิทธิ์ของทีม",
      roadmapKnowledgeTitle: "คลังความรู้สินค้า",
      roadmapKnowledgeDesc:
        "เพิ่มจุดขายสินค้า Q&A และตัวอย่างวิดีโอยอดนิยมเพื่อให้ AI ร่างข้อความได้แม่นยำขึ้น",
      guidedNoShopTitle: "กรุณาเชื่อมต่อร้าน TikTok Shop จริงก่อน",
      guidedNoShopBody:
        "ยังไม่ได้เชื่อมต่อร้าน TikTok Shop จริง แคมเปญใช้สินค้าในร้านของคุณ กรุณาเชื่อมต่อร้านก่อน แล้วกลับมาสร้างแคมเปญ",
      guidedNoShopCta: "เชื่อมต่อร้านจริง",
      guidedPrereqTitle: "ต้องตั้งค่าร้านค้าให้พร้อมก่อนเปิดใช้งาน",
      guidedPrereqOutreachLimit:
        "ยังไม่ได้ตั้งขีดจำกัดการติดต่อครีเอเตอร์รายวันของร้านนี้ (จำเป็นในขั้นที่ 2)",
      guidedPrereqAction: "ตั้งเพดานเริ่มต้น (30 คน/วัน)",
      guidedPrereqFixing: "กำลังตั้งค่าร้าน...",
      guidedPrereqConfigured: "ตั้งเพดานการติดต่อรายวันของร้านนี้แล้ว",
      aiOffNoticeTitle: "AI ครีเอเตอร์ของร้านนี้ยังไม่เปิด",
      aiOffNoticeBody: "เมื่อเปิด AI ครีเอเตอร์ AI จะตอบครีเอเตอร์และตรวจสอบคำขอตัวอย่างให้คุณ ตอนนี้ยังปิดอยู่ แผนยังคงค้นหาครีเอเตอร์และส่งคำเชิญตามปกติ ส่วนคำตอบจากครีเอเตอร์และคำขอตัวอย่างคุณต้องจัดการเองในพื้นที่ทำงาน",
      aiOffNoticeAction: "เปิด AI ครีเอเตอร์",
      aiOffNoticeEnabled: "เปิด AI ครีเอเตอร์ของร้านนี้แล้ว",
      aiOffNoticeEnableFailed: "เปิด AI ครีเอเตอร์ไม่สำเร็จ: {{message}}",
      guidedPrereqConfigureFailed:
        "ไม่สามารถตั้งค่าอัตโนมัติได้: {{message}} คุณสามารถตั้งค่าได้ที่หน้าตั้งค่าร้านค้า",
      demoPageSectionTitle: "แผนตัวอย่างจำลอง (อ่านอย่างเดียว)",
      demoPageSectionBadge: "ตัวอย่างจำลองแบบอ่านอย่างเดียว",
      demoPageConnectCta: "เชื่อมต่อร้านจริง",
      justCreatedBadge: "เพิ่งสร้าง",
      usCrossBorderTitle:
        "การติดต่อครีเอเตอร์สำหรับร้านค้าข้ามพรมแดนสหรัฐฯ กำลังจะรองรับเร็วๆ นี้",
      usCrossBorderBody:
        "พบร้านค้าข้ามพรมแดนสหรัฐฯ ({{shops}}) ขณะนี้ยังไม่รองรับฟีเจอร์ติดต่อครีเอเตอร์สำหรับร้านค้าข้ามพรมแดนสหรัฐฯ และจะเปิดให้ใช้งานเร็วๆ นี้ ส่วน AI บริการลูกค้าและฟีเจอร์อื่นๆ ของร้านใช้งานได้ตามปกติ",
    },
  },
};
