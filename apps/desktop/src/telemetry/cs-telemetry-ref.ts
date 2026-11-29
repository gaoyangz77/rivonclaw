import { createLogger } from "@rivonclaw/logger";
import type { RemoteTelemetryClient } from "@rivonclaw/telemetry";
import { formatDetailedErrorMessage } from "../utils/error-format.js";

const log = createLogger("cs-telemetry");

/**
 * Module-level reference to the CS business-telemetry client.
 *
 * Set once during app bootstrap (`main.ts` → `setCsTelemetryClient`), read
 * from anywhere that needs to emit a CS BI event (the bridge/session
 * forwarding paths, and the panel-server route that relays plugin emits).
 *
 * Mirrors the pattern of `auth/session-ref.ts` and `app/storage-ref.ts` so
 * cross-module access does not require threading a dependency through every
 * constructor. Emitters are fire-and-forget but DO log — a silent drop is
 * impossible to diagnose, so every outcome (enqueued / dropped-no-client)
 * leaves a trail in the client log.
 */
let client: RemoteTelemetryClient | null = null;
let droppedCount = 0;

export function setCsTelemetryClient(instance: RemoteTelemetryClient | null): void {
  client = instance;
  log.info(`CS telemetry client ${instance ? "attached" : "detached"}`);
}

export function getCsTelemetryClient(): RemoteTelemetryClient | null {
  return client;
}

/**
 * Fire-and-forget emit. No-op when the client is missing — CS BI data is
 * statistical, not transactional; a dropped event must never block the
 * business path. Drops are counted and logged periodically so you can tell
 * the difference between "nothing emitted" and "emits silently blackholed".
 */
export type CsTelemetryEventType =
  | "cs.message"
  | "cs.token_snapshot"
  | "cs.delivery_recovery"
  | "cs.dispatch_event"
  | "cs.escalation_event"
  | "cs.session_event"
  | "ecom.tool_call"
  // Office view activity, recorded so a run can be replayed as video later.
  // Carries no session key - see apps/desktop/src/scene/scene-telemetry.ts.
  | "office.scene_event"
  | "office.scene_config"
  | "cs.error";

export function emitCsTelemetry(
  eventType: CsTelemetryEventType,
  metadata: Record<string, unknown>,
): void {
  if (!client) {
    droppedCount++;
    // Log the first drop loudly, then every 50th — same complaint every
    // event would flood the log but a complete silence hides a real bug.
    if (droppedCount === 1 || droppedCount % 50 === 0) {
      log.warn(
        `CS telemetry client not initialized — dropping event (${eventType}); ` +
          `total drops this session: ${droppedCount}`,
      );
    }
    return;
  }
  log.info(
    `emit ${eventType} metadata-keys=${Object.keys(metadata).join(",")} queue-after=${client.getQueueSize() + 1}`,
  );
  client.track(eventType, metadata);
}

/**
 * Closed enum of pipeline stages used as the `stage` dimension of `cs.error`.
 * Kept here so call sites can `DEBUG_STAGES.DELIVER` rather than fat-finger a
 * free-form string that would silently miss a dashboard query.
 */
export const CS_ERROR_STAGE = {
  /** Outbound message send to the platform failed (network / auth / rate limit / content rejection). */
  DELIVER: "deliver",
  /** Agent's full turn text matched a runtime-error pattern and was dropped. */
  SANITIZE: "sanitize",
  /** Gateway chat run failed, whether or not partial text was already forwarded. */
  RUN_ERROR: "run_error",
  /** A completed no-reply run could not acknowledge its exact pending buyer-message cursor. */
  COMPLETION_ACK: "completion_ack",
  /** Failed to dispatch the buyer message to the agent (pre-run). */
  DISPATCH: "dispatch",
  /** Backend CS session creation (entitlement check / server RPC) failed. */
  BACKEND_SESSION: "backend_session",
  /** Gateway-side session setup threw (e.g. shop missing runProfileId). */
  SETUP: "setup",
  /** Buyer/order context resolution failed (conversation details / orders query). */
  CONTEXT_RESOLUTION: "context_resolution",
  /** Buyer image fetch or compression failed; agent only sees the URL. */
  IMAGE_INGEST: "image_ingest",
  /** Agent invoked cs_escalate and it failed (routing missing, or channel send errored). */
  ESCALATE: "escalate",
  /** Relay WebSocket connect / token refresh failed. */
  RELAY_CONNECT: "relay_connect",
  /** Relay server rejected our cs_bind_shops request for one or more shops. */
  SHOP_BIND_REJECTED: "shop_bind_rejected",
  /** A CS tool call found no Gateway session context and Desktop had to re-register it. */
  SESSION_CONTEXT: "session_context",
} as const;

export type CsErrorStage = (typeof CS_ERROR_STAGE)[keyof typeof CS_ERROR_STAGE];

export function emitCsDeliveryRecovery(
  fields: {
    shopId?: string;
    platformShopId?: string;
    conversationId?: string;
    failedRunId?: string;
    recoveryRunId?: string;
    platform?: string;
    reason?: string;
    status?: string;
    attempt?: number;
    maxAttempts?: number;
    errorMessage?: unknown;
    textLength?: number;
  } = {},
): void {
  emitCsTelemetry("cs.delivery_recovery", {
    shopId: fields.shopId ?? "",
    platformShopId: fields.platformShopId ?? "",
    conversationId: fields.conversationId ?? "",
    failedRunId: fields.failedRunId ?? "",
    recoveryRunId: fields.recoveryRunId ?? "",
    platform: fields.platform ?? "",
    reason: fields.reason ?? "",
    status: fields.status ?? "",
    attempt: fields.attempt ?? 0,
    maxAttempts: fields.maxAttempts ?? 0,
    errorMessage: formatDetailedErrorMessage(fields.errorMessage),
    textLength: fields.textLength ?? 0,
  });
}

export function emitCsDispatchEvent(fields: {
  shopId?: string;
  platformShopId?: string;
  conversationId?: string;
  buyerUserId?: string;
  imUserId?: string;
  orderId?: string | null;
  platform?: string;
  signalType?: string;
  source?: string;
  dispatchReason?: string;
  /** Set only for runs started by a batch reachout (ADR-104). */
  batchId?: string;
  outcome: string;
  reason?: string;
  messageId?: string;
  messageIndex?: string;
  messageType?: string;
  senderRole?: string;
  idempotencyKey?: string;
  runId?: string;
  durationMs?: number;
  promptChars?: number;
  messageChars?: number;
  attachmentCount?: number;
  errorMessage?: unknown;
}): void {
  emitCsTelemetry("cs.dispatch_event", {
    shopId: fields.shopId ?? "",
    platformShopId: fields.platformShopId ?? "",
    conversationId: fields.conversationId ?? "",
    buyerUserId: fields.buyerUserId ?? "",
    imUserId: fields.imUserId ?? "",
    orderId: fields.orderId ?? "",
    platform: fields.platform ?? "",
    signalType: fields.signalType ?? "",
    source: fields.source ?? "",
    dispatchReason: fields.dispatchReason ?? "",
    ...(fields.batchId ? { batchId: fields.batchId } : {}),
    outcome: fields.outcome,
    reason: fields.reason ?? "",
    messageId: fields.messageId ?? "",
    messageIndex: fields.messageIndex ?? "",
    messageType: fields.messageType ?? "",
    senderRole: fields.senderRole ?? "",
    idempotencyKey: fields.idempotencyKey ?? "",
    runId: fields.runId ?? "",
    durationMs: fields.durationMs ?? 0,
    promptChars: fields.promptChars ?? 0,
    messageChars: fields.messageChars ?? 0,
    attachmentCount: fields.attachmentCount ?? 0,
    errorMessage: formatDetailedErrorMessage(fields.errorMessage),
  });
}

export function emitCsEscalationEvent(fields: {
  shopId?: string;
  platformShopId?: string;
  conversationId?: string;
  buyerUserId?: string;
  orderId?: string | null;
  platform?: string;
  escalationId?: string;
  action: string;
  source?: string;
  outcome: string;
  reason?: string;
  status?: string | null;
  resolved?: boolean;
  version?: number | null;
  count?: number;
  durationMs?: number;
  errorMessage?: unknown;
}): void {
  emitCsTelemetry("cs.escalation_event", {
    shopId: fields.shopId ?? "",
    platformShopId: fields.platformShopId ?? "",
    conversationId: fields.conversationId ?? "",
    buyerUserId: fields.buyerUserId ?? "",
    orderId: fields.orderId ?? "",
    platform: fields.platform ?? "",
    escalationId: fields.escalationId ?? "",
    action: fields.action,
    source: fields.source ?? "",
    outcome: fields.outcome,
    reason: fields.reason ?? "",
    status: fields.status ?? "",
    resolved: fields.resolved === true ? 1 : 0,
    version: fields.version ?? 0,
    count: fields.count ?? 0,
    durationMs: fields.durationMs ?? 0,
    errorMessage: formatDetailedErrorMessage(fields.errorMessage),
  });
}

export function emitCsSessionEvent(fields: {
  shopId?: string;
  platformShopId?: string;
  conversationId?: string;
  buyerUserId?: string;
  orderId?: string | null;
  platform?: string;
  action: string;
  source?: string;
  outcome: string;
  reason?: string;
  messageId?: string;
  runId?: string;
  durationMs?: number;
  textLength?: number;
  messageCount?: number;
  errorMessage?: unknown;
}): void {
  emitCsTelemetry("cs.session_event", {
    shopId: fields.shopId ?? "",
    platformShopId: fields.platformShopId ?? "",
    conversationId: fields.conversationId ?? "",
    buyerUserId: fields.buyerUserId ?? "",
    orderId: fields.orderId ?? "",
    platform: fields.platform ?? "",
    action: fields.action,
    source: fields.source ?? "",
    outcome: fields.outcome,
    reason: fields.reason ?? "",
    messageId: fields.messageId ?? "",
    runId: fields.runId ?? "",
    durationMs: fields.durationMs ?? 0,
    textLength: fields.textLength ?? 0,
    messageCount: fields.messageCount ?? 0,
    errorMessage: formatDetailedErrorMessage(fields.errorMessage),
  });
}

/**
 * Convenience wrapper around `emitCsTelemetry("cs.error", ...)` that fills in
 * empty-string defaults for every optional field, so CH's NOT NULL DEFAULT ''
 * columns are populated consistently regardless of what context the caller
 * has in scope.
 */
export function emitCsError(
  stage: CsErrorStage,
  fields: {
    shopId?: string;
    platformShopId?: string;
    conversationId?: string;
    runId?: string;
    platform?: string;
    reason?: string;
    errorMessage?: unknown;
    textLength?: number;
  } = {},
): void {
  emitCsTelemetry("cs.error", {
    shopId: fields.shopId ?? "",
    platformShopId: fields.platformShopId ?? "",
    conversationId: fields.conversationId ?? "",
    runId: fields.runId ?? "",
    platform: fields.platform ?? "",
    stage,
    reason: fields.reason ?? "",
    errorMessage: formatDetailedErrorMessage(fields.errorMessage),
    textLength: fields.textLength ?? 0,
  });
}
