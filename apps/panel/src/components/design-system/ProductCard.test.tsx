// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { applySnapshot } from "mobx-state-tree";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { TkProductCard, TkProductChip, TkProductChipGrid, TkProductCover } from "./ProductCard.js";

function setPrivacyMode(enabled: boolean) {
  act(() => {
    applySnapshot(runtimeStatusStore.appSettings, { privacyMode: enabled });
  });
}

afterEach(() => {
  cleanup();
  setPrivacyMode(false);
});

describe("TkProductCover", () => {
  it("loads the picture lazily without a referrer and hides it from assistive tech", () => {
    const { container } = render(<TkProductCover src="https://img.example/a.jpg" />);
    const img = container.querySelector("img")!;
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(img.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(img.getAttribute("alt")).toBe("");
    expect(container.querySelector(".tk-v1-product-cover")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("falls back to the placeholder without a picture or when it fails to load", () => {
    const { container, rerender } = render(<TkProductCover />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("svg")).not.toBeNull();
    rerender(<TkProductCover src="https://img.example/a.jpg" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
  });

  it("neither requests nor paints the picture while privacy mode is on", () => {
    const { container } = render(<TkProductCover src="https://img.example/a.jpg" />);
    expect(container.querySelector("img")).not.toBeNull();
    setPrivacyMode(true);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector(".tk-v1-product-cover svg")).not.toBeNull();
    setPrivacyMode(false);
    expect(container.querySelector("img")).not.toBeNull();
  });
});

describe("TkProductCard", () => {
  it("shows the title with its status badge, the meta lines and the trailing slot", () => {
    const { container } = render(
      <TkProductCard
        title="Glow Desk Bar"
        status={<span>On sale</span>}
        meta={["Home > Lamps", "Fetched 12-11"]}
        aside={<a href="#x">Open</a>}
      />,
    );
    expect(screen.getByText("Glow Desk Bar")).toBeTruthy();
    expect(screen.getByText("On sale")).toBeTruthy();
    expect(container.querySelectorAll(".tk-v1-product-meta")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Open" })).toBeTruthy();
  });

  it("marks the title as sensitive text so privacy mode can blur it", () => {
    render(<TkProductCard title="Glow Desk Bar" />);
    expect(screen.getByText("Glow Desk Bar").getAttribute("data-tk-private")).toBe("text");
  });

  it("has a compact size for an attachment line", () => {
    const { container } = render(<TkProductCard size="sm" title="T" />);
    expect(container.querySelector(".tk-v1-product-card-sm")).not.toBeNull();
    expect(container.querySelector(".tk-v1-product-cover-sm")).not.toBeNull();
  });
});

describe("TkProductChip", () => {
  it("is a toggle button named by title and meta, pressed when picked", () => {
    const onClick = vi.fn();
    render(
      <TkProductChipGrid label="Shop products">
        <TkProductChip
          title="Cloud Mist"
          meta={["$25.00 · ID 1"]}
          pressed
          onClick={onClick}
          data-testid="chip"
        />
        <TkProductChip title="Oak Tray" meta={["$49.00 · ID 2"]} />
      </TkProductChipGrid>,
    );
    expect(screen.getByRole("group", { name: "Shop products" })).toBeTruthy();
    const picked = screen.getByRole("button", { name: /Cloud Mist/ });
    expect(picked.getAttribute("aria-pressed")).toBe("true");
    expect(picked.getAttribute("data-testid")).toBe("chip");
    expect(screen.getByRole("button", { name: /Oak Tray/ }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    fireEvent.click(picked);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not click while disabled", () => {
    const onClick = vi.fn();
    render(<TkProductChip title="T" disabled onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});
