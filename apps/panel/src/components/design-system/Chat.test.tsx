// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { createRef } from "react";
import {
  TkChatChips,
  TkChatMessage,
  TkChatRefCard,
  TkChatRefStack,
  TkChatThread,
} from "./Chat.js";

afterEach(cleanup);

describe("TkChat parts", () => {
  it("places each message on the side of whoever said it", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <TkChatThread ref={ref}>
        <TkChatMessage side="start" meta="Creator" text="Hello" />
        <TkChatMessage side="end" meta="Seller" text="Hi" />
        <TkChatMessage side="center" text="System note" />
      </TkChatThread>,
    );
    expect(ref.current?.classList.contains("tk-v1-chat-thread")).toBe(true);
    expect(container.querySelector(".tk-v1-chat-message-start .tk-v1-chat-message-text")?.textContent).toBe("Hello");
    expect(container.querySelector(".tk-v1-chat-message-end .tk-v1-chat-message-meta")?.textContent).toBe("Seller");
    expect(container.querySelector(".tk-v1-chat-message-center .tk-v1-chat-message-meta")).toBeNull();
  });

  it("draws a reference card with a lead, or text only", () => {
    const { container } = render(
      <TkChatRefStack>
        <TkChatRefCard tone="product" leading="P">
          <strong>Product</strong>
        </TkChatRefCard>
        <TkChatRefCard tone="collaboration">
          <strong>Collaboration</strong>
        </TkChatRefCard>
        <TkChatChips>
          <span>file.pdf</span>
        </TkChatChips>
      </TkChatRefStack>,
    );
    const cards = container.querySelectorAll(".tk-v1-chat-ref-card");
    expect(cards).toHaveLength(2);
    expect(cards[0].querySelector(".tk-v1-chat-ref-lead")?.textContent).toBe("P");
    expect(cards[1].classList.contains("tk-v1-chat-ref-card-plain")).toBe(true);
    expect(cards[1].querySelector(".tk-v1-chat-ref-lead")).toBeNull();
    expect(container.querySelector(".tk-v1-chat-chips")?.textContent).toBe("file.pdf");
  });
});
