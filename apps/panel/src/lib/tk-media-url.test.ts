import { beforeEach, describe, expect, it, vi } from "vitest";

const hostState = vi.hoisted(() => ({ mediaCache: false }));

vi.mock("../host/index.js", () => ({
  hostSupports: (...capabilities: string[]) =>
    capabilities.every((cap) => (cap === "mediaCache" ? hostState.mediaCache : true)),
}));

import { resolveWebMediaSrc, toTkMediaUrl } from "./tk-media-url.js";

describe("toTkMediaUrl", () => {
  it.each([
    "p16-oec-sg.ibyteimg.com",
    "p16-oec-general-useast5.ttcdn-us.com",
    "p19-common-sign.tiktokcdn-eu.com",
    "p16-sign.tiktokcdn.com",
    "p16-sign.tiktokcdn-us.com",
  ])("routes %s through the tk-media host", (host) => {
    expect(toTkMediaUrl(`https://${host}/a/b.jpeg`)).toBe(
      `https://tk-media.tkcopilot.com/${host}/a/b.jpeg`,
    );
  });

  it("keeps the query string", () => {
    expect(toTkMediaUrl("https://p16-oec-sg.ibyteimg.com/x.webp?x-expires=1&x-signature=a%2Bb%3D")).toBe(
      "https://tk-media.tkcopilot.com/p16-oec-sg.ibyteimg.com/x.webp?x-expires=1&x-signature=a%2Bb%3D",
    );
  });

  it("keeps an encoded path", () => {
    expect(toTkMediaUrl("https://p16-oec-sg.ibyteimg.com/a%20b/%E5%9B%BE.jpeg")).toBe(
      "https://tk-media.tkcopilot.com/p16-oec-sg.ibyteimg.com/a%20b/%E5%9B%BE.jpeg",
    );
  });

  it("returns null for a host outside the allowlist", () => {
    expect(toTkMediaUrl("https://example.com/a.jpeg")).toBeNull();
    expect(toTkMediaUrl("https://evilttcdn-us.com/a.jpeg")).toBeNull();
    expect(toTkMediaUrl("https://ttcdn-us.com.evil.test/a.jpeg")).toBeNull();
    expect(toTkMediaUrl("https://tk-media.tkcopilot.com/p16-oec-sg.ibyteimg.com/a.jpeg")).toBeNull();
    expect(toTkMediaUrl("https://ibyteimg.com/a.jpeg")).toBeNull();
    expect(toTkMediaUrl("https://v77.tiktokcdn.com/video.mp4")).toBeNull();
    expect(toTkMediaUrl("https://api16-normal-useast5.tiktokcdn-us.com/a.jpeg")).toBeNull();
  });

  it("returns null for non-https and unparseable URLs", () => {
    expect(toTkMediaUrl("http://p16-oec-sg.ibyteimg.com/a.jpeg")).toBeNull();
    expect(toTkMediaUrl("//p16-oec-sg.ibyteimg.com/a.jpeg")).toBeNull();
    expect(toTkMediaUrl("not a url")).toBeNull();
  });
});

describe("resolveWebMediaSrc", () => {
  const source = "https://p16-oec-sg.ibyteimg.com/a.jpeg?s=1";

  beforeEach(() => {
    hostState.mediaCache = false;
  });

  it("uses the media host on the web host", () => {
    expect(resolveWebMediaSrc(source)).toBe("https://tk-media.tkcopilot.com/p16-oec-sg.ibyteimg.com/a.jpeg?s=1");
  });

  it("leaves other URLs and empty values alone on the web host", () => {
    expect(resolveWebMediaSrc("https://example.com/a.jpeg")).toBe("https://example.com/a.jpeg");
    expect(resolveWebMediaSrc(undefined)).toBeUndefined();
    expect(resolveWebMediaSrc(null)).toBeUndefined();
  });

  it("leaves the URL unchanged on Desktop", () => {
    hostState.mediaCache = true;
    expect(resolveWebMediaSrc(source)).toBe(source);
  });
});
