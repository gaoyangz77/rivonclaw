// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { TkSteps } from "./Steps.js";
import { TkModalSteps } from "./Overlays.js";

afterEach(cleanup);

const STEPS = [
  { id: "shop", label: "Connect shop" },
  { id: "rules", label: "Set rules" },
  { id: "go", label: "Go live" },
] as const;

describe("TkSteps", () => {
  it("is an ordered list named by its label, with the current step marked", () => {
    render(<TkSteps label="Setup steps" steps={STEPS} current="rules" />);
    const list = screen.getByRole("list", { name: "Setup steps" });
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items.map((item) => item.dataset.state)).toEqual(["done", "current", "upcoming"]);
    const current = list.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toContain("Set rules");
  });

  it("numbers upcoming and current steps and shows a check for finished ones", () => {
    render(<TkSteps label="Setup steps" steps={STEPS} current="go" />);
    const markers = Array.from(document.querySelectorAll(".tk-v1-step-marker"));
    expect(markers[0]?.querySelector("svg")).not.toBeNull();
    expect(markers[0]?.textContent).toBe("");
    expect(markers[1]?.querySelector("svg")).not.toBeNull();
    expect(markers[2]?.textContent).toBe("3");
  });

  it("is plain text without onSelect", () => {
    render(<TkSteps label="Setup steps" steps={STEPS} current="shop" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("makes every step a button with onSelect, reporting the chosen id", () => {
    const onSelect = vi.fn();
    render(<TkSteps label="Setup steps" steps={STEPS} current="rules" onSelect={onSelect} />);
    expect(screen.getAllByRole("button")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Go live" }));
    expect(onSelect).toHaveBeenCalledWith("go");
    expect(screen.getByRole("button", { name: "Set rules" }).getAttribute("aria-current")).toBe(
      "step",
    );
  });

  it("throws when the current step is not one of the steps", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TkSteps label="Setup steps" steps={STEPS} current="missing" />)).toThrow(
      /missing/,
    );
    quiet.mockRestore();
  });

  it("sits in its own band as a modal part", () => {
    const { container } = render(<TkModalSteps label="Setup steps" steps={STEPS} current="shop" />);
    expect(container.querySelector(".tk-v1-modal-steps > ol.tk-v1-steps")).not.toBeNull();
  });
});
