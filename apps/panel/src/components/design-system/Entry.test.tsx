// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkLoadingScreen, TkPageEnter, tkPageEnterClass } from "./Entry.js";
import { TkPageFrame } from "./Primitives.js";

afterEach(cleanup);

describe("page entry and loading screen", () => {
  it("TkPageEnter wraps its children in the page entry class", () => {
    render(<TkPageEnter data-testid="wrap">Loading the page</TkPageEnter>);
    const node = screen.getByTestId("wrap");
    expect(node.classList.contains(tkPageEnterClass)).toBe(true);
    expect(node.textContent).toBe("Loading the page");
  });

  it("TkPageFrame carries the same entry motion", () => {
    const { container } = render(<TkPageFrame>Page</TkPageFrame>);
    expect(container.firstElementChild!.classList.contains(tkPageEnterClass)).toBe(true);
  });

  it("TkLoadingScreen shows its line, or nothing", () => {
    const { container, rerender } = render(<TkLoadingScreen>Loading</TkLoadingScreen>);
    expect(container.firstElementChild!.classList.contains("tk-v1-loading-screen")).toBe(true);
    expect(container.textContent).toBe("Loading");
    rerender(<TkLoadingScreen />);
    expect(container.textContent).toBe("");
  });
});
