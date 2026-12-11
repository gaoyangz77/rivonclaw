import { GQL, normalizeWeixinAccountId } from "@rivonclaw/core";

/**
 * A notice route is stored as `<channel>:<accountId>` plus a recipient, and the backend resolves it
 * (`channels/outbound/ChannelAccountReference.ts` there). This is the Panel's side of that mapping for
 * the channel accounts that run on the backend: what to store for one, and which one a stored value
 * names, including the values the desktop app stored.
 */
const ROUTE_CHANNEL: Record<GQL.ChannelPlatform, string> = {
  [GQL.ChannelPlatform.Feishu]: "feishu",
  [GQL.ChannelPlatform.Wechat]: "openclaw-weixin",
};

export type RouteAccount = Pick<GQL.AgentChannelAccount, "platform" | "platformAccountId">;

/** What to store for a route through this account. */
export function backendRouteOf(account: RouteAccount): string {
  return `${ROUTE_CHANNEL[account.platform]}:${account.platformAccountId}`;
}

/** The desktop app's id of a Feishu account: the app id made safe, then 8 hex of its hash. */
function desktopFeishuIdPattern(appId: string): RegExp {
  // Only [a-z0-9_-] survives, so the result needs no escaping in the pattern.
  const safe = appId
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return new RegExp(`^feishu-${safe}-[0-9a-f]{8}$`);
}

/**
 * The account a stored route names, among `accounts` (those a notice can be sent through). Null when
 * it names none of them, or more than one could be meant.
 */
export function findRouteAccount<T extends RouteAccount>(
  route: string,
  accounts: readonly T[],
): T | null {
  const colon = route.indexOf(":");
  if (colon < 0) return null;
  const channel = route.slice(0, colon).trim();
  const accountId = route.slice(colon + 1).trim();
  const candidates = accounts.filter((account) => ROUTE_CHANNEL[account.platform] === channel);

  // The desktop app's name for "the only Feishu account".
  if (channel === ROUTE_CHANNEL.FEISHU && accountId === "default") {
    return candidates.length === 1 ? candidates[0]! : null;
  }
  return (
    candidates.find((account) =>
      account.platform === GQL.ChannelPlatform.Wechat
        ? // The desktop app wrote `xxx-im-bot` for iLink's `xxx@im.bot`.
          normalizeWeixinAccountId(account.platformAccountId) ===
          normalizeWeixinAccountId(accountId)
        : account.platformAccountId === accountId ||
          desktopFeishuIdPattern(account.platformAccountId).test(accountId),
    ) ?? null
  );
}
