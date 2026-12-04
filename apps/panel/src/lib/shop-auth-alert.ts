import { GQL } from "@rivonclaw/core";

/** A shop whose refresh token runs out within this long is flagged before it stops working. */
export const SHOP_REFRESH_TOKEN_WARNING_MS = 7 * 24 * 60 * 60 * 1000;

const LOST_AUTH_STATUSES: ReadonlySet<string> = new Set([
  GQL.ShopAuthStatus.TokenExpired,
  GQL.ShopAuthStatus.Revoked,
  GQL.ShopAuthStatus.Disconnected,
]);

export interface ShopAuthFacts {
  authStatus: string;
  refreshTokenExpiresAt?: string | null;
}

/**
 * Whether a shop needs its owner to look at its authorization: it has already lost it (expired,
 * revoked, disconnected), or its refresh token ends within a week (one that already ended counts).
 * A shop still waiting for its first authorization is not an alert.
 */
export function shopNeedsAuthAttention(shop: ShopAuthFacts, now: number): boolean {
  if (LOST_AUTH_STATUSES.has(shop.authStatus)) return true;
  if (!shop.refreshTokenExpiresAt) return false;
  return Date.parse(shop.refreshTokenExpiresAt) - now <= SHOP_REFRESH_TOKEN_WARNING_MS;
}

export function countShopsNeedingAuthAttention(shops: readonly ShopAuthFacts[], now: number): number {
  return shops.filter((shop) => shopNeedsAuthAttention(shop, now)).length;
}
