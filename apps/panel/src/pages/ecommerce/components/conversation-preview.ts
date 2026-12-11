/**
 * The inbox-row preview of a conversation's latest message.
 *
 * The backend keeps `latestMessagePreview` as TikTok sent it: text for a text message, but the raw
 * JSON payload for an image, sticker or card (`{"order_id":"…"}`), and a `[IMAGE]` / `[VIDEO]`
 * marker for media the seller sent from the workspace. The AI prompt reads that raw value, so it is
 * not rewritten at the source; the list turns non-text messages into a label here, with the id a
 * seller searches by when the card carries one.
 */

type Translate = (key: string) => string;

interface PreviewKind {
  labelKey: string;
  /** Payload fields holding the id shown after the label, in order of preference. */
  idFields?: readonly string[];
}

const ORDER_ID_FIELDS = ["order_id", "orderId"] as const;

const PREVIEW_KINDS: Record<string, PreviewKind> = {
  IMAGE: { labelKey: "imageMessage" },
  EMOTICONS: { labelKey: "previewSticker" },
  VIDEO: { labelKey: "videoMessage" },
  PRODUCT_CARD: { labelKey: "productCard", idFields: ["product_id", "productId"] },
  BUYER_ENTER_FROM_PRODUCT: { labelKey: "productCard", idFields: ["product_id", "productId"] },
  ORDER_CARD: { labelKey: "orderCard", idFields: ORDER_ID_FIELDS },
  BUYER_ENTER_FROM_ORDER: { labelKey: "orderCard", idFields: ORDER_ID_FIELDS },
  LOGISTICS_CARD: { labelKey: "logisticsCard", idFields: ORDER_ID_FIELDS },
  COUPON_CARD: { labelKey: "couponCard", idFields: ["coupon_id", "couponId"] },
  NEGOTIATED_CANCELLATION_CARD: {
    labelKey: "previewCancellationRequest",
    idFields: ORDER_ID_FIELDS,
  },
  REVERSE_LOGISTICS_CARD: { labelKey: "previewReturnShipment" },
};

const MEDIA_MARKER = /^\[([A-Z_]+)\]$/;

function jsonObject(text: string): Record<string, unknown> | null {
  if (!text.startsWith("{")) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    // A text message that only looks like JSON stays as the buyer wrote it.
    return null;
  }
}

function firstId(
  payload: Record<string, unknown> | null,
  fields: readonly string[] | undefined,
): string | null {
  for (const field of fields ?? []) {
    const value = payload?.[field];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function labelled(
  kind: PreviewKind,
  payload: Record<string, unknown> | null,
  t: Translate,
): string {
  const label = `[${t(`ecommerce.customerServiceWorkspace.${kind.labelKey}`)}]`;
  const id = firstId(payload, kind.idFields);
  return id ? `${label} ${id}` : label;
}

export function conversationPreviewText(
  messageType: string | null | undefined,
  preview: string | null | undefined,
  t: Translate,
): string {
  const noPreview = t("ecommerce.customerServiceWorkspace.noPreview");
  const type = (messageType ?? "").trim().toUpperCase();
  if (type === "ESCALATION") return noPreview;
  const text = (preview ?? "").trim();
  if (type === "TEXT") return text || noPreview;

  const payload = jsonObject(text);
  const kind = PREVIEW_KINDS[type] ?? PREVIEW_KINDS[MEDIA_MARKER.exec(text)?.[1] ?? ""];
  if (kind) return labelled(kind, payload, t);
  // A payload of a message type this list has no label for: never show the raw JSON.
  if (payload) return `[${t("ecommerce.customerServiceWorkspace.previewOtherMessage")}]`;
  return text || noPreview;
}
