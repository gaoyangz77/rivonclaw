import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mocks ──────────────────────────────────────────────────────────────────

vi.mock("@rivonclaw/logger", () => {
  const stubLogger = () => ({ debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() });
  return {
    createLogger: stubLogger,
    createQuietLogger: stubLogger,
    DEBUG_FLAGS: { PROXY: "DEBUG_PROXY", SECRETS: "DEBUG_SECRETS" },
    isDebugFlagEnabled: () => false,
  };
});

const mockRpcRequest = vi.fn();
vi.mock("../openclaw/index.js", () => ({
  openClawConnector: {
    request: (...args: unknown[]) => mockRpcRequest(...args),
    ensureRpcReady: () => ({ request: mockRpcRequest, isConnected: () => true }),
  },
}));

const mockGraphqlFetch = vi.fn();
const { mockGetAuthSession } = vi.hoisted(() => ({ mockGetAuthSession: vi.fn() }));
vi.mock("../auth/session-ref.js", () => ({
  getAuthSession: mockGetAuthSession,
}));

vi.mock("../app/storage-ref.js", () => ({
  getStorageRef: () => null,
}));

vi.mock("@rivonclaw/core/endpoints", async () => {
  const actual = await vi.importActual<Record<string, unknown>>("@rivonclaw/core/endpoints");
  return { ...actual, isStagingDevMode: () => false };
});

const mockEmitCsTelemetry = vi.fn();
const mockEmitCsError = vi.fn();
const mockEmitCsDeliveryRecovery = vi.fn();
const mockEmitCsDispatchEvent = vi.fn();
const mockEmitCsEscalationEvent = vi.fn();
const mockEmitCsSessionEvent = vi.fn();
vi.mock("../telemetry/cs-telemetry-ref.js", () => ({
  emitCsTelemetry: (...args: unknown[]) => mockEmitCsTelemetry(...args),
  emitCsError: (...args: unknown[]) => mockEmitCsError(...args),
  emitCsDeliveryRecovery: (...args: unknown[]) => mockEmitCsDeliveryRecovery(...args),
  emitCsDispatchEvent: (...args: unknown[]) => mockEmitCsDispatchEvent(...args),
  emitCsEscalationEvent: (...args: unknown[]) => mockEmitCsEscalationEvent(...args),
  emitCsSessionEvent: (...args: unknown[]) => mockEmitCsSessionEvent(...args),
  CS_ERROR_STAGE: {
    DELIVER: "deliver",
    SANITIZE: "sanitize",
    RUN_ERROR: "run_error",
    DISPATCH: "dispatch",
    BACKEND_SESSION: "backend_session",
    SETUP: "setup",
    CONTEXT_RESOLUTION: "context_resolution",
    IMAGE_INGEST: "image_ingest",
    ESCALATE: "escalate",
    RELAY_CONNECT: "relay_connect",
    SHOP_BIND_REJECTED: "shop_bind_rejected",
  },
}));

// ─── Import after mocks ─────────────────────────────────────────────────────

import {
  CustomerServiceSession,
  type CSShopContext,
  type CSContext,
} from "./customer-service-session.js";
import { rootStore } from "../app/store/desktop-store.js";

// ─── Helpers ────────────────────────────────────────────────────────────────

const defaultShop: CSShopContext = {
  objectId: "shop-obj-1",
  platformShopId: "tiktok-shop-1",
  shopName: "Test Shop",
  systemPrompt: "You are CS.",
  platform: "tiktok",
};

function makeContext(overrides?: Partial<CSContext>): CSContext {
  return {
    shopId: "shop-obj-1",
    conversationId: "conv-xyz",
    buyerUserId: "buyer-1",
    ...overrides,
  };
}

function makeSession(): CustomerServiceSession {
  return new CustomerServiceSession(defaultShop, makeContext(), {
    defaultRunProfileId: "CUSTOMER_SERVICE",
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mockGetAuthSession.mockReturnValue({
    getAccessToken: () => "test-token",
    graphqlFetch: mockGraphqlFetch,
  });
  // The simplified SEND_MESSAGE_MUTATION no longer carries a usage payload —
  // the only GraphQL call is the send itself.
  mockGraphqlFetch.mockResolvedValue({ ecommerceSendMessage: { messageId: "m-1" } });
  const activeProviderKey = {
    id: "key-default",
    provider: "rivonclaw-pro",
    label: "TK Copilot AI",
    model: "gpt-5.5",
    isDefault: true,
    authType: "custom",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  };
  rootStore.llmManager.setEnv({
    storage: {
      providerKeys: {
        getAll: () => [activeProviderKey],
        getActive: () => activeProviderKey,
        getById: (id: string) => (id === activeProviderKey.id ? activeProviderKey : null),
      },
    } as any,
    secretStore: { get: async () => null, set: async () => {}, delete: async () => {} } as any,
    getRpcClient: () => ({ request: mockRpcRequest, isConnected: () => true }) as any,
    toMstSnapshot: async () => ({}) as any,
    allKeysToMstSnapshots: async () => [],
    syncActiveKey: async () => {},
    syncAllAuthProfiles: async () => {},
    removeAuthProfilesForRuntimeProvider: () => {},
    activateAuthProfile: () => "openai:active",
    writeProxyRouterConfig: async () => {},
    writeFullGatewayConfig: async () => {},
    writeDefaultModelToConfig: () => {},
    restartGateway: async () => {},
    proxyFetch: globalThis.fetch,
    stateDir: "/tmp/test-state",
    getLastSystemProxy: () => null,
  });
});

// ─── Tests ──────────────────────────────────────────────────────────────────

describe("CustomerServiceSession.forwardTextToBuyer — sends message and emits CS telemetry", () => {
  it("sends the GraphQL mutation with no usage piggyback (BI moved to telemetry stream)", async () => {
    const session = makeSession();

    await session.forwardTextToBuyer("hello");

    expect(mockGraphqlFetch).toHaveBeenCalledTimes(1);
    const [_query, variables] = mockGraphqlFetch.mock.calls[0];
    expect(variables).not.toHaveProperty("usage");
    expect(variables).toMatchObject({
      shopId: "shop-obj-1",
      conversationId: "conv-xyz",
      content: JSON.stringify({ content: "hello" }),
    });
  });

  it("emits an outbound cs.message event with contentLength after the send", async () => {
    const session = makeSession();

    await session.forwardTextToBuyer("hello world");

    const messageEvent = mockEmitCsTelemetry.mock.calls.find(([type]) => type === "cs.message");
    expect(messageEvent).toBeDefined();
    expect(messageEvent![1]).toMatchObject({
      shopId: "shop-obj-1",
      platformShopId: "tiktok-shop-1",
      conversationId: "conv-xyz",
      direction: "outbound",
      contentLength: "hello world".length,
    });
  });

  it("does not query gateway usage for token snapshots on the CS send hot path", async () => {
    const session = makeSession();

    await session.forwardTextToBuyer("hi");

    expect(mockRpcRequest).not.toHaveBeenCalled();
    expect(mockEmitCsTelemetry.mock.calls.some(([t]) => t === "cs.message")).toBe(true);
    expect(mockEmitCsTelemetry.mock.calls.some(([t]) => t === "cs.token_snapshot")).toBe(false);
    expect(mockGraphqlFetch).toHaveBeenCalledTimes(1);
  });

  it("emits cs.delivery_recovery telemetry when sensitive-content recovery dispatch succeeds", async () => {
    const session = makeSession();
    mockRpcRequest.mockImplementation(async (method: string) => {
      if (method === "agent") return { runId: "rewrite-run-1" };
      return { ok: true };
    });

    const result = await session.dispatchSensitiveContentRecovery({
      failedRunId: "run-1",
      rejectedText: "Blocked draft",
    });

    expect(result).toMatchObject({ runId: "rewrite-run-1" });
    expect(mockEmitCsDeliveryRecovery).toHaveBeenCalledWith(
      expect.objectContaining({
        failedRunId: "run-1",
        recoveryRunId: "rewrite-run-1",
        reason: "sensitive_content",
        status: "dispatched",
        attempt: 1,
        maxAttempts: 1,
        textLength: "Blocked draft".length,
      }),
    );
  });

  it("emits cs.delivery_recovery telemetry when sensitive-content recovery dispatch fails", async () => {
    const session = makeSession();
    mockRpcRequest.mockRejectedValueOnce(new Error("RPC down"));

    await expect(
      session.dispatchSensitiveContentRecovery({
        failedRunId: "run-2",
        rejectedText: "Blocked draft",
      }),
    ).rejects.toThrow("RPC down");

    expect(mockEmitCsDeliveryRecovery).toHaveBeenCalledWith(
      expect.objectContaining({
        failedRunId: "run-2",
        reason: "sensitive_content",
        status: "dispatch_failed",
        attempt: 1,
        maxAttempts: 1,
        textLength: "Blocked draft".length,
      }),
    );
  });

  it("emits cs.delivery_recovery telemetry when sensitive-content recovery is skipped by attempt limit", async () => {
    const session = makeSession();
    mockRpcRequest.mockImplementation(async (method: string) => {
      if (method === "agent") return { runId: "rewrite-run-1" };
      return { ok: true };
    });

    await session.dispatchSensitiveContentRecovery({
      failedRunId: "run-3",
      rejectedText: "Blocked draft",
    });
    const result = await session.dispatchSensitiveContentRecovery({
      failedRunId: "run-4",
      rejectedText: "Blocked draft again",
    });

    expect(result).toBeUndefined();
    expect(mockEmitCsDeliveryRecovery).toHaveBeenLastCalledWith(
      expect.objectContaining({
        failedRunId: "run-4",
        reason: "sensitive_content",
        status: "skipped_limit_reached",
        attempt: 1,
        maxAttempts: 1,
        textLength: "Blocked draft again".length,
      }),
    );
  });

  it("a run the round's budget refused is not recovered by a later refusal after the round is gone", async () => {
    const session = makeSession();
    let dispatched = 0;
    mockRpcRequest.mockImplementation(async (method: string) => {
      if (method === "agent") return { runId: `rewrite-run-${++dispatched}` };
      return { ok: true };
    });
    const refusal = new Error(
      "CS_REPLY_LANGUAGE_GROUP_MISMATCH: reply script group cjk does not match the buyer (latin). The reply was not sent.",
    );

    await session.handleRunDeliveryFailure({ runId: "run-a", text: "Draft A", error: refusal });
    await session.handleRunDeliveryFailure({ runId: "run-b", text: "Draft B1", error: refusal });
    session.onRunCompleted("rewrite-run-1");
    session.onRunCompleted("run-b");
    await session.handleRunDeliveryFailure({ runId: "run-b", text: "Draft B2", error: refusal });

    expect(dispatched).toBe(1);
    expect(mockEmitCsDeliveryRecovery.mock.calls.map(([fields]) => fields.status)).toEqual([
      "dispatched",
      "skipped_limit_reached",
      "skipped_limit_reached",
    ]);
  });

  it("a reply-language guard refusal dispatches one rewrite run with the language recovery message", async () => {
    const session = makeSession();
    mockRpcRequest.mockImplementation(async (method: string) => {
      if (method === "agent") return { runId: "rewrite-run-1" };
      return { ok: true };
    });
    const guardError = new Error(
      "CS_REPLY_LANGUAGE_GROUP_MISMATCH: reply script group cjk does not match the buyer (latin). The reply was not sent.",
    );

    await session.handleRunDeliveryFailure({
      runId: "run-lang-1",
      text: "A blocked draft reply.",
      error: guardError,
    });

    expect(mockEmitCsError).toHaveBeenCalledWith(
      "deliver",
      expect.objectContaining({ reason: "language_group_mismatch", runId: "run-lang-1" }),
    );
    const agentCall = mockRpcRequest.mock.calls.find(([method]) => method === "agent");
    expect(agentCall?.[1]).toMatchObject({
      idempotencyKey: "cs-delivery-rewrite:run-lang-1",
      message: [
        "[Internal: System]",
        "Your previous buyer-facing draft was not delivered because it was not written in the buyer's language. The buyer did not receive it.",
        "Rewrite the same content entirely in the language of the buyer's latest messages.",
        "Internal notes and escalation wording stay internal and must never be sent to the buyer.",
        "Do not mention that a previous draft was blocked or that you are following an internal instruction.",
        "Reply with the revised buyer-facing message only.",
        "",
        "[Internal: Rejected Draft]",
        "A blocked draft reply.",
      ].join("\n"),
    });
    expect(mockEmitCsDeliveryRecovery).toHaveBeenCalledWith(
      expect.objectContaining({
        failedRunId: "run-lang-1",
        recoveryRunId: "rewrite-run-1",
        reason: "language_group_mismatch",
        status: "dispatched",
      }),
    );

    // A refused rewrite is never rewritten again.
    await session.handleRunDeliveryFailure({
      runId: "rewrite-run-1",
      text: "Still wrong.",
      error: guardError,
    });
    expect(mockEmitCsDeliveryRecovery).toHaveBeenLastCalledWith(
      expect.objectContaining({
        failedRunId: "rewrite-run-1",
        reason: "language_group_mismatch",
        status: "skipped_nested_recovery",
      }),
    );
  });

  it.each([
    ["sensitive_content", new Error("TikTok API error 45101006: hit sensitive")],
    [
      "language_group_mismatch",
      new Error("CS_REPLY_LANGUAGE_GROUP_MISMATCH: reply script group cjk does not match the buyer (latin). The reply was not sent."),
    ],
  ])(
    "%s: two refusals of one run that arrive after its round was disposed never start a second rewrite",
    async (_reason, refusal) => {
      const session = makeSession();
      let dispatched = 0;
      mockRpcRequest.mockImplementation(async (method: string) => {
        if (method === "agent") return { runId: `rewrite-run-${++dispatched}` };
        return { ok: true };
      });

      await session.handleRunDeliveryFailure({ runId: "run-orig", text: "Draft one", error: refusal });
      expect(dispatched).toBe(1);
      // Both sends of the rewrite run were in flight: the first refusal skips, the run completes and the
      // idle round is disposed, then the second refusal finds no round for the run.
      await session.handleRunDeliveryFailure({ runId: "rewrite-run-1", text: "Draft two", error: refusal });
      session.onRunCompleted("rewrite-run-1");
      await session.handleRunDeliveryFailure({ runId: "rewrite-run-1", text: "Draft three", error: refusal });
      // The original run's second refusal, also after disposal, is not recovered twice either.
      await session.handleRunDeliveryFailure({ runId: "run-orig", text: "Draft four", error: refusal });

      expect(dispatched).toBe(1);
      expect(mockEmitCsDeliveryRecovery.mock.calls.map(([fields]) => fields.status)).toEqual([
        "dispatched",
        "skipped_nested_recovery",
        "skipped_nested_recovery",
        "skipped_limit_reached",
      ]);
    },
  );

  it("builds the rewrite message from the same 1,500-character window as the backend", async () => {
    const session = makeSession();
    mockRpcRequest.mockImplementation(async (method: string) => {
      if (method === "agent") return { runId: "rewrite-run-1" };
      return { ok: true };
    });
    const draft = `${"好".repeat(1_499)} 字`;

    await session.dispatchSensitiveContentRecovery({
      failedRunId: "run-boundary",
      rejectedText: `  ${draft}  `,
      reason: "language_group_mismatch",
    });

    const message = mockRpcRequest.mock.calls.find(([method]) => method === "agent")?.[1].message as string;
    expect(message.endsWith(`\n${"好".repeat(1_499)}`)).toBe(true);
  });

  it("classifies missing backend CS session delivery failures separately", async () => {
    const session = makeSession();

    await session.handleRunDeliveryFailure({
      runId: "run-no-session",
      text: "hello",
      error: new Error(
        "No active CS session for this conversation. Start a session before sending messages.",
      ),
    });

    expect(mockEmitCsError).toHaveBeenCalledWith(
      "deliver",
      expect.objectContaining({
        reason: "no_active_cs_session",
        runId: "run-no-session",
        textLength: "hello".length,
      }),
    );
    expect(mockEmitCsDeliveryRecovery).not.toHaveBeenCalled();
  });
});
