// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  classifyChatFile,
  TkChatCanvas,
  TkChatLaunchpad,
  TkChatStarterGrid,
  TkChatToolCapsule,
  TkChatWorkingIndicator,
} from "./ChatSurface.js";

afterEach(() => cleanup());

describe("ChatSurface design-system primitives", () => {
  it("classifies file extensions into semantic badge tones", () => {
    expect(classifyChatFile("stock-plan.xlsx")).toEqual({ ext: "XLSX", tone: "sheet" });
    expect(classifyChatFile("orders.csv")).toEqual({ ext: "CSV", tone: "sheet" });
    expect(classifyChatFile("invoice.pdf")).toEqual({ ext: "PDF", tone: "pdf" });
    expect(classifyChatFile("summary.md")).toEqual({ ext: "MD", tone: "doc" });
    expect(classifyChatFile("preview.webp")).toEqual({ ext: "WEBP", tone: "media" });
    expect(classifyChatFile("archive.bin")).toEqual({ ext: "BIN", tone: "neutral" });
  });

  it("renders canvas rail collapse and drag-and-drop overlay states", () => {
    const { container } = render(
      <TkChatCanvas railCollapsed draggingFiles dropLabel="Drop files to attach">
        <div>stage</div>
      </TkChatCanvas>,
    );
    expect(container.querySelector(".tk-v1-chat-canvas.is-rail-collapsed")).not.toBeNull();
    expect(screen.getByRole("status").textContent).toContain("Drop files to attach");
  });

  it("renders kinetic tool capsules across running, done, and failed states", () => {
    const { rerender, container } = render(
      <TkChatToolCapsule state="running" label="Running query_orders" />,
    );
    expect(container.querySelector(".tk-v1-chat-tool-capsule.is-running")).not.toBeNull();

    rerender(<TkChatToolCapsule state="done" label="Ran query_orders" />);
    expect(container.querySelector(".tk-v1-chat-tool-capsule.is-done")).not.toBeNull();

    rerender(<TkChatToolCapsule state="failed" label="query_orders failed" />);
    expect(container.querySelector(".tk-v1-chat-tool-capsule.is-failed")).not.toBeNull();
  });

  it("renders working indicator, launchpad greeting, and clickable starter cards", () => {
    const onSelect = vi.fn();
    render(
      <>
        <TkChatWorkingIndicator label="Working…" />
        <TkChatLaunchpad title="Start a conversation" description="Ask a question." meta={<span>Live data badge</span>}>
          <TkChatStarterGrid
            items={[
              { id: "restock", label: "Sales & restock check", prompt: "Analyze top SKUs." },
              { id: "reviews", label: "Bad-review triage", prompt: "Summarize reviews." },
            ]}
            onSelect={onSelect}
          />
        </TkChatLaunchpad>
      </>,
    );
    expect(screen.getByRole("status").textContent).toContain("Working…");
    expect(screen.getByRole("heading", { name: "Start a conversation" })).toBeTruthy();
    expect(screen.getByText("Live data badge")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Sales & restock check/ }));
    expect(onSelect).toHaveBeenCalledWith("Analyze top SKUs.");
  });
});
