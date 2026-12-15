import type { SupportedLanguageCode } from "./languages.js";

/**
 * Stores whose TikTok market offers an extra TikTok app for some features (ADR-176): the store
 * list notice, the badges and buttons, the "TikTok authorization" section of the store details,
 * and the "one more step" dialog after connecting. The feature name ("creator features", "FBT
 * inventory", "customer service") comes from the app's configured features, so the same text
 * serves every market. Features are written the way they read inside a sentence; a text that
 * starts with one gets its first letter capitalised by the caller.
 */
interface SupplementaryAuthorizationCopy {
  features: { affiliate: string; fbt: string; customerService: string; separator: string };
  badge: { notAuthorized: string; expired: string; revoked: string };
  button: { authorize: string; reauthorize: string };
  banner: { title: string; body: string };
  section: {
    title: string;
    shopTitle: string;
    shopHint: string;
    rowTitle: string;
    validUntil: string;
    separateNote: string;
    status: { authorized: string; notAuthorized: string; expired: string; revoked: string };
    purpose: { affiliate: string; fbt: string; customerService: string };
  };
  dialog: {
    title: string;
    connectedOne: string;
    connectedMany: string;
    needOne: string;
    needMany: string;
    later: string;
  };
}

const en: SupplementaryAuthorizationCopy = {
  features: {
    affiliate: "creator features",
    fbt: "FBT inventory",
    customerService: "customer service",
    separator: ", ",
  },
  badge: {
    notAuthorized: "{{feature}} not authorized",
    expired: "{{feature}} authorization expired",
    revoked: "{{feature}} authorization canceled",
  },
  button: { authorize: "Authorize {{feature}}", reauthorize: "Reauthorize {{feature}}" },
  banner: {
    title: "Authorize once more and these {{number}} stores can use {{feature}}.",
    body: "This is authorized separately in TikTok. Use the button in the store's row. The store's existing authorization and settings don't change.",
  },
  section: {
    title: "TikTok authorization",
    shopTitle: "Store authorization",
    shopHint: "Store data, orders, products and AI customer service use this authorization.",
    rowTitle: "{{feature}} authorization",
    validUntil: "Valid until {{date}}.",
    separateNote: "This one is authorized separately in TikTok.",
    status: {
      authorized: "Authorized",
      notAuthorized: "Not authorized",
      expired: "Authorization expired",
      revoked: "Authorization canceled",
    },
    purpose: {
      affiliate:
        "Once authorized, the AI can reply to creators, review sample applications and run campaigns.",
      fbt: "Once authorized, you can use FBT inventory.",
      customerService: "Once authorized, the AI can reply to buyer messages.",
    },
  },
  dialog: {
    title: "One more step: authorize {{feature}}",
    connectedOne: "The store is connected. Everything else works now.",
    connectedMany: "{{number}} stores are connected. Everything else works now.",
    needOne: "Authorize once more to use {{feature}}. This is authorized separately in TikTok.",
    needMany: "Authorize once more to use {{feature}}. Each store is confirmed separately in TikTok.",
    later: "Later",
  },
};

const zh: SupplementaryAuthorizationCopy = {
  features: { affiliate: "达人功能", fbt: "FBT 库存", customerService: "客服", separator: "、" },
  badge: {
    notAuthorized: "{{feature}}未授权",
    expired: "{{feature}}授权已过期",
    revoked: "{{feature}}授权已取消",
  },
  button: { authorize: "授权{{feature}}", reauthorize: "重新授权{{feature}}" },
  banner: {
    title: "再授权一次，这 {{number}} 家店就能用{{feature}}。",
    body: "这一项要在 TikTok 单独授权。点店铺行里的授权按钮即可，店铺原有的授权和设置都不变。",
  },
  section: {
    title: "TikTok 授权",
    shopTitle: "店铺授权",
    shopHint: "店铺数据、订单、商品和 AI 客服用这项授权。",
    rowTitle: "{{feature}}授权",
    validUntil: "有效期至 {{date}}。",
    separateNote: "这一项要在 TikTok 单独授权。",
    status: {
      authorized: "已授权",
      notAuthorized: "未授权",
      expired: "授权已过期",
      revoked: "授权已取消",
    },
    purpose: {
      affiliate: "授权后，AI 可以回复达人消息、审核样品申请、发出定邀计划。",
      fbt: "授权后，可以使用 FBT 库存。",
      customerService: "授权后，AI 客服可以回复买家消息。",
    },
  },
  dialog: {
    title: "还差一步：授权{{feature}}",
    connectedOne: "店铺已连接，其余功能现在就能用。",
    connectedMany: "这 {{number}} 家店已连接，其余功能现在就能用。",
    needOne: "再授权一次，才能用{{feature}}。这一项要在 TikTok 单独授权。",
    needMany: "再授权一次，才能用{{feature}}。每家店都要在 TikTok 单独确认。",
    later: "稍后",
  },
};

const de: SupplementaryAuthorizationCopy = {
  features: {
    affiliate: "Creator-Funktionen",
    fbt: "FBT-Bestand",
    customerService: "Kundenservice",
    separator: ", ",
  },
  badge: {
    notAuthorized: "{{feature}} nicht autorisiert",
    expired: "Autorisierung für {{feature}} abgelaufen",
    revoked: "Autorisierung für {{feature}} widerrufen",
  },
  button: {
    authorize: "{{feature}} autorisieren",
    reauthorize: "{{feature}} erneut autorisieren",
  },
  banner: {
    title: "Einmal autorisieren, und diese {{number}} Shops können {{feature}} nutzen.",
    body: "Das wird separat in TikTok autorisiert. Nutzen Sie die Schaltfläche in der Zeile des Shops. Die bisherige Autorisierung und die Einstellungen des Shops bleiben unverändert.",
  },
  section: {
    title: "TikTok-Autorisierung",
    shopTitle: "Shop-Autorisierung",
    shopHint: "Shop-Daten, Bestellungen, Produkte und der KI-Kundenservice nutzen diese Autorisierung.",
    rowTitle: "Autorisierung für {{feature}}",
    validUntil: "Gültig bis {{date}}.",
    separateNote: "Diese wird separat in TikTok autorisiert.",
    status: {
      authorized: "Autorisiert",
      notAuthorized: "Nicht autorisiert",
      expired: "Autorisierung abgelaufen",
      revoked: "Autorisierung widerrufen",
    },
    purpose: {
      affiliate:
        "Nach der Autorisierung kann die KI Creator beantworten, Musteranfragen prüfen und Kampagnen durchführen.",
      fbt: "Nach der Autorisierung können Sie den FBT-Bestand nutzen.",
      customerService: "Nach der Autorisierung kann die KI Käufernachrichten beantworten.",
    },
  },
  dialog: {
    title: "Noch ein Schritt: {{feature}} autorisieren",
    connectedOne: "Der Shop ist verbunden. Alles andere funktioniert jetzt.",
    connectedMany: "{{number}} Shops sind verbunden. Alles andere funktioniert jetzt.",
    needOne:
      "Autorisieren Sie noch einmal, um {{feature}} zu nutzen. Das wird separat in TikTok autorisiert.",
    needMany:
      "Autorisieren Sie noch einmal, um {{feature}} zu nutzen. Jeder Shop wird separat in TikTok bestätigt.",
    later: "Später",
  },
};

const es: SupplementaryAuthorizationCopy = {
  features: {
    affiliate: "las funciones de creadores",
    fbt: "el inventario FBT",
    customerService: "la atención al cliente",
    separator: ", ",
  },
  badge: {
    notAuthorized: "{{feature}}: sin autorizar",
    expired: "{{feature}}: autorización caducada",
    revoked: "{{feature}}: autorización cancelada",
  },
  button: { authorize: "Autorizar {{feature}}", reauthorize: "Reautorizar {{feature}}" },
  banner: {
    title: "Autoriza una vez más y estas {{number}} tiendas podrán usar {{feature}}.",
    body: "Esto se autoriza por separado en TikTok. Usa el botón de la fila de la tienda. La autorización y los ajustes actuales de la tienda no cambian.",
  },
  section: {
    title: "Autorización de TikTok",
    shopTitle: "Autorización de la tienda",
    shopHint:
      "Los datos de la tienda, los pedidos, los productos y la atención al cliente con IA usan esta autorización.",
    rowTitle: "Autorización de {{feature}}",
    validUntil: "Válida hasta {{date}}.",
    separateNote: "Esta se autoriza por separado en TikTok.",
    status: {
      authorized: "Autorizada",
      notAuthorized: "Sin autorizar",
      expired: "Autorización caducada",
      revoked: "Autorización cancelada",
    },
    purpose: {
      affiliate:
        "Una vez autorizada, la IA puede responder a los creadores, revisar solicitudes de muestras y ejecutar campañas.",
      fbt: "Una vez autorizada, puedes usar el inventario FBT.",
      customerService: "Una vez autorizada, la IA puede responder a los mensajes de los compradores.",
    },
  },
  dialog: {
    title: "Un paso más: autorizar {{feature}}",
    connectedOne: "La tienda está conectada. Todo lo demás ya funciona.",
    connectedMany: "{{number}} tiendas están conectadas. Todo lo demás ya funciona.",
    needOne:
      "Autoriza una vez más para usar {{feature}}. Esto se autoriza por separado en TikTok.",
    needMany:
      "Autoriza una vez más para usar {{feature}}. Cada tienda se confirma por separado en TikTok.",
    later: "Más tarde",
  },
};

const fr: SupplementaryAuthorizationCopy = {
  features: {
    affiliate: "les fonctions créateurs",
    fbt: "le stock FBT",
    customerService: "le service client",
    separator: ", ",
  },
  badge: {
    notAuthorized: "{{feature}} : non autorisé",
    expired: "{{feature}} : autorisation expirée",
    revoked: "{{feature}} : autorisation annulée",
  },
  button: { authorize: "Autoriser {{feature}}", reauthorize: "Réautoriser {{feature}}" },
  banner: {
    title: "Autorisez une fois de plus et ces {{number}} boutiques pourront utiliser {{feature}}.",
    body: "Cette autorisation se fait séparément dans TikTok. Utilisez le bouton de la ligne de la boutique. L'autorisation et les réglages actuels de la boutique ne changent pas.",
  },
  section: {
    title: "Autorisation TikTok",
    shopTitle: "Autorisation de la boutique",
    shopHint:
      "Les données de la boutique, les commandes, les produits et le service client IA utilisent cette autorisation.",
    rowTitle: "Autorisation : {{feature}}",
    validUntil: "Valable jusqu'au {{date}}.",
    separateNote: "Celle-ci s'autorise séparément dans TikTok.",
    status: {
      authorized: "Autorisée",
      notAuthorized: "Non autorisée",
      expired: "Autorisation expirée",
      revoked: "Autorisation annulée",
    },
    purpose: {
      affiliate:
        "Une fois autorisée, l'IA peut répondre aux créateurs, examiner les demandes d'échantillons et lancer des campagnes.",
      fbt: "Une fois autorisée, vous pouvez utiliser le stock FBT.",
      customerService: "Une fois autorisée, l'IA peut répondre aux messages des acheteurs.",
    },
  },
  dialog: {
    title: "Encore une étape : autoriser {{feature}}",
    connectedOne: "La boutique est connectée. Tout le reste fonctionne dès maintenant.",
    connectedMany: "{{number}} boutiques sont connectées. Tout le reste fonctionne dès maintenant.",
    needOne:
      "Autorisez une fois de plus pour utiliser {{feature}}. Cette autorisation se fait séparément dans TikTok.",
    needMany:
      "Autorisez une fois de plus pour utiliser {{feature}}. Chaque boutique est confirmée séparément dans TikTok.",
    later: "Plus tard",
  },
};

const id: SupplementaryAuthorizationCopy = {
  features: {
    affiliate: "fitur kreator",
    fbt: "inventaris FBT",
    customerService: "layanan pelanggan",
    separator: ", ",
  },
  badge: {
    notAuthorized: "{{feature}} belum diotorisasi",
    expired: "Otorisasi {{feature}} kedaluwarsa",
    revoked: "Otorisasi {{feature}} dibatalkan",
  },
  button: { authorize: "Otorisasi {{feature}}", reauthorize: "Otorisasi ulang {{feature}}" },
  banner: {
    title: "Otorisasi sekali lagi, dan {{number}} toko ini bisa memakai {{feature}}.",
    body: "Ini diotorisasi terpisah di TikTok. Gunakan tombol di baris toko. Otorisasi dan pengaturan toko yang ada tidak berubah.",
  },
  section: {
    title: "Otorisasi TikTok",
    shopTitle: "Otorisasi toko",
    shopHint:
      "Data toko, pesanan, produk, dan layanan pelanggan AI memakai otorisasi ini.",
    rowTitle: "Otorisasi {{feature}}",
    validUntil: "Berlaku hingga {{date}}.",
    separateNote: "Yang ini diotorisasi terpisah di TikTok.",
    status: {
      authorized: "Diotorisasi",
      notAuthorized: "Belum diotorisasi",
      expired: "Otorisasi kedaluwarsa",
      revoked: "Otorisasi dibatalkan",
    },
    purpose: {
      affiliate:
        "Setelah diotorisasi, AI dapat membalas kreator, meninjau permintaan sampel, dan menjalankan kampanye.",
      fbt: "Setelah diotorisasi, Anda dapat memakai inventaris FBT.",
      customerService: "Setelah diotorisasi, AI dapat membalas pesan pembeli.",
    },
  },
  dialog: {
    title: "Satu langkah lagi: otorisasi {{feature}}",
    connectedOne: "Toko sudah terhubung. Fitur lainnya sudah bisa dipakai.",
    connectedMany: "{{number}} toko sudah terhubung. Fitur lainnya sudah bisa dipakai.",
    needOne:
      "Otorisasi sekali lagi untuk memakai {{feature}}. Ini diotorisasi terpisah di TikTok.",
    needMany:
      "Otorisasi sekali lagi untuk memakai {{feature}}. Setiap toko dikonfirmasi terpisah di TikTok.",
    later: "Nanti",
  },
};

const it: SupplementaryAuthorizationCopy = {
  features: {
    affiliate: "le funzioni creator",
    fbt: "l'inventario FBT",
    customerService: "l'assistenza clienti",
    separator: ", ",
  },
  badge: {
    notAuthorized: "{{feature}}: non autorizzato",
    expired: "{{feature}}: autorizzazione scaduta",
    revoked: "{{feature}}: autorizzazione annullata",
  },
  button: { authorize: "Autorizza {{feature}}", reauthorize: "Riautorizza {{feature}}" },
  banner: {
    title: "Autorizza ancora una volta e questi {{number}} negozi potranno usare {{feature}}.",
    body: "Questa si autorizza separatamente in TikTok. Usa il pulsante nella riga del negozio. L'autorizzazione e le impostazioni attuali del negozio non cambiano.",
  },
  section: {
    title: "Autorizzazione TikTok",
    shopTitle: "Autorizzazione del negozio",
    shopHint:
      "I dati del negozio, gli ordini, i prodotti e l'assistenza clienti con IA usano questa autorizzazione.",
    rowTitle: "Autorizzazione: {{feature}}",
    validUntil: "Valida fino al {{date}}.",
    separateNote: "Questa si autorizza separatamente in TikTok.",
    status: {
      authorized: "Autorizzata",
      notAuthorized: "Non autorizzata",
      expired: "Autorizzazione scaduta",
      revoked: "Autorizzazione annullata",
    },
    purpose: {
      affiliate:
        "Una volta autorizzata, l'IA può rispondere ai creator, esaminare le richieste di campioni ed eseguire campagne.",
      fbt: "Una volta autorizzata, puoi usare l'inventario FBT.",
      customerService: "Una volta autorizzata, l'IA può rispondere ai messaggi degli acquirenti.",
    },
  },
  dialog: {
    title: "Un ultimo passaggio: autorizza {{feature}}",
    connectedOne: "Il negozio è collegato. Tutto il resto funziona già.",
    connectedMany: "{{number}} negozi sono collegati. Tutto il resto funziona già.",
    needOne:
      "Autorizza ancora una volta per usare {{feature}}. Si autorizza separatamente in TikTok.",
    needMany:
      "Autorizza ancora una volta per usare {{feature}}. Ogni negozio si conferma separatamente in TikTok.",
    later: "Più tardi",
  },
};

const th: SupplementaryAuthorizationCopy = {
  features: {
    affiliate: "ฟังก์ชันครีเอเตอร์",
    fbt: "สต็อก FBT",
    customerService: "บริการลูกค้า",
    separator: ", ",
  },
  badge: {
    notAuthorized: "{{feature}} ยังไม่ได้ให้สิทธิ์",
    expired: "สิทธิ์ของ{{feature}}หมดอายุ",
    revoked: "สิทธิ์ของ{{feature}}ถูกยกเลิก",
  },
  button: { authorize: "ให้สิทธิ์{{feature}}", reauthorize: "ให้สิทธิ์{{feature}}อีกครั้ง" },
  banner: {
    title: "ให้สิทธิ์อีกครั้งเดียว ร้านค้า {{number}} ร้านนี้ก็ใช้{{feature}}ได้",
    body: "ต้องให้สิทธิ์ส่วนนี้แยกต่างหากใน TikTok กดปุ่มในแถวของร้านค้าได้เลย สิทธิ์และการตั้งค่าเดิมของร้านค้าไม่เปลี่ยน",
  },
  section: {
    title: "สิทธิ์ TikTok",
    shopTitle: "สิทธิ์ของร้านค้า",
    shopHint: "ข้อมูลร้านค้า คำสั่งซื้อ สินค้า และบริการลูกค้า AI ใช้สิทธิ์นี้",
    rowTitle: "สิทธิ์ของ{{feature}}",
    validUntil: "มีผลถึง {{date}}",
    separateNote: "ต้องให้สิทธิ์ส่วนนี้แยกต่างหากใน TikTok",
    status: {
      authorized: "ให้สิทธิ์แล้ว",
      notAuthorized: "ยังไม่ได้ให้สิทธิ์",
      expired: "สิทธิ์หมดอายุ",
      revoked: "สิทธิ์ถูกยกเลิก",
    },
    purpose: {
      affiliate:
        "เมื่อให้สิทธิ์แล้ว AI จะตอบครีเอเตอร์ ตรวจคำขอตัวอย่าง และเรียกใช้แคมเปญได้",
      fbt: "เมื่อให้สิทธิ์แล้ว คุณจะใช้สต็อก FBT ได้",
      customerService: "เมื่อให้สิทธิ์แล้ว AI จะตอบข้อความของผู้ซื้อได้",
    },
  },
  dialog: {
    title: "อีกขั้นเดียว: ให้สิทธิ์{{feature}}",
    connectedOne: "เชื่อมต่อร้านค้าแล้ว ฟังก์ชันอื่นใช้งานได้ทันที",
    connectedMany: "เชื่อมต่อร้านค้า {{number}} ร้านแล้ว ฟังก์ชันอื่นใช้งานได้ทันที",
    needOne: "ให้สิทธิ์อีกครั้งเพื่อใช้{{feature}} ต้องให้สิทธิ์ส่วนนี้แยกต่างหากใน TikTok",
    needMany: "ให้สิทธิ์อีกครั้งเพื่อใช้{{feature}} ต้องยืนยันแต่ละร้านค้าแยกกันใน TikTok",
    later: "ภายหลัง",
  },
};

function resource(copy: SupplementaryAuthorizationCopy) {
  return { ecommerce: { supplementaryAuth: copy } };
}

export const SHOP_SUPPLEMENTARY_AUTHORIZATION_TRANSLATIONS = {
  en: resource(en),
  zh: resource(zh),
  de: resource(de),
  es: resource(es),
  fr: resource(fr),
  id: resource(id),
  it: resource(it),
  th: resource(th),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof resource>>;
