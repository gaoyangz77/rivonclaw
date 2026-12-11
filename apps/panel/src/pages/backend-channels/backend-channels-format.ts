import type { TkBadgeTone } from "../../components/design-system/index.js";

/** The pages of one app in the developer console that the setup check points to. */
export type FeishuConsolePage = "auth" | "event" | "callback" | "version" | "baseinfo";

const CONSOLE_PAGE_PATHS: Record<FeishuConsolePage, string> = {
  auth: "/auth",
  event: "/event",
  callback: "/event?tab=callback",
  version: "/version",
  baseinfo: "/baseinfo",
};

/**
 * The Feishu (or Lark) developer console, where a person manages their apps: the app list, or one
 * app's own page when its id is given (its overview, or the `page` asked for). An account without a
 * domain is on Feishu.
 */
export function feishuConsoleUrl(domain: string | null | undefined, appId?: string, page?: FeishuConsolePage): string {
  const origin = domain === "LARK" ? "https://open.larksuite.com" : "https://open.feishu.cn";
  if (!appId) return `${origin}/app`;
  return `${origin}/app/${encodeURIComponent(appId)}${page ? CONSOLE_PAGE_PATHS[page] : ""}`;
}

/** Which console page fixes a row of the Feishu setup check. */
export function setupItemConsolePage(key: string): FeishuConsolePage {
  switch (key) {
    case "MESSAGE_EVENT":
      return "event";
    case "CARD_CALLBACK":
      return "callback";
    case "PUBLISHED":
    case "VISIBILITY":
      return "version";
    default:
      // PERMISSIONS and SELF_MANAGE_PERMISSION
      return "auth";
  }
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

/** Badge tone of a setup row's status; the text comes from `backendChannels.setup.*`. */
export function setupStatusTone(status: string): TkBadgeTone {
  switch (status) {
    case "OK":
      return "success";
    case "NEEDS_CHANGE":
      return "danger";
    case "NOTICE":
      return "warning";
    default:
      return "neutral";
  }
}
