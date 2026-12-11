import type { TkBadgeTone } from "../../components/design-system/index.js";

/**
 * The Feishu (or Lark) developer console, where a person manages their apps: the app list, or one
 * app's own page when its id is given. An account without a domain is on Feishu.
 */
export function feishuConsoleUrl(domain: string | null | undefined, appId?: string): string {
  const origin = domain === "LARK" ? "https://open.larksuite.com" : "https://open.feishu.cn";
  return appId ? `${origin}/app/${encodeURIComponent(appId)}` : `${origin}/app`;
}

/** Badge tone of a connection status; the label comes from `backendChannels.status.*`. */
export function connectionTone(status: string): TkBadgeTone {
  switch (status) {
    case "CONNECTED":
      return "success";
    case "CONNECTING":
    case "RECONNECTING":
      return "info";
    case "PAUSED":
      return "warning";
    case "FAILED":
      return "danger";
    default:
      return "neutral";
  }
}

export function peerTone(status: string): TkBadgeTone {
  if (status === "APPROVED") return "success";
  if (status === "REJECTED") return "danger";
  return "warning";
}
