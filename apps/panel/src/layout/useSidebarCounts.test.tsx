// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SidebarFetchedCountKey } from "../lib/sidebar-counts.js";
import { useSidebarCounts } from "./useSidebarCounts.js";

const harness = vi.hoisted(() => ({
  subscribe: vi.fn(),
  refresh: vi.fn(),
  clear: vi.fn(),
  store: { sidebarCounts: {} as { refresh: unknown; clear: unknown } },
}));
harness.store.sidebarCounts = { refresh: harness.refresh, clear: harness.clear };

vi.mock("../host/index.js", () => ({
  getHost: () => ({ events: { subscribe: harness.subscribe } }),
}));

vi.mock("../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => harness.store,
}));

const ALL: SidebarFetchedCountKey[] = [
  "csConversations",
  "afterSales",
  "badReviews",
  "affiliateWorkbenchSamples",
  "affiliateWorkbenchMessages",
  "affiliateWorkbenchEscalations",
];

beforeEach(() => {
  vi.useFakeTimers();
  harness.subscribe.mockReset().mockReturnValue(() => {});
  harness.refresh.mockReset().mockResolvedValue([]);
  harness.clear.mockReset();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useSidebarCounts", () => {
  it("reads every wanted count once, in one batch, as soon as the viewer is known", () => {
    renderHook(() => useSidebarCounts(ALL, "u1"));
    expect(harness.refresh).toHaveBeenCalledTimes(1);
    expect(harness.refresh).toHaveBeenCalledWith(ALL);
  });

  it("reads nothing for a signed-out viewer or when no entry has a count", () => {
    renderHook(() => useSidebarCounts(ALL, null));
    renderHook(() => useSidebarCounts([], "u1"));
    act(() => void vi.advanceTimersByTime(10 * 60 * 1000));
    expect(harness.refresh).not.toHaveBeenCalled();
  });

  it("does not read again on host events, window focus, visibility or after time passes", () => {
    const { rerender } = renderHook(() => useSidebarCounts(ALL, "u1"));
    harness.refresh.mockClear();

    act(() => {
      window.dispatchEvent(new Event("focus"));
      document.dispatchEvent(new Event("visibilitychange"));
      void vi.advanceTimersByTime(60 * 60 * 1000);
    });
    rerender();
    expect(harness.refresh).not.toHaveBeenCalled();
    expect(harness.subscribe).not.toHaveBeenCalled();
  });

  it("does not read again when the same keys arrive as a new array", () => {
    const { rerender } = renderHook(({ keys }) => useSidebarCounts(keys, "u1"), {
      initialProps: { keys: [...ALL] },
    });
    rerender({ keys: [...ALL] });
    expect(harness.refresh).toHaveBeenCalledTimes(1);
  });

  it("reads again when the set of keys changes", () => {
    const { rerender } = renderHook(({ keys }) => useSidebarCounts(keys, "u1"), {
      initialProps: { keys: ["afterSales"] as SidebarFetchedCountKey[] },
    });
    rerender({ keys: ["afterSales", "badReviews"] });
    expect(harness.refresh).toHaveBeenCalledTimes(2);
    expect(harness.refresh).toHaveBeenLastCalledWith(["afterSales", "badReviews"]);
  });

  it("logs each source that failed, with its name and the error, and does not touch the others", async () => {
    const error = new Error("down");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    harness.refresh.mockResolvedValue([{ key: "afterSales", error }]);
    await act(async () => void renderHook(() => useSidebarCounts(ALL, "u1")));
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"afterSales"'), error);
  });

  it("clears what was read and reads again when the viewer changes", () => {
    const { rerender, unmount } = renderHook(({ userId }) => useSidebarCounts(ALL, userId), {
      initialProps: { userId: "u1" as string | null },
    });
    rerender({ userId: null });
    expect(harness.clear).toHaveBeenCalledTimes(1);
    rerender({ userId: "u2" });
    expect(harness.refresh).toHaveBeenCalledTimes(2);
    unmount();
    expect(harness.clear).toHaveBeenCalledTimes(3);
  });
});
