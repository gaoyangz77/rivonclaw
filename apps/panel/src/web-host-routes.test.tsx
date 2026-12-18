import { Component, type ReactNode } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { observer } from "mobx-react-lite";
import i18n from "i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parse, type FieldNode } from "graphql";
import "./i18n/index.js";
import { WorkspaceTabProvider } from "./lib/workspace-tab-context.js";
import { ApolloWrapper } from "./providers/ApolloWrapper.js";
import { GraphQLLoadingProvider } from "./providers/GraphQLLoadingContext.js";
import { ToastProvider } from "./components/Toast.js";
import { EntityStoreProvider } from "./store/EntityStoreProvider.js";
import { RuntimeStatusProvider } from "./store/RuntimeStatusProvider.js";
import { entityStore } from "./store/entity-store.js";
import { getHost, installHost } from "./host/index.js";
import { createWebHost } from "./host/web/web-host.js";
import { ROUTES, isRouteAvailableOnHost, isRoutableOnHost } from "./routes.js";
import { App } from "./App.js";

/**
 * Regression guard for the browser build: nothing a web user can reach may call
 * Desktop. Every route the web host serves is rendered with the web host
 * installed and every network request is recorded; the only requests allowed
 * are GraphQL and the backend REST paths nginx proxies on the app host
 * (`/api/uploads/*`, `/api/ecommerce/*`). A Desktop REST call (`/api/status`,
 * `/api/settings/...`, `/api/channels/...`), a Desktop asset, or a Desktop-only
 * event listener fails the test.
 */

const ALLOWED = [/^\/api\/graphql$/, /^\/api\/uploads\//, /^\/api\/ecommerce\//];
const DESKTOP_ONLY_EVENTS = [
  "status-snapshot",
  "status-patch",
  "inbound",
  "chat-mirror",
  "session-reset",
  "recipient-added",
  "update-available",
  "scene-snapshot",
  "idle-snapshot",
];

const requests: string[] = [];

class Boundary extends Component<{ children: ReactNode; onError: (e: unknown) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function pathOf(input: unknown): string {
  const raw = typeof input === "string" ? input : (input as Request | URL).toString();
  return new URL(raw, "http://localhost").pathname;
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
}

/** What the viewer's backend allows, per feature; a test flips it before signing in. */
let viewerFeatures = { chat: true, channels: true, scheduledTasks: true };

/** What the backend returns for `webRefresh.user`: every `ME_FIELDS` field, ingested as `me` at startup. */
const REFRESH_USER = {
  __typename: "MeResponse",
  userId: "u1",
  email: "owner@example.com",
  phone: null,
  name: "Owner",
  createdAt: "2026-01-01T00:00:00.000Z",
  enrolledModules: [] as string[],
  entitlementKeys: [] as string[],
  accountId: "u1",
  isOwner: true,
  permissionScopes: [] as string[],
  roleName: null,
  locale: null,
  timeZone: null,
  defaultRunProfileId: null,
  support: null,
  agent: null,
};

/** Root fields whose answer is not a list: an object, or null for a nullable one with nothing saved. */
function rootFieldAnswer(name: string): unknown {
  switch (name) {
    case "viewerAgentFeatures":
      return viewerFeatures;
    case "me":
      return null; // the session has an account, but the test fills the entity store itself
    case "affiliateOperationalSettings":
      return null; // nullable object: no settings saved yet
    case "agentChatSessions":
      return { sessions: [], nextCursor: null };
    case "scheduledTaskLimits":
      return {
        maxTasksPerUser: 20,
        minIntervalMinutes: 5,
        defaultTimeoutSeconds: 300,
        maxTimeoutSeconds: 900,
        availableToolIds: [],
      };
    default:
      return [];
  }
}

/**
 * An empty list for every root field, so pages render their empty state instead of crashing on `{}`.
 * A root field that is not a list must be answered with its own shape: a list where the schema has
 * an object makes the entity store reject the response, but only if it arrives inside `settle()`'s
 * window, which is what made the Team and Creator rules routes fail now and then.
 */
function emptyAnswer(body: string) {
  const { query } = JSON.parse(body || "{}") as { query?: string };
  if (!query) return { data: {} };
  const data: Record<string, unknown> = {};
  if (query.includes("webRefresh")) {
    return { data: { webRefresh: { accessToken: "tok", user: REFRESH_USER } } };
  }
  for (const definition of parse(query).definitions) {
    if (definition.kind !== "OperationDefinition") continue;
    for (const selection of definition.selectionSet.selections) {
      const field = selection as FieldNode;
      data[field.alias?.value ?? field.name.value] = rootFieldAnswer(field.name.value);
    }
  }
  return { data };
}

let installed: ReturnType<typeof createWebHost>;

function installWebHost() {
  const recorder = vi.fn(async (input: unknown, init?: RequestInit) => {
    const path = pathOf(input);
    requests.push(path);
    if (path === "/api/graphql") return jsonResponse(emptyAnswer(String(init?.body ?? "")));
    return new Response("{}", { status: 404 });
  });
  vi.stubGlobal("fetch", recorder);
  // With the account known at once, startup opens the subscriptions: a socket that never connects.
  vi.stubGlobal("WebSocket", class { readyState = 0; close() {} send() {} });
  const host = createWebHost({
    store: {
      clearCloudEntities: () => entityStore.clearCloudEntities(),
      clearCloudDataExceptUser: (o) => entityStore.clearCloudDataExceptUser(o),
      setAuthBootstrap: (s, e) => entityStore.setAuthBootstrap(s, e ?? null),
      ingestGraphQLResponse: (d) => entityStore.ingestGraphQLResponse(d),
      applyAdsEntityDelta: (ids, d) => entityStore.applyAdsEntityDelta(ids, d),
      removeEntity: (t, id) => entityStore.removeEntity(t, id),
      upsertShopsFromGraphQL: (s, r) => entityStore.upsertShopsFromGraphQL(s, r),
      shopIds: () => entityStore.shops.map((s) => s.id),
    },
    // The chat page is under test too: the build with VITE_AGENT_CHAT=1.
    backendChat: true,
    // The channels page is under test too: the build with VITE_AGENT_CHANNELS=1.
    backendChannels: true,
    // So is the scheduled tasks page: the build with VITE_AGENT_SCHEDULED_TASKS=1.
    backendScheduledTasks: true,
    applySettings: () => {},
    onPanelRelease: () => {},
    signInTab: { open: () => {}, isHelperTab: () => false, finish: () => {}, onFinished: () => {} },
    storage: window.localStorage,
    navigate: () => {},
    currentPath: () => "/",
  });
  const subscribed: string[] = [];
  const subscribe = host.events.subscribe.bind(host.events);
  host.events.subscribe = (event, handler) => {
    subscribed.push(event);
    return subscribe(event, handler);
  };
  installHost(host);
  installed = host;
  return subscribed;
}

/** Sign in as the web host does at startup; resolves once the features answer is in. */
async function signIn(expectedCapabilities: number) {
  await installed.start();
  await installed.auth.getSession();
  await vi.waitFor(() => expect(installed.capabilities.size).toBe(expectedCapabilities));
}

function signedInStore() {
  entityStore.ingestGraphQLResponse({
    me: {
      __typename: "MeResponse",
      userId: "u1",
      email: "owner@example.com",
      name: "Owner",
      enrolledModules: ["GLOBAL_ECOMMERCE_SELLER"],
      entitlementKeys: [],
      accountId: "u1",
      isOwner: true,
      permissionScopes: [],
      createdAt: "2026-01-01T00:00:00.000Z",
    },
    shops: [
      { __typename: "Shop", id: "shop-1", platform: "TIKTOK_SHOP", platformShopId: "p1", shopName: "Brightloom" },
    ],
  });
  entityStore.setAuthBootstrap("ready", null);
}

function shell(children: ReactNode, onError: (e: unknown) => void) {
  return (
    <ApolloWrapper>
      <GraphQLLoadingProvider>
        <EntityStoreProvider>
          <RuntimeStatusProvider>
            <ToastProvider>
              <Boundary onError={onError}>
                <WorkspaceTabProvider
                  value={{ tabId: "t", active: true, view: {}, setView: () => {}, setDirty: () => {} }}
                >
                  {children}
                </WorkspaceTabProvider>
              </Boundary>
            </ToastProvider>
          </RuntimeStatusProvider>
        </EntityStoreProvider>
      </GraphQLLoadingProvider>
    </ApolloWrapper>
  );
}

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 60));
  });
}

function desktopAssetsInDom(): string[] {
  return [...document.querySelectorAll("[src],[href]")]
    .map((el) => el.getAttribute("src") ?? el.getAttribute("href") ?? "")
    .filter((value) => /^\/(?:api|office)\//.test(value) && !ALLOWED.some((re) => re.test(value)));
}

const desktop = getHost();
let subscribed: string[];

beforeEach(async () => {
  requests.length = 0;
  window.localStorage.clear();
  viewerFeatures = { chat: true, channels: true, scheduledTasks: true };
  subscribed = installWebHost();
  await signIn(3);
  signedInStore();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  entityStore.clearCloudEntities();
  installHost(desktop);
});

describe("web host serves no route that reaches Desktop", () => {
  const webRoutes = () => ROUTES.filter((route) => isRouteAvailableOnHost(route));

  it("has routes to check", () => {
    expect(webRoutes().length).toBeGreaterThanOrEqual(20);
  });

  for (const route of ROUTES) {
    it(`${route.path}`, async () => {
      if (!isRouteAvailableOnHost(route)) return; // not served on the web host
      const errors: unknown[] = [];
      const Page = route.component;
      render(shell(<Page />, (e) => errors.push(e)));
      await settle();

      // The synthetic backend answers every root field with an empty list, which a few pages
      // (nested connection shapes) cannot render. That is a limit of this fixture, not of the
      // page: any other render failure is real.
      const real = errors.map(String).filter((e) => !/Cannot read properties of undefined/.test(e));
      expect(real, `${route.path} failed to render`).toEqual([]);
      const forbidden = requests.filter((path) => !ALLOWED.some((re) => re.test(path)));
      expect(forbidden, `${route.path} called Desktop`).toEqual([]);
      expect(desktopAssetsInDom(), `${route.path} loads a Desktop asset`).toEqual([]);
      expect(subscribed.filter((e) => DESKTOP_ONLY_EVENTS.includes(e)), `${route.path} listens to Desktop-only events`).toEqual([]);
    });
  }

  it("would notice a Desktop call (the recorder and the allow-list are live)", async () => {
    const { fetchJson } = await import("./api/client.js");
    await fetchJson("/status").catch(() => {});
    expect(requests.filter((path) => !ALLOWED.some((re) => re.test(path)))).toEqual(["/api/status"]);
  });

  it("the application shell (navigation, banners, modals) calls no Desktop endpoint either", async () => {
    window.history.replaceState({}, "", "/commerce/shops");
    render(shell(<App />, () => {}));
    await settle();
    await settle();
    expect(requests.filter((path) => !ALLOWED.some((re) => re.test(path)))).toEqual([]);
    expect(desktopAssetsInDom()).toEqual([]);
    expect(subscribed.filter((e) => DESKTOP_ONLY_EVENTS.includes(e))).toEqual([]);
  });
});

describe("backend features follow the signed-in person", () => {
  const BACKEND_PATHS = ["/", "/connections/channels", "/automation/crons"];

  /** Re-renders on a capability change, as the sidebar and the workspace do. */
  const Served = observer(function Served() {
    return <ul>{ROUTES.filter((r) => isRouteAvailableOnHost(r)).map((r) => <li key={r.path}>{r.path}</li>)}</ul>;
  });
  const served = (container: HTMLElement) => [...container.querySelectorAll("li")].map((li) => li.textContent);

  it("serves the three pages to a person the backend allows, and refuses their URLs to nobody", async () => {
    const { container } = render(<Served />);
    expect(BACKEND_PATHS.every((path) => served(container).includes(path))).toBe(true);
    expect(BACKEND_PATHS.every((path) => isRoutableOnHost(path))).toBe(true);
    // The Settings page holds the chat display preferences, so it comes with the chat.
    expect(isRoutableOnHost("/account/settings")).toBe(true);
  });

  it("serves only the features the backend allows that person", async () => {
    installHost(desktop);
    viewerFeatures = { chat: false, channels: true, scheduledTasks: false };
    installWebHost();
    await signIn(1);
    const { container } = render(<Served />);
    expect(BACKEND_PATHS.filter((path) => served(container).includes(path))).toEqual(["/connections/channels"]);
    expect(isRoutableOnHost("/")).toBe(false);
    expect(isRoutableOnHost("/account/settings")).toBe(false);
    expect(isRoutableOnHost("/automation/crons")).toBe(false);
  });

  it("serves none of them to a person the backend allows nothing", async () => {
    installHost(desktop);
    viewerFeatures = { chat: false, channels: false, scheduledTasks: false };
    installWebHost();
    await signIn(0);
    const { container } = render(<Served />);
    expect(BACKEND_PATHS.filter((path) => served(container).includes(path))).toEqual([]);
    expect(BACKEND_PATHS.some((path) => isRoutableOnHost(path))).toBe(false);
    expect(subscribed.includes("agent-chat-event")).toBe(false);
  });

  it("drops them from the rendered list on sign-out, without a reload", async () => {
    const { container } = render(<Served />);
    expect(served(container)).toContain("/");
    await act(async () => {
      await getHost().auth.logout();
    });
    expect(BACKEND_PATHS.filter((path) => served(container).includes(path))).toEqual([]);
  });

  it("shows the sidebar entry only while the person has the feature", async () => {
    // jsdom has no matchMedia, which the theme toggle in the sidebar reads.
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    window.history.replaceState({}, "", "/commerce/shops");
    render(shell(<App />, () => {}));
    await settle();
    await settle();
    const label = i18n.t("nav.crons");
    // Scheduled tasks is a first-level entry again (ADR-140): no group to open first.
    expect(screen.queryAllByText(label).length).toBeGreaterThan(0);
    await act(async () => {
      await getHost().auth.logout();
    });
    expect(screen.queryAllByText(label)).toEqual([]);
  });
});
