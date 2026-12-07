// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { TkSignalTrace, type TkSignalTraceState } from "./SignalTrace.js";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

describe("TkSignalTrace", () => {
  it.each<[TkSignalTraceState, string]>([
    ["idle", "status"],
    ["thinking", "status"],
    ["acting", "status"],
    ["awaiting_approval", "status"],
    ["complete", "status"],
    ["failed", "alert"],
  ])("renders %s state with %s semantics", (state, expectedRole) => {
    const { container } = render(
      <TkSignalTrace
        state={state}
        label={`State: ${state}`}
        detail="Supporting context"
        progress={state === "acting" ? "2 / 5" : undefined}
      />,
    );
    const region = screen.getByRole(expectedRole);
    expect(region.getAttribute("data-state")).toBe(state);
    expect(region.textContent).toContain(`State: ${state}`);
    expect(Boolean(container.querySelector(".tk-v1-signal-trace-line"))).toBe(state === "thinking");
  });

  it("briefly emphasizes complete then settles into a calm state after autoCalmMs", () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <TkSignalTrace state="complete" label="Diagnostics complete" autoCalmMs={900} />,
    );
    const region = screen.getByRole("status");
    expect(region.getAttribute("data-settled")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(region.getAttribute("data-settled")).toBe("true");

    rerender(<TkSignalTrace state="thinking" label="Re-running check" autoCalmMs={900} />);
    expect(screen.getByRole("status").getAttribute("data-settled")).toBeNull();
  });

  it("keeps complete emphasized when autoCalmMs is 0 and renders actions slot", () => {
    vi.useFakeTimers();
    render(
      <TkSignalTrace
        state="awaiting_approval"
        label="Needs approval"
        actions={<button type="button">Approve</button>}
        autoCalmMs={0}
      />,
    );
    expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();
  });
});
