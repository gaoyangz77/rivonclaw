/**
 * Tool Session Context (ADR-032)
 *
 * Session metadata injected by the owning bridge when an agent run is created.
 * Tools read locked parameters from here instead of accepting routing identity
 * from model input.
 *
 * Injection mechanism:
 * - CS bridge registers context via gateway method (keyed by sessionKey)
 * - before_tool_call hook returns { params: { ...params, __csSession } }
 *   to inject context into tool args (OpenClaw tool.execute does NOT
 *   receive a ctx object — only toolCallId, params, signal, onUpdate)
 * - Tools call resolveSessionContext(args) to read from args.__csSession
 */

export interface CSSessionContext {
  readonly kind?: "CUSTOMER_SERVICE";
  // ── Security context (tool-layer enforcement) ──
  shopId: string;
  conversationId: string;
  /** Platform buyer user ID (resolved from conversation details). Used by tools and order queries. */
  buyerUserId: string;
  /** IM user ID from the webhook. Preserved for CS messaging context. */
  imUserId?: string;
  // ── Informational context (prompt-layer hints, NOT tool locks) ──
  /** Most recent order ID for this buyer, if any. */
  orderId?: string | null;
  /** All recent orders for this buyer. undefined = not fetched, [] = no orders. */
  recentOrders?: Array<{ orderId: string; createTime: number }>;
}

export interface AffiliateSessionContext {
  readonly kind: "AFFILIATE";
  /** Device/Provider routing context only; never business product provenance. */
  readonly routingShopId?: string;
  readonly creatorRelationshipId: string;
  /** Frozen exact Product/Shop pairs from this run's canonical Agenda. */
  readonly frozenAgendaProductShopPairsJson?: string;
  /** Canonical backend AffiliateCreatorIdentity id for this Relationship. */
  readonly creatorId?: string;
  /** TikTok creator_open_id matched to this Relationship. */
  readonly creatorOpenId?: string;
  /** TikTok username matched to this Relationship; informational run context. */
  readonly creatorUsername?: string;
  readonly runId?: string;
}

/**
 * An Affiliate run that is identifying an unknown sender (未知发信人).
 *
 * A sibling of `AffiliateSessionContext` rather than a loosening of it. The
 * whole point of identification (识别) is that we do not yet know which 达人
 * wrote to us, so there is no `creatorRelationshipId` to carry — and making
 * that field optional on the existing context would push the uncertainty onto
 * every consumer that today relies on it being present. The subject of this
 * run is the unknown-inbound row itself.
 */
export interface AffiliateIdentificationSessionContext {
  readonly kind: "AFFILIATE_IDENTIFICATION";
  /** Device/Provider routing context only; never business product provenance. */
  readonly routingShopId?: string;
  /** The `AffiliateUnknownInboundContact` this run is about. */
  readonly unknownInboundContactId: string;
  /**
   * The handled cursor this run was dispatched from — everything at or below
   * it has already been shown to a completed run.
   *
   * Carried on the session rather than left to the model for the same reason
   * `unknownInboundContactId` is: a run must not be able to choose what it is
   * held to have covered. Both cursors are context-bound on all three terminal
   * tools, so they are stripped from the Agent-facing schema and injected from
   * here when one of them is called.
   */
  readonly baseInboundSequence: number;
  /** The end of this run's frozen span; the handled cursor advances to it on a terminal outcome. */
  readonly targetInboundSequence: number;
  readonly runId?: string;
}

export type ToolSessionContext =
  | CSSessionContext
  | AffiliateSessionContext
  | AffiliateIdentificationSessionContext;

// ── Session store ──────────────────────────────────────────────────
//
// The store lives in Gateway process memory and is the only place a run's
// trusted context exists. Desktop registers a session once and then skips
// unchanged re-registration, so an entry this store drops while Desktop still
// believes it is registered leaves every later tool call in that conversation
// without context. Eviction is therefore by idleness, and the two lifetimes are
// tied together:
//
// - an entry is refreshed whenever it is registered or read by a tool call;
// - it is evicted only after TOOL_SESSION_IDLE_TTL_MS without either;
// - Desktop re-registers any session whose last registration is older than
//   TOOL_SESSION_REGISTRATION_REFRESH_MS, which is shorter than the idle TTL.
//
// So whenever Desktop skips a registration, the entry was refreshed less than
// one refresh interval ago and is still present. The store stays bounded by the
// sessions used within the idle TTL rather than by the Gateway's uptime.

/** Entries neither registered nor read for this long are evicted. */
export const TOOL_SESSION_IDLE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Owners re-register a session whose last registration is older than this,
 * even when its context is unchanged. Must stay below the idle TTL.
 */
export const TOOL_SESSION_REGISTRATION_REFRESH_MS = 24 * 60 * 60 * 1000;

/** Lazy idle sweep triggers when the store exceeds this size. */
const SESSION_CLEANUP_THRESHOLD = 100;

interface StoredSession {
  context: ToolSessionContext;
  lastUsedAt: number;
}

const sessionStore = new Map<string, StoredSession>();

/** Calls waiting for a session key to be (re-)registered. */
const registrationWaiters = new Map<string, Set<() => void>>();

export function registerCSSession(sessionKey: string, context: CSSessionContext): void {
  registerToolSession(sessionKey, context);
}

export function registerToolSession(sessionKey: string, context: ToolSessionContext): void {
  const now = Date.now();
  sessionStore.set(sessionKey, { context, lastUsedAt: now });

  if (sessionStore.size > SESSION_CLEANUP_THRESHOLD) {
    for (const [key, entry] of sessionStore) {
      if (now - entry.lastUsedAt > TOOL_SESSION_IDLE_TTL_MS) sessionStore.delete(key);
    }
  }

  const waiters = registrationWaiters.get(sessionKey);
  if (waiters) {
    registrationWaiters.delete(sessionKey);
    for (const resolve of waiters) resolve();
  }
}

/**
 * Resolve `true` once `sessionKey` is registered, or `false` after
 * `timeoutMs`. Resolves immediately when the session is already present.
 */
export function waitForToolSessionRegistration(
  sessionKey: string,
  timeoutMs: number,
): Promise<boolean> {
  if (sessionStore.has(sessionKey)) return Promise.resolve(true);
  return new Promise((resolve) => {
    let waiters = registrationWaiters.get(sessionKey);
    if (!waiters) {
      waiters = new Set();
      registrationWaiters.set(sessionKey, waiters);
    }
    const onRegistered = () => {
      clearTimeout(timer);
      resolve(true);
    };
    const timer = setTimeout(() => {
      const current = registrationWaiters.get(sessionKey);
      current?.delete(onRegistered);
      if (current?.size === 0) registrationWaiters.delete(sessionKey);
      resolve(false);
    }, timeoutMs);
    waiters.add(onRegistered);
  });
}

// ── Customer-service session keys ──────────────────────────────────

/**
 * Every customer-service run uses a session key of the form
 * `agent:customer-service:cs:<platform>:<shopId>:<conversationId>`; Desktop's
 * `buildCustomerServiceSessionKey` produces it and its test pins the two
 * together. A run on such a key is a CS run and must carry CS context.
 */
const CUSTOMER_SERVICE_SESSION_KEY_PREFIX = "agent:customer-service:cs:";

export function isCustomerServiceSessionKey(sessionKey: string | undefined): boolean {
  return Boolean(sessionKey?.startsWith(CUSTOMER_SERVICE_SESSION_KEY_PREFIX));
}

/**
 * Error code a CS tool call is blocked with when its trusted session context
 * is absent and could not be restored. Distinct from any backend or tool error
 * so the failure can be counted and never mistaken for missing business data.
 */
export const CS_SESSION_CONTEXT_MISSING_CODE = "CS_SESSION_CONTEXT_MISSING";

/**
 * Gateway event the CS plugin broadcasts when a CS tool call finds no context,
 * asking the owner (Desktop) to re-register that session key.
 */
export const CS_SESSION_CONTEXT_MISSING_EVENT = "plugin.rivonclaw.cs-session-context-missing";

export interface CSSessionContextMissingEvent {
  sessionKey: string;
  runId?: string;
  toolName?: string;
}

export function unregisterCSSession(sessionKey: string): void {
  unregisterToolSession(sessionKey);
}

export function unregisterToolSession(sessionKey: string): void {
  sessionStore.delete(sessionKey);
}

/** Hidden key used to pass session context through tool params. */
const CS_SESSION_KEY = "__csSession";
const TOOL_SESSION_KEY = "__toolSession";

/**
 * Look up session context for a sessionKey and return modified params
 * with the context injected. Called by before_tool_call hook.
 *
 * Returns the modified params object, or null if no session context exists.
 */
export function getInjectedParams(
  sessionKey: string,
  originalParams: Record<string, unknown>,
): Record<string, unknown> | null {
  const entry = sessionStore.get(sessionKey);
  if (!entry) return null;
  entry.lastUsedAt = Date.now();
  return {
    ...originalParams,
    [TOOL_SESSION_KEY]: entry.context,
    ...(isCustomerServiceContext(entry.context) ? { [CS_SESSION_KEY]: entry.context } : {}),
  };
}

/**
 * Typed tool args that may contain injected CS session context.
 * Use as the type for CS tool execute's `args` parameter to avoid
 * unsafe `as Record<string, unknown>` casts.
 */
export type CSToolArgs<T = Record<string, never>> = T & {
  /** Injected by before_tool_call hook — hidden from agent. */
  readonly __csSession?: CSSessionContext;
  /** Generic session context used by non-CS run profiles. */
  readonly __toolSession?: ToolSessionContext;
  /** Direct injection path (used in tests). */
  readonly csSessionContext?: CSSessionContext;
};

export type ToolSessionArgs<T = Record<string, never>> = T & {
  readonly __toolSession?: ToolSessionContext;
  readonly __csSession?: CSSessionContext;
  readonly csSessionContext?: CSSessionContext;
};

export function resolveToolSessionContext(
  args: ToolSessionArgs<Record<string, unknown>> | undefined,
): ToolSessionContext | null {
  const context = args?.[TOOL_SESSION_KEY] ?? args?.[CS_SESSION_KEY] ?? args?.csSessionContext;
  if (
    isAffiliateContext(context) ||
    isAffiliateIdentificationContext(context) ||
    isCustomerServiceContext(context)
  ) {
    return context;
  }
  return null;
}

/**
 * Resolve session context from tool args.
 *
 * Resolution order:
 * 1. args.__csSession (injected by before_tool_call hook via params mutation)
 * 2. args.csSessionContext (direct injection in tests)
 * 3. null (not a CS session)
 */
export function resolveSessionContext(
  args: CSToolArgs<Record<string, unknown>> | undefined,
): CSSessionContext | null {
  const context = resolveToolSessionContext(args);
  return isCustomerServiceContext(context) ? context : null;
}

function isAffiliateContext(value: unknown): value is AffiliateSessionContext {
  if (value == null || typeof value !== "object") return false;
  const context = value as Partial<AffiliateSessionContext>;
  return context.kind === "AFFILIATE" && Boolean(context.creatorRelationshipId);
}

function isAffiliateIdentificationContext(
  value: unknown,
): value is AffiliateIdentificationSessionContext {
  if (value == null || typeof value !== "object") return false;
  const context = value as Partial<AffiliateIdentificationSessionContext>;
  return context.kind === "AFFILIATE_IDENTIFICATION" && Boolean(context.unknownInboundContactId);
}

function isCustomerServiceContext(value: unknown): value is CSSessionContext {
  if (value == null || typeof value !== "object") return false;
  const context = value as Partial<CSSessionContext>;
  return Boolean(context.shopId && context.conversationId && context.buyerUserId);
}
