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
});
