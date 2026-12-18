import { describe, expect, it, vi } from "vitest";
import { ADS_ENTITY_DELTA_QUERY } from "@rivonclaw/core";
import { HOST_SHARED_EVENTS, type HostCapability } from "../host-adapter.js";
import { SUBSCRIPTION_SPECS, createWebSubscriptions } from "./web-subscriptions.js";
import type { WebHostStore } from "./web-bootstrap.js";

function setup(capabilities: HostCapability[] = ["backendChat"], hostname = "localhost") {
  const sinks = new Map<string, { next(r: unknown): void }>();
  const clientOptions: { on?: { connected?: () => void }; connectionParams?: () => unknown }[] = [];
  const fakeClient = {
    subscribe: vi.fn((payload: { query: string; variables?: unknown }, sink: { next(r: unknown): void }) => {
      sinks.set(payload.query, sink);
      return vi.fn();
    }),
    dispose: vi.fn(),
  };
  const store = {
    ingestGraphQLResponse: vi.fn(),
    applyAdsEntityDelta: vi.fn(),
    upsertShopsFromGraphQL: vi.fn(),
    shopIds: () => ["shop-1", "shop-2"],
  } as unknown as WebHostStore;
  const request = vi.fn();
  const emit = vi.fn();
  const onReconnected = vi.fn();
  const onPanelRelease = vi.fn();
  const subscriptions = createWebSubscriptions({
    wsUrl: "ws://x/api/graphql",
    session: { getAccessToken: async () => "tok" } as never,
    store,
    request,
    emit,
    onPanelRelease,
    location: { hostname },
    capabilities: new Set(capabilities),
    onReconnected,
    createClientImpl: ((options: never) => {
      clientOptions.push(options);
      return fakeClient;
    }) as never,
  });
  const push = (field: string, payload: unknown) => {
    const spec = SUBSCRIPTION_SPECS.find((s) => s.field === field)!;
    sinks.get(spec.query)!.next({ data: { [field]: payload } });
  };
  return { subscriptions, fakeClient, store, request, emit, onReconnected, onPanelRelease, push, clientOptions };
}

describe("backend subscriptions to host events", () => {
  it("opens one subscription per shared backend event, scoping CS conversations to the user's shops", () => {
    const { subscriptions, fakeClient } = setup();
    subscriptions.start();
    // localhost has no release channel, so the release subscription is the one not opened.
    expect(fakeClient.subscribe).toHaveBeenCalledTimes(SUBSCRIPTION_SPECS.length - 1);
    const cs = fakeClient.subscribe.mock.calls.find((c) => c[0].query.includes("csConversationChanged"));
    expect(cs![0].variables).toEqual({ shopIds: ["shop-1", "shop-2"] });
  });

  it("covers every shared event except the two the local feed does not stream", () => {
    const produced = new Set<string>();
    const { subscriptions, emit, push, request } = setup();
    request.mockResolvedValue({});
    subscriptions.start();
    const payloads: Record<string, unknown> = {
      oauthComplete: { shops: [] },
      shopUpdated: { id: "s", shopName: "S" },
      adsOAuthComplete: { advertiserIds: [] },
      affiliateOutreachAccountConnected: {},
      csEscalationEvent: {},
      csConversationChanged: {},
      affiliateWorkItemChanged: {},
      affiliateActionProposalChanged: {},
      affiliateWorkbenchChanged: {},
      affiliateEscalationChanged: {},
      agentChatEvents: { runId: "r", sequence: 1 },
    };
    for (const [field, payload] of Object.entries(payloads)) push(field, payload);
    return vi.waitFor(() => {
      for (const call of emit.mock.calls) produced.add(call[0]);
      const expected = HOST_SHARED_EVENTS.filter((e) => e !== "entity-snapshot" && e !== "entity-patch");
      expect([...produced].sort()).toEqual([...expected].sort());
    });
  });

  it("does not open the chat subscription on a host without the backend chat", () => {
    const { subscriptions, fakeClient } = setup([]);
    subscriptions.start();
    expect(fakeClient.subscribe).toHaveBeenCalledTimes(SUBSCRIPTION_SPECS.length - 2);
    expect(fakeClient.subscribe.mock.calls.some((c) => c[0].query.includes("agentChatEvents"))).toBe(false);
  });

  it.each([
    ["app.tkcopilot.com", "PRODUCTION"],
    ["dev.tkcopilot.com", "STAGING"],
  ])("follows the served Panel build of the channel of %s", (hostname, channel) => {
    const { subscriptions, fakeClient, onPanelRelease, push } = setup([], hostname);
    subscriptions.start();
    const call = fakeClient.subscribe.mock.calls.find((c) => c[0].query.includes("panelReleaseAvailable"));
    expect(call![0].variables).toEqual({ channel });
    push("panelReleaseAvailable", { releaseId: "abc.20261212T000000Z" });
    expect(onPanelRelease).toHaveBeenCalledWith("abc.20261212T000000Z");
  });

  it.each(["localhost", "demo.tkcopilot.com", "stg.tkcopilot.com", "app.localhost"])(
    "does not follow the served build on %s",
    (hostname) => {
      const { subscriptions, fakeClient } = setup([], hostname);
      subscriptions.start();
      expect(fakeClient.subscribe.mock.calls.some((c) => c[0].query.includes("panelReleaseAvailable"))).toBe(false);
    },
  );

  it("hands a backend chat event to the page unchanged", () => {
    const { subscriptions, emit, push } = setup();
    subscriptions.start();
    const event = { sessionId: "s", runId: "r", sequence: 3, type: "TEXT_TOKEN", text: "hi" };
    push("agentChatEvents", event);
    expect(emit).toHaveBeenCalledWith("agent-chat-event", event);
  });

  it("upserts OAuth shops into the store before announcing completion", () => {
    const { subscriptions, store, emit, push } = setup();
    subscriptions.start();
    const payload = { shops: [{ id: "s1" }] };
    push("oauthComplete", payload);
    expect(store.upsertShopsFromGraphQL).toHaveBeenCalledWith(payload.shops, "oauth-complete");
    expect(emit).toHaveBeenCalledWith("oauth-complete", payload);
  });

  it("writes a pushed shop into the store and announces it by id and name", () => {
    const { subscriptions, store, emit, push } = setup();
    subscriptions.start();
    push("shopUpdated", { id: "s1", shopName: "Brightloom" });
    expect(store.ingestGraphQLResponse).toHaveBeenCalledWith({ shopUpdated: { id: "s1", shopName: "Brightloom" } });
    expect(emit).toHaveBeenCalledWith("shop-updated", { shopId: "s1", shopName: "Brightloom" });
  });

  it("wraps payloads the way the Desktop events carry them", () => {
    const { subscriptions, emit, push } = setup();
    subscriptions.start();
    push("affiliateActionProposalChanged", { id: "p" });
    push("affiliateWorkItemChanged", { id: "w" });
    push("csConversationChanged", { conversationId: "c" });
    push("affiliateEscalationChanged", { escalationId: "e" });
    push("affiliateWorkbenchChanged", { creatorRelationshipId: "r", shopIds: [] });
    expect(emit).toHaveBeenCalledWith("affiliate-action-proposal-changed", { proposal: { id: "p" } });
    expect(emit).toHaveBeenCalledWith("affiliate-work-item-changed", { workItem: { id: "w" } });
    expect(emit).toHaveBeenCalledWith("cs-conversation-changed", { conversation: { conversationId: "c" } });
    expect(emit).toHaveBeenCalledWith("affiliate-escalation-changed", { change: { escalationId: "e" } });
    expect(emit).toHaveBeenCalledWith("affiliate-workbench-changed", { creatorRelationshipId: "r", shopIds: [] });
  });

  it("replaces only the pushed Ads accounts before announcing the change", async () => {
    const { subscriptions, store, request, emit, push } = setup();
    const delta = { adsAdvertisers: [{ id: "a" }], adsStoreAccesses: [{ id: "s", adsAdvertiserId: "a" }] };
    request.mockResolvedValue(delta);
    subscriptions.start();
    push("adsOAuthComplete", { advertiserIds: ["a"] });
    await vi.waitFor(() => expect(emit).toHaveBeenCalledWith("ads-oauth-complete", { advertiserIds: ["a"] }));
    expect(request).toHaveBeenCalledWith(ADS_ENTITY_DELTA_QUERY, { ids: ["a"] });
    expect(store.applyAdsEntityDelta).toHaveBeenCalledWith(["a"], delta);
    expect(store.ingestGraphQLResponse).not.toHaveBeenCalled();
  });

  it("reads Ads accounts in chunks of 100 and applies them once", async () => {
    const { subscriptions, store, request, emit, push } = setup();
    const ids = Array.from({ length: 150 }, (_, i) => `ads-${i}`);
    request.mockImplementation(async (_query: string, vars: { ids: string[] }) => ({
      adsAdvertisers: vars.ids.map((id) => ({ id })),
      adsStoreAccesses: [],
    }));
    subscriptions.start();
    push("adsOAuthComplete", { advertiserIds: ids });
    await vi.waitFor(() => expect(emit).toHaveBeenCalledWith("ads-oauth-complete", { advertiserIds: ids }));
    expect(request.mock.calls.map((call) => call[1].ids.length)).toEqual([100, 50]);
    expect(store.applyAdsEntityDelta).toHaveBeenCalledOnce();
    expect((store.applyAdsEntityDelta as ReturnType<typeof vi.fn>).mock.calls[0]![1].adsAdvertisers).toHaveLength(150);
  });

  it("reads nothing for a push without accounts (a failed authorization)", async () => {
    const { subscriptions, store, request, emit, push } = setup();
    subscriptions.start();
    push("adsOAuthComplete", { advertiserIds: [], advertiserCount: 0 });
    await vi.waitFor(() => expect(emit).toHaveBeenCalledWith("ads-oauth-complete", { advertiserIds: [], advertiserCount: 0 }));
    expect(request).not.toHaveBeenCalled();
    expect(store.applyAdsEntityDelta).not.toHaveBeenCalled();
  });

  it("authenticates the socket with the current token and reports a reconnect, not the first connect", async () => {
    const { subscriptions, clientOptions, onReconnected } = setup();
    subscriptions.start();
    const options = clientOptions[0]!;
    await expect((options.connectionParams as () => Promise<unknown>)()).resolves.toEqual({
      authorization: "Bearer tok",
    });
    options.on!.connected!();
    expect(onReconnected).not.toHaveBeenCalled();
    options.on!.connected!();
    expect(onReconnected).toHaveBeenCalledOnce();
  });

  it("logs a subscription payload it cannot use instead of dropping it silently", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { subscriptions, emit, fakeClient } = setup();
    subscriptions.start();
    const sink = fakeClient.subscribe.mock.calls[0]![1] as { next(r: unknown): void };
    sink.next({ errors: [{ message: "denied" }] });
    expect(emit).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});
