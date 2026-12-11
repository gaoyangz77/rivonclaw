/**
 * Inbox-row preview labels for non-text messages that the message view has no card title for
 * (stickers, cancellation requests, return shipments, other cards), all supported locales. Images,
 * videos and product/order/logistics/coupon cards reuse the message view's titles.
 */
export const CUSTOMER_SERVICE_MESSAGE_PREVIEW_TRANSLATIONS = {
  en: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "Sticker",
        previewCancellationRequest: "Cancellation request",
        previewReturnShipment: "Return shipment",
        previewOtherMessage: "Other message",
      },
    },
  },
  zh: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "表情",
        previewCancellationRequest: "取消订单协商",
        previewReturnShipment: "退货物流",
        previewOtherMessage: "其他消息",
      },
    },
  },
  de: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "Sticker",
        previewCancellationRequest: "Stornierungsanfrage",
        previewReturnShipment: "Rücksendung",
        previewOtherMessage: "Sonstige Nachricht",
      },
    },
  },
  es: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "Sticker",
        previewCancellationRequest: "Solicitud de cancelación",
        previewReturnShipment: "Envío de devolución",
        previewOtherMessage: "Otro mensaje",
      },
    },
  },
  fr: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "Autocollant",
        previewCancellationRequest: "Demande d'annulation",
        previewReturnShipment: "Envoi de retour",
        previewOtherMessage: "Autre message",
      },
    },
  },
  id: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "Stiker",
        previewCancellationRequest: "Permintaan pembatalan",
        previewReturnShipment: "Pengiriman retur",
        previewOtherMessage: "Pesan lainnya",
      },
    },
  },
  it: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "Sticker",
        previewCancellationRequest: "Richiesta di annullamento",
        previewReturnShipment: "Spedizione di reso",
        previewOtherMessage: "Altro messaggio",
      },
    },
  },
  th: {
    ecommerce: {
      customerServiceWorkspace: {
        previewSticker: "สติกเกอร์",
        previewCancellationRequest: "คำขอยกเลิก",
        previewReturnShipment: "การส่งคืนสินค้า",
        previewOtherMessage: "ข้อความอื่น",
      },
    },
  },
} as const;
