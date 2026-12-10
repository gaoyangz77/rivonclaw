import { DEFAULTS } from "@rivonclaw/core/defaults";
import { hostSupports } from "../host/index.js";

/**
 * TikTok CDN host suffixes the tk-media host (`DEFAULTS.domains.tkMedia`) serves.
 * MUST match the backend's tk-media allowlist: a host the backend does not list would be refused
 * there, while a host missing here simply keeps loading from TikTok directly.
 */
export const TK_MEDIA_HOST_SUFFIXES: readonly string[] = [
  "ibyteimg.com",
  "ttcdn-us.com",
  "tiktokcdn.com",
  "tiktokcdn-us.com",
  "tiktokcdn-eu.com",
];

function isAllowlistedTikTokHost(hostname: string): boolean {
  return TK_MEDIA_HOST_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
  );
}

/**
 * `https://<tk-media host>/<host><path>?<query>` for an allowlisted https TikTok image URL,
 * otherwise null. Path and query are carried over untouched (signed URLs stay valid).
 */
export function toTkMediaUrl(sourceUrl: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(sourceUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.port !== "") return null;
  if (!isAllowlistedTikTokHost(parsed.hostname)) return null;
  return `https://${DEFAULTS.domains.tkMedia}/${parsed.hostname}${parsed.pathname}${parsed.search}`;
}

/**
 * The URL to put in an `<img src>` for a possibly-TikTok image. On the web host (no Desktop media
 * cache) allowlisted TikTok images go through the tk-media host; on Desktop, and for every other
 * URL, the source is returned unchanged.
 */
export function resolveWebMediaSrc(sourceUrl: string): string;
export function resolveWebMediaSrc(sourceUrl: string | null | undefined): string | undefined;
export function resolveWebMediaSrc(sourceUrl: string | null | undefined): string | undefined {
  if (!sourceUrl) return sourceUrl ?? undefined;
  if (hostSupports("mediaCache")) return sourceUrl;
  return toTkMediaUrl(sourceUrl) ?? sourceUrl;
}
