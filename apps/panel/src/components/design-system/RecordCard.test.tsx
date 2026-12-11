// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  TkRecordCard,
  TkRecordCardFoot,
  TkRecordCardHead,
  TkRecordName,
  TkStackedBadge,
} from "./RecordCard.js";

afterEach(cleanup);

describe("TkRecordCard", () => {
  it("is an article with an optional hover state and a flat variant", () => {
    const { container, rerender } = render(<TkRecordCard>Card</TkRecordCard>);
    const card = container.firstElementChild!;
    expect(card.tagName).toBe("ARTICLE");
    expect(card.classList.contains("tk-v1-record-card")).toBe(true);
    expect(card.classList.contains("tk-v1-record-card-interactive")).toBe(false);
    rerender(
      <TkRecordCard as="div" interactive flat>
        Card
      </TkRecordCard>,
    );
    const next = container.firstElementChild!;
    expect(next.tagName).toBe("DIV");
    expect(next.classList.contains("tk-v1-record-card-interactive")).toBe(true);
    expect(next.classList.contains("tk-v1-record-card-flat")).toBe(true);
  });

  it("renders the head band and the decision bar", () => {
    const { container } = render(
      <TkRecordCard>
        <TkRecordCardHead>Head</TkRecordCardHead>
        <TkRecordCardFoot as="aside">Foot</TkRecordCardFoot>
      </TkRecordCard>,
    );
    expect(container.querySelector(".tk-v1-record-card-head")?.textContent).toBe("Head");
    expect(container.querySelector("aside.tk-v1-record-card-foot")?.textContent).toBe("Foot");
  });
});

describe("TkRecordName", () => {
  it("is a button that opens the record, or a disabled name", () => {
    const onClick = vi.fn();
    const { rerender } = render(<TkRecordName onClick={onClick}>Maya</TkRecordName>);
    fireEvent.click(screen.getByRole("button", { name: "Maya" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<TkRecordName disabled>Maya</TkRecordName>);
    expect((screen.getByRole("button", { name: "Maya" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("TkStackedBadge", () => {
  it("shows the status over its kind in the tone's badge", () => {
    const { container } = render(
      <TkStackedBadge tone="success" detail="Open collaboration">
        Active
      </TkStackedBadge>,
    );
    const badge = container.firstElementChild!;
    expect(badge.classList.contains("tk-v1-badge-success")).toBe(true);
    expect(badge.classList.contains("tk-v1-badge-stacked")).toBe(true);
    expect(badge.querySelector("strong")?.textContent).toBe("Active");
    expect(badge.textContent).toContain("Open collaboration");
  });
});
