import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { getHost } from "../../host/index.js";
import { AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS, useAffiliateWorkbenchRefresh } from "./useAffiliateWorkbenchRefresh.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("coalesces UI refreshes, filters the modal relationship, and cancels on unmount", () => {
  vi.useFakeTimers();
  let receive: (payload: unknown) => void = () => {};
  const unsubscribe = vi.fn();
  vi.spyOn(getHost().events, "subscribe").mockImplementation((event, handler) => {
    if (event === "affiliate-workbench-changed") {
      receive = handler;
      return unsubscribe;
    }
    return vi.fn();
  });
  const refresh = vi.fn();
  const { unmount } = renderHook(() => useAffiliateWorkbenchRefresh(refresh, "creator-one"));
  act(() => {
    receive({ creatorRelationshipId: "creator-two" });
    vi.advanceTimersByTime(250);
  });
  expect(refresh).not.toHaveBeenCalled();
  act(() => {
    receive({ creatorRelationshipId: "creator-one" });
    receive({ creatorRelationshipId: "creator-one" });
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
  act(() => receive({ creatorRelationshipId: "creator-one" }));
  unmount();
  act(() => vi.advanceTimersByTime(250));
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

it("refreshes the workbench for any relationship without a modal scope", () => {
  vi.useFakeTimers();
  let receive: (payload: unknown) => void = () => {};
  vi.spyOn(getHost().events, "subscribe").mockImplementation((_event, handler) => {
    receive = handler;
    return vi.fn();
  });
  const refresh = vi.fn();
  renderHook(() => useAffiliateWorkbenchRefresh(refresh));
  act(() => {
    receive({ creatorRelationshipId: "public-creator" });
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("defers hidden-window refresh until the page is visible again", () => {
  vi.useFakeTimers();
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
  let receive: (payload: unknown) => void = () => {};
  vi.spyOn(getHost().events, "subscribe").mockImplementation((_event, handler) => {
    receive = handler;
    return vi.fn();
  });
  const refresh = vi.fn();
  renderHook(() => useAffiliateWorkbenchRefresh(refresh));
  act(() => {
    receive({ creatorRelationshipId: "public-creator" });
    vi.advanceTimersByTime(1000);
  });
  expect(refresh).not.toHaveBeenCalled();
  hidden.mockReturnValue(false);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("reconciles on visibility, focus and SSE reconnect even if a proposal event was missed", () => {
  vi.useFakeTimers();
  const handlers = new Map<string, (payload: unknown) => void>();
  vi.spyOn(getHost().events, "subscribe").mockImplementation((event, handler) => {
    handlers.set(event, handler);
    return vi.fn();
  });
  const refresh = vi.fn();
  renderHook(() => useAffiliateWorkbenchRefresh(refresh, "creator-one"));
  act(() => {
    handlers.get("entity-snapshot")?.({});
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("focus"));
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(2);
});


it("uses the latest tab callback, does not resubscribe, and reads nothing for the replayed snapshot", () => {
  vi.useFakeTimers();
  let receiveSnapshot: (payload: unknown) => void = () => {};
  const subscribe = vi.spyOn(getHost().events, "subscribe").mockImplementation((event, handler) => {
    if (event === "entity-snapshot") {
      receiveSnapshot = handler;
      handler({}); // The actual event bus replays its latest snapshot to new subscribers.
    }
    return vi.fn();
  });
  const firstTab = vi.fn();
  const nextTab = vi.fn();
  const { rerender } = renderHook(({ refresh }) => useAffiliateWorkbenchRefresh(refresh, "creator-one"), {
    initialProps: { refresh: firstTab },
  });
  // The replay on subscribing is what the tab has just read: no second read of it.
  act(() => vi.advanceTimersByTime(250));
  expect(firstTab).not.toHaveBeenCalled();
  const subscriptions = subscribe.mock.calls.length;
  rerender({ refresh: nextTab });
  act(() => vi.advanceTimersByTime(250));
  expect(subscribe).toHaveBeenCalledTimes(subscriptions);
  expect(nextTab).not.toHaveBeenCalled();
  act(() => {
    receiveSnapshot({});
    vi.advanceTimersByTime(250);
  });
  expect(nextTab).toHaveBeenCalledTimes(1);
  expect(firstTab).not.toHaveBeenCalled();
});

function captureHandlers() {
  const handlers = new Map<string, (payload: unknown) => void>();
  vi.spyOn(getHost().events, "subscribe").mockImplementation((event, handler) => {
    handlers.set(event, handler);
    return vi.fn();
  });
  return handlers;
}

it("subscribes only to the requested sources and filters work items by relationship", () => {
  vi.useFakeTimers();
  const handlers = captureHandlers();
  const refresh = vi.fn();
  renderHook(() => useAffiliateWorkbenchRefresh(refresh, "creator-one", { sources: ["proposal", "workItem"] }));
  expect([...handlers.keys()].sort()).toEqual([
    "affiliate-action-proposal-changed",
    "affiliate-work-item-changed",
    "entity-snapshot",
  ]);
  act(() => {
    handlers.get("affiliate-work-item-changed")?.({ workItem: { creatorRelationshipId: "creator-two" } });
    vi.advanceTimersByTime(250);
  });
  expect(refresh).not.toHaveBeenCalled();
  act(() => {
    handlers.get("affiliate-work-item-changed")?.({ workItem: { creatorRelationshipId: "creator-one" } });
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("does not react to focus or visibility when refreshOnFocus is false, but still to reconnects", () => {
  vi.useFakeTimers();
  const handlers = captureHandlers();
  const refresh = vi.fn();
  renderHook(() => useAffiliateWorkbenchRefresh(refresh, null, { refreshOnFocus: false }));
  act(() => {
    window.dispatchEvent(new Event("focus"));
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(1000);
  });
  expect(refresh).not.toHaveBeenCalled();
  act(() => {
    handlers.get("entity-snapshot")?.({});
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("collapses a burst into one leading fire and one trailing fire at the minimum interval", () => {
  vi.useFakeTimers();
  const handlers = captureHandlers();
  const refresh = vi.fn();
  renderHook(() =>
    useAffiliateWorkbenchRefresh(refresh, null, {
      minIntervalMs: AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS,
    }),
  );
  const push = () => handlers.get("affiliate-workbench-changed")?.({});
  act(() => {
    push();
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 10; i += 1) {
    act(() => {
      push();
      vi.advanceTimersByTime(1000);
    });
  }
  // 250 ms + 10 s elapsed since the first fire: still inside the interval.
  expect(refresh).toHaveBeenCalledTimes(1);
  act(() => vi.advanceTimersByTime(AFFILIATE_LIST_PUSH_REFRESH_MIN_INTERVAL_MS - 10_000));
  expect(refresh).toHaveBeenCalledTimes(2);
  act(() => vi.advanceTimersByTime(60_000));
  expect(refresh).toHaveBeenCalledTimes(2);
  // After a quiet period the next trigger fires after the usual coalesce.
  act(() => {
    push();
    vi.advanceTimersByTime(250);
  });
  expect(refresh).toHaveBeenCalledTimes(3);
});

it("cancels a pending trailing fire on unmount", () => {
  vi.useFakeTimers();
  const handlers = captureHandlers();
  const refresh = vi.fn();
  const { unmount } = renderHook(() =>
    useAffiliateWorkbenchRefresh(refresh, null, { minIntervalMs: 15_000 }),
  );
  act(() => {
    handlers.get("affiliate-workbench-changed")?.({});
    vi.advanceTimersByTime(250);
    handlers.get("affiliate-workbench-changed")?.({});
  });
  unmount();
  act(() => vi.advanceTimersByTime(30_000));
  expect(refresh).toHaveBeenCalledTimes(1);
});
