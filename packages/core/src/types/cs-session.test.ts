import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getInjectedParams,
  isCustomerServiceSessionKey,
  registerCSSession,
  registerToolSession,
  resolveSessionContext,
  resolveToolSessionContext,
  TOOL_SESSION_IDLE_TTL_MS,
  TOOL_SESSION_REGISTRATION_REFRESH_MS,
  unregisterToolSession,
  waitForToolSessionRegistration,
} from "./cs-session.js";

const SESSION_KEY = "agent:affiliate:affiliate:user:relationship";

afterEach(() => unregisterToolSession(SESSION_KEY));

describe("tool session context", () => {
  it("injects and resolves Affiliate relationship routing context", () => {
    registerToolSession(SESSION_KEY, {
      kind: "AFFILIATE",
      routingShopId: "shop-1",
      creatorRelationshipId: "relationship-1",
      frozenAgendaProductShopPairsJson: "[]",
    });

    const injected = getInjectedParams(SESSION_KEY, { attachmentRef: "attachment-1" });

    expect(resolveToolSessionContext(injected ?? undefined)).toEqual({
      kind: "AFFILIATE",
      routingShopId: "shop-1",
      creatorRelationshipId: "relationship-1",
      frozenAgendaProductShopPairsJson: "[]",
    });
    expect(resolveSessionContext(injected ?? undefined)).toBeNull();
  });

  it("preserves legacy customer-service resolution", () => {
    registerCSSession(SESSION_KEY, {
      shopId: "shop-1",
      conversationId: "conversation-1",
      buyerUserId: "buyer-1",
    });

    const injected = getInjectedParams(SESSION_KEY, {});

    expect(resolveSessionContext(injected ?? undefined)).toEqual({
      shopId: "shop-1",
      conversationId: "conversation-1",
      buyerUserId: "buyer-1",
    });
  });
});

describe("tool session store lifetime", () => {
  const CS_KEY = "agent:customer-service:cs:tiktok:shop-1:conversation-1";
  const HOUR = 60 * 60 * 1000;

  afterEach(() => {
    vi.useRealTimers();
    unregisterToolSession(CS_KEY);
    for (let i = 0; i < 120; i += 1) unregisterToolSession(`filler-${i}`);
  });

  function registerFillers(count: number): void {
    for (let i = 0; i < count; i += 1) {
      registerCSSession(`filler-${i}`, {
        shopId: "shop-2",
        conversationId: `filler-${i}`,
        buyerUserId: "buyer-2",
      });
    }
  }

  it("keeps a session that is still in use past a day, even when the store is large", () => {
    vi.useFakeTimers();
    registerCSSession(CS_KEY, {
      shopId: "shop-1",
      conversationId: "conversation-1",
      buyerUserId: "buyer-1",
    });

    // The conversation stays active for two days while many others register.
    for (let hour = 0; hour < 48; hour += 6) {
      vi.advanceTimersByTime(6 * HOUR);
      expect(getInjectedParams(CS_KEY, {})).not.toBeNull();
      registerFillers(110);
    }

    expect(resolveSessionContext(getInjectedParams(CS_KEY, {}) ?? undefined)?.conversationId).toBe(
      "conversation-1",
    );
  });

  it("evicts a session only after it has been idle beyond the idle TTL", () => {
    vi.useFakeTimers();
    registerCSSession(CS_KEY, {
      shopId: "shop-1",
      conversationId: "conversation-1",
      buyerUserId: "buyer-1",
    });

    vi.advanceTimersByTime(TOOL_SESSION_IDLE_TTL_MS - HOUR);
    registerFillers(110);
    expect(getInjectedParams(CS_KEY, {})).not.toBeNull();

    vi.advanceTimersByTime(TOOL_SESSION_IDLE_TTL_MS + HOUR);
    registerFillers(110);
    expect(getInjectedParams(CS_KEY, {})).toBeNull();
  });

  it("refreshes registrations well inside the idle TTL", () => {
    expect(TOOL_SESSION_REGISTRATION_REFRESH_MS).toBeLessThan(TOOL_SESSION_IDLE_TTL_MS / 2);
  });

  it("resolves a registration wait when the session is registered, and times out otherwise", async () => {
    vi.useFakeTimers();
    const registered = waitForToolSessionRegistration(CS_KEY, 5_000);
    registerCSSession(CS_KEY, {
      shopId: "shop-1",
      conversationId: "conversation-1",
      buyerUserId: "buyer-1",
    });
    await expect(registered).resolves.toBe(true);

    unregisterToolSession(CS_KEY);
    const timedOut = waitForToolSessionRegistration(CS_KEY, 5_000);
    vi.advanceTimersByTime(5_000);
    await expect(timedOut).resolves.toBe(false);
  });

  it("recognises customer-service session keys only", () => {
    expect(isCustomerServiceSessionKey(CS_KEY)).toBe(true);
    expect(isCustomerServiceSessionKey("agent:affiliate:affiliate:user:relationship")).toBe(false);
    expect(isCustomerServiceSessionKey("agent:main:main")).toBe(false);
    expect(isCustomerServiceSessionKey(undefined)).toBe(false);
  });
});
