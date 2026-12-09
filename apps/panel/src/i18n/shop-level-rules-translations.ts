import type { SupportedLanguageCode } from "./languages.js";

/**
 * The entries of the rules pages that have no shop exceptions (ADR-139/140): the settings that exist
 * only per shop (the label above them in the list, the table that lists every shop, and the two
 * Customer Service entry "unpaid-order reminders") and the account-wide
 * settings that hold the same for every shop (`accountOnly`). Kept as one typed table so every
 * locale carries all of them.
 */
interface PerShopEntryCopy {
  title: string;
  description: string;
  note: string;
}

/** An account-wide entry without shop exceptions: its row in the list says what it is and what it decides. */
interface AccountOnlyEntryCopy {
  title: string;
  summary: string;
}

interface AccountOnlyCopy {
  listLabel: string;
  affiliateApprovals: AccountOnlyEntryCopy;
  affiliateBdTeam: AccountOnlyEntryCopy;
  affiliateMessageLookback: AccountOnlyEntryCopy;
}

function copy(
  listLabel: string,
  state: string,
  noShops: string,
  market: string,
  current: string,
  accountDefault: string,
  reachoutOn: string,
  off: string,
  csUnpaidReachout: PerShopEntryCopy,
  accountOnly: AccountOnlyCopy,
) {
  return {
    shopSettings: {
      perShop: {
        listLabel,
        state,
        noShops,
        market,
        current,
        accountDefault,
        reachoutOn,
        off,
        csUnpaidReachout,
      },
      accountOnly,
    },
  };
}

export const SHOP_LEVEL_RULES_TRANSLATIONS = {
  en: copy(
    "Set per store",
    "Set per store",
    "No stores connected yet.",
    "Market",
    "Current setting",
    "Account default",
    "On · {{count}} reminder step(s)",
    "Off",
    {
      title: "Unpaid order follow-up",
      description:
        "When a buyer places an order without paying, AI sends follow-up reminders using the timing and copy you set.",
      note: "Reminder copy must match the store's market language, so this is configured per store rather than account-wide.",
    },
    {
      listLabel: "Account-wide (same for every store)",
      affiliateApprovals: { title: "Approvals", summary: "Which actions require human confirmation first" },
      affiliateBdTeam: { title: "Creator Manager rules", summary: "How creators are assigned to Creator Managers and returned to the pool" },
      affiliateMessageLookback: { title: "Message lookback", summary: "How far back AI handles unanswered messages" },
    },
  ),
  zh: copy(
    "按店铺设置",
    "按店铺设置",
    "还没有连接店铺。",
    "市场",
    "当前设置",
    "账号默认",
    "开 · {{count}} 段提醒",
    "关",
    {
      title: "催付",
      description: "买家下单后没有付款时，AI 按你设的时间和话术提醒买家。",
      note: "催付话术要跟着店铺所在市场的语言写，所以按店铺设置，不能定成账号设置。",
    },
    {
      listLabel: "全账号统一，不分店铺",
      affiliateApprovals: { title: "人工审批", summary: "哪些操作要先由人确认" },
      affiliateBdTeam: { title: "BD 团队规则", summary: "达人怎么分给 BD、何时回到公海" },
      affiliateMessageLookback: { title: "消息处理范围", summary: "AI 只处理最近多少天的未回复消息" },
    },
  ),
  de: copy(
    "Pro Shop einstellen",
    "Pro Shop einstellen",
    "Es sind noch keine Shops verbunden.",
    "Markt",
    "Aktuelle Einstellung",
    "Kontostandard",
    "An · {{count}} Erinnerungsstufe(n)",
    "Aus",
    {
      title: "Zahlungserinnerungen",
      description:
        "Wenn ein Käufer bestellt, aber nicht bezahlt, erinnert ihn die KI zu den Zeiten und mit dem Text, die Sie festlegen.",
      note: "Der Erinnerungstext muss in der Sprache des Shop-Marktes verfasst sein. Deshalb wird er pro Shop eingestellt und kann keine Kontoeinstellung sein.",
    },
    {
      listLabel: "Kontoweit, für alle Shops gleich",
      affiliateApprovals: { title: "Freigaben", summary: "Welche Aktionen zuerst von einer Person bestätigt werden" },
      affiliateBdTeam: { title: "BD-Team-Regeln", summary: "Wie Creator einem BD zugewiesen werden und wann sie in den Pool zurückkehren" },
      affiliateMessageLookback: { title: "Nachrichtenzeitraum", summary: "Wie weit zurück die KI unbeantwortete Nachrichten bearbeitet" },
    },
  ),
  es: copy(
    "Se configura por tienda",
    "Se configura por tienda",
    "Todavía no hay tiendas conectadas.",
    "Mercado",
    "Ajuste actual",
    "Predeterminado de la cuenta",
    "Activado · {{count}} aviso(s)",
    "Desactivado",
    {
      title: "Recordatorios de pago",
      description:
        "Cuando un comprador hace un pedido y no paga, la IA se lo recuerda en los momentos y con el texto que usted defina.",
      note: "El texto del recordatorio debe estar en el idioma del mercado de la tienda, por eso se configura por tienda y no puede ser un ajuste de cuenta.",
    },
    {
      listLabel: "Para toda la cuenta, igual en todas las tiendas",
      affiliateApprovals: { title: "Aprobaciones", summary: "Qué acciones confirma primero una persona" },
      affiliateBdTeam: { title: "Reglas del equipo de BD", summary: "Cómo se asignan los creators a un BD y cuándo vuelven al pool" },
      affiliateMessageLookback: { title: "Rango de mensajes", summary: "Hasta cuántos días atrás atiende la IA los mensajes sin responder" },
    },
  ),
  fr: copy(
    "Réglé boutique par boutique",
    "Réglé boutique par boutique",
    "Aucune boutique n’est encore connectée.",
    "Marché",
    "Réglage actuel",
    "Par défaut du compte",
    "Activé · {{count}} relance(s)",
    "Désactivé",
    {
      title: "Relances de paiement",
      description:
        "Quand un acheteur passe commande sans payer, l’IA le relance aux moments et avec le message que vous définissez.",
      note: "Le message de relance doit être rédigé dans la langue du marché de la boutique ; il se règle donc par boutique et ne peut pas être un réglage du compte.",
    },
    {
      listLabel: "Pour tout le compte, identique pour chaque boutique",
      affiliateApprovals: { title: "Approbations", summary: "Les actions qu'une personne confirme d'abord" },
      affiliateBdTeam: { title: "Règles de l'équipe BD", summary: "Comment les créateurs sont attribués à un BD et reviennent au pool" },
      affiliateMessageLookback: { title: "Période des messages", summary: "Jusqu'à quand remonte l'IA pour les messages sans réponse" },
    },
  ),
  id: copy(
    "Diatur per toko",
    "Diatur per toko",
    "Belum ada toko yang terhubung.",
    "Pasar",
    "Pengaturan saat ini",
    "Default akun",
    "Aktif · {{count}} tahap pengingat",
    "Nonaktif",
    {
      title: "Pengingat pembayaran",
      description:
        "Saat pembeli membuat pesanan tetapi belum membayar, AI mengingatkan mereka sesuai waktu dan kata-kata yang Anda atur.",
      note: "Kata-kata pengingat harus ditulis dalam bahasa pasar toko, jadi diatur per toko dan tidak bisa menjadi pengaturan akun.",
    },
    {
      listLabel: "Seluruh akun, sama untuk semua toko",
      affiliateApprovals: { title: "Persetujuan", summary: "Tindakan yang dikonfirmasi orang lebih dulu" },
      affiliateBdTeam: { title: "Aturan tim BD", summary: "Cara kreator dibagikan ke BD dan kembali ke kolam" },
      affiliateMessageLookback: { title: "Rentang pesan", summary: "Sampai berapa hari ke belakang AI menangani pesan yang belum dibalas" },
    },
  ),
  it: copy(
    "Impostato per negozio",
    "Impostato per negozio",
    "Non ci sono ancora negozi collegati.",
    "Mercato",
    "Impostazione attuale",
    "Predefinito dell’account",
    "Attivo · {{count}} promemoria",
    "Disattivato",
    {
      title: "Solleciti di pagamento",
      description:
        "Quando un acquirente ordina ma non paga, l’IA glielo ricorda nei tempi e con il testo che hai impostato.",
      note: "Il testo del sollecito va scritto nella lingua del mercato del negozio, quindi si imposta per negozio e non può essere un’impostazione dell’account.",
    },
    {
      listLabel: "Per tutto l'account, uguale per ogni negozio",
      affiliateApprovals: { title: "Approvazioni", summary: "Quali azioni una persona conferma prima" },
      affiliateBdTeam: { title: "Regole del team BD", summary: "Come i creator vengono assegnati a un BD e tornano al pool" },
      affiliateMessageLookback: { title: "Intervallo dei messaggi", summary: "Fino a quanti giorni indietro l'IA gestisce i messaggi senza risposta" },
    },
  ),
  th: copy(
    "ตั้งค่าแยกตามร้านค้า",
    "ตั้งค่าแยกตามร้านค้า",
    "ยังไม่มีร้านค้าที่เชื่อมต่อ",
    "ตลาด",
    "การตั้งค่าปัจจุบัน",
    "ค่าเริ่มต้นของบัญชี",
    "เปิด · เตือน {{count}} ครั้ง",
    "ปิด",
    {
      title: "เตือนชำระเงิน",
      description:
        "เมื่อผู้ซื้อสั่งสินค้าแล้วยังไม่ชำระเงิน AI จะเตือนตามเวลาและข้อความที่คุณตั้งไว้",
      note: "ข้อความเตือนต้องเขียนเป็นภาษาของตลาดที่ร้านค้าอยู่ จึงตั้งค่าแยกตามร้านค้า และกำหนดเป็นระดับบัญชีไม่ได้",
    },
    {
      listLabel: "ใช้ทั้งบัญชี เหมือนกันทุกร้านค้า",
      affiliateApprovals: { title: "การอนุมัติโดยคน", summary: "การกระทำที่ต้องให้คนยืนยันก่อน" },
      affiliateBdTeam: { title: "กฎทีม BD", summary: "ครีเอเตอร์ถูกมอบหมายให้ BD และกลับสู่พูลเมื่อใด" },
      affiliateMessageLookback: { title: "ช่วงเวลาข้อความ", summary: "AI จัดการข้อความที่ยังไม่ตอบย้อนหลังกี่วัน" },
    },
  ),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof copy>>;
