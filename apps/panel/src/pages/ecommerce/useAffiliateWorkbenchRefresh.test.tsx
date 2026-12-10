import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { getHost } from "../../host/index.js";
import { useAffiliateWorkbenchRefresh } from "./useAffiliateWorkbenchRefresh.js";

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
