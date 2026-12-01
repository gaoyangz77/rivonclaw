import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingModules: {
    chatDiagnosisTitle: "1-Click Store Diagnosis for {{shopName}}",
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
    badReviewBanner:
      "Found {{count}} bad reviews — click AI Recovery Draft on any row for a policy-safe buyer message.",
    aiSuggestionBtn: "AI Handling Suggestion",
    compliantDraftHint:
      "Policy-safe draft: apologizes and resolves the issue without incentivized review language.",
    excelImportStep1: "1. Download non-US bad review template",
    excelImportStep2: "2. Upload completed spreadsheet",
    adsTitle: "GMV Max Ads Analytics",
    adsReadOnlyBadge: "Strict Read-Only · Never modifies your ad budgets or bids",
    adsDescription:
      "Connect to inspect true paid ROI for every creator video and spot spend-drop causes immediately.",
    adsConnectBtn: "Authorize Read-Only Ads Access",
    adsQuickReportTitle: "7-Day GMV Max Spend & Creative Health Brief",
    knowledgeTitle: "Build Product Knowledge in 10 Seconds",
    knowledgeDescription:
      "Select top-selling products from your connected shop and let AI draft selling points, FAQs, and compliance limits.",
    knowledgePickProductsBtn: "Pick products from connected shop",
    knowledgeGenerateBtn: "Generate selling points with AI",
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
      chatPromptReturns: "查查 {{shopName}} 近 30 天退货最多的 3 款商品和退货原因",
      chatPromptDailyReport: "每天早 9 点往我飞书发 {{shopName}} 的昨日经营日报",
      chatPromptBadReviews: "汇总 {{shopName}} 近期差评，拆解最需要改进的产品问题",
      chatPromptHotProducts: "{{shopName}} 本月哪几款商品最受达人欢迎、出单转化最高？",
      afterSaleBanner: "发现 {{count}} 笔待处理售后 — 点击第一条右侧「AI 生成处理建议」看看怎么处理。",
      badReviewBanner: "发现 {{count}} 条待跟进差评 — 点击任意一条右侧生成合规安抚挽回草稿。",
      aiSuggestionBtn: "AI 生成处理建议",
      compliantDraftHint: "合规提示：仅致歉并解决售后，不踩平台返现/诱导删改差评红线。",
      excelImportStep1: "1. 下载非美区差评模板",
      excelImportStep2: "2. 上传填好的表格",
      adsTitle: "GMV Max 广告投流分析",
      adsReadOnlyBadge: "严格只读权限 · 绝不修改你的广告预算和出价",
      adsDescription: "连接后可查每条达人视频的真实投流 ROI 与掉量原因，连上即出近 7 天素材健康快报。",
      adsConnectBtn: "一键安全授权（只读）",
      adsQuickReportTitle: "近 7 天 GMV Max 消耗与主力素材健康度快报",
      knowledgeTitle: "10 秒自动填好商品知识库",
      knowledgeDescription:
        "不用手动敲十几个输入框，直接从已连店铺挑选热销商品，AI 自动提取卖点初稿供多店共用。",
      knowledgePickProductsBtn: "从已连接店铺挑选商品",
      knowledgeGenerateBtn: "AI 一键生成卖点初稿",
      dismissGuide: "知道了，收起提示",
      demoBadge: "演示数据",
    },
  },
  de: {
    onboardingModules: {
      chatDiagnosisTitle: "1-Klick-Shop-Diagnose für {{shopName}}",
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
      badReviewBanner:
        "{{count}} negative Bewertungen gefunden — erzeugen Sie rechts einen richtlinienkonformen Antwortentwurf.",
      aiSuggestionBtn: "KI-Lösungsvorschlag",
      compliantDraftHint:
        "Richtlinienkonformer Entwurf ohne Anreize zur Bewertungsänderung.",
      excelImportStep1: "1. Vorlage für Nicht-US-Bewertungen laden",
      excelImportStep2: "2. Ausgefüllte Tabelle hochladen",
      adsTitle: "GMV Max Anzeigenanalyse",
      adsReadOnlyBadge: "Strikt schreibgeschützt · Ändert niemals Budgets oder Gebote",
      adsDescription:
        "Verbinden Sie Ihr Konto, um den echten ROI jedes Creator-Videos und Drop-Ursachen zu sehen.",
      adsConnectBtn: "Schreibgeschützten Zugriff autorisieren",
      adsQuickReportTitle: "7-Tage-GMV-Max-Ausgaben & Creative-Check",
      knowledgeTitle: "Produktwissen in 10 Sekunden erstellen",
      knowledgeDescription:
        "Wählen Sie Bestseller aus Ihrem Shop und lassen Sie die KI Verkaufsargumente und FAQs entwerfen.",
      knowledgePickProductsBtn: "Produkte aus verbundenem Shop wählen",
      knowledgeGenerateBtn: "Verkaufsargumente mit KI erstellen",
      dismissGuide: "Verstanden, ausblenden",
      demoBadge: "Demo-Vorschau",
    },
  },
  es: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnóstico en 1 clic para {{shopName}}",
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
      badReviewBanner:
        "Se encontraron {{count}} reseñas negativas — genera un borrador seguro sin infringir normas.",
      aiSuggestionBtn: "Sugerencia de gestión IA",
      compliantDraftHint:
        "Borrador seguro: pide disculpas y resuelve el problema sin incentivar cambios de reseña.",
      excelImportStep1: "1. Descargar plantilla fuera de EE. UU.",
      excelImportStep2: "2. Subir hoja completada",
      adsTitle: "Análisis de anuncios GMV Max",
      adsReadOnlyBadge: "Solo lectura estricto · Nunca modifica presupuestos ni pujas",
      adsDescription:
        "Conecta para ver el ROI real de cada vídeo de creador y detectar caídas de rendimiento.",
      adsConnectBtn: "Autorizar acceso de solo lectura",
      adsQuickReportTitle: "Resumen de 7 días de gasto GMV Max y salud creativa",
      knowledgeTitle: "Crea conocimiento de producto en 10 segundos",
      knowledgeDescription:
        "Elige tus productos más vendidos y deja que la IA redacte puntos clave y preguntas frecuentes.",
      knowledgePickProductsBtn: "Elegir productos de la tienda",
      knowledgeGenerateBtn: "Generar argumentos con IA",
      dismissGuide: "Entendido, ocultar",
      demoBadge: "Vista demo",
    },
  },
  fr: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnostic en 1 clic pour {{shopName}}",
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
      badReviewBanner:
        "{{count}} avis négatifs détectés — générez un brouillon conforme sans incitation illicite.",
      aiSuggestionBtn: "Suggestion de traitement IA",
      compliantDraftHint:
        "Brouillon conforme : excuse et résolution SAV sans demander de modifier l’avis.",
      excelImportStep1: "1. Télécharger le modèle hors US",
      excelImportStep2: "2. Importer le fichier complété",
      adsTitle: "Analyse publicitaire GMV Max",
      adsReadOnlyBadge: "Lecture seule stricte · Ne modifie jamais vos budgets ni enchères",
      adsDescription:
        "Connectez pour suivre le ROI réel de chaque vidéo créateur et repérer les baisses de volume.",
      adsConnectBtn: "Autoriser l’accès en lecture seule",
      adsQuickReportTitle: "Bilan 7 jours des dépenses GMV Max et santé des créas",
      knowledgeTitle: "Créez vos fiches produits en 10 secondes",
      knowledgeDescription:
        "Sélectionnez vos meilleures ventes et laissez l’IA rédiger arguments et FAQ.",
      knowledgePickProductsBtn: "Choisir des produits de la boutique",
      knowledgeGenerateBtn: "Générer les arguments avec l’IA",
      dismissGuide: "Compris, masquer",
      demoBadge: "Aperçu démo",
    },
  },
  id: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnostik Toko 1 Klik untuk {{shopName}}",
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
      badReviewBanner:
        "Ditemukan {{count}} ulasan buruk — buat draf balasan aman sesuai kebijakan platform.",
      aiSuggestionBtn: "Saran Penanganan AI",
      compliantDraftHint:
        "Draf patuh kebijakan: meminta maaf dan menyelesaikan masalah tanpa iming-iming ubah ulasan.",
      excelImportStep1: "1. Unduh templat ulasan non-AS",
      excelImportStep2: "2. Unggah tabel yang sudah diisi",
      adsTitle: "Analitik Iklan GMV Max",
      adsReadOnlyBadge: "Hanya Baca Ketat · Tidak pernah mengubah anggaran atau tawaran iklan Anda",
      adsDescription:
        "Hubungkan untuk melacak ROI asli tiap video kreator dan penyebab penurunan performa.",
      adsConnectBtn: "Otorisasi Akses Iklan (Hanya Baca)",
      adsQuickReportTitle: "Ringkasan 7 Hari Belanja GMV Max & Kesehatan Materi",
      knowledgeTitle: "Susun Pengetahuan Produk dalam 10 Detik",
      knowledgeDescription:
        "Pilih produk terlaris dari toko terhubung agar AI langsung menyusun draf poin jual dan FAQ.",
      knowledgePickProductsBtn: "Pilih produk dari toko terhubung",
      knowledgeGenerateBtn: "Buat poin jual dengan AI",
      dismissGuide: "Mengerti, sembunyikan",
      demoBadge: "Pratinjau Demo",
    },
  },
  it: {
    onboardingModules: {
      chatDiagnosisTitle: "Diagnosi in 1 clic per {{shopName}}",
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
      badReviewBanner:
        "Trovate {{count}} recensioni negative — genera una bozza conforme alle regole della piattaforma.",
      aiSuggestionBtn: "Suggerimento di gestione IA",
      compliantDraftHint:
        "Bozza conforme: chiede scusa e risolve il problema senza incentivare modifiche alla recensione.",
      excelImportStep1: "1. Scarica il modello recensioni non-US",
      excelImportStep2: "2. Carica il foglio compilato",
      adsTitle: "Analisi inserzioni GMV Max",
      adsReadOnlyBadge: "Sola lettura rigorosa · Non modifica mai budget o offerte",
      adsDescription:
        "Collega per vedere il ROI reale di ogni video creator e individuare cali di spesa.",
      adsConnectBtn: "Autorizza accesso in sola lettura",
      adsQuickReportTitle: "Report 7 giorni spesa GMV Max e salute creatività",
      knowledgeTitle: "Crea la scheda prodotto in 10 secondi",
      knowledgeDescription:
        "Seleziona i bestseller dal negozio collegato e lascia che l’IA scriva vantaggi e FAQ.",
      knowledgePickProductsBtn: "Scegli prodotti dal negozio collegato",
      knowledgeGenerateBtn: "Genera punti di forza con IA",
      dismissGuide: "Ho capito, nascondi",
      demoBadge: "Anteprima Demo",
    },
  },
  th: {
    onboardingModules: {
      chatDiagnosisTitle: "ตรวจสุขภาพร้านใน 1 คลิกสำหรับ {{shopName}}",
      chatPromptReturns:
        "ค้นหาสินค้าที่ถูกคืนมากที่สุด 3 อันดับใน {{shopName}} ช่วง 30 วันที่ผ่านมาพร้อมสาเหตุ",
      chatPromptDailyReport: "ส่งรายงานสรุปยอดเมื่อวานของ {{shopName}} เข้า Feishu ทุกเช้า 09:00 น.",
      chatPromptBadReviews: "วิเคราะห์รีวิวแง่ลบล่าสุดของ {{shopName}} และชี้จุดที่สินค้าควรปรับปรุง",
      chatPromptHotProducts: "เดือนนี้สินค้าใดใน {{shopName}} ที่ครีเอเตอร์นำไปปักตะกร้าขายดีที่สุด",
      afterSaleBanner:
        "พบคำขอหลังการขายรอตรวจ {{count}} รายการ — กด «คำแนะนำจาก AI» เพื่อดูแนวทางจัดการ",
      badReviewBanner:
        "พบรีวิวแง่ลบ {{count}} รายการ — กดสร้างร่างข้อความปลอบใจที่ปลอดภัยตามกฎแพลตฟอร์ม",
      aiSuggestionBtn: "คำแนะนำการจัดการจาก AI",
      compliantDraftHint:
        "ร่างข้อความปลอดภัยตามกฎ: ขอโทษและแก้ปัญหาโดยไม่ชักจูงให้แก้หรือลบรีวิว",
      excelImportStep1: "1. ดาวน์โหลดเทมเพลตรีวิวนอกสหรัฐฯ",
      excelImportStep2: "2. อัปโหลดไฟล์ที่กรอกแล้ว",
      adsTitle: "วิเคราะห์โฆษณา GMV Max",
      adsReadOnlyBadge: "สิทธิ์อ่านอย่างเดียว · ไม่แก้ไขงบประมาณหรือราคาประมูลของคุณเด็ดขาด",
      adsDescription:
        "เชื่อมต่อเพื่อดู ROI จริงของวิดีโอครีเอเตอร์แต่ละชิ้นและสาเหตุที่ยอดยิงตก",
      adsConnectBtn: "อนุญาตสิทธิ์แบบอ่านอย่างเดียว",
      adsQuickReportTitle: "สรุปผลใช้จ่าย GMV Max และสุขภาพคลิปหลัก 7 วันล่าสุด",
      knowledgeTitle: "สร้างคลังข้อมูลสินค้าใน 10 วินาที",
      knowledgeDescription:
        "เลือกสินค้าขายดีจากร้านที่เชื่อมต่อแล้ว ให้ AI ร่างจุดขายและคำถามที่พบบ่อยให้ทันที",
      knowledgePickProductsBtn: "เลือกสินค้าจากร้านที่เชื่อมต่อ",
      knowledgeGenerateBtn: "ให้ AI ร่างจุดขายสินค้า",
      dismissGuide: "เข้าใจแล้ว ซ่อนคำแนะนำ",
      demoBadge: "ข้อมูลตัวอย่าง",
    },
  },
};
