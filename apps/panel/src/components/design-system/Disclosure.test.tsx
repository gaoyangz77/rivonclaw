// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkDisclosure } from "./Disclosure.js";

afterEach(cleanup);

describe("TkDisclosure", () => {
  it("is a closed button over a hidden region, joined by aria-controls", () => {
    render(
      <TkDisclosure label="More">
        <a href="#x">Inside</a>
      </TkDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: "More" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    const region = document.getElementById(trigger.getAttribute("aria-controls")!)!;
    expect(region.hidden).toBe(true);
    expect(screen.queryByRole("link", { name: "Inside" })).toBeNull();
  });

  it("opens and closes itself when uncontrolled, and reports the change", () => {
    const onOpenChange = vi.fn();
    render(
      <TkDisclosure label="More" onOpenChange={onOpenChange}>
        <a href="#x">Inside</a>
      </TkDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: "More" });
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "Inside" })).toBeTruthy();
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("starts open with defaultOpen", () => {
    render(
      <TkDisclosure label="More" defaultOpen>
        <span>Body</span>
      </TkDisclosure>,
    );
    expect(screen.getByRole("button", { name: "More" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("follows `open` when controlled and only asks to change", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <TkDisclosure label="More" open={false} onOpenChange={onOpenChange}>
        <span>Body</span>
      </TkDisclosure>,
    );
    const trigger = screen.getByRole("button", { name: "More" });
    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    rerender(
      <TkDisclosure label="More" open onOpenChange={onOpenChange}>
        <span>Body</span>
      </TkDisclosure>,
    );
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("keeps the count badge and the hint inside the one trigger button", () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <TkDisclosure label={open ? "Hide" : "Show"} count={3} hint="rules" open={open} onOpenChange={setOpen}>
          <span>Body</span>
        </TkDisclosure>
      );
    }
    render(<Harness />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    const trigger = screen.getByRole("button", { name: /Show/ });
    expect(trigger.querySelector(".tk-v1-badge")?.textContent).toBe("3");
    expect(trigger.querySelector(".tk-v1-disclosure-hint")?.textContent).toBe("rules");
    fireEvent.click(trigger);
    expect(screen.getByRole("button", { name: /Hide/ })).toBeTruthy();
  });

  it("shows a count of zero", () => {
    render(
      <TkDisclosure label="Filter" count={0}>
        <span>Body</span>
      </TkDisclosure>,
    );
    expect(document.querySelector(".tk-v1-badge")?.textContent).toBe("0");
  });
});
