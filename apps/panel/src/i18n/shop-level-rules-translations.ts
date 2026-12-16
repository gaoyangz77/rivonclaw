import type { SupportedLanguageCode } from "./languages.js";

/**
 * The entries of the rules pages that have no shop exceptions (ADR-139/140): the settings that exist
 * only per shop (the label above them in the list, the table that lists every shop, and the
 * Customer Service entry "unpaid-order experiments") and the account-wide
 * settings that hold the same for every shop (`accountOnly`). Kept as one typed table so every
 * locale carries all of them.
 */
interface PerShopEntryCopy {
  title: string;
  description: string;
  /** Shown in the shop's dialog when the shop has no reminders to run an experiment on. */
  needsReminders: string;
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
  experimentOn: string,
  off: string,
  csUnpaidExperiment: PerShopEntryCopy,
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
        experimentOn,
        off,
        csUnpaidExperiment,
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
    "Control group · {{percent}}%",
    "Off",
    {
      title: "Unpaid order experiments",
      description: "Check whether reminders work: leave a small share of orders without a reminder for comparison, or try several reminder plans side by side. The reminders themselves are set under “Unpaid order reminders”.",
      needsReminders: "Turn on unpaid order reminders for this store first. Experiments compare against its reminders.",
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
    "对照组 · {{percent}}%",
    "关",
    {
      title: "催付实验",
      description: "看催付有没有用：留一小部分订单不发提醒做对照，或者同时试几套提醒方案。提醒本身在「催付」里设置。",
      needsReminders: "请先给这家店铺开启催付，实验要拿它的提醒来比较。",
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
    "Vergleichsgruppe · {{percent}} %",
    "Aus",
    {
      title: "Zahlungserinnerungen testen",
      description: "Prüfen Sie, ob Erinnerungen wirken: Lassen Sie einen kleinen Teil der Bestellungen ohne Erinnerung als Vergleich oder testen Sie mehrere Erinnerungspläne nebeneinander. Die Erinnerungen selbst stellen Sie unter „Zahlungserinnerungen“ ein.",
      needsReminders: "Schalten Sie zuerst die Zahlungserinnerungen für diesen Shop ein. Die Tests vergleichen mit seinen Erinnerungen.",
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
    "Grupo de control · {{percent}} %",
    "Desactivado",
    {
      title: "Pruebas de recordatorios de pago",
      description: "Comprueba si los recordatorios funcionan: deja una pequeña parte de los pedidos sin recordatorio para comparar, o prueba varios planes de recordatorios a la vez. Los recordatorios en sí se configuran en «Recordatorios de pago».",
      needsReminders: "Activa primero los recordatorios de pago de esta tienda. Las pruebas se comparan con sus recordatorios.",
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
    "Groupe témoin · {{percent}} %",
    "Désactivé",
    {
      title: "Tests des relances de paiement",
      description: "Vérifiez que les relances fonctionnent : laissez une petite part des commandes sans relance pour comparer, ou testez plusieurs plans de relance côte à côte. Les relances elles-mêmes se règlent dans « Relances de paiement ».",
      needsReminders: "Activez d'abord les relances de paiement de cette boutique. Les tests se comparent à ses relances.",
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
    "Kelompok kontrol · {{percent}}%",
    "Nonaktif",
    {
      title: "Uji pengingat pembayaran",
      description: "Cek apakah pengingat berhasil: sisakan sebagian kecil pesanan tanpa pengingat sebagai pembanding, atau coba beberapa rencana pengingat sekaligus. Pengingatnya sendiri diatur di «Pengingat pembayaran».",
      needsReminders: "Aktifkan dulu pengingat pembayaran untuk toko ini. Uji coba membandingkan dengan pengingatnya.",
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
    "Gruppo di controllo · {{percent}}%",
    "Disattivato",
    {
      title: "Test dei solleciti di pagamento",
      description: "Verifica se i solleciti funzionano: lascia una piccola parte degli ordini senza sollecito come confronto, oppure prova più piani di sollecito affiancati. I solleciti veri e propri si impostano in «Solleciti di pagamento».",
      needsReminders: "Attiva prima i solleciti di pagamento di questo negozio. I test si confrontano con i suoi solleciti.",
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
    "กลุ่มควบคุม · {{percent}}%",
    "ปิด",
    {
      title: "ทดลองเตือนชำระเงิน",
      description: "ดูว่าการเตือนได้ผลหรือไม่: เว้นออเดอร์ส่วนน้อยไว้ไม่เตือนเพื่อเปรียบเทียบ หรือลองหลายแผนการเตือนพร้อมกัน ส่วนการเตือนเองตั้งค่าที่ «เตือนชำระเงิน»",
      needsReminders: "เปิดเตือนชำระเงินของร้านค้านี้ก่อน การทดลองจะเทียบกับการเตือนของร้านนี้",
    },
    {
      listLabel: "ใช้ทั้งบัญชี เหมือนกันทุกร้านค้า",
      affiliateApprovals: { title: "การอนุมัติโดยคน", summary: "การกระทำที่ต้องให้คนยืนยันก่อน" },
      affiliateBdTeam: { title: "กฎทีม BD", summary: "ครีเอเตอร์ถูกมอบหมายให้ BD และกลับสู่พูลเมื่อใด" },
      affiliateMessageLookback: { title: "ช่วงเวลาข้อความ", summary: "AI จัดการข้อความที่ยังไม่ตอบย้อนหลังกี่วัน" },
    },
  ),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof copy>>;
