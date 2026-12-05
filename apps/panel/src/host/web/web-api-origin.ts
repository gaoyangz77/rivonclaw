/**
 * Where the browser build's API calls go (ADR-131).
 *
 * On the app host and its preview (`app.<domain>`, `dev.<domain>`) the Panel is static files and
 * the API is on its own host, `api.<domain>`. The demo site (`demo.<domain>`) has its own API host,
 * `api-demo.<domain>` (ADR-132). That is another origin on the same site, so the browser session
 * cookie still goes with the request. On any other host (staging, localhost) the host that served
 * the Panel also serves `/api`, and it is called same-origin.
 *
 * The sign-in pages (`server/web`, `src/api/api-origin.ts`) follow the same rule; the two builds
 * share a session and must agree on where it is kept.
 */
const API_SPLIT_HOSTNAME = /^(app|dev|demo)\.([^.]+\..+)$/i;

export type PageLocation = Pick<Location, "protocol" | "hostname" | "host">;

function splitApiHost(location: PageLocation): string | null {
  const match = API_SPLIT_HOSTNAME.exec(location.hostname);
  if (!match) return null;
  return `${match[1].toLowerCase() === "demo" ? "api-demo" : "api"}.${match[2]}`;
}

/** The URL of an API path (`/api/...`) for a page on `location`: absolute on a split host, the path itself elsewhere. */
export function apiUrl(path: string, location: PageLocation = window.location): string {
  const host = splitApiHost(location);
  return host ? `${location.protocol}//${host}${path}` : path;
}

/** The WebSocket URL of an API path for a page on `location`. */
export function apiWebSocketUrl(path: string, location: PageLocation = window.location): string {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${splitApiHost(location) ?? location.host}${path}`;
}
