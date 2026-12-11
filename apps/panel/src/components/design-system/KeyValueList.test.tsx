// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { applySnapshot } from "mobx-state-tree";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { TkKeyValueList } from "./KeyValueList.js";

afterEach(() => {
  cleanup();
  applySnapshot(runtimeStatusStore.appSettings, { privacyMode: false });
});

describe("TkKeyValueList", () => {
  it("renders each label beside its value as a description list", () => {
    render(
      <TkKeyValueList
        items={[
          { label: "Region", value: "Thailand" },
          { label: "Platform", value: "TikTok Shop" },
        ]}
      />,
    );
    const list = document.querySelector("dl.tk-v1-kv-list");
    expect(list?.parentElement?.className).toContain("tk-v1-kv-label-md");
    const pairs = list?.querySelectorAll(".tk-v1-kv-pair") ?? [];
    expect(pairs).toHaveLength(2);
    expect(pairs[0].querySelector("dt")?.textContent).toBe("Region");
    expect(pairs[0].querySelector("dd")?.textContent).toBe("Thailand");
  });

  it("truncates a value on request and keeps the full text in its title", () => {
    render(
      <TkKeyValueList
        overflow="truncate"
        items={[{ label: "Address", value: "88 Sukhumvit Road, Khlong Toei, Bangkok 10110" }]}
      />,
    );
    const value = screen.getByText("88 Sukhumvit Road, Khlong Toei, Bangkok 10110");
    expect(value.getAttribute("title")).toBe("88 Sukhumvit Road, Khlong Toei, Bangkok 10110");
    expect(value.parentElement?.className).toContain("tk-v1-kv-value-truncate");
  });

  it("wraps by default and gives no tooltip", () => {
    render(<TkKeyValueList items={[{ label: "Note", value: "Ships on Fridays", span: "full" }]} />);
    const value = screen.getByText("Ships on Fridays");
    expect(value.getAttribute("title")).toBeNull();
    expect(value.closest(".tk-v1-kv-pair")?.className).toContain("tk-v1-kv-pair-full");
  });

  it("marks a sensitive value for privacy mode and drops its tooltip while masked", () => {
    applySnapshot(runtimeStatusStore.appSettings, { privacyMode: true });
    render(
      <TkKeyValueList
        overflow="truncate"
        items={[{ label: "Shop", value: "Windboss Benessere", sensitive: true }]}
      />,
    );
    const value = screen.getByText("Windboss Benessere");
    expect(value.getAttribute("data-tk-private")).toBe("text");
    expect(value.getAttribute("title")).toBeNull();
  });

  it("can stay in one column however wide its container is", () => {
    render(
      <TkKeyValueList columns="single" labelWidth="sm" items={[{ label: "A", value: "1" }]} />,
    );
    const root = document.querySelector(".tk-v1-kv");
    expect(root?.className).toContain("tk-v1-kv-single");
    expect(root?.className).toContain("tk-v1-kv-label-sm");
  });

  it("tightens the row pitch only when asked for the compact density", () => {
    const { rerender } = render(<TkKeyValueList items={[{ label: "A", value: "1" }]} />);
    expect(document.querySelector(".tk-v1-kv")?.className).not.toContain("tk-v1-kv-compact");
    rerender(<TkKeyValueList density="compact" items={[{ label: "A", value: "1" }]} />);
    expect(document.querySelector(".tk-v1-kv")?.className).toContain("tk-v1-kv-compact");
  });

  it("puts the full text of a truncated string value in the title of the whole value box", () => {
    render(
      <TkKeyValueList
        overflow="truncate"
        items={[{ label: "Product", value: "Brightloom Home · Brightloom Glow Desk Bar" }]}
      />,
    );
    const text = document.querySelector(".tk-v1-kv-value-text")!;
    expect(text.getAttribute("title")).toBe("Brightloom Home · Brightloom Glow Desk Bar");
  });
});
