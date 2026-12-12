// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SwatchPartsLab } from "./SwatchPartsLab.js";

afterEach(cleanup);

describe("SwatchPartsLab (Design System page, section 32)", () => {
  it("shows a summary row, a spacer, child rows and the sort arrow", () => {
    const { container } = render(<SwatchPartsLab />);
    expect(container.querySelector(".tk-v1-table-summary-row")).not.toBeNull();
    expect(container.querySelector(".tk-v1-table-spacer-row")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-table-child-row")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-table-sort-arrow")).not.toBeNull();
  });

  it("shows the billing tiles", () => {
    const { container } = render(<SwatchPartsLab />);
    expect(container.querySelector(".tk-v1-fact-tile")).not.toBeNull();
    expect(container.querySelector('.tk-v1-action-tile[data-active="true"]')).not.toBeNull();
    expect(container.querySelector(".tk-v1-nested-group .tk-v1-action-tile")).not.toBeNull();
    expect(container.querySelector(".tk-v1-action-zone-danger")).not.toBeNull();
  });

  it("moves the chosen mark to the swatch that was clicked", () => {
    render(<SwatchPartsLab />);
    const [live] = screen.getAllByRole("radiogroup");
    const rose = live!.querySelector('[aria-label="Rose"]')!;
    expect(rose.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(rose);
    expect(rose.getAttribute("aria-checked")).toBe("true");
  });
});
