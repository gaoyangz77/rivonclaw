import type { TkBadgeTone } from "../../components/design-system/index.js";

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
