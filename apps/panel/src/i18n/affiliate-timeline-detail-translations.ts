/**
 * Detail lines of creator timeline events that the Panel renders from structured fields (tag name,
 * system tag, TikTok sample status) instead of the backend's English event summary. Merged into
 * every locale in locales/shared-overlays.ts.
 */
type SampleStatusLabels = {
  PENDING: string;
  AWAITING_SHIPMENT: string;
  ORDER_CREATING: string;
  ORDER_CREATED: string;
  SHIPPED: string;
  CONTENT_PENDING: string;
  REJECT_CANCELLED: string;
  OVERDUE_CANCELLED: string;
  UNFULFILL_CANCELLED: string;
  DEL_OPEN_COLLAB: string;
  SELLER_NOT_SHIP_CANCELLED: string;
  WITHDRAW_CANCELLED: string;
  UNFULFILLABLE_CANCELLED: string;
  OPS_CANCELLED: string;
  OPS_FAILED: string;
  OPS_COMPLETED: string;
  COMPLETED: string;
};

const timelineDetails = (input: {
  manualTag: string;
  manualTagDeletedFromCatalog: string;
  systemTag: string;
  samplePlatformStatus: string;
  samplePlatformStatuses: SampleStatusLabels;
}) => ({ ecommerce: { affiliateWorkspace: { timelineDetails: input } } });

export const AFFILIATE_TIMELINE_DETAIL_TRANSLATIONS = {
  en: timelineDetails({
    manualTag: "Tag: {{name}}",
    manualTagDeletedFromCatalog: "The tag was deleted from your tag list.",
    systemTag: "System tag: {{name}}",
    samplePlatformStatus: "TikTok status: {{status}}",
    samplePlatformStatuses: {
      PENDING: "Waiting for your review",
      AWAITING_SHIPMENT: "Approved, waiting to ship",
      ORDER_CREATING: "Approved, creating the sample order",
      ORDER_CREATED: "Creator placed the order",
      SHIPPED: "Shipped",
      CONTENT_PENDING: "Received, waiting for content",
      REJECT_CANCELLED: "Rejected",
      OVERDUE_CANCELLED: "Expired",
      UNFULFILL_CANCELLED: "Cancelled: creator did not post in time",
      DEL_OPEN_COLLAB: "Cancelled: open collaboration deleted",
      SELLER_NOT_SHIP_CANCELLED: "Cancelled: sample not shipped in time",
      WITHDRAW_CANCELLED: "Withdrawn by the creator",
      UNFULFILLABLE_CANCELLED: "Cancelled for reasons outside the creator's control",
      OPS_CANCELLED: "Cancelled by TikTok",
      OPS_FAILED: "Marked failed by TikTok",
      OPS_COMPLETED: "Marked completed by TikTok",
      COMPLETED: "Completed, content posted",
    },
  }),
  zh: timelineDetails({
    manualTag: "标签：{{name}}",
    manualTagDeletedFromCatalog: "这个标签已从标签列表中删除。",
    systemTag: "系统标签：{{name}}",
    samplePlatformStatus: "TikTok 状态：{{status}}",
    samplePlatformStatuses: {
      PENDING: "等待你审核",
      AWAITING_SHIPMENT: "已同意，待发货",
      ORDER_CREATING: "已同意，正在创建样品订单",
      ORDER_CREATED: "达人已下单",
      SHIPPED: "已发货",
      CONTENT_PENDING: "达人已收货，待发内容",
      REJECT_CANCELLED: "已拒绝",
      OVERDUE_CANCELLED: "已过期",
      UNFULFILL_CANCELLED: "已取消：达人未按时发内容",
      DEL_OPEN_COLLAB: "已取消：公开合作已删除",
      SELLER_NOT_SHIP_CANCELLED: "已取消：样品未按时发货",
      WITHDRAW_CANCELLED: "达人已撤回",
      UNFULFILLABLE_CANCELLED: "已取消：达人无法履约",
      OPS_CANCELLED: "TikTok 已取消",
      OPS_FAILED: "TikTok 标记为失败",
      OPS_COMPLETED: "TikTok 标记为完成",
      COMPLETED: "已完成，达人已发内容",
    },
  }),
  de: timelineDetails({
    manualTag: "Tag: {{name}}",
    manualTagDeletedFromCatalog: "Der Tag wurde aus deiner Tag-Liste gelöscht.",
    systemTag: "System-Tag: {{name}}",
    samplePlatformStatus: "TikTok-Status: {{status}}",
    samplePlatformStatuses: {
      PENDING: "Wartet auf deine Prüfung",
      AWAITING_SHIPMENT: "Genehmigt, wartet auf Versand",
      ORDER_CREATING: "Genehmigt, Musterbestellung wird erstellt",
      ORDER_CREATED: "Creator hat bestellt",
      SHIPPED: "Versendet",
      CONTENT_PENDING: "Erhalten, wartet auf Inhalt",
      REJECT_CANCELLED: "Abgelehnt",
      OVERDUE_CANCELLED: "Abgelaufen",
      UNFULFILL_CANCELLED: "Storniert: Creator hat nicht rechtzeitig gepostet",
      DEL_OPEN_COLLAB: "Storniert: offene Zusammenarbeit gelöscht",
      SELLER_NOT_SHIP_CANCELLED: "Storniert: Muster nicht rechtzeitig versendet",
      WITHDRAW_CANCELLED: "Vom Creator zurückgezogen",
      UNFULFILLABLE_CANCELLED: "Storniert aus Gründen außerhalb des Creators",
      OPS_CANCELLED: "Von TikTok storniert",
      OPS_FAILED: "Von TikTok als fehlgeschlagen markiert",
      OPS_COMPLETED: "Von TikTok als abgeschlossen markiert",
      COMPLETED: "Abgeschlossen, Inhalt gepostet",
    },
  }),
  es: timelineDetails({
    manualTag: "Etiqueta: {{name}}",
    manualTagDeletedFromCatalog: "La etiqueta se eliminó de tu lista de etiquetas.",
    systemTag: "Etiqueta del sistema: {{name}}",
    samplePlatformStatus: "Estado en TikTok: {{status}}",
    samplePlatformStatuses: {
      PENDING: "Esperando tu revisión",
      AWAITING_SHIPMENT: "Aprobada, pendiente de envío",
      ORDER_CREATING: "Aprobada, creando el pedido de muestra",
      ORDER_CREATED: "El creador hizo el pedido",
      SHIPPED: "Enviada",
      CONTENT_PENDING: "Recibida, esperando contenido",
      REJECT_CANCELLED: "Rechazada",
      OVERDUE_CANCELLED: "Caducada",
      UNFULFILL_CANCELLED: "Cancelada: el creador no publicó a tiempo",
      DEL_OPEN_COLLAB: "Cancelada: colaboración abierta eliminada",
      SELLER_NOT_SHIP_CANCELLED: "Cancelada: la muestra no se envió a tiempo",
      WITHDRAW_CANCELLED: "Retirada por el creador",
      UNFULFILLABLE_CANCELLED: "Cancelada por motivos ajenos al creador",
      OPS_CANCELLED: "Cancelada por TikTok",
      OPS_FAILED: "Marcada como fallida por TikTok",
      OPS_COMPLETED: "Marcada como completada por TikTok",
      COMPLETED: "Completada, contenido publicado",
    },
  }),
  fr: timelineDetails({
    manualTag: "Tag : {{name}}",
    manualTagDeletedFromCatalog: "Le tag a été supprimé de votre liste de tags.",
    systemTag: "Tag système : {{name}}",
    samplePlatformStatus: "Statut TikTok : {{status}}",
    samplePlatformStatuses: {
      PENDING: "En attente de votre validation",
      AWAITING_SHIPMENT: "Acceptée, en attente d'expédition",
      ORDER_CREATING: "Acceptée, commande d'échantillon en cours de création",
      ORDER_CREATED: "Le créateur a passé commande",
      SHIPPED: "Expédiée",
      CONTENT_PENDING: "Reçue, en attente de contenu",
      REJECT_CANCELLED: "Refusée",
      OVERDUE_CANCELLED: "Expirée",
      UNFULFILL_CANCELLED: "Annulée : le créateur n'a pas publié à temps",
      DEL_OPEN_COLLAB: "Annulée : collaboration ouverte supprimée",
      SELLER_NOT_SHIP_CANCELLED: "Annulée : échantillon non expédié à temps",
      WITHDRAW_CANCELLED: "Retirée par le créateur",
      UNFULFILLABLE_CANCELLED: "Annulée pour des raisons indépendantes du créateur",
      OPS_CANCELLED: "Annulée par TikTok",
      OPS_FAILED: "Marquée en échec par TikTok",
      OPS_COMPLETED: "Marquée terminée par TikTok",
      COMPLETED: "Terminée, contenu publié",
    },
  }),
  id: timelineDetails({
    manualTag: "Tag: {{name}}",
    manualTagDeletedFromCatalog: "Tag ini sudah dihapus dari daftar tag Anda.",
    systemTag: "Tag sistem: {{name}}",
    samplePlatformStatus: "Status TikTok: {{status}}",
    samplePlatformStatuses: {
      PENDING: "Menunggu peninjauan Anda",
      AWAITING_SHIPMENT: "Disetujui, menunggu dikirim",
      ORDER_CREATING: "Disetujui, pesanan sampel sedang dibuat",
      ORDER_CREATED: "Kreator sudah memesan",
      SHIPPED: "Dikirim",
      CONTENT_PENDING: "Diterima, menunggu konten",
      REJECT_CANCELLED: "Ditolak",
      OVERDUE_CANCELLED: "Kedaluwarsa",
      UNFULFILL_CANCELLED: "Dibatalkan: kreator tidak memposting tepat waktu",
      DEL_OPEN_COLLAB: "Dibatalkan: kolaborasi terbuka dihapus",
      SELLER_NOT_SHIP_CANCELLED: "Dibatalkan: sampel tidak dikirim tepat waktu",
      WITHDRAW_CANCELLED: "Ditarik oleh kreator",
      UNFULFILLABLE_CANCELLED: "Dibatalkan karena alasan di luar kendali kreator",
      OPS_CANCELLED: "Dibatalkan oleh TikTok",
      OPS_FAILED: "Ditandai gagal oleh TikTok",
      OPS_COMPLETED: "Ditandai selesai oleh TikTok",
      COMPLETED: "Selesai, konten sudah diposting",
    },
  }),
  it: timelineDetails({
    manualTag: "Tag: {{name}}",
    manualTagDeletedFromCatalog: "Il tag è stato eliminato dal tuo elenco di tag.",
    systemTag: "Tag di sistema: {{name}}",
    samplePlatformStatus: "Stato TikTok: {{status}}",
    samplePlatformStatuses: {
      PENDING: "In attesa della tua revisione",
      AWAITING_SHIPMENT: "Approvata, in attesa di spedizione",
      ORDER_CREATING: "Approvata, ordine del campione in creazione",
      ORDER_CREATED: "Il creator ha effettuato l'ordine",
      SHIPPED: "Spedita",
      CONTENT_PENDING: "Ricevuta, in attesa di contenuto",
      REJECT_CANCELLED: "Rifiutata",
      OVERDUE_CANCELLED: "Scaduta",
      UNFULFILL_CANCELLED: "Annullata: il creator non ha pubblicato in tempo",
      DEL_OPEN_COLLAB: "Annullata: collaborazione aperta eliminata",
      SELLER_NOT_SHIP_CANCELLED: "Annullata: campione non spedito in tempo",
      WITHDRAW_CANCELLED: "Ritirata dal creator",
      UNFULFILLABLE_CANCELLED: "Annullata per motivi indipendenti dal creator",
      OPS_CANCELLED: "Annullata da TikTok",
      OPS_FAILED: "Segnata come non riuscita da TikTok",
      OPS_COMPLETED: "Segnata come completata da TikTok",
      COMPLETED: "Completata, contenuto pubblicato",
    },
  }),
  th: timelineDetails({
    manualTag: "แท็ก: {{name}}",
    manualTagDeletedFromCatalog: "แท็กนี้ถูกลบออกจากรายการแท็กของคุณแล้ว",
    systemTag: "แท็กระบบ: {{name}}",
    samplePlatformStatus: "สถานะใน TikTok: {{status}}",
    samplePlatformStatuses: {
      PENDING: "รอคุณตรวจสอบ",
      AWAITING_SHIPMENT: "อนุมัติแล้ว รอจัดส่ง",
      ORDER_CREATING: "อนุมัติแล้ว กำลังสร้างคำสั่งซื้อตัวอย่าง",
      ORDER_CREATED: "ครีเอเตอร์สั่งซื้อแล้ว",
      SHIPPED: "จัดส่งแล้ว",
      CONTENT_PENDING: "ได้รับแล้ว รอคอนเทนต์",
      REJECT_CANCELLED: "ปฏิเสธแล้ว",
      OVERDUE_CANCELLED: "หมดอายุ",
      UNFULFILL_CANCELLED: "ยกเลิก: ครีเอเตอร์ไม่โพสต์ตามกำหนด",
      DEL_OPEN_COLLAB: "ยกเลิก: การร่วมงานแบบเปิดถูกลบ",
      SELLER_NOT_SHIP_CANCELLED: "ยกเลิก: ไม่ได้จัดส่งตัวอย่างตามกำหนด",
      WITHDRAW_CANCELLED: "ครีเอเตอร์ถอนคำขอ",
      UNFULFILLABLE_CANCELLED: "ยกเลิกด้วยเหตุที่ครีเอเตอร์ควบคุมไม่ได้",
      OPS_CANCELLED: "TikTok ยกเลิก",
      OPS_FAILED: "TikTok ระบุว่าไม่สำเร็จ",
      OPS_COMPLETED: "TikTok ระบุว่าเสร็จสิ้น",
      COMPLETED: "เสร็จสิ้น โพสต์คอนเทนต์แล้ว",
    },
  }),
} as const;
