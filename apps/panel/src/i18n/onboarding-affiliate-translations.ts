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
    guidedStep1Title: "Pick a product & commission",
    guidedStep1Body: "Click a product below (or fetch by ID), then confirm rates.",
    guidedStep2Title: "Set daily target & email",
    guidedStep2Body: "Click Apply Starter Defaults on the right, or adjust below.",
    applyStarterDefaults: "Apply Starter Defaults",
    starterDefaultsApplied:
      "Starter defaults applied (30/day, 30 days). Review or adjust any field before continuing.",
    guidedStep3Title: "Draft outreach copy with AI",
    guidedStep3Body: "Click the AI button below to generate editable native copy.",
    guidedStep4Title: "Review & launch plan",
    guidedStep4Body: "Check product, rates, and daily target, then click Create & Activate.",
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
      guidedStep1Title: "点选商品并设好佣金",
      guidedStep1Body: "点选下方在售商品（或填 ID 点抓取），确认佣金即可继续。",
      guidedStep2Title: "设置每日目标与联系邮箱",
      guidedStep2Body: "点右侧「填入新手推荐参数」一键填好，也可按需微调。",
      applyStarterDefaults: "填入新手推荐参数",
      starterDefaultsApplied:
        "已填入新手推荐参数（每日 30 人、30 天有效期），所有字段均可自由调整。",
      guidedStep3Title: "让 AI 生成母语邀约信",
      guidedStep3Body: "点下方 AI 按钮一键写好邀约与私信草稿，支持自由修改。",
      guidedStep4Title: "核对配置并发布",
      guidedStep4Body: "确认商品、佣金与每日人数无误后，点右下角「创建并开启」。",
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
      guidedStep1Title: "Shop wählen, Produkt-ID prüfen & Provisionen festlegen",
      guidedStep1Body:
        "Wählen Sie einen autorisierten Shop, fügen Sie die TikTok-Produkt-ID aus dem TikTok Seller Center ein, klicken Sie auf Abrufen und legen Sie Standard- sowie Shop-Ads-Provisionen fest.",
      guidedStep2Title: "Tagesziel, Auswahlstrategie & Kontakt-E-Mail festlegen",
      guidedStep2Body:
        "Tragen Sie Ihre Verkäufer-E-Mail, das Tagesziel und die Auswahlstrategie ein – oder wenden Sie unten die Starter-Standards transparent auf alle echten Felder an.",
      applyStarterDefaults: "Starter-Standards anwenden",
      starterDefaultsApplied:
        "Starter-Standards angewendet (30/Tag, 30 Tage). Sie können jedes Feld vor dem Weitergehen anpassen.",
      guidedStep3Title: "Erstkontakt-Modus wählen & KI-Text generieren",
      guidedStep3Body:
        "Entscheiden Sie, ob zusätzlich zur Einladung eine Direktnachricht gesendet wird, und nutzen Sie oben den KI-Button für einen bearbeitbaren Entwurf.",
      guidedStep4Title: "Echte Einstellungen prüfen & starten",
      guidedStep4Body:
        "Prüfen Sie Produkt, Provisionen, Tagesziel und Versandfenster. Mit Erstellen & Aktivieren starten Sie Ihre echte Kampagne und schließen diesen Schritt ab.",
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
      guidedStep1Title: "Elige tienda, verifica ID de producto y comisiones",
      guidedStep1Body:
        "Selecciona tu tienda autorizada, pega el ID de producto de TikTok (desde TikTok Seller Center → Productos), haz clic en Obtener y fija la comisión estándar y de Shop Ads.",
      guidedStep2Title: "Define objetivo diario, estrategia y correo de contacto",
      guidedStep2Body:
        "Completa el correo del vendedor, objetivo diario y estrategia de selección, o aplica los valores iniciales recomendados para rellenar los campos reales de forma transparente.",
      applyStarterDefaults: "Aplicar valores iniciales",
      starterDefaultsApplied:
        "Valores iniciales aplicados (30/día, 30 días). Puedes revisar o ajustar cualquier campo.",
      guidedStep3Title: "Elige primer contacto y genera el mensaje con IA",
      guidedStep3Body:
        "Define si enviarás mensaje directo junto a la invitación y pulsa el botón de sugerencia IA para redactar una propuesta editable en el idioma local.",
      guidedStep4Title: "Revisa la configuración real y lanza",
      guidedStep4Body:
        "Confirma producto, comisiones, objetivo diario y horario de envío. Al crear y activar se lanza tu campaña real y se completa este paso de bienvenida.",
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
      guidedStep1Title: "Choisir la boutique, vérifier l’ID produit et les commissions",
      guidedStep1Body:
        "Sélectionnez votre boutique autorisée, collez l’ID produit TikTok (depuis TikTok Seller Center → Produits), cliquez sur Récupérer puis définissez les commissions standard et Shop Ads.",
      guidedStep2Title: "Définir l’objectif quotidien, la stratégie et l’e-mail vendeur",
      guidedStep2Body:
        "Renseignez l’e-mail de contact vendeur, l’objectif quotidien et la stratégie de sélection — ou appliquez les réglages de départ ci-dessous de manière transparente.",
      applyStarterDefaults: "Appliquer les réglages de départ",
      starterDefaultsApplied:
        "Réglages de départ appliqués (30/jour, 30 jours). Vous pouvez ajuster chaque champ librement.",
      guidedStep3Title: "Choisir le premier contact et générer le message IA",
      guidedStep3Body:
        "Choisissez si un message direct accompagne l’invitation, puis cliquez sur le bouton IA pour rédiger un brouillon localisé modifiable.",
      guidedStep4Title: "Vérifier vos paramètres réels et lancer",
      guidedStep4Body:
        "Vérifiez le produit, les commissions, l’objectif quotidien et la fenêtre d’envoi. Créer et activer lance votre vraie campagne et valide cette étape.",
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
      guidedStep1Title: "Pilih toko, verifikasi ID Produk & atur komisi",
      guidedStep1Body:
        "Pilih toko resmi, tempel ID Produk TikTok (dari TikTok Seller Center → Kelola Produk), klik Ambil untuk verifikasi snapshot, lalu atur komisi reguler dan Shop Ads.",
      guidedStep2Title: "Atur target harian, strategi seleksi & email penjual",
      guidedStep2Body:
        "Isi email kontak penjual, target harian, dan strategi seleksi kreator—atau terapkan pengaturan awal di bawah agar seluruh kolom terisi transparan.",
      applyStarterDefaults: "Terapkan Pengaturan Awal",
      starterDefaultsApplied:
        "Pengaturan awal diterapkan (30/hari, 30 hari). Anda tetap dapat mengubah setiap kolom.",
      guidedStep3Title: "Pilih mode kontak pertama & buat pesan AI",
      guidedStep3Body:
        "Tentukan apakah pesan langsung dikirim bersama undangan kolaborasi, lalu klik tombol saran AI untuk membuat draf pesan lokal yang bisa diedit.",
      guidedStep4Title: "Tinjau pengaturan nyata & luncurkan",
      guidedStep4Body:
        "Periksa kembali produk, komisi, target harian, dan jendela kirim. Klik Buat & Aktifkan untuk meluncurkan kampanye nyata dan menyelesaikan panduan ini.",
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
      guidedStep1Title: "Seleziona negozio, verifica ID prodotto e commissioni",
      guidedStep1Body:
        "Scegli un negozio autorizzato, incolla l’ID prodotto TikTok (da TikTok Seller Center → Gestisci prodotti), clicca Recupera per verificare lo snapshot e imposta le commissioni.",
      guidedStep2Title: "Imposta obiettivo giornaliero, strategia ed e-mail venditore",
      guidedStep2Body:
        "Compila e-mail del venditore, obiettivo giornaliero e strategia di selezione, oppure applica i valori iniziali consigliati sui campi reali qui sotto.",
      applyStarterDefaults: "Applica parametri iniziali",
      starterDefaultsApplied:
        "Parametri iniziali applicati (30/giorno, 30 giorni). Puoi modificare liberamente ogni campo.",
      guidedStep3Title: "Scegli il primo contatto e genera il testo con l’IA",
      guidedStep3Body:
        "Decidi se inviare un messaggio diretto oltre all’invito e usa il pulsante IA in alto per creare una bozza localizzata modificabile.",
      guidedStep4Title: "Controlla le impostazioni reali e avvia",
      guidedStep4Body:
        "Verifica prodotto, commissioni, obiettivo giornaliero e fascia oraria. Cliccando Crea e attiva avvii la campagna reale e completi questo passaggio.",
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
      guidedStep1Title: "เลือกร้าน ยืนยันรหัสสินค้า TikTok และตั้งค่าคอมมิชชัน",
      guidedStep1Body:
        "เลือกร้านที่เชื่อมต่อแล้ว วางรหัสสินค้า TikTok (จาก TikTok Seller Center → จัดการสินค้า) กดดึงข้อมูลเพื่อยืนยันสินค้า จากนั้นตั้งค่าคอมมิชชันปกติและ Shop Ads",
      guidedStep2Title: "ตั้งเป้าหมายรายวัน กลยุทธ์คัดเลือก และอีเมลผู้ขาย",
      guidedStep2Body:
        "กรอกอีเมลติดต่อผู้ขาย เป้าหมายรายวัน และกลยุทธ์คัดเลือกครีเอเตอร์ หรือกดปุ่มด้านล่างเพื่อใส่ค่าแนะนำเริ่มต้นลงในช่องจริงทันที",
      applyStarterDefaults: "ใส่ค่าแนะนำเริ่มต้น",
      starterDefaultsApplied:
        "ใส่ค่าแนะนำเริ่มต้นแล้ว (30 คน/วัน, 30 วัน) คุณสามารถปรับแก้ทุกช่องได้อย่างอิสระ",
      guidedStep3Title: "เลือกวิธีติดต่อครั้งแรกและให้ AI ร่างข้อความ",
      guidedStep3Body:
        "เลือกว่าจะส่งข้อความตรงพร้อมคำเชิญร่วมงานหรือไม่ จากนั้นกดปุ่มแนะนำด้วย AI ด้านบนเพื่อร่างข้อความภาษาท้องถิ่นและแก้ไขได้ตามต้องการ",
      guidedStep4Title: "ตรวจสอบการตั้งค่าจริงและเปิดใช้งาน",
      guidedStep4Body:
        "ตรวจสอบสินค้า ค่าคอมมิชชัน เป้าหมายรายวัน และช่วงเวลาส่ง กดสร้างและเปิดใช้งานเพื่อเริ่มแคมเปญจริงและเสร็จสิ้นขั้นตอนนี้",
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
    },
  },
};
