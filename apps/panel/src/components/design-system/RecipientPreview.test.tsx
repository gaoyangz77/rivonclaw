// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkRecipientPreview } from "./RecipientPreview.js";

afterEach(cleanup);

describe("TkRecipientPreview", () => {
  it("is a figure captioned by its label with the message as the bubble", () => {
    render(<TkRecipientPreview label="What the creator sees">Hi Mia</TkRecipientPreview>);
    const figure = screen.getByRole("figure", { name: "What the creator sees" });
    expect(figure.querySelector(".tk-v1-recipient-preview-bubble")?.textContent).toBe("Hi Mia");
  });

  it("shows the attachment and the footnote only when given", () => {
    const { container, rerender } = render(
      <TkRecipientPreview label="L">Hello</TkRecipientPreview>,
    );
    expect(container.querySelector(".tk-v1-recipient-preview-attachment")).toBeNull();
    expect(container.querySelector(".tk-v1-recipient-preview-footnote")).toBeNull();
    rerender(
      <TkRecipientPreview
        label="L"
        attachment={<span>Card</span>}
        footnote="Sent with the invitation"
      >
        Hello
      </TkRecipientPreview>,
    );
    expect(screen.getByText("Card")).toBeTruthy();
    expect(screen.getByText("Sent with the invitation")).toBeTruthy();
  });
});
