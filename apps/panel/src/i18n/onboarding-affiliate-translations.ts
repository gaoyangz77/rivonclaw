import type { SupportedLanguageCode } from "./languages.js";

const en = {
  onboardingAffiliate: {
    bannerTitle: "Create your 1st creator outreach plan with guided tips",
    bannerDescription:
      "Finish 4 quick steps: pick a product from your shop, fill starter targets, write outreach messages with AI, and launch.",
    bannerCta: "Start guided campaign setup",
    bannerDismiss: "Dismiss guide",
    guidedBadge: "Guided Mode · Step {{step}}/4",
    guidedExit: "Hide tips",
    guidedEmptyCta: "Guided setup (recommended)",
    guidedStep1Title: "Step 1: Pick a product & set commission",
    guidedStep1Body:
      "Pick any product listed below from your shop (or paste a Product ID and click Fetch Product), then set your commission rates.",
    guidedStep2Title: "Step 2: Set daily outreach target & contact email",
    guidedStep2Body:
      "Confirm your contact email and how many creators to invite daily — or click the button below to fill recommended defaults.",
    applyStarterDefaults: "Apply Starter Defaults",
    starterDefaultsApplied:
      "Starter defaults applied (30/day, 30 days). Review or adjust any field before continuing.",
    guidedStep3Title: "Step 3: Let AI write your outreach message",
    guidedStep3Body:
      "Choose whether to send a Direct Message with the invite, then click the AI button to draft a native-language message you can edit.",
    guidedStep4Title: "Step 4: Review & launch your plan",
    guidedStep4Body:
      "Double-check your product, commission, and daily target, then click Create & Activate to start inviting creators.",
    guidedNoShopTitle: "Connect a real TikTok Shop first",
    guidedNoShopBody:
      "No authorized TikTok Shop is connected yet. Creating a real campaign requires fetching a live product snapshot from your shop—connect a shop first, then return here to launch.",
    guidedNoShopCta: "Connect real shop",
    guidedPrereqTitle: "Shop prerequisites needed before launch",
    guidedPrereqAffiliateDisabled: "Affiliate service is currently disabled on this shop.",
    guidedPrereqOutreachLimit:
      "Daily creator outreach limit is not set on this shop (required to advance past Step 2).",
    guidedPrereqAction: "Enable & set default limit (30/day)",
    guidedPrereqFixing: "Configuring shop...",
    guidedPrereqConfigured: "Shop affiliate prerequisites configured.",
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
      bannerTitle: "手把手创建第 1 个达人推广计划",
      bannerDescription:
        "只需 4 步：点选本店在售商品、填入新手推荐目标、让 AI 写好母语邀约信，确认即可发布。",
      bannerCta: "开启新手引导创建首个计划",
      bannerDismiss: "暂不提示",
      guidedBadge: "新手引导 · 第 {{step}}/4 步",
      guidedExit: "收起引导",
      guidedEmptyCta: "跟随引导创建首个计划（推荐）",
      guidedStep1Title: "选定店铺，点选商品并设好佣金",
      guidedStep1Body:
        "直接在下方点选一款本店在售商品（也可粘贴商品 ID 后点「抓取商品」），再设置普通佣金和广告佣金。",
      guidedStep2Title: "设置每日建联数量、筛选条件与联系邮箱",
      guidedStep2Body:
        "填写你的联系邮箱，并设置每天邀请多少达人；也可以点下方按钮一键填入新手推荐参数。",
      applyStarterDefaults: "填入新手推荐参数",
      starterDefaultsApplied:
        "已填入新手推荐参数（每日 30 人、30 天有效期），所有字段均可自由调整。",
      guidedStep3Title: "选择联系开关，让 AI 写好邀约信",
      guidedStep3Body:
        "确认是否同时给达人发私信，再点上方 AI 按钮生成地道母语邀约信（生成后可自由修改）。",
      guidedStep4Title: "最后检查配置并正式发布",
      guidedStep4Body:
        "确认商品、佣金比例和每日发送人数没问题后，点右下角「创建并开启」即可开始建联。",
      guidedNoShopTitle: "请先连接真实 TikTok Shop 店铺",
      guidedNoShopBody:
        "当前尚未检测到已授权的真实 TikTok Shop 店铺。创建真实推广计划需要从你的店铺拉取商品快照，请先连接店铺后再返回创建。",
      guidedNoShopCta: "去连接真实店铺",
      guidedPrereqTitle: "发布前需完成店铺前置配置",
      guidedPrereqAffiliateDisabled: "当前店铺尚未开启达人建联服务开关。",
      guidedPrereqOutreachLimit:
        "当前店铺尚未配置每日达人建联上限（第 2 步校验必需）。",
      guidedPrereqAction: "一键开启并设为默认上限（30/天）",
      guidedPrereqFixing: "正在配置店铺...",
      guidedPrereqConfigured: "已完成店铺达人前置配置。",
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
        "Es ist noch kein autorisierter TikTok Shop verbunden. Für eine echte Kampagne muss ein Produkt-Snapshot aus Ihrem Shop abgerufen werden.",
      guidedNoShopCta: "Echten Shop verbinden",
      guidedPrereqTitle: "Shop-Voraussetzungen vor dem Start erforderlich",
      guidedPrereqAffiliateDisabled: "Der Affiliate-Dienst ist für diesen Shop derzeit deaktiviert.",
      guidedPrereqOutreachLimit:
        "Das tägliche Creator-Outreach-Limit ist für diesen Shop noch nicht festgelegt (für Schritt 2 erforderlich).",
      guidedPrereqAction: "Aktivieren & Standardlimit setzen (30/Tag)",
      guidedPrereqFixing: "Shop wird konfiguriert...",
      guidedPrereqConfigured: "Affiliate-Voraussetzungen des Shops wurden eingerichtet.",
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
        "Aún no hay una tienda TikTok Shop autorizada conectada. Crear una campaña real requiere obtener el producto desde tu tienda conectada.",
      guidedNoShopCta: "Conectar tienda real",
      guidedPrereqTitle: "Requisitos de tienda necesarios antes de lanzar",
      guidedPrereqAffiliateDisabled:
        "El servicio de afiliados está desactivado actualmente en esta tienda.",
      guidedPrereqOutreachLimit:
        "El límite diario de contacto con creadores no está configurado en esta tienda (obligatorio en el Paso 2).",
      guidedPrereqAction: "Activar y fijar límite inicial (30/día)",
      guidedPrereqFixing: "Configurando tienda...",
      guidedPrereqConfigured: "Requisitos de afiliados de la tienda configurados.",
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
        "Aucune boutique TikTok Shop autorisée n’est connectée. La création d’une vraie campagne nécessite de récupérer un produit réel de votre boutique.",
      guidedNoShopCta: "Connecter une vraie boutique",
      guidedPrereqTitle: "Prérequis boutique requis avant le lancement",
      guidedPrereqAffiliateDisabled:
        "Le service d’affiliation est actuellement désactivé sur cette boutique.",
      guidedPrereqOutreachLimit:
        "La limite quotidienne de prospection créateurs n’est pas définie sur cette boutique (requise à l’étape 2).",
      guidedPrereqAction: "Activer et définir la limite par défaut (30/jour)",
      guidedPrereqFixing: "Configuration de la boutique...",
      guidedPrereqConfigured: "Les prérequis d’affiliation de la boutique sont configurés.",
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
        "Belum ada TikTok Shop resmi yang terhubung. Pembuatan kampanye nyata memerlukan pengambilan snapshot produk langsung dari toko Anda.",
      guidedNoShopCta: "Hubungkan toko asli",
      guidedPrereqTitle: "Prasyarat toko diperlukan sebelum peluncuran",
      guidedPrereqAffiliateDisabled: "Layanan afiliasi saat ini belum diaktifkan di toko ini.",
      guidedPrereqOutreachLimit:
        "Batas harian jangkauan kreator belum diatur di toko ini (diperlukan di Langkah 2).",
      guidedPrereqAction: "Aktifkan & atur batas awal (30/hari)",
      guidedPrereqFixing: "Mengatur toko...",
      guidedPrereqConfigured: "Prasyarat afiliasi toko berhasil dikonfigurasi.",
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
        "Nessun negozio TikTok Shop autorizzato è ancora collegato. Per creare una campagna reale è necessario recuperare un prodotto reale dal tuo negozio.",
      guidedNoShopCta: "Collega negozio reale",
      guidedPrereqTitle: "Prerequisiti del negozio necessari prima del lancio",
      guidedPrereqAffiliateDisabled:
        "Il servizio di affiliazione è attualmente disattivato su questo negozio.",
      guidedPrereqOutreachLimit:
        "Il limite giornaliero di contatto creator non è impostato su questo negozio (richiesto al Passo 2).",
      guidedPrereqAction: "Attiva e imposta limite predefinito (30/giorno)",
      guidedPrereqFixing: "Configurazione negozio...",
      guidedPrereqConfigured: "Prerequisiti di affiliazione del negozio configurati.",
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
        "ยังไม่มีร้าน TikTok Shop ที่เชื่อมต่อ การสร้างแคมเปญจริงต้องดึงข้อมูลสินค้าจากร้านของคุณ กรุณาเชื่อมต่อร้านก่อนแล้วกลับมาเริ่มต้น",
      guidedNoShopCta: "เชื่อมต่อร้านจริง",
      guidedPrereqTitle: "ต้องตั้งค่าร้านค้าให้พร้อมก่อนเปิดใช้งาน",
      guidedPrereqAffiliateDisabled: "บริการพันธมิตรของร้านนี้ยังไม่ถูกเปิดใช้งาน",
      guidedPrereqOutreachLimit:
        "ยังไม่ได้ตั้งขีดจำกัดการติดต่อครีเอเตอร์รายวันของร้านนี้ (จำเป็นในขั้นที่ 2)",
      guidedPrereqAction: "เปิดใช้งานและตั้งค่าเริ่มต้น (30 คน/วัน)",
      guidedPrereqFixing: "กำลังตั้งค่าร้าน...",
      guidedPrereqConfigured: "ตั้งค่าความพร้อมพันธมิตรของร้านเรียบร้อยแล้ว",
      guidedPrereqConfigureFailed:
        "ไม่สามารถตั้งค่าอัตโนมัติได้: {{message}} คุณสามารถตั้งค่าได้ที่หน้าตั้งค่าร้านค้า",
      demoPageSectionTitle: "แผนตัวอย่างจำลอง (อ่านอย่างเดียว)",
      demoPageSectionBadge: "ตัวอย่างจำลองแบบอ่านอย่างเดียว",
      demoPageConnectCta: "เชื่อมต่อร้านจริง",
      justCreatedBadge: "เพิ่งสร้าง",
    },
  },
};
