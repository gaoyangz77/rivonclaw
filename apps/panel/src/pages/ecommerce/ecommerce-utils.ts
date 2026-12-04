import type { TkBadgeTone } from "../../components/design-system/index.js";
import { DRAWER_TABS, type DrawerTab } from "./ecommerce-types.js";

/** OAuth authorization timeout in milliseconds (5 minutes). */
export const OAUTH_TIMEOUT_MS = 5 * 60 * 1000;

/** Balance threshold below which we show a "low balance" warning. */
export const LOW_BALANCE_THRESHOLD = 50;

/** Days before expiry to show a "balance expiring" warning. */
export const EXPIRY_WARNING_DAYS = 2;

export function isBalanceLow(balance: number): boolean {
  return balance > 0 && balance < LOW_BALANCE_THRESHOLD;
}

export function isBalanceExpiringSoon(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  const diff = new Date(expiresAt).getTime() - Date.now();
  return diff > 0 && diff < EXPIRY_WARNING_DAYS * 24 * 60 * 60 * 1000;
}

export function isBalanceExpired(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() < Date.now();
}

export function hasUpgradeRequired(err: unknown): boolean {
  if (err && typeof err === "object" && "graphQLErrors" in err) {
    const gqlErrors = (
      err as { graphQLErrors: Array<{ extensions?: { upgradeRequired?: boolean } }> }
    ).graphQLErrors;
    return gqlErrors?.some((e) => e.extensions?.upgradeRequired === true) ?? false;
  }
  return false;
}

export function formatBalanceDisplay(
  balance: number | undefined | null,
  tier: string | undefined | null,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string {
  if (balance === undefined || balance === null) return "\u2014";
  if (tier)
    return t("tiktokShops.balance.of", {
      balance,
      tier: t(`tiktokShops.tier.${tier}`, { defaultValue: tier }),
    });
  return t("tiktokShops.balance.remaining", { balance });
}

export function getAuthStatusBadgeTone(status: string): TkBadgeTone {
  switch (status) {
    case "AUTHORIZED":
      return "success";
    case "TOKEN_EXPIRED":
      return "warning";
    case "REVOKED":
    case "PENDING_AUTH":
      return "danger";
    default:
      return "neutral";
  }
}

/**
 * TikTok's standard number of Creators a Shop may contact per day. Backend
 * applies the same value as the schema default for newly connected Shops.
 */
export const DEFAULT_DAILY_CREATOR_OUTREACH_LIMIT = 10_000;

/**
 * The daily Creator outreach limit a Shop runs at. Shops connected before the
 * schema default existed have no stored value, so the seller sees the standard
 * allowance rather than a blank field. Once we can read the allowance back from
 * the Provider, only this function changes.
 */
export function resolveDailyCreatorOutreachLimit(
  persistedLimit: number | null | undefined,
): number {
  return persistedLimit ?? DEFAULT_DAILY_CREATOR_OUTREACH_LIMIT;
}

/**
 * The drawer tab a link asks for. A value that is not a tab (an old link to the removed Customer
 * Service or Affiliate tab) and the warehouse tab where the account cannot map warehouses both show
 * the overview.
 */
export function drawerTabFromLink(
  requested: string | null | undefined,
  warehouseMappingAvailable: boolean,
): DrawerTab {
  const tab = DRAWER_TABS.find((candidate) => candidate === requested) ?? "overview";
  return tab === "warehouseMapping" && !warehouseMappingAvailable ? "overview" : tab;
}
