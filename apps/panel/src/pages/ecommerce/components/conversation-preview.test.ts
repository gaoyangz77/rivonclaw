import { describe, expect, it } from "vitest";
import { conversationPreviewText } from "./conversation-preview.js";

const t = (key: string) => key.replace("ecommerce.customerServiceWorkspace.", "");

describe("conversationPreviewText", () => {
  it("keeps a text message as the buyer wrote it, even when it looks like JSON", () => {
    expect(conversationPreviewText("TEXT", "Where is my order?", t)).toBe("Where is my order?");
    expect(conversationPreviewText("TEXT", '{"order_id":"1"}', t)).toBe('{"order_id":"1"}');
    expect(conversationPreviewText(undefined, "Thanks!", t)).toBe("Thanks!");
  });

  it("labels cards with the id a seller searches by (payloads as TikTok stores them)", () => {
    expect(conversationPreviewText("ORDER_CARD", '{"order_id":"584542275390571782"}', t)).toBe(
      "[orderCard] 584542275390571782",
    );
    expect(
      conversationPreviewText(
        "LOGISTICS_CARD",
        '{"order_id":"584501533740729592", "package_id":""}',
        t,
      ),
    ).toBe("[logisticsCard] 584501533740729592");
    expect(conversationPreviewText("PRODUCT_CARD", '{"product_id":"1733866538851402827"}', t)).toBe(
      "[productCard] 1733866538851402827",
    );
    expect(conversationPreviewText("COUPON_CARD", '{"coupon_id":"7709014050885109526"}', t)).toBe(
      "[couponCard] 7709014050885109526",
    );
    expect(
      conversationPreviewText(
        "NEGOTIATED_CANCELLATION_CARD",
        '{"order_id":"577613904680948185","reason":"seller_cancel_paid_reason_im_negotiated"}',
        t,
      ),
    ).toBe("[previewCancellationRequest] 577613904680948185");
    expect(
      conversationPreviewText("REVERSE_LOGISTICS_CARD", '{"reverse_main_order_id":"4035"}', t),
    ).toBe("[previewReturnShipment]");
  });

  it("reads the id from a card TikTok sent as text", () => {
    expect(
      conversationPreviewText(
        "ORDER_CARD",
        "Order card shared:\n- Order ID: 584533183400740093; \n- Current order status: Delivered; \n- Number of items: 1;",
        t,
      ),
    ).toBe("[orderCard] 584533183400740093");
    expect(
      conversationPreviewText(
        "LOGISTICS_CARD",
        "Logistics card shared:\n- Order ID: 577385347457978511;\n- Package ID: 1156330729655472271;",
        t,
      ),
    ).toBe("[logisticsCard] 577385347457978511");
    expect(
      conversationPreviewText("PRODUCT_CARD", "Product card shared:\n- Product ID: 1729; ", t),
    ).toBe("[productCard] 1729");
  });

  it("labels media without its URL", () => {
    expect(
      conversationPreviewText(
        "IMAGE",
        '{"url":"https://p16-oec-sg.ibyteimg.com/x.jpg","width":800}',
        t,
      ),
    ).toBe("[imageMessage]");
    expect(
      conversationPreviewText(
        "EMOTICONS",
        '{"url":"https://p16-pigeonfe-sg.ibyteimg.com/a.gif"}',
        t,
      ),
    ).toBe("[previewSticker]");
    expect(
      conversationPreviewText("VIDEO", '{"url":"https://v16m-default.tiktokcdn-us.com/v"}', t),
    ).toBe("[videoMessage]");
    expect(conversationPreviewText("NOTIFICATION", "[IMAGE]", t)).toBe("[imageMessage]");
    expect(conversationPreviewText(undefined, "[VIDEO]", t)).toBe("[videoMessage]");
  });

  it("never shows the raw payload of a message type it has no label for", () => {
    expect(conversationPreviewText("OTHER", '{"return_id":""}', t)).toBe("[previewOtherMessage]");
    expect(
      conversationPreviewText(
        "ORDER_REDIRECT_CSP_CARD",
        "[Other] Please check this message in seller center of TikTok shop.",
        t,
      ),
    ).toBe("[Other] Please check this message in seller center of TikTok shop.");
  });

  it("falls back to no preview for escalations and empty previews", () => {
    expect(conversationPreviewText("ESCALATION", "anything", t)).toBe("noPreview");
    expect(conversationPreviewText("TEXT", "  ", t)).toBe("noPreview");
    expect(conversationPreviewText("ORDER_CARD", "", t)).toBe("[orderCard]");
  });
});
