import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { INIT_ME_QUERY } from "@rivonclaw/core";
import { SIGN_IN_AGAIN_PARAM, createWebHost, signInUrl, type WebHostOptions } from "./web-host.js";

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const ME = { userId: "u1", email: "a@b.c", enrolledModules: [] as string[] };
const refreshOk = () => respond({ data: { webRefresh: { accessToken: "tok", user: ME } } });
const isMeQuery = (query: string) => query === INIT_ME_QUERY;
const refreshDenied = () => respond({ errors: [{ message: "Browser session not found" }], data: null });

function setup(fetchImpl: typeof fetch, overrides: Partial<WebHostOptions> = {}) {
  const store = {
    clearCloudEntities: vi.fn(),
    clearCloudDataExceptUser: vi.fn(),
    setAuthBootstrap: vi.fn(),
    ingestGraphQLResponse: vi.fn(),
    applyAdsEntityDelta: vi.fn(),
    removeEntity: vi.fn(),
    upsertShopsFromGraphQL: vi.fn(),
    shopIds: () => [],
  };
  const storage = new Map<string, string>();
  const navigate = vi.fn();
  const applySettings = vi.fn();
  const signInTab = {
    open: vi.fn(),
    isHelperTab: vi.fn(() => false),
    finish: vi.fn(),
    onFinished: vi.fn<(handler: () => void) => void>(),
  };
  const host = createWebHost({
    store,
    applySettings,
    onPanelRelease: vi.fn(),
    storage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => void storage.set(k, v) },
    navigate,
    currentPath: () => "/commerce/shops?x=1",
    signInTab,
    fetchImpl,
    wsUrl: "ws://unused",
    ...overrides,
  });
  return { host, store, navigate, applySettings, storage, signInTab };
}

/** A socket that never connects: with the account known at once, startup now opens the subscriptions. */
class IdleSocket {
  readyState = 0;
  close(): void {}
  send(): void {}
}
beforeAll(() => void vi.stubGlobal("WebSocket", IdleSocket));
afterAll(() => void vi.unstubAllGlobals());

describe("web host", () => {
  it("is the web host with no capability at all by default, and a local state feed", () => {
    const { host } = setup(vi.fn());
    expect(host.kind).toBe("web");
    expect(host.capabilities.size).toBe(0);
    expect(host.stateFeed).toBe("local");
  });

  it("has no backend capability before sign-in, even when the build compiled the features in", () => {
    const { host } = setup(vi.fn(), { backendChat: true, backendChannels: true, backendScheduledTasks: true });
    expect([...host.capabilities]).toEqual([]);
  });

  it("sends a signed-out viewer to the account page, returning to where they were", async () => {
    const { host, navigate } = setup(vi.fn().mockResolvedValue(refreshDenied()));
    await expect(host.start()).resolves.toBe(false);
    expect(navigate).toHaveBeenCalledWith("/account/login?returnPath=%2Fcommerce%2Fshops%3Fx%3D1");
    expect(signInUrl("/a b")).toBe("/account/login?returnPath=%2Fa%20b");
  });

  it("starts with a session: loads the stored preferences, then the entities in the background", async () => {
    const queries: string[] = [];
    const fetchImpl = vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
      const query = JSON.parse(String(init.body)).query as string;
      queries.push(query);
      if (query.includes("webRefresh")) return refreshOk();
      return respond({ data: {} });
    });
    const { host, store, applySettings } = setup(fetchImpl);

    await expect(host.start()).resolves.toBe(true);
    expect(applySettings).toHaveBeenCalledWith({});
    await expect(host.auth.getSession()).resolves.toMatchObject({ authenticated: true });
    // The account came with the session refresh: it is ingested without a `me` query.
    expect(store.ingestGraphQLResponse).toHaveBeenCalledWith({ me: ME });
    expect(queries.some(isMeQuery)).toBe(false);
  });

  it("announces 'entities reloaded' once the startup queries have populated the store", async () => {
    const fetchImpl = vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
      const query = JSON.parse(String(init.body)).query as string;
      if (query.includes("webRefresh")) return refreshOk();
      return respond({ data: {} });
    });
    const { host, store } = setup(fetchImpl);
    const snapshots = vi.fn();
    host.events.subscribe("entity-snapshot", snapshots);
    await host.start();
    await host.auth.getSession();
    expect(store.ingestGraphQLResponse).toHaveBeenCalledWith({ me: ME });
    expect(snapshots).toHaveBeenCalledWith(null);
    // A late subscriber still hears about the load that already happened.
    const late = vi.fn();
    host.events.subscribe("entity-snapshot", late);
    expect(late).toHaveBeenCalledWith(null);
  });

  it("maps cloud REST paths onto the backend and authenticates them, refreshing once on 401", async () => {
    const calls: Array<{ url: string; authorization: string | null }> = [];
    let uploads = 0;
    const fetchImpl = vi.fn().mockImplementation(async (url: string, init: RequestInit) => {
      if (url === "/api/graphql") return refreshOk();
      uploads += 1;
      calls.push({ url, authorization: new Headers(init.headers).get("authorization") });
      return uploads === 1 ? new Response("", { status: 401 }) : new Response("ok");
    });
    const { host } = setup(fetchImpl);
    // Install a session first.
    await host.session.boot();

    const response = await host.cloud.fetch("/api/cloud/uploads/images", { method: "POST" });

    expect(await response.text()).toBe("ok");
    expect(calls.map((c) => c.url)).toEqual(["/api/uploads/images", "/api/uploads/images"]);
    expect(calls.every((c) => c.authorization === "Bearer tok")).toBe(true);
    await expect(host.cloud.fetch("/api/other", {})).rejects.toThrow(/Not a cloud REST path/);
  });

  it("starts sign-in by leaving for the account page, and refuses in-Panel credential flows", async () => {
    const { host, navigate } = setup(vi.fn());
    host.auth.startSignIn("/commerce/ads");
    expect(navigate).toHaveBeenCalledWith("/account/login?returnPath=%2Fcommerce%2Fads");
    await expect(host.auth.login({ email: "a", password: "b" })).rejects.toThrow(/not available in the browser/);
    await expect(host.auth.switchToMember("m")).rejects.toThrow(/not available in the browser/);
  });

  it("signs out: revokes the session, empties the store and leaves for the account page", async () => {
    const fetchImpl = vi.fn().mockImplementation(async (_u: string, init: RequestInit) => {
      const query = JSON.parse(String(init.body)).query as string;
      return query.includes("webLogout") ? respond({ data: { webLogout: true } }) : refreshOk();
    });
    const { host, store, navigate } = setup(fetchImpl);
    await host.session.boot();
    await host.auth.logout();
    expect(store.clearCloudEntities).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith("/account/login");
    expect(host.session.peekAccessToken()).toBeNull();
  });

  describe("when a later refresh finds the session gone", () => {
    /** A host started with a session; `answers` are what the backend says to the refreshes after it. */
    async function startedHost(answers: Array<() => Response>, overrides: Partial<WebHostOptions> = {}) {
      const queue = [...answers];
      const fetchImpl = vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
        const query = JSON.parse(String(init.body)).query as string;
        if (query.includes("viewerAgentFeatures")) {
          return respond({ data: { viewerAgentFeatures: { chat: true, channels: false, scheduledTasks: false } } });
        }
        if (!query.includes("webRefresh")) return respond({ data: {} });
        return (queue.shift() ?? refreshDenied)();
      });
      const context = setup(fetchImpl, overrides);
      queue.unshift(refreshOk);
      await context.host.start();
      await context.host.auth.getSession();
      return context;
    }

    it("stays on the page and asks to sign in again, keeping the person's backend features", async () => {
      const { host, navigate } = await startedHost([refreshDenied], { backendChat: true });
      await vi.waitFor(() => expect([...host.capabilities]).toEqual(["backendChat"]));
      const featuresBefore = [...host.capabilities];
      const expired = vi.fn();
      host.auth.onSessionExpired(expired);
      expect(host.auth.signInAgain!.needed()).toBe(false);

      await host.session.refresh();

      expect(host.auth.signInAgain!.needed()).toBe(true);
      // Nothing leaves the page and nothing tells the Panel to drop the account's state.
      expect(navigate).not.toHaveBeenCalled();
      expect(expired).not.toHaveBeenCalled();
      expect([...host.capabilities]).toEqual(featuresBefore);
      await expect(host.auth.getSession()).resolves.toMatchObject({ authenticated: false });
    });

    it("opens sign-in in another tab, returning to a Panel address that marks the helper tab", async () => {
      const { host, signInTab, navigate } = await startedHost([refreshDenied]);
      await host.session.refresh();
      host.auth.signInAgain!.open();
      expect(signInTab.open).toHaveBeenCalledWith(
        `/account/login?returnPath=${encodeURIComponent(`/commerce/shops?x=1&${SIGN_IN_AGAIN_PARAM}=1`)}`,
      );
      expect(navigate).not.toHaveBeenCalled();
    });

    it("carries on once the same account has signed in again", async () => {
      const { host, navigate, store } = await startedHost([refreshDenied, refreshDenied, refreshOk]);
      await host.session.refresh();
      await expect(host.auth.signInAgain!.resume()).resolves.toBe(false);
      expect(host.auth.signInAgain!.needed()).toBe(true);

      store.setAuthBootstrap.mockClear();
      await expect(host.auth.signInAgain!.resume()).resolves.toBe(true);
      expect(host.auth.signInAgain!.needed()).toBe(false);
      await expect(host.auth.getSession()).resolves.toMatchObject({ authenticated: true });
      // The entities are loaded again, as after a reconnect.
      expect(store.setAuthBootstrap).toHaveBeenCalledWith("loading", null);
      expect(navigate).not.toHaveBeenCalled();
    });

    it("notices a sign-in it did not ask about (a request's own refresh found the session)", async () => {
      const { host } = await startedHost([refreshDenied, refreshOk]);
      await host.session.refresh();
      expect(host.auth.signInAgain!.needed()).toBe(true);
      await host.session.refresh();
      expect(host.auth.signInAgain!.needed()).toBe(false);
    });

    it("picks the session up as soon as the tab opened to sign in says it is done", async () => {
      const { host, signInTab } = await startedHost([refreshDenied, refreshOk]);
      const finished = signInTab.onFinished.mock.calls[0]![0];
      // Nothing to pick up while the Panel is signed in: no request is made.
      finished();
      expect(host.auth.signInAgain!.needed()).toBe(false);

      await host.session.refresh();
      expect(host.auth.signInAgain!.needed()).toBe(true);
      finished();
      await vi.waitFor(() => expect(host.auth.signInAgain!.needed()).toBe(false));
    });

    it("loads the Panel again when another account signed in", async () => {
      const otherAccount = () =>
        respond({ data: { webRefresh: { accessToken: "tok", user: { userId: "u2", email: "x@y.z" } } } });
      const { host, navigate } = await startedHost([refreshDenied, otherAccount]);
      await host.session.refresh();
      await host.auth.signInAgain!.resume();
      expect(navigate).toHaveBeenCalledWith("/commerce/shops?x=1");
      // What is on screen belongs to the previous account: the dialog stays until the page is replaced.
      expect(host.auth.signInAgain!.needed()).toBe(true);
    });
  });

  it("tells the tab that opened it and closes, when it is the tab opened to sign in again", async () => {
    const fetchImpl = vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
      const query = JSON.parse(String(init.body)).query as string;
      return query.includes("webRefresh") ? refreshOk() : respond({ data: {} });
    });
    const helper = setup(fetchImpl);
    helper.signInTab.isHelperTab.mockReturnValue(true);
    await helper.host.start();
    expect(helper.signInTab.finish).toHaveBeenCalledOnce();

    const ordinary = setup(fetchImpl);
    await ordinary.host.start();
    expect(ordinary.signInTab.finish).not.toHaveBeenCalled();
  });

  it("keeps preferences in browser storage and applies them to the runtime status store", async () => {
    const { host, applySettings, storage } = setup(vi.fn());
    await host.settings.update({ privacy_mode: "true" });
    await host.settings.update({ panel_theme: "dark" });
    expect(applySettings).toHaveBeenLastCalledWith({ privacy_mode: "true", panel_theme: "dark" });
    await expect(host.settings.getAll()).resolves.toEqual({ privacy_mode: "true", panel_theme: "dark" });
    expect(storage.size).toBe(1);

    const workspace = { tabs: [], activeTabId: "t" } as never;
    await host.settings.saveWorkspace("u1", workspace);
    await expect(host.settings.getWorkspace("u1")).resolves.toEqual(workspace);
    await expect(host.settings.getWorkspace("someone-else")).resolves.toBeNull();
  });
});

describe("web host backend features per person", () => {
  const ALL_BUILD = { backendChat: true, backendChannels: true, backendScheduledTasks: true };

  function backend(features: () => Response | Promise<Response>) {
    const queries: string[] = [];
    const fetchImpl = vi.fn().mockImplementation(async (_url: string, init: RequestInit) => {
      const query = JSON.parse(String(init.body)).query as string;
      queries.push(query);
      if (query.includes("webRefresh")) return refreshOk();
      if (query.includes("viewerAgentFeatures")) return features();
      return respond({ data: {} });
    });
    return { fetchImpl, queries };
  }
  const answer = (chat: boolean, channels: boolean, scheduledTasks: boolean) =>
    respond({ data: { viewerAgentFeatures: { chat, channels, scheduledTasks } } });
  const names = (host: { capabilities: ReadonlySet<string> }) => [...host.capabilities].sort();

  it("has none until the backend answers, then exactly what it allows", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { fetchImpl } = backend(async () => {
      await gate;
      return answer(true, false, true);
    });
    const { host } = setup(fetchImpl as never, ALL_BUILD);
    await host.start();
    expect(names(host)).toEqual([]);
    release();
    await vi.waitFor(() => expect(names(host)).toEqual(["backendChat", "backendScheduledTasks"]));
  });

  it("never turns on a feature the build compiled out, whatever the backend says", async () => {
    const { fetchImpl } = backend(() => answer(true, true, true));
    const { host } = setup(fetchImpl as never, { backendChannels: true });
    await host.start();
    await vi.waitFor(() => expect(names(host)).toEqual(["backendChannels"]));
  });

  it("does not ask the backend at all when the build compiled none in", async () => {
    const { fetchImpl, queries } = backend(() => answer(true, true, true));
    const { host } = setup(fetchImpl as never);
    await host.start();
    await host.auth.getSession();
    expect(queries.some((q) => q.includes("viewerAgentFeatures"))).toBe(false);
    expect(names(host)).toEqual([]);
  });

  it("keeps everything off and says so when the query fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { fetchImpl } = backend(() => respond({ errors: [{ message: "boom" }], data: null }));
    const { host } = setup(fetchImpl as never, ALL_BUILD);
    await host.start();
    await vi.waitFor(() =>
      expect(error).toHaveBeenCalledWith(expect.stringContaining("backend agent features"), expect.any(Error)),
    );
    expect(names(host)).toEqual([]);
    error.mockRestore();
  });

  it("turns everything off again on sign-out, and a late answer cannot turn it back on", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { fetchImpl } = backend(async () => {
      await gate;
      return answer(true, true, true);
    });
    const { host, navigate } = setup(fetchImpl as never, ALL_BUILD);
    await host.start();
    await host.auth.logout();
    release();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(names(host)).toEqual([]);
    expect(navigate).toHaveBeenCalledWith("/account/login");

    const second = backend(() => answer(true, true, true));
    const { host: other } = setup(second.fetchImpl as never, ALL_BUILD);
    await other.start();
    await vi.waitFor(() => expect(names(other)).toHaveLength(3));
    await other.auth.logout();
    expect(names(other)).toEqual([]);
  });

  it("is observable: a reaction on the capability set runs when the answer arrives", async () => {
    const { autorun } = await import("mobx");
    const { fetchImpl } = backend(() => answer(true, false, false));
    const { host } = setup(fetchImpl as never, ALL_BUILD);
    const seen: boolean[] = [];
    const stop = autorun(() => seen.push(host.capabilities.has("backendChat")));
    await host.start();
    await vi.waitFor(() => expect(seen).toEqual([false, true]));
    stop();
  });
});
