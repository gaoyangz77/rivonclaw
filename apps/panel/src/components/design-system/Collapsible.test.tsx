// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkCollapsible } from "./Collapsible.js";

afterEach(cleanup);

function Disclosure({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls="more" onClick={() => setOpen(!open)}>
        More
      </button>
      <TkCollapsible id="more" open={open}>
        <a href="#x">Inside</a>
      </TkCollapsible>
    </>
  );
}

describe("TkCollapsible (README 6.33)", () => {
  it("is hidden while closed, so its content is out of the tab order and the accessibility tree", () => {
    render(<Disclosure />);
    const region = document.getElementById("more")!;
    expect(region.hidden).toBe(true);
    expect(region.getAttribute("data-state")).toBe("closed");
    expect(screen.queryByRole("link", { name: "Inside" })).toBeNull();
  });

  it("opens and closes in place under its trigger's aria-controls", () => {
    render(<Disclosure />);
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    const region = document.getElementById("more")!;
    expect(region.hidden).toBe(false);
    expect(region.getAttribute("data-state")).toBe("open");
    expect(screen.getByRole("link", { name: "Inside" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(region.hidden).toBe(true);
  });

  it("wraps its content in one clipping box, which is what the height animation grows", () => {
    render(<Disclosure initiallyOpen />);
    const region = document.getElementById("more")!;
    expect(region.className).toContain("tk-v1-collapsible");
    expect(region.firstElementChild?.className).toBe("tk-v1-collapsible-content");
    expect(region.firstElementChild?.textContent).toBe("Inside");
  });
});
