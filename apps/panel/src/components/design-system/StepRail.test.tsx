// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { TkStepRail } from "./StepRail.js";
import { TkStepIntro } from "./StepIntro.js";

afterEach(cleanup);

const STEPS = [
  { id: "shop", title: "Shop and products", summary: "Lumen Home · 1 product", state: "done" },
  { id: "goal", title: "Goal and filters", summary: "List · 100 a day", state: "todo" },
  { id: "msg", title: "First message", summary: "Needs a link", state: "attention" },
  { id: "go", title: "Confirm", summary: "Finish the steps before", state: "locked" },
] as const;

describe("TkStepRail", () => {
  it("is an ordered list named by its label, with the current step marked", () => {
    render(<TkStepRail label="Plan steps" steps={STEPS} current="goal" />);
    const list = screen.getByRole("list", { name: "Plan steps" });
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items.map((item) => item.dataset.state)).toEqual([
      "done",
      "todo",
      "attention",
      "locked",
    ]);
    expect(items.map((item) => item.dataset.current)).toEqual(["false", "true", "false", "false"]);
    const current = list.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toContain("Goal and filters");
  });

  it("shows each step's title and summary, and a marker that says its state", () => {
    render(<TkStepRail label="Plan steps" steps={STEPS} current="goal" />);
    expect(screen.getByText("Lumen Home · 1 product")).toBeTruthy();
    const markers = Array.from(document.querySelectorAll(".tk-v1-step-rail-marker"));
    expect(markers[0]?.querySelector("svg")).not.toBeNull(); // check
    expect(markers[1]?.textContent).toBe("2");
    expect(markers[2]?.textContent).toBe("!");
    expect(markers[3]?.querySelector("svg")).not.toBeNull(); // lock
  });

  it("is plain text without onSelect", () => {
    render(<TkStepRail label="Plan steps" steps={STEPS} current="goal" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("makes every step but a locked one a button, reporting the chosen id", () => {
    const onSelect = vi.fn();
    render(<TkStepRail label="Plan steps" steps={STEPS} current="goal" onSelect={onSelect} />);
    expect(screen.getAllByRole("button")).toHaveLength(4);
    const locked = screen.getByRole("button", { name: /Confirm/ }) as HTMLButtonElement;
    expect(locked.disabled).toBe(true);
    fireEvent.click(locked);
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Shop and products/ }));
    expect(onSelect).toHaveBeenCalledWith("shop");
  });

  it("renders the foot note under the list", () => {
    render(<TkStepRail label="Plan steps" steps={STEPS} current="goal" foot="Saving keeps this step." />);
    expect(document.querySelector(".tk-v1-step-rail-foot")?.textContent).toBe(
      "Saving keeps this step.",
    );
  });

  it("throws when the current step is not one of the steps", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TkStepRail label="Plan steps" steps={STEPS} current="nope" />)).toThrow(
      /not one of the steps/,
    );
    quiet.mockRestore();
  });
});

describe("TkStepIntro", () => {
  it("is a heading with one description line", () => {
    render(<TkStepIntro title="Scope">Pick the shop and the products.</TkStepIntro>);
    expect(screen.getByRole("heading", { level: 3, name: "Scope" })).toBeTruthy();
    expect(screen.getByText("Pick the shop and the products.").tagName).toBe("P");
  });

  it("omits the description line when there is none and takes the heading level", () => {
    render(<TkStepIntro title="Scope" headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Scope" })).toBeTruthy();
    expect(document.querySelector(".tk-v1-step-intro p")).toBeNull();
  });
});
