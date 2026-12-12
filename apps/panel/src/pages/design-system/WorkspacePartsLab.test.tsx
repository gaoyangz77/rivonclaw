// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WorkspacePartsLab } from "./WorkspacePartsLab.js";

afterEach(cleanup);

describe("WorkspacePartsLab (Design System page, section 26)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<WorkspacePartsLab />);
    for (const selector of [
      ".tk-v1-workspace-bar",
      ".tk-v1-split-workspace",
      ".tk-v1-split-resizer",
      ".tk-v1-inbox-row",
      ".tk-v1-switch-pill",
      ".tk-v1-anchored-card",
      ".tk-v1-line-item",
      ".tk-v1-event-item",
      ".tk-v1-fact-row-copy",
      ".tk-v1-disclosure-card",
      ".tk-v1-chat-thread-bare",
      ".tk-v1-chat-message-summary",
      ".tk-v1-chat-translation",
      ".tk-v1-media-frame",
      ".tk-v1-media-thumb",
      ".tk-v1-metric-danger",
      ".tk-v1-badge-lg",
      ".tk-v1-notice-icon-danger",
    ]) {
      expect(container.querySelector(selector), selector).not.toBeNull();
    }
  });

  it("changes the open conversation, the switch and the popover", () => {
    const { container } = render(<WorkspacePartsLab />);
    fireEvent.click(screen.getByRole("button", { name: /Devon K\./ }));
    expect(screen.getByRole("button", { name: /Devon K\./ }).getAttribute("aria-pressed")).toBe("true");
    const pill = screen.getByRole("switch", { name: "AI on" });
    fireEvent.click(pill);
    expect(screen.getByRole("switch", { name: "AI off" }).getAttribute("aria-checked")).toBe("false");
    const layer = container.querySelector<HTMLElement>(".tk-v1-anchored-layer");
    expect(layer?.hidden).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Order" }));
    expect(layer?.hidden).toBe(true);
  });
});
