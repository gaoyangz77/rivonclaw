// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TkOptionGrid } from "./OptionGrid.js";

afterEach(cleanup);

describe("TkOptionGrid", () => {
  it("is a div of medium options by default", () => {
    const { container } = render(<TkOptionGrid>x</TkOptionGrid>);
    const grid = container.firstElementChild as HTMLElement;
    expect(grid.tagName).toBe("DIV");
    expect(grid.classList.contains("tk-v1-option-grid-md")).toBe(true);
  });

  it("renders a list with the narrow column width when asked", () => {
    const { container } = render(
      <TkOptionGrid as="ul" minWidth="xs">
        <li>US</li>
      </TkOptionGrid>,
    );
    const grid = container.firstElementChild as HTMLElement;
    expect(grid.tagName).toBe("UL");
    expect(grid.classList.contains("tk-v1-option-grid-xs")).toBe(true);
  });
});
