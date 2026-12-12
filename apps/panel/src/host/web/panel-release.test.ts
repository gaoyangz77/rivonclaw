import { describe, expect, it, vi } from "vitest";
import {
  fetchServedPanelReleaseId,
  isOtherRelease,
  panelReleaseChannel,
} from "./panel-release.js";
import type { PageLocation } from "./web-api-origin.js";

function page(url: string): PageLocation {
  const { protocol, hostname, host } = new URL(url);
  return { protocol, hostname, host };
}

describe("release channel of a page", () => {
  it.each([
    ["https://app.tkcopilot.com/x", "PRODUCTION"],
    ["https://APP.example.co.uk/x", "PRODUCTION"],
    ["https://dev.tkcopilot.com/", "STAGING"],
  ])("%s is %s", (url, channel) => {
    expect(panelReleaseChannel(page(url))).toBe(channel);
  });

  it.each([
    "https://demo.tkcopilot.com/",
    "https://stg.tkcopilot.com/",
    "https://appx.tkcopilot.com/",
    "http://localhost:5391/",
    "http://app.localhost:5391/",
    "http://127.0.0.1:5391/",
  ])("%s has no channel, so no release check", (url) => {
    expect(panelReleaseChannel(page(url))).toBeNull();
  });
});

describe("another build is served", () => {
  it("is true only for a known id that differs from this build, in either direction", () => {
    expect(isOtherRelease("", "a.1")).toBe(false);
    expect(isOtherRelease("a.1", "a.1")).toBe(false);
    expect(isOtherRelease("b.2", "a.1")).toBe(true);
    // a rollback serves an older build; it is still another build
    expect(isOtherRelease("a.0", "a.1")).toBe(true);
  });
});

describe("the one-off served build query", () => {
  it("asks the API host of the page's channel and returns the id", async () => {
    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ data: { panelRelease: { releaseId: "b.2" } } })),
    );
    const id = await fetchServedPanelReleaseId(page("https://dev.tkcopilot.com/"), fetchImpl as never);
    expect(id).toBe("b.2");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.tkcopilot.com/api/graphql");
    expect(JSON.parse(init.body as string).variables).toEqual({ channel: "STAGING" });
  });

  it("asks nothing on a host without a channel", async () => {
    const fetchImpl = vi.fn();
    expect(await fetchServedPanelReleaseId(page("http://localhost:5391/"), fetchImpl as never)).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("is null when the channel has no release recorded and throws on a failed request", async () => {
    const none = vi.fn(async () => new Response(JSON.stringify({ data: { panelRelease: null } })));
    expect(await fetchServedPanelReleaseId(page("https://app.tkcopilot.com/"), none as never)).toBeNull();
    const down = vi.fn(async () => new Response("no", { status: 502 }));
    await expect(fetchServedPanelReleaseId(page("https://app.tkcopilot.com/"), down as never)).rejects.toThrow("502");
  });
});
