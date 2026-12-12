// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkMediaGrid, TkMediaTile } from "./MediaTile.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(cleanup);

const video = {
  kind: "video" as const,
  href: "https://www.tiktok.com/@a/video/1",
  cover: "https://img.example/c.jpg",
  label: "Video Sep 16",
  openLabel: "Open in TikTok",
  metric: "1.2K",
};

describe("TkMediaTile video", () => {
  it("is one link that opens in a new tab, named by its label", () => {
    render(<TkMediaTile {...video} />);
    const link = screen.getByRole("link", { name: "Video Sep 16" });
    expect(link.getAttribute("href")).toBe(video.href);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.getByText("Open in TikTok")).toBeTruthy();
    expect(screen.getByText("1.2K")).toBeTruthy();
  });

  it("loads the cover lazily without a referrer", () => {
    const { container } = render(<TkMediaTile {...video} coverAlt="cover" />);
    const img = container.querySelector("img")!;
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(img.getAttribute("alt")).toBe("cover");
  });

  it("falls back to a plain surface, still a link, when the cover fails to load", () => {
    const { container } = render(<TkMediaTile {...video} />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    const link = screen.getByRole("link", { name: "Video Sep 16" });
    expect(link.className).toContain("tk-v1-media-tile-plain");
    expect(link.querySelector(".tk-v1-media-tile-placeholder-icon")).not.toBeNull();
  });

  it("shows the same fallback when there is no cover, and retries a new cover", () => {
    const { container, rerender } = render(<TkMediaTile {...video} cover={null} />);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link").className).toContain("tk-v1-media-tile-plain");
    rerender(<TkMediaTile {...video} cover="https://img.example/a.jpg" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    rerender(<TkMediaTile {...video} cover="https://img.example/b.jpg" />);
    expect(container.querySelector("img")).not.toBeNull();
  });
});

describe("TkMediaTile video without an address", () => {
  it("shows the cover but is not a link and has no open overlay", () => {
    const { container } = render(<TkMediaTile {...video} href={null} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("group", { name: "Video Sep 16" })).toBeTruthy();
    expect(container.querySelector("img")).not.toBeNull();
    expect(screen.queryByText("Open in TikTok")).toBeNull();
    expect(screen.getByText("1.2K")).toBeTruthy();
  });

  it("falls back to the plain surface when it also has no cover", () => {
    const { container } = render(<TkMediaTile {...video} href={undefined} cover={null} />);
    const group = screen.getByRole("group", { name: "Video Sep 16" });
    expect(group.className).toContain("tk-v1-media-tile-plain");
    expect(group.className).toContain("tk-v1-media-tile-static");
    expect(container.querySelector(".tk-v1-media-tile-placeholder-icon")).not.toBeNull();
  });
});

describe("TkMediaTile live", () => {
  it("is not a link, carries the badge and lines, and describes why it cannot be opened", () => {
    render(
      <TkMediaTile
        kind="live"
        label="LIVE Sep 16"
        badge="LIVE"
        primary="Sep 16"
        secondary="20:30"
        note="No replay link"
      />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    const tile = screen.getByRole("group", { name: "LIVE Sep 16" });
    expect(tooltipTextOf(tile)).toBe("No replay link");
    const describedBy = tile.getAttribute("aria-describedby")!;
    expect(document.getElementById(describedBy)!.textContent).toBe("No replay link");
    expect(screen.getByText("LIVE")).toBeTruthy();
    expect(screen.getByText("20:30")).toBeTruthy();
  });
});

describe("TkMediaTile more", () => {
  it("is a button that reports the click", () => {
    const onClick = vi.fn();
    render(<TkMediaTile kind="more" label="View all, 5 more" count={5} moreLabel="View all" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "View all, 5 more" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("+5")).toBeTruthy();
  });
});

describe("TkMediaGrid", () => {
  it("is a named list with one item per tile and the requested size", () => {
    const { container } = render(
      <TkMediaGrid size="grid" label="Posts">
        <TkMediaTile {...video} size="grid" />
        <TkMediaTile {...video} size="grid" />
      </TkMediaGrid>,
    );
    const list = screen.getByRole("list", { name: "Posts" });
    expect(list.className).toContain("tk-v1-media-grid-grid");
    expect(container.querySelectorAll("li")).toHaveLength(2);
  });
});
