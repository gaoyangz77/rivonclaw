import { GQL } from "@rivonclaw/core";
import { apiUrl, type PageLocation } from "./web-api-origin.js";

/**
 * The id of the Panel build this bundle is: `<commit>.<UTC build time>`, injected by `vite.config.ts`
 * and written to `panel-release.json` by the same build, which is what the release script publishes.
 */
export const OWN_PANEL_RELEASE_ID: string = __PANEL_RELEASE_ID__;

const CHANNEL_HOSTNAME = /^(app|dev)\.[^.]+\..+$/i;

/**
 * The release channel the page is served on: `app.<domain>` is production, `dev.<domain>` the
 * preview. Any other host (localhost, staging, the demo site) has none, so no release check runs.
 */
export function panelReleaseChannel(
  location: Pick<PageLocation, "hostname"> = window.location,
): GQL.PanelReleaseChannel | null {
  const match = CHANNEL_HOSTNAME.exec(location.hostname);
  if (!match) return null;
  return match[1].toLowerCase() === "app"
    ? GQL.PanelReleaseChannel.Production
    : GQL.PanelReleaseChannel.Staging;
}

/** Whether the served build is another one than this bundle. Difference only: a rollback serves an older build. */
export function isOtherRelease(servedReleaseId: string, ownReleaseId: string = OWN_PANEL_RELEASE_ID): boolean {
  return servedReleaseId !== "" && servedReleaseId !== ownReleaseId;
}

export const PANEL_RELEASE_QUERY =
  "query PanelRelease($channel: PanelReleaseChannel!) { panelRelease(channel: $channel) { releaseId } }";

export const PANEL_RELEASE_AVAILABLE_SUBSCRIPTION =
  "subscription PanelReleaseAvailable($channel: PanelReleaseChannel!) { panelReleaseAvailable(channel: $channel) { releaseId } }";

/**
 * The release the channel serves now, asked once over plain HTTP (the query needs no sign-in).
 * Null when the page has no channel or the channel has no release recorded.
 */
export async function fetchServedPanelReleaseId(
  location: PageLocation = window.location,
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): Promise<string | null> {
  const channel = panelReleaseChannel(location);
  if (!channel) return null;
  const response = await fetchImpl(apiUrl("/api/graphql", location), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: PANEL_RELEASE_QUERY, variables: { channel } }),
  });
  if (!response.ok) throw new Error(`panelRelease query failed: ${response.status}`);
  const body = (await response.json()) as {
    data?: { panelRelease?: { releaseId: string } | null };
    errors?: Array<{ message?: string }>;
  };
  if (body.errors?.length) throw new Error(body.errors.map((e) => e.message).join("; "));
  return body.data?.panelRelease?.releaseId ?? null;
}
