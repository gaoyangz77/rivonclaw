import type { SupportedLanguageCode } from "./languages.js";

/**
 * Keys that code reads statically and no locale defined, found by `used-keys.test.ts`. Until now
 * each showed the call site's English `defaultValue` in every language (or, for the warehouse
 * tabs label, the bare key). Kept as one typed table so every locale carries all of them.
 *
 * `ecommerce.shopDrawer.title` and `tiktokShops.modal.title` are deliberately NOT here: their
 * `defaultValue` is the shop's own name, so defining a key would replace the name with fixed text.
 */
function copy(
  wechatOutboundUnknownTooltip: string,
  grantFeishuPermission: string,
  allCollaborationTypes: string,
  proposalMessageCleared: string,
  shopWarehouseMapping: string,
  whatsappNav: string,
  emailNav: string,
) {
  return {
    channels: { wechatOutboundUnknownTooltip, grantFeishuPermission },
    ecommerce: {
      affiliateWorkspace: {
        allCollaborationTypes,
        proposalMessageCleared,
        whatsapp: { nav: whatsappNav },
        email: { nav: emailNav },
      },
      inventory: { shopWarehouseMapping },
    },
  };
}

export const USED_KEY_GAP_TRANSLATIONS = {
  en: copy(
    "WeChat is running, but outbound delivery status is unknown.",
    "Grant permission",
    "All collaboration types",
    "Content removed after the retention period",
    "Store warehouse mapping",
    "WhatsApp",
    "Outlook",
  ),
  zh: copy(
    "微信正在运行，但还无法确定发送消息是否正常。",
    "开通权限",
    "全部合作类型",
    "内容已过保留期，已清除",
    "店铺仓库映射",
    "WhatsApp",
    "Outlook",
  ),
  de: copy(
    "WeChat läuft, aber der Zustand des Nachrichtenversands ist unbekannt.",
    "Berechtigung erteilen",
    "Alle Kooperationstypen",
    "Inhalt nach Ablauf der Aufbewahrungsfrist entfernt",
    "Zuordnung der Shop-Lager",
    "WhatsApp",
    "Outlook",
  ),
  es: copy(
    "WeChat está en funcionamiento, pero se desconoce el estado del envío de mensajes.",
    "Conceder permiso",
    "Todos los tipos de colaboración",
    "Contenido eliminado al terminar el periodo de conservación",
    "Asignación de almacenes de la tienda",
    "WhatsApp",
    "Outlook",
  ),
  fr: copy(
    "WeChat fonctionne, mais l'état de l'envoi des messages est inconnu.",
    "Accorder l'autorisation",
    "Tous les types de collaboration",
    "Contenu supprimé à l’issue de la durée de conservation",
    "Association des entrepôts de la boutique",
    "WhatsApp",
    "Outlook",
  ),
  id: copy(
    "WeChat sedang berjalan, tetapi status pengiriman pesan keluar tidak diketahui.",
    "Berikan izin",
    "Semua jenis kolaborasi",
    "Isi dihapus setelah masa penyimpanan berakhir",
    "Pemetaan gudang toko",
    "WhatsApp",
    "Outlook",
  ),
  it: copy(
    "WeChat è in esecuzione, ma lo stato dell'invio dei messaggi è sconosciuto.",
    "Concedi autorizzazione",
    "Tutti i tipi di collaborazione",
    "Contenuto rimosso al termine del periodo di conservazione",
    "Associazione dei magazzini del negozio",
    "WhatsApp",
    "Outlook",
  ),
  th: copy(
    "WeChat กำลังทำงานอยู่ แต่ไม่ทราบสถานะการส่งข้อความออก",
    "ให้สิทธิ์",
    "ประเภทการร่วมงานทั้งหมด",
    "ลบเนื้อหาแล้วเมื่อพ้นระยะเวลาเก็บรักษา",
    "การจับคู่คลังสินค้าของร้านค้า",
    "WhatsApp",
    "Outlook",
  ),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof copy>>;
