// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkMetric } from "./Primitives.js";
import { TkStatGrid } from "./StatGrid.js";

afterEach(cleanup);

describe("TkStatGrid", () => {
  it("holds metric cards and takes the requested minimum card width", () => {
    render(
      <TkStatGrid minItemWidth="sm" data-testid="grid">
        <TkMetric label="Conversations" value="1,284" delta="+12%" note="Last 7 days" />
        <TkMetric label="Handed to a person" value="38" />
      </TkStatGrid>,
    );
    const grid = screen.getByTestId("grid");
    expect(grid.className).toContain("tk-v1-stat-grid-sm");
    expect(grid.querySelectorAll(":scope > .tk-v1-metric")).toHaveLength(2);
  });

  it("offers a 2xs width for five short numbers in one row of a dialog", () => {
    render(
      <TkStatGrid minItemWidth="2xs" data-testid="grid">
        <TkMetric label="Products" value="128" />
      </TkStatGrid>,
    );
    expect(screen.getByTestId("grid").className).toContain("tk-v1-stat-grid-2xs");
  });
});

describe("TkMetric", () => {
  it("prints a quiet note under the number only when given", () => {
    render(
      <>
        <TkMetric label="GMV" value="$48.2k" note="Credited to creators" />
        <TkMetric label="Orders" value="912" />
      </>,
    );
    expect(screen.getByText("Credited to creators").className).toBe("tk-v1-metric-note");
    expect(document.querySelectorAll(".tk-v1-metric-note")).toHaveLength(1);
  });

  it("puts an info tip after the label only when labelInfo is given", () => {
    render(
      <>
        <TkMetric label="Paid" labelInfo="Customers on a paid plan today." value="7" />
        <TkMetric label="Orders" value="912" />
      </>,
    );
    expect(screen.getByRole("button", { name: "Customers on a paid plan today." })).toBeTruthy();
    expect(document.querySelectorAll(".tk-v1-metric-label")).toHaveLength(1);
  });
});

describe("TkStatGrid minItemWidth", () => {
  it("names the xs width on the grid", () => {
    const { container } = render(
      <TkStatGrid minItemWidth="xs">
        <TkMetric label="A" value="1" />
      </TkStatGrid>,
    );
    expect(container.querySelector(".tk-v1-stat-grid-xs")).toBeTruthy();
  });
});
