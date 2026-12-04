import { describe, expect, it } from "vitest";
import {
  SHOP_REFRESH_TOKEN_WARNING_MS,
  countShopsNeedingAuthAttention,
  shopNeedsAuthAttention,
} from "./shop-auth-alert.js";

const NOW = Date.parse("2026-12-03T00:00:00.000Z");
const inDays = (days: number) => new Date(NOW + days * 24 * 60 * 60 * 1000).toISOString();

describe("shopNeedsAuthAttention", () => {
  it("flags a shop whose authorization is already lost", () => {
    for (const authStatus of ["TOKEN_EXPIRED", "REVOKED", "DISCONNECTED"]) {
      expect(shopNeedsAuthAttention({ authStatus, refreshTokenExpiresAt: inDays(300) }, NOW), authStatus).toBe(
        true,
      );
    }
  });

  it("flags a healthy shop whose refresh token ends within seven days, or already ended", () => {
    expect(shopNeedsAuthAttention({ authStatus: "AUTHORIZED", refreshTokenExpiresAt: inDays(6) }, NOW)).toBe(true);
    expect(
      shopNeedsAuthAttention(
        { authStatus: "AUTHORIZED", refreshTokenExpiresAt: new Date(NOW + SHOP_REFRESH_TOKEN_WARNING_MS).toISOString() },
        NOW,
      ),
    ).toBe(true);
    expect(shopNeedsAuthAttention({ authStatus: "AUTHORIZED", refreshTokenExpiresAt: inDays(-2) }, NOW)).toBe(true);
  });

  it("leaves a healthy shop, a shop with no known expiry and one still waiting for its first authorization", () => {
    expect(shopNeedsAuthAttention({ authStatus: "AUTHORIZED", refreshTokenExpiresAt: inDays(8) }, NOW)).toBe(false);
    expect(shopNeedsAuthAttention({ authStatus: "AUTHORIZED", refreshTokenExpiresAt: null }, NOW)).toBe(false);
    expect(shopNeedsAuthAttention({ authStatus: "AUTHORIZED" }, NOW)).toBe(false);
    expect(shopNeedsAuthAttention({ authStatus: "PENDING_AUTH", refreshTokenExpiresAt: null }, NOW)).toBe(false);
  });

  it("crosses the threshold as time passes", () => {
    const shop = { authStatus: "AUTHORIZED", refreshTokenExpiresAt: inDays(8) };
    expect(shopNeedsAuthAttention(shop, NOW)).toBe(false);
    expect(shopNeedsAuthAttention(shop, NOW + 2 * 24 * 60 * 60 * 1000)).toBe(true);
  });
});

describe("countShopsNeedingAuthAttention", () => {
  it("counts the shops that need attention", () => {
    expect(
      countShopsNeedingAuthAttention(
        [
          { authStatus: "TOKEN_EXPIRED" },
          { authStatus: "AUTHORIZED", refreshTokenExpiresAt: inDays(3) },
          { authStatus: "AUTHORIZED", refreshTokenExpiresAt: inDays(60) },
        ],
        NOW,
      ),
    ).toBe(2);
  });
});
