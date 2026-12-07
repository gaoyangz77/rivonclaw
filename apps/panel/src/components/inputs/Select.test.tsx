// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Select } from "./Select.js";

const defaultInnerHeight = window.innerHeight;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Object.defineProperty(window, "innerHeight", { configurable: true, value: defaultInnerHeight });
});

describe("Select", () => {
  it("uses the caller-provided localized search placeholder", () => {
    render(
      <Select
        value=""
        onChange={() => {}}
        options={[{ value: "shop", label: "Shop" }]}
        placeholder="Select"
        searchable
        searchPlaceholder="搜索店铺"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Select/i }));
    expect(screen.getByPlaceholderText("搜索店铺")).toBeTruthy();
  });

  it("matches hidden search terms without rendering them as labels", () => {
    render(
      <Select
        value=""
        onChange={() => {}}
        options={[
          {
            value: "shop-1",
            label: "MXTK-02",
            searchTerms: ["Windboss Mexico"],
          },
          { value: "shop-2", label: "US flagship" },
        ]}
        placeholder="Select shop"
        searchable
        searchPlaceholder="Search shops"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Select shop/i }));
    fireEvent.change(screen.getByPlaceholderText("Search shops"), {
      target: { value: "windboss" },
    });

    expect(screen.getByText("MXTK-02")).toBeTruthy();
    expect(screen.queryByText("US flagship")).toBeNull();
    expect(screen.queryByText("Windboss Mexico")).toBeNull();
  });

  it("focuses searchable dropdowns without scrolling the page", async () => {
    const focusSpy = vi.spyOn(HTMLInputElement.prototype, "focus");
    render(
      <Select
        value=""
        onChange={() => {}}
        options={[{ value: "MX", label: "墨西哥" }]}
        placeholder="选择地区"
        searchable
        searchPlaceholder="搜索地区代码或名称"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /选择地区/i }));

    await waitFor(() => {
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    });
  });

  it("caps dropdown height and preserves a viewport gutter", () => {
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 820 });
    render(
      <Select
        value=""
        onChange={() => {}}
        options={[{ value: "shop", label: "Shop" }]}
        placeholder="Select"
        ariaLabel="height test select"
      />,
    );

    const trigger = screen.getByRole("button", { name: "height test select" });
    vi.spyOn(trigger, "getBoundingClientRect").mockReturnValue({
      top: 436,
      bottom: 516,
      left: 100,
      right: 400,
      width: 300,
      height: 80,
      x: 100,
      y: 436,
      toJSON: () => ({}),
    });
    fireEvent.click(trigger);

    const dropdown = document.querySelector<HTMLElement>(".custom-select-dropdown");
    expect(dropdown?.style.top).toBe("520px");
    expect(dropdown?.style.maxHeight).toBe("280px");
  });

  it("shows option status badges in both the trigger and dropdown", () => {
    const onChange = vi.fn();
    render(
      <Select
        value="running"
        onChange={onChange}
        options={[
          {
            value: "running",
            label: "MXTK-05 · v2",
            badge: "Running",
            badgeTone: "success",
          },
          {
            value: "ended",
            label: "MXTK-05 · v1",
            badge: "Ended",
            badgeTone: "neutral",
          },
        ]}
      />,
    );

    expect(screen.getByText("Running").classList.contains("success")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: /MXTK-05 · v2/i }));

    expect(screen.getAllByText("Running")).toHaveLength(2);
    expect(screen.getByText("Ended").classList.contains("neutral")).toBe(true);
    fireEvent.click(screen.getByRole("option", { name: /MXTK-05 · v1/i }));
    expect(onChange).toHaveBeenCalledWith("ended");
  });

  it("closes on an outside press even when a modal stops event propagation", () => {
    render(
      <div onMouseDown={(event) => event.stopPropagation()}>
        <Select
          value=""
          onChange={() => {}}
          options={[{ value: "shop", label: "Shop" }]}
          placeholder="Select"
        />
        <button type="button">Modal background</button>
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Select/i }));
    expect(document.querySelector(".custom-select-dropdown")).not.toBeNull();

    fireEvent.mouseDown(screen.getByRole("button", { name: "Modal background" }));
    expect(document.querySelector(".custom-select-dropdown")).toBeNull();
  });

  it("closes on Escape and returns focus to its trigger", () => {
    render(
      <Select
        value=""
        onChange={() => {}}
        options={[{ value: "shop", label: "Shop" }]}
        placeholder="Select"
      />,
    );

    const trigger = screen.getByRole("button", { name: /Select/i });
    fireEvent.click(trigger);
    expect(document.querySelector(".custom-select-dropdown")).not.toBeNull();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.querySelector(".custom-select-dropdown")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("exposes compact ghost styling as a shared variant", () => {
    render(
      <Select
        value="default"
        onChange={() => {}}
        options={[{ value: "default", label: "Thinking: Default" }]}
        size="compact"
        variant="ghost"
      />,
    );

    const root = document.querySelector(".custom-select");
    expect(root?.classList.contains("tk-v1-select-compact")).toBe(true);
    expect(root?.classList.contains("tk-v1-select-ghost")).toBe(true);
  });

  it("raises portal options above the modal that owns their trigger", () => {
    render(
      <div role="dialog" aria-modal="true" aria-label="Settings">
        <Select
          value=""
          onChange={() => {}}
          options={[{ value: "shop", label: "Shop" }]}
          placeholder="Select"
        />
      </div>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Select/i }));
    expect(
      document
        .querySelector(".custom-select-dropdown")
        ?.classList.contains("tk-v1-overlay-modal-child"),
    ).toBe(true);
  });

  it("exposes listbox/option semantics and supports keyboard navigation with focus return", async () => {
    const onChange = vi.fn();
    render(
      <Select
        value="a"
        onChange={onChange}
        ariaLabel="Choose shop"
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Choose shop" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });

    const listbox = screen.getByRole("listbox", { name: "Choose shop" });
    expect(listbox).toBeTruthy();
    const opts = screen.getAllByRole("option");
    expect(opts[0]?.getAttribute("aria-selected")).toBe("true");
    expect(opts[1]?.getAttribute("aria-selected")).toBe("false");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("b");
    expect(screen.queryByRole("listbox")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});
