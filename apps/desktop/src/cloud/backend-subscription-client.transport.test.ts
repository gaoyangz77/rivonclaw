// Transport-level recovery tests that exercise the REAL graphql-ws client
// against a scripted fake WebSocket. The earlier unit tests mock graphql-ws
// away, which is exactly the blind spot that let the production stall escape:
// a close(1001) whose reconnect attempt hangs in CONNECTING forever produced
// no socket events, no retries, and no logs for an hour.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type FakeSocketMode = "connect" | "hang";

const harness = vi.hoisted(() => {
  class FakeWebSocket {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;

    static instances: FakeWebSocket[] = [];
    /** Mode consumed per construction; defaults to "connect". */
    static nextModes: FakeSocketMode[] = [];

    static reset(): void {
      FakeWebSocket.instances = [];
      FakeWebSocket.nextModes = [];
    }

    readyState = FakeWebSocket.CONNECTING;
    url: string;
    mode: FakeSocketMode;
    sent: string[] = [];
    onopen: (() => void) | null = null;
    onclose: ((event: { code: number; reason: string; wasClean: boolean }) => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;
    onmessage: ((event: { data: string }) => void) | null = null;

    constructor(url: string | URL) {
      this.url = String(url);
      this.mode = FakeWebSocket.nextModes.shift() ?? "connect";
      FakeWebSocket.instances.push(this);
      if (this.mode === "connect") {
        setTimeout(() => {
          if (this.readyState !== FakeWebSocket.CONNECTING) return;
          this.readyState = FakeWebSocket.OPEN;
          this.onopen?.();
        }, 0);
      }
      // "hang": stay in CONNECTING and never emit anything — models a proxy
      // CONNECT tunnel that black-holes the upgrade with no timeout anywhere.
    }

    send(data: string): void {
      this.sent.push(data);
      const message = JSON.parse(data) as { type: string };
      if (message.type === "connection_init") {
        setTimeout(() => {
          this.onmessage?.({ data: JSON.stringify({ type: "connection_ack" }) });
        }, 0);
      } else if (message.type === "ping") {
        setTimeout(() => {
          this.onmessage?.({ data: JSON.stringify({ type: "pong" }) });
        }, 0);
      }
    }

    close(code = 1000, reason = ""): void {
      if (this.readyState === FakeWebSocket.CLOSING || this.readyState === FakeWebSocket.CLOSED) {
        return;
      }
      // Like ws: CLOSING at once, CLOSED when the close handshake completes.
      // graphql-ws parks a subscribe issued against a CLOSING socket until the
      // replacement connects, so modelling this state is what keeps a frame
      // from being "sent" on a socket that is already going away.
      this.readyState = FakeWebSocket.CLOSING;
      setTimeout(() => {
        this.readyState = FakeWebSocket.CLOSED;
        this.onclose?.({ code, reason, wasClean: code === 1000 });
      }, 0);
    }

    /** Reply to one subscribe id with a GraphQL error, as a warming backend does. */
    serverError(id: string, message: string): void {
      this.onmessage?.({
        data: JSON.stringify({ type: "error", id, payload: [{ message }] }),
      });
    }

    /** Deliver one event on a subscription id. */
    serverNext(id: string, data: Record<string, unknown>): void {
      this.onmessage?.({ data: JSON.stringify({ type: "next", id, payload: { data } }) });
    }

    /** Server-initiated close delivered synchronously (e.g. backend deploy 1001). */
    serverClose(code: number, reason: string): void {
      this.readyState = FakeWebSocket.CLOSED;
      this.onclose?.({ code, reason, wasClean: false });
    }

    subscribeMessages(): Array<{ id: string; payload: { query: string } }> {
      return this.sent
        .map((raw) => JSON.parse(raw) as { type: string; id: string; payload: { query: string } })
        .filter((message) => message.type === "subscribe");
    }

    connectionInitPayload(): Record<string, string> | undefined {
      const init = this.sent
        .map((raw) => JSON.parse(raw) as { type: string; payload?: Record<string, string> })
        .find((message) => message.type === "connection_init");
      return init?.payload;
    }
  }

  return { FakeWebSocket };
});

vi.mock("@rivonclaw/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@rivonclaw/core")>()),
  getApiBaseUrl: () => "https://api.example.test",
}));

vi.mock("../infra/proxy/proxy-aware-network.js", () => ({
  proxyNetwork: {
    createProxiedWebSocketClass: () => harness.FakeWebSocket,
  },
}));

const { FakeWebSocket } = harness;

const STALL_TIMEOUT_MS = 90_000;

/** An unsigned access token carrying the identity claims the backend issues. */
function accessToken(claims: { userId: string; accountId?: string; jti: string }): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}.signature`;
}

const REFRESHED = { state: "available", reason: "refresh" } as const;

const TOOL_SPECS_EVENT = {
  toolSpecsChanged: { revision: "r1", digest: "d1", changeType: "soft", reason: "test" },
};

function toolSpecsSubscribeId(socket: InstanceType<typeof FakeWebSocket>): string {
  return socket.subscribeMessages().find((m) => m.payload.query.includes("ToolSpecsChanged"))!.id;
}

async function importClient() {
  const { BackendSubscriptionClient } = await import("./backend-subscription-client.js");
  return BackendSubscriptionClient;
}

async function connectWithTwoLongLivedOps(token: () => string | null) {
  const BackendSubscriptionClient = await importClient();
  const client = new BackendSubscriptionClient("en-US", undefined, "0.0.0-test", true);
  client.connect(token);
  client.subscribeToToolSpecsChanged(vi.fn());
  client.subscribeToPresetSkillsChanged(vi.fn());
  client.enableAuthenticatedSubscriptions();
  await vi.advanceTimersByTimeAsync(20);
  return client;
}

describe("BackendSubscriptionClient transport recovery (real graphql-ws)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeWebSocket.reset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("reconnects after a server close(1001) and restores every long-lived operation exactly once", async () => {
    const client = await connectWithTwoLongLivedOps(() => "token-1");

    const first = FakeWebSocket.instances[0];
    expect(first.subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    first.serverClose(1001, "Going away");
    expect(client.isConnected()).toBe(false);

    // graphql-ws retryWait backoff (1s) + open/ack round-trips.
    await vi.advanceTimersByTimeAsync(2_000);

    expect(FakeWebSocket.instances).toHaveLength(2);
    const second = FakeWebSocket.instances[1];
    const resubscribed = second.subscribeMessages();
    expect(resubscribed).toHaveLength(2);
    const queries = resubscribed.map((message) => message.payload.query).sort();
    expect(queries[0]).toContain("PresetSkillsChanged");
    expect(queries[1]).toContain("ToolSpecsChanged");
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  // The 2026-09-04 outage, end to end: our own rolling deploy closes the socket
  // with 1001, the first reconnect attempts hit a backend that is still warming
  // (500 on upgrade), the transport comes back within seconds, and the backend
  // keeps answering subscribes with errors for another minute before it serves.
  // Before the invariant this left the device on a healthy socket with dead
  // subscriptions until an unrelated event happened to restart them.
  it("survives a rolling backend deploy: re-issues on the new socket and outlasts the warm-up", async () => {
    const onToolSpecs = vi.fn();
    const BackendSubscriptionClient = await importClient();
    const client = new BackendSubscriptionClient("en-US", undefined, "0.0.0-test", true);
    client.connect(() => "token-1");
    client.subscribeToToolSpecsChanged(onToolSpecs);
    client.subscribeToPresetSkillsChanged(vi.fn());
    client.enableAuthenticatedSubscriptions();
    await vi.advanceTimersByTimeAsync(20);

    const first = FakeWebSocket.instances[0];
    const firstIds = first.subscribeMessages().map((m) => m.id);
    expect(firstIds).toHaveLength(2);

    // Deploy: server closes, then two upgrade failures while the container boots.
    first.serverClose(1001, "Going away");
    FakeWebSocket.nextModes.push("hang");
    await vi.advanceTimersByTimeAsync(1_000);
    FakeWebSocket.instances.at(-1)?.serverClose(1006, "");
    await vi.advanceTimersByTimeAsync(10_000);

    const live = FakeWebSocket.instances.at(-1)!;
    const reissued = live.subscribeMessages();
    expect(reissued).toHaveLength(2);
    // The decisive assertion: these are OUR re-issues on a new generation, not
    // graphql-ws replaying the old ids. Replay would reuse the original ids.
    expect(reissued.map((m) => m.id).some((id) => firstIds.includes(id))).toBe(false);
    expect(client.isConnected()).toBe(true);

    // Backend is up but still warming: it errors the ToolSpecs subscribe for
    // ~3 minutes. That is far past the old five-retry / ~31s budget, which used
    // to block the operation permanently.
    const socketCount = FakeWebSocket.instances.length;
    const toolSpecsFrames = () =>
      FakeWebSocket.instances
        .at(-1)!
        .subscribeMessages()
        .filter((m) => m.payload.query.includes("ToolSpecsChanged"));
    for (let i = 0; i < 6; i += 1) {
      const target = toolSpecsFrames().at(-1)!;
      FakeWebSocket.instances.at(-1)!.serverError(target.id, "Unexpected subscription failure");
      await vi.advanceTimersByTimeAsync(35_000);
    }

    // Still retrying on the same transport — never blocked, never rebuilt.
    expect(FakeWebSocket.instances).toHaveLength(socketCount);
    expect(toolSpecsFrames().length).toBeGreaterThan(6);

    // Backend heals: the newest attempt receives events.
    FakeWebSocket.instances.at(-1)!.serverNext(toolSpecsFrames().at(-1)!.id, {
      toolSpecsChanged: { revision: "r1", digest: "d1", changeType: "soft", reason: "test" },
    });
    await vi.advanceTimersByTimeAsync(10);
    expect(onToolSpecs).toHaveBeenCalledTimes(1);

    client.disconnect();
  });

  // Direction (B), against the real library: once authenticated subscriptions
  // are disabled, graphql-ws holds no locks and must not build a socket at all,
  // no matter how long the stall watchdog and retry timers run.
  it("opens no socket and sends no subscribe after logout", async () => {
    const client = await connectWithTwoLongLivedOps(() => "token-1");
    const socketsBefore = FakeWebSocket.instances.length;

    client.disableAuthenticatedSubscriptions();
    FakeWebSocket.instances.at(-1)?.serverClose(1006, "");
    await vi.advanceTimersByTimeAsync(STALL_TIMEOUT_MS * 3);

    const opened = FakeWebSocket.instances.slice(socketsBefore);
    for (const socket of opened) {
      expect(socket.subscribeMessages()).toHaveLength(0);
    }

    client.disconnect();
  });

  it("still restores operations when the reconnect recovery hook throws", async () => {
    const BackendSubscriptionClient = await importClient();
    const client = new BackendSubscriptionClient("en-US", undefined, "0.0.0-test", true);
    client.connect(() => "token-1", {
      onConnectedAfterRetry: () => {
        throw new Error("hook exploded");
      },
    });
    client.subscribeToToolSpecsChanged(vi.fn());
    client.subscribeToPresetSkillsChanged(vi.fn());
    client.enableAuthenticatedSubscriptions();
    await vi.advanceTimersByTimeAsync(20);

    FakeWebSocket.instances[0].serverClose(1001, "Going away");
    await vi.advanceTimersByTimeAsync(2_000);

    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(FakeWebSocket.instances[1].subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  it("terminates a stalled reconnect attempt via the stall watchdog and recovers", async () => {
    const client = await connectWithTwoLongLivedOps(() => "token-1");

    FakeWebSocket.nextModes.push("hang");
    FakeWebSocket.instances[0].serverClose(1001, "Going away");

    // Backoff elapses, the reconnect socket is constructed and hangs forever.
    await vi.advanceTimersByTimeAsync(1_500);
    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(FakeWebSocket.instances[1].readyState).toBe(FakeWebSocket.CONNECTING);
    expect(client.isConnected()).toBe(false);

    // Watchdog fires, terminate() settles the wedged connect, retry proceeds.
    await vi.advanceTimersByTimeAsync(STALL_TIMEOUT_MS);
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeWebSocket.instances.length).toBeGreaterThanOrEqual(3);
    const last = FakeWebSocket.instances.at(-1)!;
    expect(last.subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  it("recovers a credentials change that happens while the transport is down and stalled", async () => {
    let token = "token-1";
    const client = await connectWithTwoLongLivedOps(() => token);

    FakeWebSocket.nextModes.push("hang");
    FakeWebSocket.instances[0].serverClose(1001, "Going away");
    await vi.advanceTimersByTimeAsync(1_500);
    expect(client.isConnected()).toBe(false);

    // Credentials rotate while the reconnect attempt is wedged. restart() must
    // settle the pending connect instead of deferring to an `opened` event
    // that will never fire.
    // Even a routine refresh must restart here: the transport is down.
    token = "token-2";
    await client.handleCredentialsChanged({ state: "available", reason: "refresh" });
    await vi.advanceTimersByTimeAsync(5_000);

    const last = FakeWebSocket.instances.at(-1)!;
    expect(last.connectionInitPayload()).toMatchObject({ authorization: "Bearer token-2" });
    expect(last.subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  // Every 30-minute access-token refresh used to restart the socket. The backend
  // authenticates subscriptions once, at subscribe time, so the restart bought
  // nothing and lost whatever was published in the ~3s gap — customer-service
  // signals that then waited an hour for the backend sweep.
  it("keeps the socket across a same-identity token refresh and keeps delivering events", async () => {
    let token = accessToken({ userId: "u1", accountId: "a1", jti: "1" });
    const onToolSpecs = vi.fn();
    const BackendSubscriptionClient = await importClient();
    const client = new BackendSubscriptionClient("en-US", undefined, "0.0.0-test", true);
    client.connect(() => token);
    client.subscribeToToolSpecsChanged(onToolSpecs);
    client.subscribeToPresetSkillsChanged(vi.fn());
    client.enableAuthenticatedSubscriptions();
    await vi.advanceTimersByTimeAsync(20);
    const socket = FakeWebSocket.instances[0];

    token = accessToken({ userId: "u1", accountId: "a1", jti: "2" });
    await client.handleCredentialsChanged(REFRESHED);
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(socket.readyState).toBe(FakeWebSocket.OPEN);
    expect(socket.subscribeMessages()).toHaveLength(2);
    socket.serverNext(toolSpecsSubscribeId(socket), TOOL_SPECS_EVENT);
    await vi.advanceTimersByTimeAsync(10);
    expect(onToolSpecs).toHaveBeenCalledTimes(1);

    client.disconnect();
  });

  // The backend recomputes accountId on refresh. Resolvers scoped the live
  // operations to the old account, so keeping the socket would keep streaming
  // that account's events.
  it("reconnects when a refresh changes the owning account", async () => {
    let token = accessToken({ userId: "u1", accountId: "a1", jti: "1" });
    const client = await connectWithTwoLongLivedOps(() => token);

    token = accessToken({ userId: "u1", accountId: "a2", jti: "2" });
    await client.handleCredentialsChanged(REFRESHED);
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeWebSocket.instances).toHaveLength(2);
    const last = FakeWebSocket.instances.at(-1)!;
    expect(last.connectionInitPayload()).toMatchObject({ authorization: `Bearer ${token}` });
    expect(last.subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  it("reconnects when a refreshed token's identity cannot be read", async () => {
    let token = "opaque-1";
    const client = await connectWithTwoLongLivedOps(() => token);

    token = "opaque-2";
    await client.handleCredentialsChanged(REFRESHED);
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(FakeWebSocket.instances.at(-1)!.connectionInitPayload()).toMatchObject({
      authorization: "Bearer opaque-2",
    });

    client.disconnect();
  });

  // Signing in again is a new session even for the same account: only a
  // routine refresh may keep the socket.
  it("reconnects on sign-in even when the identity is unchanged", async () => {
    let token = accessToken({ userId: "u1", accountId: "a1", jti: "1" });
    const client = await connectWithTwoLongLivedOps(() => token);

    token = accessToken({ userId: "u1", accountId: "a1", jti: "2" });
    await client.handleCredentialsChanged({ state: "available", reason: "sign_in" });
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeWebSocket.instances).toHaveLength(2);
    const last = FakeWebSocket.instances.at(-1)!;
    expect(last.connectionInitPayload()).toMatchObject({ authorization: `Bearer ${token}` });
    expect(last.subscribeMessages()).toHaveLength(2);

    client.disconnect();
  });

  it("sends no subscribe after sign-out clears the credentials", async () => {
    let token: string | null = accessToken({ userId: "u1", accountId: "a1", jti: "1" });
    const client = await connectWithTwoLongLivedOps(() => token);
    const socketsBefore = FakeWebSocket.instances.length;

    token = null;
    await client.handleCredentialsChanged({ state: "cleared", reason: "sign_out" });
    await vi.advanceTimersByTimeAsync(STALL_TIMEOUT_MS * 2);

    for (const socket of FakeWebSocket.instances.slice(socketsBefore)) {
      expect(socket.subscribeMessages()).toHaveLength(0);
    }

    client.disconnect();
  });

  // A kept socket still authenticates as its original token. An operation that
  // re-subscribes on it after that token expired would be rejected — or, for
  // shopUpdated, silently receive nothing — so it must reconnect first.
  it("reconnects with the refreshed token before re-subscribing on a kept socket", async () => {
    let token = accessToken({ userId: "u1", accountId: "a1", jti: "1" });
    const client = await connectWithTwoLongLivedOps(() => token);
    const kept = FakeWebSocket.instances[0];

    token = accessToken({ userId: "u1", accountId: "a1", jti: "2" });
    await client.handleCredentialsChanged(REFRESHED);
    // Long enough for a restart to have produced a replacement socket.
    await vi.advanceTimersByTimeAsync(5_000);
    expect(FakeWebSocket.instances).toHaveLength(1);

    kept.serverError(toolSpecsSubscribeId(kept), "Unexpected subscription failure");
    await vi.advanceTimersByTimeAsync(10_000);

    // Nothing was re-subscribed on the kept socket...
    expect(kept.subscribeMessages()).toHaveLength(2);
    // ...the transport was rebuilt once, on the refreshed token, with every operation.
    expect(FakeWebSocket.instances).toHaveLength(2);
    const replacement = FakeWebSocket.instances[1];
    expect(replacement.connectionInitPayload()).toMatchObject({ authorization: `Bearer ${token}` });
    expect(replacement.subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  // Subscription auth recovery refreshes the token and relies on reconnecting.
  // That refresh now keeps the socket by itself, so the recovery path has to
  // reconnect explicitly or the failed operation stays down on a healthy socket.
  it("still reconnects after a subscription auth error even though the refresh kept the socket", async () => {
    let token = accessToken({ userId: "u1", accountId: "a1", jti: "1" });
    const BackendSubscriptionClient = await importClient();
    const client = new BackendSubscriptionClient("en-US", undefined, "0.0.0-test", true);
    client.connect(() => token, {
      refreshAuth: async () => {
        token = accessToken({ userId: "u1", accountId: "a1", jti: "2" });
        // As in the app: the session emits the refresh while refreshAuth runs.
        await client.handleCredentialsChanged(REFRESHED);
      },
    });
    client.subscribeToToolSpecsChanged(vi.fn());
    client.subscribeToPresetSkillsChanged(vi.fn());
    client.enableAuthenticatedSubscriptions();
    await vi.advanceTimersByTimeAsync(20);
    const first = FakeWebSocket.instances[0];

    first.serverError(toolSpecsSubscribeId(first), "Authentication required");
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeWebSocket.instances).toHaveLength(2);
    const replacement = FakeWebSocket.instances[1];
    expect(replacement.connectionInitPayload()).toMatchObject({ authorization: `Bearer ${token}` });
    expect(replacement.subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  // The same recovery when the auth failure arrives inside a result rather than
  // as an operation error. The operation is not released on that path, so no
  // re-subscribe happens that could trigger a reconnect on its own: only the
  // recovery's explicit reconnect replaces the socket.
  it("reconnects after an auth error inside a subscription result on a kept socket", async () => {
    let token = accessToken({ userId: "u1", accountId: "a1", jti: "1" });
    const BackendSubscriptionClient = await importClient();
    const client = new BackendSubscriptionClient("en-US", undefined, "0.0.0-test", true);
    client.connect(() => token, {
      refreshAuth: async () => {
        token = accessToken({ userId: "u1", accountId: "a1", jti: "2" });
        await client.handleCredentialsChanged(REFRESHED);
      },
    });
    client.subscribeToToolSpecsChanged(vi.fn());
    client.subscribeToPresetSkillsChanged(vi.fn());
    client.enableAuthenticatedSubscriptions();
    await vi.advanceTimersByTimeAsync(20);
    const first = FakeWebSocket.instances[0];

    first.onmessage?.({
      data: JSON.stringify({
        type: "next",
        id: toolSpecsSubscribeId(first),
        payload: { errors: [{ message: "Authentication required" }] },
      }),
    });
    await vi.advanceTimersByTimeAsync(5_000);

    expect(FakeWebSocket.instances).toHaveLength(2);
    const replacement = FakeWebSocket.instances[1];
    expect(replacement.connectionInitPayload()).toMatchObject({ authorization: `Bearer ${token}` });
    expect(replacement.subscribeMessages()).toHaveLength(2);
    expect(client.isConnected()).toBe(true);

    client.disconnect();
  });

  it("does not reconnect after an explicit disconnect", async () => {
    const client = await connectWithTwoLongLivedOps(() => "token-1");
    expect(client.isConnected()).toBe(true);

    client.disconnect();
    await vi.advanceTimersByTimeAsync(5 * STALL_TIMEOUT_MS);

    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(client.isConnected()).toBe(false);
  });

  it("escalates to a transport rebuild after repeated stalls and still recovers without duplicate subscriptions", async () => {
    const client = await connectWithTwoLongLivedOps(() => "token-1");

    // Two consecutive reconnect attempts hang — e.g. a proxy that black-holes
    // CONNECT tunnels for a while. Stage 1 terminates, stage 2 rebuilds.
    FakeWebSocket.nextModes.push("hang", "hang");
    FakeWebSocket.instances[0].serverClose(1001, "Going away");

    await vi.advanceTimersByTimeAsync(1_500); // hang #1 constructed
    await vi.advanceTimersByTimeAsync(STALL_TIMEOUT_MS); // stage 1: terminate
    await vi.advanceTimersByTimeAsync(3_000); // hang #2 constructed
    await vi.advanceTimersByTimeAsync(STALL_TIMEOUT_MS); // stage 2: rebuild
    await vi.advanceTimersByTimeAsync(5_000); // fresh client connects

    expect(client.isConnected()).toBe(true);
    const last = FakeWebSocket.instances.at(-1)!;
    const resubscribed = last.subscribeMessages();
    expect(resubscribed).toHaveLength(2);
    expect(new Set(resubscribed.map((message) => message.payload.query)).size).toBe(2);

    client.disconnect();
  });
});

describe("BackendSubscriptionClient Desktop version (ADR-134)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeWebSocket.reset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("announces the Desktop version next to the credentials on a signed-in connection", async () => {
    const BackendSubscriptionClient = await importClient();
    const client = new BackendSubscriptionClient("en-US", "device-1", "1.9.70", true);
    client.connect(() => "token-1");
    client.subscribeToToolSpecsChanged(vi.fn());
    client.enableAuthenticatedSubscriptions();
    await vi.advanceTimersByTimeAsync(20);

    expect(FakeWebSocket.instances[0].connectionInitPayload()).toEqual({
      "X-Rivonclaw-Desktop-Version": "1.9.70",
      authorization: "Bearer token-1",
      deviceId: "device-1",
    });
    client.disconnect();
  });

  it("announces nothing on a normal (non-closeout) build", async () => {
    const BackendSubscriptionClient = await importClient();
    const client = new BackendSubscriptionClient("en-US", "device-1", "1.9.70", false);
    client.connect(() => "token-1");
    client.subscribeToToolSpecsChanged(vi.fn());
    client.enableAuthenticatedSubscriptions();
    await vi.advanceTimersByTimeAsync(20);

    expect(FakeWebSocket.instances[0].connectionInitPayload()).toEqual({
      authorization: "Bearer token-1",
      deviceId: "device-1",
    });
    client.disconnect();
  });
});
