// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  TkAiBubble,
  TkCodeBlock,
  TkEmbedFrame,
  TkFileRow,
  TkProse,
  TkStatusDot,
} from "./Conversation.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("TkAiBubble", () => {
  it("takes the tint of its role", () => {
    const { container } = render(
      <>
        <TkAiBubble role="user">Hi</TkAiBubble>
        <TkAiBubble role="assistant">Hello</TkAiBubble>
      </>,
    );
    expect(container.querySelector(".tk-v1-ai-bubble-user")?.textContent).toBe("Hi");
    expect(container.querySelector(".tk-v1-ai-bubble-assistant")?.textContent).toBe("Hello");
  });
});

describe("TkProse", () => {
  it("wraps rendered Markdown and marks a reply that is still streaming", () => {
    const { container, rerender } = render(
      <TkProse>
        <p>text</p>
      </TkProse>,
    );
    expect(container.querySelector(".tk-v1-prose")).not.toBeNull();
    expect(container.querySelector(".tk-v1-prose-streaming")).toBeNull();
    rerender(
      <TkProse streaming>
        <p>text</p>
      </TkProse>,
    );
    expect(container.querySelector(".tk-v1-prose-streaming")).not.toBeNull();
  });
});

describe("TkCodeBlock", () => {
  it("copies the text and says so for a moment, in the caller's words", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(
      <TkCodeBlock copyText="const a = 1" copyLabel="Copy" copiedLabel="Copied">
        <code>const a = 1</code>
      </TkCodeBlock>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy" }));
    });
    expect(writeText).toHaveBeenCalledWith("const a = 1");
    expect(screen.getByRole("button", { name: "Copied" })).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByRole("button", { name: "Copy" })).toBeTruthy();
  });
});

describe("TkStatusDot", () => {
  it("carries a tone and an accessible name", () => {
    render(<TkStatusDot tone="danger" role="status" aria-label="Failed" />);
    expect(
      screen.getByRole("status", { name: "Failed" }).classList.contains("tk-v1-status-dot-danger"),
    ).toBe(true);
  });
});

describe("TkFileRow", () => {
  it("shows name, size and actions, and keeps the full path as the name's tooltip", () => {
    const { container } = render(
      <TkFileRow
        name="report.csv"
        nameTitle="out/report.csv"
        meta="3 KB"
        actions={<button type="button">Preview</button>}
      />,
    );
    expect(container.querySelector(".tk-v1-file-row-card")).not.toBeNull();
    expect(tooltipTextOf(container.querySelector(".tk-v1-file-row-name") as HTMLElement)).toBe(
      "out/report.csv",
    );
    expect(container.querySelector(".tk-v1-file-row-meta")?.textContent).toBe("3 KB");
    expect(screen.getByRole("button", { name: "Preview" })).toBeTruthy();
  });

  it("renders as a list item, outlines a failed upload and holds a tile caption", () => {
    const { container } = render(
      <ul>
        <TkFileRow as="li" variant="chip" tone="danger" name="a.bin" meta="Too large" />
        <TkFileRow as="li" variant="tile" leading={<img alt="a" src="a.png" />}>
          <span>a.png · 1 KB</span>
        </TkFileRow>
      </ul>,
    );
    expect(container.querySelectorAll("li").length).toBe(2);
    expect(container.querySelector(".tk-v1-file-row-chip.tk-v1-file-row-danger")).not.toBeNull();
    expect(
      container.querySelector(".tk-v1-file-row-tile .tk-v1-file-row-caption")?.textContent,
    ).toBe("a.png · 1 KB");
  });
});

describe("TkEmbedFrame", () => {
  it("is a titled frame", () => {
    render(<TkEmbedFrame src="about:blank" title="Quote PDF" />);
    expect(screen.getByTitle("Quote PDF").classList.contains("tk-v1-embed-frame")).toBe(true);
  });
});
