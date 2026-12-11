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
  /** The same id in a card TikTok sent as text ("Order card shared: - Order ID: …;"). */
  idPatterns?: readonly RegExp[];
}

const ORDER_ID_FIELDS = ["order_id", "orderId"] as const;
// The patterns the message view reads card ids with (`parseRichMessage`).
const ORDER_ID_PATTERNS = [/Order ID:\s*([^\n;]+)/i, /order_no=([^&\s]+)/i] as const;
const PRODUCT_ID_PATTERNS = [/Product ID:\s*([^\n;]+)/i] as const;
const ORDER = { idFields: ORDER_ID_FIELDS, idPatterns: ORDER_ID_PATTERNS };
const PRODUCT = { idFields: ["product_id", "productId"], idPatterns: PRODUCT_ID_PATTERNS };

const PREVIEW_KINDS: Record<string, PreviewKind> = {
  IMAGE: { labelKey: "imageMessage" },
  EMOTICONS: { labelKey: "previewSticker" },
  VIDEO: { labelKey: "videoMessage" },
  PRODUCT_CARD: { labelKey: "productCard", ...PRODUCT },
  BUYER_ENTER_FROM_PRODUCT: { labelKey: "productCard", ...PRODUCT },
  ORDER_CARD: { labelKey: "orderCard", ...ORDER },
  BUYER_ENTER_FROM_ORDER: { labelKey: "orderCard", ...ORDER },
  LOGISTICS_CARD: { labelKey: "logisticsCard", ...ORDER },
  COUPON_CARD: { labelKey: "couponCard", idFields: ["coupon_id", "couponId"] },
  NEGOTIATED_CANCELLATION_CARD: {
    labelKey: "previewCancellationRequest",
    ...ORDER,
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
  kind: PreviewKind,
  payload: Record<string, unknown> | null,
  text: string,
): string | null {
  for (const field of kind.idFields ?? []) {
    const value = payload?.[field];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  if (payload) return null;
  for (const pattern of kind.idPatterns ?? []) {
    const value = pattern.exec(text)?.[1]?.trim();
    if (value) return value;
  }
  return null;
}

function labelled(
  kind: PreviewKind,
  payload: Record<string, unknown> | null,
  text: string,
  t: Translate,
): string {
  const label = `[${t(`ecommerce.customerServiceWorkspace.${kind.labelKey}`)}]`;
  const id = firstId(kind, payload, text);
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
  if (kind) return labelled(kind, payload, text, t);
  // A payload of a message type this list has no label for: never show the raw JSON.
  if (payload) return `[${t("ecommerce.customerServiceWorkspace.previewOtherMessage")}]`;
  return text || noPreview;
}
