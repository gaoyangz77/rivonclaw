import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { getHost, installHost } from "../host/index.js";
import type { HostAdapter, HostCapability } from "../host/index.js";
import { activeWorkspaceTab } from "../lib/workspace-tabs.js";
import { useWorkspaceTabs } from "./useWorkspaceTabs.js";

const mocks = vi.hoisted(() => ({
  fetchWorkspace: vi.fn(),
  saveWorkspace: vi.fn(),
  clearStore: vi.fn(),
}));

vi.mock("../api/workspace.js", () => ({
  fetchWorkspace: mocks.fetchWorkspace,
  saveWorkspace: mocks.saveWorkspace,
}));
vi.mock("../api/apollo-client.js", () => ({
  getClient: () => ({ clearStore: mocks.clearStore }),
}));

describe("useWorkspaceTabs", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/account/settings");
    mocks.fetchWorkspace.mockReset().mockResolvedValue(null);
    mocks.saveWorkspace.mockReset().mockResolvedValue(undefined);
    mocks.clearStore.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("keeps an authorized route after account change when tabs are disabled", async () => {
    const { result, rerender } = renderHook(
      ({ userId }) => useWorkspaceTabs({
        userId,
        isOwner: true,
        scopeSignature: "",
        bootstrapReady: true,
        tabsEnabled: false,
      }),
      { initialProps: { userId: null as string | null } },
    );
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.workspace.tabs[0]?.path).toBe("/account/settings");

    rerender({ userId: "user-1" });
    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current.workspace.tabs[0]?.path).toBe("/account/settings");
    expect(mocks.fetchWorkspace).not.toHaveBeenCalled();
    expect(mocks.clearStore).toHaveBeenCalledOnce();
  });

  it("keeps loaded tabs ready during a same-account auth refresh", async () => {
    const { result, rerender } = renderHook(
      ({ bootstrapReady }) => useWorkspaceTabs({
        userId: "user-1",
        isOwner: true,
        scopeSignature: "",
        bootstrapReady,
        tabsEnabled: true,
      }),
      { initialProps: { bootstrapReady: true } },
    );
    await waitFor(() => expect(result.current.ready).toBe(true));
    const activeTabId = result.current.workspace.activeTabId;

    rerender({ bootstrapReady: false });
    expect(result.current.ready).toBe(true);
    expect(result.current.workspace.activeTabId).toBe(activeTabId);
    expect(mocks.fetchWorkspace).toHaveBeenCalledOnce();
  });

  it("opens a usable in-memory workspace if workspace restoration fails", async () => {
    mocks.fetchWorkspace.mockRejectedValueOnce(new Error("unavailable"));
    // The chat page belongs to hosts that run the backend chat.
    const previousHost = getHost();
    installHost({ ...previousHost, capabilities: new Set<HostCapability>(["backendChat"]) } as HostAdapter);
    try {
      const { result } = renderHook(() => useWorkspaceTabs({
        userId: "user-1",
        isOwner: true,
        scopeSignature: "",
        bootstrapReady: true,
        tabsEnabled: true,
      }));
      await waitFor(() => expect(result.current.ready).toBe(true));
      expect(result.current.loadError?.message).toBe("unavailable");
      // An owner's fallback tab is the owner landing page, chat (resolveLandingPath with isOwner).
      expect(result.current.workspace.tabs[0]?.path).toBe("/");
      expect(mocks.saveWorkspace).not.toHaveBeenCalled();
    } finally {
      installHost(previousHost);
    }
  });

  describe("browser history", () => {
    const EXPERIMENTS = "/commerce/customer-service/experiments";

    async function openTabs(canLeavePage?: () => boolean) {
      const pushState = vi.spyOn(window.history, "pushState");
      const hook = renderHook(() =>
        useWorkspaceTabs({
          userId: "user-1",
          isOwner: true,
          scopeSignature: "",
          bootstrapReady: true,
          tabsEnabled: true,
          canLeavePage,
        }),
      );
      await waitFor(() => expect(hook.result.current.ready).toBe(true));
      const activePath = () => activeWorkspaceTab(hook.result.current.workspace).path;
      const address = () => `${window.location.pathname}${window.location.search}`;
      /** What the browser does on Back or Forward: the address changes first, then `popstate`. */
      const browserGoesTo = (url: string) =>
        act(() => {
          window.history.replaceState(null, "", url);
          window.dispatchEvent(new PopStateEvent("popstate"));
        });
      return { ...hook, pushState, activePath, address, browserGoesTo };
    }

    afterEach(() => vi.restoreAllMocks());

    it("adds an entry for each page shown, but not for the first address or a change of view", async () => {
      const { result, pushState, address } = await openTabs();
      // The address the Panel was opened at is the entry the browser already has.
      expect(address()).toBe("/account/settings");
      expect(pushState).not.toHaveBeenCalled();

      act(() => expect(result.current.openRoute("/account/billing")).toBe("opened"));
      await waitFor(() => expect(address()).toBe("/account/billing"));
      expect(pushState).toHaveBeenCalledTimes(1);

      act(() => expect(result.current.openRoute(EXPERIMENTS)).toBe("opened"));
      await waitFor(() => expect(address()).toBe(EXPERIMENTS));
      expect(pushState).toHaveBeenCalledTimes(2);

      // Another view of the same page rewrites its entry: Back still leaves the page.
      act(() => result.current.setTabView(result.current.workspace.activeTabId, { view: "library" }));
      await waitFor(() => expect(address()).toBe(`${EXPERIMENTS}?view=library`));
      expect(pushState).toHaveBeenCalledTimes(2);
    });

    it("shows the page the browser went back to, with its view, without adding an entry", async () => {
      const { result, pushState, activePath, address, browserGoesTo } = await openTabs();
      act(() => void result.current.openRoute("/account/billing"));
      await waitFor(() => expect(address()).toBe("/account/billing"));
      pushState.mockClear();

      browserGoesTo("/account/settings");
      await waitFor(() => expect(activePath()).toBe("/account/settings"));

      // A page that has no open tab any more is opened again, in the view its address names.
      browserGoesTo(`${EXPERIMENTS}?view=library&notMine=1`);
      await waitFor(() => expect(activePath()).toBe(EXPERIMENTS));
      expect(activeWorkspaceTab(result.current.workspace).view).toEqual({ view: "library" });
      expect(pushState).not.toHaveBeenCalled();
    });

    it("stays on the page when it may not be left, and puts its address back", async () => {
      let mayLeave = true;
      const { result, activePath, address, browserGoesTo } = await openTabs(() => mayLeave);
      act(() => void result.current.openRoute("/account/billing"));
      await waitFor(() => expect(address()).toBe("/account/billing"));

      mayLeave = false; // a dialog is open on the page
      browserGoesTo("/account/settings");
      expect(activePath()).toBe("/account/billing");
      expect(address()).toBe("/account/billing");

      mayLeave = true;
      browserGoesTo("/account/settings");
      await waitFor(() => expect(activePath()).toBe("/account/settings"));
    });
  });
});
