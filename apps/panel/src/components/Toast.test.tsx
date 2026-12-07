// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ToastProvider, useToast } from "./Toast.js";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

function TriggerHarness({ onUndo }: { onUndo?: () => void }) {
  const { showToast } = useToast();
  return (
    <div>
      <button type="button" onClick={() => showToast("Saved changes")}>
        Legacy success
      </button>
      <button type="button" onClick={() => showToast("Network failed", "error")}>
        Legacy error
      </button>
      <button
        type="button"
        onClick={() =>
          showToast("AI customer service enabled", {
            type: "ai",
            description: "Now watching buyer inquiries 24/7.",
            action: onUndo ? { label: "Undo", onClick: onUndo } : undefined,
            durationMs: 4000,
          })
        }
      >
        Rich ai toast
      </button>
      <button
        type="button"
        onClick={() => {
          showToast("First");
          showToast("Second");
          showToast("Third");
          showToast("Fourth");
        }}
      >
        Burst four
      </button>
    </div>
  );
}

describe("ToastProvider and TkToast v2", () => {
  it("stays backward-compatible with showToast(message, type) and assigns alert role to errors", () => {
    render(
      <ToastProvider>
        <TriggerHarness />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Legacy success" }));
    expect(screen.getByRole("status").textContent).toContain("Saved changes");

    fireEvent.click(screen.getByRole("button", { name: "Legacy error" }));
    expect(screen.getByRole("alert").textContent).toContain("Network failed");
  });

  it("supports description, ai tone, action callback and dismisses on action click", () => {
    const onUndo = vi.fn();
    render(
      <ToastProvider>
        <TriggerHarness onUndo={onUndo} />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Rich ai toast" }));
    const toast = screen.getByRole("status");
    expect(toast.getAttribute("data-tone")).toBe("ai");
    expect(toast.textContent).toContain("Now watching buyer inquiries 24/7.");

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("AI customer service enabled")).toBeNull();
  });

  it("pauses countdown while hovered and resumes for the remaining duration", () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <TriggerHarness />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Rich ai toast" }));
    const toast = screen.getByRole("status");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText("AI customer service enabled")).toBeTruthy();

    fireEvent.mouseEnter(toast);
    expect(toast.getAttribute("data-paused")).toBe("true");
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText("AI customer service enabled")).toBeTruthy();

    fireEvent.mouseLeave(toast);
    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(screen.getByText("AI customer service enabled")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(2);
    });
    expect(screen.queryByText("AI customer service enabled")).toBeNull();
  });

  it("caps the stack at three visible toasts", () => {
    render(
      <ToastProvider>
        <TriggerHarness />
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Burst four" }));
    expect(screen.queryByText("First")).toBeNull();
    expect(screen.getByText("Second")).toBeTruthy();
    expect(screen.getByText("Third")).toBeTruthy();
    expect(screen.getByText("Fourth")).toBeTruthy();
    expect(screen.getAllByRole("status")).toHaveLength(3);
  });
});
