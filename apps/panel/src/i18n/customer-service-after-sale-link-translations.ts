/**
 * The links between the after-sale workspace and customer-service conversations (ADR-099 amendment
 * 2026-12-11), all supported locales: Open conversation on a request, and the after-sale badge and
 * filter of the conversation list.
 */
export const CUSTOMER_SERVICE_AFTER_SALE_LINK_TRANSLATIONS = {
  en: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "Open conversation" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "Return/refund",
        openAfterSaleRequests: "View this buyer's open return and refund requests",
        filterAfterSaleState: "Return/refund status",
        afterSaleAll: "All return/refund statuses",
        hasOpenAfterSale: "Has open return/refund",
      },
    },
  },
  zh: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "打开会话" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "售后",
        openAfterSaleRequests: "查看这位买家进行中的退货退款",
        filterAfterSaleState: "售后状态",
        afterSaleAll: "全部售后状态",
        hasOpenAfterSale: "有进行中的售后",
      },
    },
  },
  de: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "Unterhaltung öffnen" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "Rückgabe/Erstattung",
        openAfterSaleRequests: "Offene Rückgabe- und Erstattungsanfragen dieses Käufers ansehen",
        filterAfterSaleState: "Rückgabe-/Erstattungsstatus",
        afterSaleAll: "Alle Rückgabe-/Erstattungsstatus",
        hasOpenAfterSale: "Mit offener Rückgabe/Erstattung",
      },
    },
  },
  es: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "Abrir conversación" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "Devolución/reembolso",
        openAfterSaleRequests: "Ver las devoluciones y reembolsos abiertos de este comprador",
        filterAfterSaleState: "Estado de devolución/reembolso",
        afterSaleAll: "Todos los estados de devolución/reembolso",
        hasOpenAfterSale: "Con devolución/reembolso abierto",
      },
    },
  },
  fr: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "Ouvrir la conversation" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "Retour/remboursement",
        openAfterSaleRequests: "Voir les retours et remboursements en cours de cet acheteur",
        filterAfterSaleState: "État du retour/remboursement",
        afterSaleAll: "Tous les états de retour/remboursement",
        hasOpenAfterSale: "Avec retour/remboursement en cours",
      },
    },
  },
  id: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "Buka percakapan" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "Retur/refund",
        openAfterSaleRequests: "Lihat permintaan retur dan refund pembeli ini yang sedang berjalan",
        filterAfterSaleState: "Status retur/refund",
        afterSaleAll: "Semua status retur/refund",
        hasOpenAfterSale: "Ada retur/refund berjalan",
      },
    },
  },
  it: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "Apri conversazione" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "Reso/rimborso",
        openAfterSaleRequests: "Vedi resi e rimborsi aperti di questo acquirente",
        filterAfterSaleState: "Stato reso/rimborso",
        afterSaleAll: "Tutti gli stati di reso/rimborso",
        hasOpenAfterSale: "Con reso/rimborso aperto",
      },
    },
  },
  th: {
    ecommerce: {
      afterSale: {
        actions: { openConversation: "เปิดบทสนทนา" },
      },
      customerServiceWorkspace: {
        afterSaleBadge: "คืนสินค้า/คืนเงิน",
        openAfterSaleRequests: "ดูคำขอคืนสินค้าและคืนเงินที่ยังดำเนินการอยู่ของผู้ซื้อรายนี้",
        filterAfterSaleState: "สถานะคืนสินค้า/คืนเงิน",
        afterSaleAll: "สถานะคืนสินค้า/คืนเงินทั้งหมด",
        hasOpenAfterSale: "มีคืนสินค้า/คืนเงินที่ดำเนินการอยู่",
      },
    },
  },
} as const;
