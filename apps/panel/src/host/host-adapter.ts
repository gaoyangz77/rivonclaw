import type { ApolloLink } from "@apollo/client";
import type { WorkspaceDescriptor } from "@rivonclaw/core/api-contract";

/**
 * Host adapter (ADR-123 decision 2).
 *
 * The same Panel build runs inside Desktop and in the browser. The host
 * adapter is the only place that knows which one it is: Panel code reaches
 * GraphQL transport, the real-time stream, auth state and host capabilities
 * through this interface and nowhere else.
 *
 * What stays outside the adapter on purpose:
 * - The entity store (MST) is the single source of truth for business state,
 *   including the current user. The host fills it through the event stream
 *   (`entity-snapshot` / `entity-patch`); it does not own a second copy.
 * - Desktop-only REST (`fetchJson` against `API[...]`) stays in `api/` and
 *   store models. Those modules are gated by a {@link HostCapability}, not
 *   abstracted: a host that lacks the capability never mounts them.
 */

export type HostKind = "desktop" | "web";

/**
 * What a host can do beyond the shared backend features. Routes declare the
 * ones they need (`RouteEntry.requires`); components may check them with
 * `hostSupports()`.
 */
export const HOST_CAPABILITIES = [
  /** Chat through the local OpenClaw gateway (WebSocket, chat sessions, agent settings). */
  "localGateway",
  /** Local messaging channels, pairing and allowlists. */
  "channels",
  /** Scheduled tasks managed by the local OpenClaw cron. */
  "localCron",
  /** Local file system access: file dialog, workspace and state directories, open-folder. */
  "localFiles",
  /** Speech-to-text and extras credentials stored on the machine. */
  "stt",
  /** Doctor diagnostics and log upload. */
  "doctor",
  /** Skills installed into the local OpenClaw state directory. */
  "localSkills",
  /** Desktop application updates and changelog. */
  "desktopUpdates",
  /** Desktop-held app settings (runtime status store, auto-launch, telemetry opt-out, onboarding). */
  "desktopSettings",
  /** Local LLM key usage reported by Desktop's key store. */
  "localLlmUsage",
  /** Sign-in flows that go through Desktop: captcha, Google, browser hand-off. */
  "desktopAuthFlows",
  /** Desktop's CS bridge: starting an AI conversation, reporting escalation results, CS telemetry. */
  "csBridge",
  /** Affiliate outreach accounts (WhatsApp, email) that are paired and held on this machine. */
  "outreachAccounts",
  /** Desktop's media cache, which resolves remote media to local files. */
  "mediaCache",
  /** The pixel office overlay and screensaver, fed by Desktop's scene stream. */
  "office",
  /** Desktop closeout (ADR-134): the blocking "Migrate to the web version" step and deprecated-mode banner. */
  "desktopCloseout",
  /**
   * Chat that runs on the backend agent runner (`agentChat*` GraphQL, ADR-123 phase 4). The web host
   * has it; Desktop keeps the local OpenClaw chat until its relay lands (phase 3).
   */
  "backendChat",
  /**
   * Feishu apps and WeChat bots that run on the backend (`agentChannel*` GraphQL, ADR-123 decisions
   * 12 and 13). Only the web host has it; Desktop manages its local gateway's channels (`channels`).
   */
  "backendChannels",
  /**
   * Scheduled tasks that run on the backend (`scheduledTask*` GraphQL, ADR-123 decision 11). The web
   * host has it when its build turns it on; Desktop keeps the local OpenClaw cron (`localCron`).
   */
  "backendScheduledTasks",
] as const;

/** Capabilities the Desktop host does not provide yet; everything else in {@link HOST_CAPABILITIES} it does. */
export const DESKTOP_MISSING_CAPABILITIES: readonly HostCapability[] = ["backendChat", "backendChannels", "backendScheduledTasks"];

export type HostCapability = (typeof HOST_CAPABILITIES)[number];

/**
 * Discrete events both hosts must be able to emit. The Desktop host forwards
 * them from `/api/events`; the web host derives them from backend GraphQL
 * subscriptions.
 */
export const HOST_SHARED_EVENTS = [
  "entity-snapshot",
  "entity-patch",
  "shop-updated",
  "oauth-complete",
  "ads-oauth-complete",
  "cs-conversation-changed",
  "cs-escalation-event",
  "affiliate-workbench-changed",
  "affiliate-work-item-changed",
  "affiliate-escalation-changed",
  "affiliate-action-proposal-changed",
  "affiliate-outreach-account-connected",
  /** One event of a backend chat run (`agentChatEvents`); the payload is a `GQL.AgentChatEvent`. */
  "agent-chat-event",
] as const;

/** Events that only exist while Desktop runs; a host without Desktop never emits them. */
export const HOST_DESKTOP_ONLY_EVENTS = [
  "status-snapshot",
  "status-patch",
  "inbound",
  "chat-mirror",
  "session-reset",
  "recipient-added",
  "update-available",
  "scene-snapshot",
  "idle-snapshot",
] as const;

export type HostEventName =
  | (typeof HOST_SHARED_EVENTS)[number]
  | (typeof HOST_DESKTOP_ONLY_EVENTS)[number];

export interface HostEvents {
  /**
   * Subscribe to a host event. Returns an unsubscribe function.
   *
   * Snapshot events (`*-snapshot`) are replayed to a late subscriber with the
   * latest payload, so subscribing after connect still self-heals. Payloads
   * arrive as parsed `unknown`; callers narrow them.
   *
   * An event the host never emits is still subscribable and simply silent.
   */
  subscribe(event: HostEventName, handler: (payload: unknown) => void): () => void;
}

export interface HostGraphQL {
  /**
   * The terminating Apollo link that carries GraphQL operations to the
   * backend. Desktop: HTTP to Desktop's proxy, which injects the JWT and
   * ingests the response. Web: HTTP/WebSocket straight to the backend.
   * Panel composes its own error/refresh links in front of it.
   */
  createLink(): ApolloLink;
}

export interface HostCloud {
  /**
   * `fetch` for backend REST endpoints (uploads, attachments, manual replies).
   * `path` is a `CLOUD_REST[...]` contract path (`/api/cloud/...`); the host
   * maps it to wherever the backend lives and adds credentials. Returns the
   * raw Response: status handling stays with the caller.
   */
  fetch(path: string, init?: RequestInit): Promise<Response>;
}

export interface HostSettings {
  /** Panel/app preferences by storage key (`privacy_mode`, `panel_theme`, ...). */
  getAll(): Promise<Record<string, string>>;
  /** Persist preferences. The host is responsible for the runtime status store reflecting them. */
  update(entries: Record<string, string>): Promise<void>;
  /** The open-tabs workspace stored for an account (`null` = guest), if any. */
  getWorkspace(userId: string | null): Promise<WorkspaceDescriptor | null>;
  saveWorkspace(userId: string | null, workspace: WorkspaceDescriptor): Promise<void>;
}

export interface HostAuthSession {
  authenticated: boolean;
  /** A token exists but may not be validated yet. */
  tokenPresent?: boolean;
  /** Desktop only: this build can switch into a sub-account. */
  memberLoginAvailable?: boolean;
  /** Set while the owner is acting as a sub-account. */
  accountSwitch?: { ownerLabel: string; memberLabel: string } | null;
}

export interface HostLoginInput {
  email: string;
  password: string;
  captchaToken?: string;
  captchaAnswer?: string;
}

export interface HostRegisterInput extends HostLoginInput {
  name?: string | null;
  inviteCode?: string | null;
}

/**
 * Signing in again without leaving the page. A host that has it keeps the Panel exactly as it is
 * when the session ends (open pages, unsaved input) and takes the new sign-in from another tab.
 */
export interface HostSignInAgain {
  /** True from the moment the session is found gone until there is one again. Observable. */
  needed(): boolean;
  /** Show the sign-in page in another tab; this one stays as it is. */
  open(): void;
  /**
   * Look for a session again. True when there is one: the Panel carries on (or, when another
   * account signed in, loads again as that account).
   */
  resume(): Promise<boolean>;
}

export interface HostAuth {
  /** Whether the host holds a session. The user entity itself arrives through the entity store. */
  getSession(): Promise<HostAuthSession>;
  login(input: HostLoginInput): Promise<void>;
  register(input: HostRegisterInput): Promise<void>;
  /** Ends the session on the host. The caller clears Panel-side state. */
  logout(): Promise<void>;
  /**
   * Fires when any host request learns the session is no longer valid and the Panel has to drop
   * the account's state. A host with `signInAgain` never fires it: there the state stays.
   */
  onSessionExpired(handler: () => void): () => void;
  /** Present on a host that can take a new sign-in while the Panel stays open (web). */
  readonly signInAgain?: HostSignInAgain;
  /** Act as a sub-account, then reload into it. */
  switchToMember(memberId: string): Promise<void>;
  /** Leave a sub-account, then reload into the owner. */
  returnToOwner(): Promise<void>;
  /**
   * Begin interactive sign-in for a Panel path. Desktop opens its sign-in
   * modal; the web host leaves for the account page and comes back to the path.
   */
  startSignIn(returnPath: string): void;
}

export interface HostAdapter {
  readonly kind: HostKind;
  readonly capabilities: ReadonlySet<HostCapability>;
  readonly graphql: HostGraphQL;
  readonly cloud: HostCloud;
  readonly events: HostEvents;
  readonly auth: HostAuth;
  readonly settings: HostSettings;
  /**
   * Who writes the entity and runtime-status stores.
   * - `stream`: the host sends snapshots and patches over `events` and the
   *   stores apply them (Desktop).
   * - `local`: the host writes the stores itself from GraphQL responses and
   *   subscriptions (web); `entity-patch`, `status-snapshot` and `status-patch`
   *   are never emitted, and `entity-snapshot` only signals "entities reloaded".
   */
  readonly stateFeed: "stream" | "local";
}
