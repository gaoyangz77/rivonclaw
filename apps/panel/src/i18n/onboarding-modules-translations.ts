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
    afterSaleGuideTitle: "After-Sale Review",
    afterSaleGuideBadge: "Deadlines highlighted",
    afterSaleGuideDesc:
      "Lists after-sale requests waiting for your decision. Requests close to their deadline are highlighted, and the list refreshes every minute.",
    afterSaleGuideCta: "Inspect First Request",
    afterSaleEmptyActiveTitle: "No after-sale requests are waiting for you",
    afterSaleEmptyActiveDesc:
      "New requests appear here as they arrive, and the list refreshes every minute. Requests close to their deadline are highlighted.",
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
      afterSaleGuideTitle: "售后审核",
      afterSaleGuideBadge: "临近时限会高亮",
      afterSaleGuideDesc: "这里列出等你决定的售后申请；临近处理时限的会高亮显示，列表每分钟自动刷新。",
      afterSaleGuideCta: "查看首笔待处理",
      afterSaleEmptyActiveTitle: "当前没有等你处理的售后申请",
      afterSaleEmptyActiveDesc: "有新的申请进来时会出现在这里，列表每分钟自动刷新；临近处理时限的会高亮显示。",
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
      afterSaleGuideTitle: "After-Sales-Prüfung",
      afterSaleGuideBadge: "Fristen hervorgehoben",
      afterSaleGuideDesc:
        "Hier stehen After-Sales-Anfragen, über die du entscheidest. Anfragen kurz vor der Frist werden hervorgehoben; die Liste aktualisiert sich jede Minute.",
      afterSaleGuideCta: "Ersten Fall prüfen",
      afterSaleEmptyActiveTitle: "Keine After-Sales-Anfragen warten auf dich",
      afterSaleEmptyActiveDesc:
        "Neue Anfragen erscheinen hier, sobald sie eingehen; die Liste aktualisiert sich jede Minute. Anfragen kurz vor der Frist werden hervorgehoben.",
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
      afterSaleGuideTitle: "Revisión de posventa",
      afterSaleGuideBadge: "Plazos destacados",
      afterSaleGuideDesc:
        "Aquí aparecen las solicitudes de posventa que esperan tu decisión. Las más cercanas a su plazo se destacan y la lista se actualiza cada minuto.",
      afterSaleGuideCta: "Revisar primera solicitud",
      afterSaleEmptyActiveTitle: "No hay solicitudes de posventa esperando tu decisión",
      afterSaleEmptyActiveDesc:
        "Las nuevas solicitudes aparecerán aquí al llegar y la lista se actualiza cada minuto. Las más cercanas a su plazo se destacan.",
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
      afterSaleGuideTitle: "Examen SAV",
      afterSaleGuideBadge: "Échéances mises en évidence",
      afterSaleGuideDesc:
        "Voici les demandes SAV qui attendent ta décision. Celles proches de leur échéance sont mises en évidence, et la liste s'actualise chaque minute.",
      afterSaleGuideCta: "Examiner le 1er dossier",
      afterSaleEmptyActiveTitle: "Aucune demande SAV n'attend ta décision",
      afterSaleEmptyActiveDesc:
        "Les nouvelles demandes apparaissent ici dès leur arrivée et la liste s'actualise chaque minute. Celles proches de leur échéance sont mises en évidence.",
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
      afterSaleGuideTitle: "Tinjauan Purna Jual",
      afterSaleGuideBadge: "Tenggat disorot",
      afterSaleGuideDesc:
        "Daftar permintaan purna jual yang menunggu keputusanmu. Yang mendekati tenggat disorot, dan daftar diperbarui setiap menit.",
      afterSaleGuideCta: "Periksa Kasus Pertama",
      afterSaleEmptyActiveTitle: "Tidak ada permintaan purna jual yang menunggu keputusanmu",
      afterSaleEmptyActiveDesc:
        "Permintaan baru muncul di sini saat masuk, dan daftar diperbarui setiap menit. Yang mendekati tenggat disorot.",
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
      afterSaleGuideTitle: "Revisione assistenza post-vendita",
      afterSaleGuideBadge: "Scadenze evidenziate",
      afterSaleGuideDesc:
        "Qui trovi le richieste di assistenza post-vendita in attesa della tua decisione. Quelle vicine alla scadenza sono evidenziate e l'elenco si aggiorna ogni minuto.",
      afterSaleGuideCta: "Controlla la prima richiesta",
      afterSaleEmptyActiveTitle: "Nessuna richiesta di assistenza post-vendita in attesa",
      afterSaleEmptyActiveDesc:
        "Le nuove richieste compaiono qui appena arrivano e l'elenco si aggiorna ogni minuto. Quelle vicine alla scadenza sono evidenziate.",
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
      afterSaleGuideTitle: "ตรวจสอบหลังการขาย",
      afterSaleGuideBadge: "เน้นรายการใกล้ครบกำหนด",
      afterSaleGuideDesc:
        "รายการคำขอหลังการขายที่รอให้คุณตัดสินใจ รายการที่ใกล้ครบกำหนดจะถูกเน้น และรายการรีเฟรชทุกนาที",
      afterSaleGuideCta: "ตรวจคำขอแรก",
      afterSaleEmptyActiveTitle: "ไม่มีคำขอหลังการขายที่รอคุณดำเนินการ",
      afterSaleEmptyActiveDesc:
        "คำขอใหม่จะแสดงที่นี่เมื่อเข้ามา และรายการรีเฟรชทุกนาที รายการที่ใกล้ครบกำหนดจะถูกเน้น",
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
