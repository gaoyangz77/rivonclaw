// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HostEventName } from "../host/host-adapter.js";
import type { SidebarFetchedCountKey } from "../lib/sidebar-counts.js";
import { useSidebarCounts } from "./useSidebarCounts.js";

const harness = vi.hoisted(() => ({
  handlers: new Map<string, Array<(payload: unknown) => void>>(),
  unsubscribed: [] as string[],
  refresh: vi.fn(),
  clear: vi.fn(),
}));

vi.mock("../host/index.js", () => ({
  getHost: () => ({
    events: {
      subscribe: (event: HostEventName, handler: (payload: unknown) => void) => {
        harness.handlers.set(event, [...(harness.handlers.get(event) ?? []), handler]);
        return () => harness.unsubscribed.push(event);
      },
    },
  }),
}));

vi.mock("../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({ sidebarCounts: { refresh: harness.refresh, clear: harness.clear } }),
}));

const ALL: SidebarFetchedCountKey[] = [
  "csConversations",
  "afterSales",
  "badReviews",
  "affiliateWorkbenchSamples",
  "affiliateWorkbenchMessages",
  "affiliateWorkbenchEscalations",
];

function emit(event: HostEventName) {
  for (const handler of harness.handlers.get(event) ?? []) handler(null);
}

function setHidden(hidden: boolean) {
  Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
}

beforeEach(() => {
  vi.useFakeTimers();
  harness.handlers.clear();
  harness.unsubscribed.length = 0;
  harness.refresh.mockReset().mockResolvedValue([]);
  harness.clear.mockReset();
  setHidden(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  setHidden(false);
});

describe("useSidebarCounts", () => {
  it("reads every wanted count once for a signed-in viewer, in one batch", () => {
    renderHook(() => useSidebarCounts(ALL, "u1"));
    expect(harness.refresh).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(600));
    expect(harness.refresh).toHaveBeenCalledTimes(1);
    expect(harness.refresh).toHaveBeenCalledWith(ALL);
  });

  it("reads nothing for a signed-out viewer or when no entry has a count", () => {
    renderHook(() => useSidebarCounts(ALL, null));
    renderHook(() => useSidebarCounts([], "u1"));
    act(() => void vi.advanceTimersByTime(10 * 60 * 1000));
    expect(harness.refresh).not.toHaveBeenCalled();
  });

  it("re-reads only the count a host event concerns, debounced", () => {
    renderHook(() => useSidebarCounts(ALL, "u1"));
    act(() => void vi.advanceTimersByTime(600));
    harness.refresh.mockClear();

    act(() => {
      emit("affiliate-escalation-changed");
      emit("affiliate-escalation-changed");
      emit("cs-escalation-event");
    });
    expect(harness.refresh).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(600));
    expect(harness.refresh).toHaveBeenCalledTimes(1);
    expect(harness.refresh.mock.calls[0]![0].sort()).toEqual(["affiliateWorkbenchEscalations", "csConversations"]);
  });

  it("re-reads the samples and messages counts together when the workbench changes", () => {
    renderHook(() => useSidebarCounts(ALL, "u1"));
    act(() => void vi.advanceTimersByTime(600));
    harness.refresh.mockClear();

    act(() => emit("affiliate-workbench-changed"));
    act(() => void vi.advanceTimersByTime(600));
    expect(harness.refresh.mock.calls[0]![0].sort()).toEqual([
      "affiliateWorkbenchMessages",
      "affiliateWorkbenchSamples",
    ]);
  });

  it("does not subscribe for counts the viewer does not have", () => {
    renderHook(() => useSidebarCounts(["afterSales"], "u1"));
    expect(harness.handlers.has("cs-conversation-changed")).toBe(false);
    expect(harness.handlers.has("affiliate-workbench-changed")).toBe(false);
  });

  it("reads the counts without events on a slow timer, and everything when the window returns", () => {
    renderHook(() => useSidebarCounts(ALL, "u1"));
    act(() => void vi.advanceTimersByTime(600));
    harness.refresh.mockClear();

    act(() => void vi.advanceTimersByTime(5 * 60 * 1000));
    act(() => void vi.advanceTimersByTime(600));
    expect(harness.refresh).toHaveBeenCalledTimes(1);
    expect(harness.refresh.mock.calls[0]![0].sort()).toEqual(["afterSales", "badReviews"]);

    harness.refresh.mockClear();
    act(() => void window.dispatchEvent(new Event("focus")));
    act(() => void vi.advanceTimersByTime(600));
    expect(harness.refresh).toHaveBeenCalledWith(ALL);
  });

  it("does not read while the window is out of view", () => {
    renderHook(() => useSidebarCounts(ALL, "u1"));
    act(() => void vi.advanceTimersByTime(600));
    harness.refresh.mockClear();

    setHidden(true);
    act(() => {
      emit("cs-conversation-changed");
      void vi.advanceTimersByTime(5 * 60 * 1000 + 600);
    });
    expect(harness.refresh).not.toHaveBeenCalled();
  });

  it("logs each source that failed, with its name and the error, and does not touch the others", async () => {
    const error = new Error("down");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    harness.refresh.mockResolvedValue([{ key: "afterSales", error }]);
    renderHook(() => useSidebarCounts(ALL, "u1"));
    await act(async () => void vi.advanceTimersByTime(600));
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"afterSales"'), error);
  });

  it("clears what was read when the viewer changes, and stops listening on unmount", () => {
    const { rerender, unmount } = renderHook(({ userId }) => useSidebarCounts(ALL, userId), {
      initialProps: { userId: "u1" as string | null },
    });
    rerender({ userId: null });
    expect(harness.clear).toHaveBeenCalledTimes(1);
    rerender({ userId: "u2" });
    unmount();
    expect(harness.clear).toHaveBeenCalledTimes(3);
    expect(harness.unsubscribed.length).toBeGreaterThan(0);
  });
});
