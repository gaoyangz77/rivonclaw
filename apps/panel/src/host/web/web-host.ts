import { CLOUD_REST_PREFIX } from "@rivonclaw/core/api-contract";
import { observable, runInAction } from "mobx";
import type { HostAdapter, HostCapability, HostEventName } from "../host-adapter.js";
import { compiledAgentCapabilities, loadAgentCapabilities } from "./web-agent-features.js";
import { apiUrl, apiWebSocketUrl, type PageLocation } from "./web-api-origin.js";
import { bootstrapEntities, type WebHostStore } from "./web-bootstrap.js";
import {
  DELETION_MUTATION_MAP,
  createGraphQLRequester,
  createWebGraphQLLink,
  type OperationResult,
} from "./web-graphql.js";
import { createWebSession, type WebSession } from "./web-session.js";
import { createWebSettings, type SettingsStorage } from "./web-settings.js";
import { createWebSubscriptions } from "./web-subscriptions.js";

const MODULE_ENROLLMENT_OPERATIONS = new Set(["EnrollModule", "UnenrollModule"]);
const SIGN_IN_PATH = "/account/login";
/**
 * Marks the Panel address the sign-in page returns to in the tab opened by `auth.signInAgain`.
 * The Panel that loads there has nothing to show: it closes its tab, and the tab the person was
 * working in picks the session up.
 */
export const SIGN_IN_AGAIN_PARAM = "signInAgain";
const GRAPHQL_PATH = "/api/graphql";

export interface WebHostOptions {
  store: WebHostStore;
  /** Put the stored preferences into the runtime status store. */
  applySettings: (all: Record<string, string>) => void;
  storage: SettingsStorage;
  /** Leave this document for `url` (a full page load; the access token is not carried over). */
  navigate: (url: string) => void;
  /** The Panel path the viewer is on, for the sign-in return path. */
  currentPath: () => string;
  /**
   * The browser side of signing in again while the Panel stays open (`auth.signInAgain`): `open`
   * shows a URL in another tab; in that tab, once it is back on a Panel address carrying
   * `SIGN_IN_AGAIN_PARAM`, `isHelperTab` is true and `finish` tells the tab that opened it and
   * shuts this one. `onFinished` is that telling, heard in the tab the person was working in.
   */
  signInTab: {
    open(url: string): void;
    isHelperTab(): boolean;
    finish(): void;
    onFinished(handler: () => void): void;
  };
  /**
   * The build has chat on the backend (`VITE_AGENT_CHAT`). The host has `backendChat` only for a
   * signed-in person the backend allows (`viewerAgentFeatures`): the chat page is served and
   * `agentChatEvents` is subscribed. Off by default, so a backend with chat disabled sees neither.
   */
  backendChat?: boolean;
  /** The backend serves this build id on the page's channel (see `panelReleaseAvailable`). */
  onPanelRelease: (releaseId: string) => void;
  /** The page the Panel runs on (default `window.location`); its host decides the release channel. */
  location?: Pick<PageLocation, "hostname">;
  /** The build has channels on the backend; the host has `backendChannels` per person, as for chat (`agentChannel*` GraphQL). */
  backendChannels?: boolean;
  /**
   * The build has scheduled tasks on the backend; the host has `backendScheduledTasks` per person,
   * as for chat. Off by default, so a backend with the feature disabled is never asked.
   */
  backendScheduledTasks?: boolean;
  graphqlUrl?: string;
  wsUrl?: string | (() => string);
  fetchImpl?: typeof fetch;
}

export interface WebHost extends HostAdapter {
  /**
   * Establish the session from the refresh cookie. False means signed out and
   * the viewer is already on their way to the sign-in page; do not render.
   * When true, the startup queries and subscriptions are running.
   */
  start(): Promise<boolean>;
  readonly session: WebSession;
}

export function signInUrl(returnPath: string): string {
  return `${SIGN_IN_PATH}?returnPath=${encodeURIComponent(returnPath)}`;
}

function withSignInAgainParam(path: string): string {
  return `${path}${path.includes("?") ? "&" : "?"}${SIGN_IN_AGAIN_PARAM}=1`;
}

/**
 * The host for the browser build (ADR-123 decision 2). There is no Desktop:
 * GraphQL goes straight to the backend with the browser session, this host
 * writes Panel's own entity store from the responses, and the discrete events
 * come from backend subscriptions.
 */
export function createWebHost(options: WebHostOptions): WebHost {
  const graphqlUrl = options.graphqlUrl ?? apiUrl(GRAPHQL_PATH);
  const session = createWebSession({ graphqlUrl, fetchImpl: options.fetchImpl });
  const request = createGraphQLRequester({ session, graphqlUrl, fetchImpl: options.fetchImpl });
  const fetchImpl = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));

  const handlers = new Map<HostEventName, Set<(payload: unknown) => void>>();
  let latestEntitySnapshot: { payload: unknown } | null = null;
  function emit(event: HostEventName, payload: unknown): void {
    if (event === "entity-snapshot") latestEntitySnapshot = { payload };
    for (const handler of Array.from(handlers.get(event) ?? [])) handler(payload);
  }

  /**
   * The backend features this person may use, on top of what the build compiled in. An observable
   * set, so everything that asks `hostSupports()` while rendering (an `observer`) follows a change
   * without a reload; empty until the backend answers, and again after sign-out.
   */
  const capabilities = observable.set<HostCapability>([], { deep: false });
  const compiledCapabilities = compiledAgentCapabilities(options);
  let agentFeaturesEpoch = 0;
  function setCapabilities(next: ReadonlySet<HostCapability>): void {
    runInAction(() => capabilities.replace([...next]));
  }
  /** Ask which backend features this person has. Never rejects: a failed answer leaves them all off. */
  async function loadAgentFeatures(): Promise<void> {
    const epoch = ++agentFeaturesEpoch;
    try {
      const allowed = await loadAgentCapabilities(request, compiledCapabilities);
      if (epoch === agentFeaturesEpoch) setCapabilities(allowed);
    } catch (error) {
      console.error("[web-host] could not load the backend agent features; they stay off", error);
      if (epoch === agentFeaturesEpoch) setCapabilities(new Set());
    }
  }
  function clearAgentFeatures(): void {
    agentFeaturesEpoch += 1;
    setCapabilities(new Set());
  }

  let signedIn = false;
  /** The account the Panel was started for; a later sign-in as another one loads the Panel again. */
  let accountId: string | null = null;
  /** The session ended while the Panel was open and no new one has been found yet. */
  const signInNeeded = observable.box(false);
  let agentFeatures: Promise<void> = Promise.resolve();
  let bootstrap: Promise<void> = Promise.resolve();

  const subscriptions = createWebSubscriptions({
    wsUrl: options.wsUrl ?? (() => apiWebSocketUrl(GRAPHQL_PATH)),
    session,
    store: options.store,
    request,
    emit,
    onPanelRelease: options.onPanelRelease,
    location: options.location,
    capabilities,
    onReconnected: () =>
      loadEntities().catch((error) => console.error("[web-host] reload after reconnect failed", error)),
  });

  function loadEntities(): Promise<void> {
    bootstrap = bootstrapEntities(options.store, request, agentFeatures, session.takeFreshUser()).then((ok) => {
      if (!ok) return;
      // Shop-scoped subscriptions depend on which shops the account has, the chat one on the features.
      subscriptions.start();
      emit("entity-snapshot", null);
    });
    return bootstrap;
  }

  function onResult({ operationName, variables, data }: OperationResult): void {
    options.store.ingestGraphQLResponse(data);
    const deleted = operationName ? DELETION_MUTATION_MAP[operationName] : undefined;
    if (deleted && typeof variables.id === "string") options.store.removeEntity(deleted, variables.id);
    if (operationName && MODULE_ENROLLMENT_OPERATIONS.has(operationName)) {
      loadEntities().catch((error) => console.error("[web-host] reload after enrollment failed", error));
    }
  }

  const settings = createWebSettings({
    storage: options.storage,
    onChange: options.applySettings,
  });

  // The session ended under an open Panel. Nothing on screen is thrown away: the Panel asks for a
  // new sign-in (`auth.signInAgain`) and carries on from where it was. The person's backend features
  // stay as they were, so no open page closes under them; requests fail until the new session.
  session.onExpired(() => {
    signedIn = false;
    subscriptions.stop();
    runInAction(() => signInNeeded.set(true));
  });

  session.onRestored(() => {
    if (session.user()?.userId !== accountId) {
      // Another account signed in: what is on screen belongs to the previous one.
      options.navigate(options.currentPath());
      return;
    }
    signedIn = true;
    runInAction(() => signInNeeded.set(false));
    agentFeatures = loadAgentFeatures();
    loadEntities().catch((error) => console.error("[web-host] reload after signing in again failed", error));
  });

  // The tab opened to sign in says when it is done; coming back to this tab is the other cue
  // (SessionExpiredDialog). Either way the session itself reports what it finds.
  options.signInTab.onFinished(() => {
    if (!signInNeeded.get()) return;
    session.refresh().catch((error) => console.error("[web-host] could not check for a new session", error));
  });

  const notSupported = (what: string) => () => {
    throw new Error(`${what} is not available in the browser`);
  };

  return {
    kind: "web",
    capabilities,
    stateFeed: "local",
    session,

    graphql: {
      createLink: () => createWebGraphQLLink({ session, graphqlUrl, onResult }),
    },

    cloud: {
      async fetch(path, init) {
        if (!path.startsWith(CLOUD_REST_PREFIX.pathPrefix)) {
          throw new Error(`Not a cloud REST path: ${path}`);
        }
        const target = apiUrl(`/api/${path.slice(CLOUD_REST_PREFIX.pathPrefix.length)}`);
        const send = async () => {
          const headers = new Headers(init?.headers);
          const token = await session.getAccessToken();
          if (token) headers.set("authorization", `Bearer ${token}`);
          return fetchImpl(target, { ...init, headers, credentials: "include" });
        };
        const response = await send();
        if (response.status !== 401) return response;
        return (await session.refresh()) ? send() : response;
      },
    },

    events: {
      subscribe(event, handler) {
        let set = handlers.get(event);
        if (!set) {
          set = new Set();
          handlers.set(event, set);
        }
        set.add(handler);
        if (event === "entity-snapshot" && latestEntitySnapshot) handler(latestEntitySnapshot.payload);
        return () => set.delete(handler);
      },
    },

    auth: {
      async getSession() {
        await bootstrap;
        return { authenticated: signedIn, tokenPresent: signedIn };
      },
      login: async () => notSupported("Signing in from the Panel")(),
      register: async () => notSupported("Registering from the Panel")(),
      async logout() {
        await session.signOut();
        signedIn = false;
        clearAgentFeatures();
        subscriptions.stop();
        options.store.clearCloudEntities();
        options.navigate(SIGN_IN_PATH);
      },
      // The Panel keeps the account's state when the session ends (`signInAgain`), so this never fires.
      onSessionExpired: () => () => {},
      signInAgain: {
        needed: () => signInNeeded.get(),
        open: () => options.signInTab.open(signInUrl(withSignInAgainParam(options.currentPath()))),
        // A session found again is reported by the session itself (`onRestored`), whoever asked.
        resume: async () => !signInNeeded.get() || session.refresh(),
      },
      switchToMember: async () => notSupported("Switching into a sub-account")(),
      returnToOwner: async () => notSupported("Returning to the main account")(),
      startSignIn: (returnPath) => options.navigate(signInUrl(returnPath)),
    },

    settings,

    async start() {
      options.applySettings(settings.load());
      if (!(await session.boot())) {
        options.navigate(signInUrl(options.currentPath()));
        return false;
      }
      signedIn = true;
      accountId = session.user()?.userId ?? null;
      // This tab was opened to sign in again: the tab the person was working in takes over.
      if (options.signInTab.isHelperTab()) options.signInTab.finish();
      agentFeatures = loadAgentFeatures();
      loadEntities().catch((error) => console.error("[web-host] startup queries failed", error));
      return true;
    },
  };
}
