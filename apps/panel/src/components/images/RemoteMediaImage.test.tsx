// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";
import { applySnapshot } from "mobx-state-tree";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { RemoteMediaImage } from "./RemoteMediaImage.js";

const fetchJsonMock = vi.hoisted(() => vi.fn());
const hostState = vi.hoisted(() => ({ mediaCache: true }));

vi.mock("../../api/client.js", () => ({
  fetchJson: fetchJsonMock,
}));

vi.mock("../../host/index.js", () => ({
  hostSupports: (...capabilities: string[]) =>
    capabilities.every((cap) => (cap === "mediaCache" ? hostState.mediaCache : true)),
}));

function setPrivacyMode(enabled: boolean) {
  applySnapshot(runtimeStatusStore.appSettings, { privacyMode: enabled });
}

describe("RemoteMediaImage", () => {
  beforeEach(() => {
    hostState.mediaCache = true;
    fetchJsonMock.mockReset();
  });

  afterEach(() => {
    cleanup();
    setPrivacyMode(false);
  });

  it("waits for the resolver before assigning src to avoid eager upstream requests", async () => {
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/no-eager.jpeg";
    const proxyUrl = "https://media-cache.example.com/no-eager.jpeg";

    fetchJsonMock.mockResolvedValueOnce({
      sourceUrl,
      url: proxyUrl,
      proxied: true,
      route: "cn-relay",
    });

    render(<RemoteMediaImage alt="remote media eager guard" sourceUrl={sourceUrl} />);

    expect(screen.getByAltText("remote media eager guard").getAttribute("src")).toBeNull();

    await waitFor(() => {
      expect(screen.getByAltText("remote media eager guard").getAttribute("src")).toBe(proxyUrl);
    });
  });

  it("does not cache global-route original URLs so later CN relay resolves can replace them", async () => {
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/image.jpeg";
    const proxyUrl = "https://media-cache.example.com/image.jpeg";

    fetchJsonMock.mockResolvedValueOnce({
      sourceUrl,
      url: sourceUrl,
      proxied: false,
      route: "global",
    });

    const first = render(<RemoteMediaImage alt="remote media" sourceUrl={sourceUrl} />);

    await waitFor(() => expect(fetchJsonMock).toHaveBeenCalledTimes(1));
    expect(screen.getByAltText("remote media").getAttribute("src")).toBe(sourceUrl);

    first.unmount();

    fetchJsonMock.mockResolvedValueOnce({
      sourceUrl,
      url: proxyUrl,
      proxied: true,
      route: "cn-relay",
    });

    render(<RemoteMediaImage alt="remote media" sourceUrl={sourceUrl} />);

    await waitFor(() => {
      expect(screen.getByAltText("remote media").getAttribute("src")).toBe(proxyUrl);
    });
    expect(fetchJsonMock).toHaveBeenCalledTimes(2);
  });

  it("requests forced proxy resolution when cachePolicy is force", async () => {
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/avatar.jpeg";
    const proxyUrl = "https://media-cache.example.com/avatar.jpeg";

    fetchJsonMock.mockResolvedValueOnce({
      sourceUrl,
      url: proxyUrl,
      proxied: true,
      route: "global",
    });

    render(<RemoteMediaImage alt="remote avatar" cachePolicy="force" sourceUrl={sourceUrl} />);

    await waitFor(() => {
      expect(screen.getByAltText("remote avatar").getAttribute("src")).toBe(proxyUrl);
    });
    expect(fetchJsonMock).toHaveBeenCalledWith(expect.any(String), {
      method: "POST",
      body: JSON.stringify({ sourceUrl, forceProxy: true }),
    });
  });

  it.each([
    ["the files host", "https://files.tkcopilot.com/rivonclaw-assets/media-cache/2026-12/avatar.jpg"],
    ["the host older URLs carry", "https://minio.rivonclaw.com/rivonclaw-assets/media-cache/2026-06/avatar.jpg"],
  ])("renders a first-party object-storage URL on %s directly without resolving again", (_host, sourceUrl) => {
    render(<RemoteMediaImage alt="cached avatar" cachePolicy="force" sourceUrl={sourceUrl} />);

    expect(screen.getByAltText("cached avatar").getAttribute("src")).toBe(sourceUrl);
    expect(fetchJsonMock).not.toHaveBeenCalled();
  });

  it("resolves and paints a sensitive image while privacy mode is off", async () => {
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/product.jpeg";
    const proxyUrl = "https://media-cache.example.com/product.jpeg";

    fetchJsonMock.mockResolvedValueOnce({
      sourceUrl,
      url: proxyUrl,
      proxied: true,
      route: "cn-relay",
    });

    render(<RemoteMediaImage alt="product photo" sensitive sourceUrl={sourceUrl} />);

    await waitFor(() => {
      expect(screen.getByAltText("product photo").getAttribute("src")).toBe(proxyUrl);
    });
    expect(document.querySelector("[data-tk-private='media']")).toBeNull();
  });

  it("neither resolves nor paints a sensitive image while privacy mode is on", () => {
    setPrivacyMode(true);
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/masked-product.jpeg";

    render(
      <RemoteMediaImage
        alt="masked product photo"
        className="product-thumb"
        sensitive
        sourceUrl={sourceUrl}
      />,
    );

    const masked = document.querySelector<HTMLImageElement>("[data-tk-private='media']");
    expect(masked?.tagName).toBe("IMG");
    expect(masked?.classList.contains("product-thumb")).toBe(true);
    expect(masked?.getAttribute("alt")).toBe("");
    expect(masked?.getAttribute("src")?.startsWith("data:image/gif;base64,")).toBe(true);
    expect(masked?.getAttribute("src")).not.toContain(sourceUrl);
    expect(fetchJsonMock).not.toHaveBeenCalled();
  });

  it("leaves images alone that did not opt in to masking", () => {
    setPrivacyMode(true);
    const sourceUrl = "https://minio.rivonclaw.com/rivonclaw-assets/media-cache/creator.jpg";

    render(<RemoteMediaImage alt="creator avatar" sourceUrl={sourceUrl} />);

    expect(screen.getByAltText("creator avatar").getAttribute("src")).toBe(sourceUrl);
    expect(document.querySelector("[data-tk-private='media']")).toBeNull();
  });

  it("resolves a sensitive image only once privacy mode is turned off", async () => {
    setPrivacyMode(true);
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/late-product.jpeg";
    const proxyUrl = "https://media-cache.example.com/late-product.jpeg";

    fetchJsonMock.mockResolvedValueOnce({
      sourceUrl,
      url: proxyUrl,
      proxied: true,
      route: "cn-relay",
    });

    render(<RemoteMediaImage alt="late product photo" sensitive sourceUrl={sourceUrl} />);
    expect(fetchJsonMock).not.toHaveBeenCalled();

    setPrivacyMode(false);

    await waitFor(() => {
      expect(screen.getByAltText("late product photo").getAttribute("src")).toBe(proxyUrl);
    });
    expect(document.querySelector("[data-tk-private='media']")).toBeNull();
  });

  it("synchronously sets src without mediaCache and calls onImageError while hiding broken img on error", () => {
    hostState.mediaCache = false;
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/web-avatar.jpeg";
    const onImageError = vi.fn();

    render(
      <RemoteMediaImage
        alt="web creator avatar"
        sourceUrl={sourceUrl}
        onImageError={onImageError}
      />,
    );

    const img = screen.getByAltText("web creator avatar");
    expect(img.getAttribute("src")).toBe(
      "https://media.tkcopilot.com/tt/p16-oec-general-useast5.ttcdn-us.com/web-avatar.jpeg",
    );
    expect(fetchJsonMock).not.toHaveBeenCalled();

    fireEvent.error(img);

    expect(onImageError).toHaveBeenCalledTimes(1);
    expect(screen.queryByAltText("web creator avatar")).toBeNull();
  });

  it("renders nothing when sourceUrl is blank and not masked", () => {
    hostState.mediaCache = false;

    const { container } = render(<RemoteMediaImage alt="blank media" sourceUrl="   " />);

    expect(container.querySelector("img")).toBeNull();
  });

  it("calls onImageError and removes the broken img when desktop resolver returns the same failing URL", async () => {
    const sourceUrl = "https://p16-oec-general-useast5.ttcdn-us.com/same-url-fail.jpeg";
    const onImageError = vi.fn();

    fetchJsonMock.mockResolvedValue({
      sourceUrl,
      url: sourceUrl,
      proxied: false,
      route: "global",
    });

    render(
      <RemoteMediaImage
        alt="same url failure"
        sourceUrl={sourceUrl}
        onImageError={onImageError}
      />,
    );

    await waitFor(() => {
      expect(screen.getByAltText("same url failure").getAttribute("src")).toBe(sourceUrl);
    });

    fireEvent.error(screen.getByAltText("same url failure"));

    await waitFor(() => {
      expect(onImageError).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByAltText("same url failure")).toBeNull();
  });

  it("loads TikTok images through the media host on the web host", () => {
    hostState.mediaCache = false;
    render(
      <RemoteMediaImage
        alt="web host media"
        sourceUrl="https://p16-oec-sg.ibyteimg.com/web.jpeg?x-signature=a"
      />,
    );

    expect(screen.getByAltText("web host media").getAttribute("src")).toBe(
      "https://media.tkcopilot.com/tt/p16-oec-sg.ibyteimg.com/web.jpeg?x-signature=a",
    );
    expect(fetchJsonMock).not.toHaveBeenCalled();
  });

  it("keeps non-TikTok URLs unchanged on the web host", () => {
    hostState.mediaCache = false;
    render(<RemoteMediaImage alt="web host other" sourceUrl="https://example.com/o.jpeg" />);

    expect(screen.getByAltText("web host other").getAttribute("src")).toBe("https://example.com/o.jpeg");
  });

  it("does not use the media host on Desktop", async () => {
    const sourceUrl = "https://p16-oec-sg.ibyteimg.com/desktop.jpeg";
    fetchJsonMock.mockResolvedValueOnce({ sourceUrl, url: sourceUrl, proxied: false, route: "global" });

    render(<RemoteMediaImage alt="desktop media" sourceUrl={sourceUrl} />);

    await waitFor(() => expect(fetchJsonMock).toHaveBeenCalledTimes(1));
    await waitFor(() => {
      expect(screen.getByAltText("desktop media").getAttribute("src")).toBe(sourceUrl);
    });
  });
});
