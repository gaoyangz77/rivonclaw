// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkTableFrame } from "./Primitives.js";
import { TkPlanRow } from "./PlanRow.js";

afterEach(cleanup);

function renderRow(state?: "default" | "current" | "unavailable") {
  render(
    <TkTableFrame>
      <table>
        <tbody>
          <TkPlanRow state={state} data-testid="row">
            <td>L2</td>
          </TkPlanRow>
        </tbody>
      </table>
    </TkTableFrame>,
  );
  return screen.getByTestId("row");
}

describe("TkPlanRow", () => {
  it("marks the current plan with aria-current and its state class", () => {
    const row = renderRow("current");
    expect(row.getAttribute("aria-current")).toBe("true");
    expect(row.classList.contains("tk-v1-plan-row-current")).toBe(true);
  });

  it("does not set aria-current for open or unavailable rows", () => {
    expect(renderRow().getAttribute("aria-current")).toBeNull();
    cleanup();
    const row = renderRow("unavailable");
    expect(row.getAttribute("aria-current")).toBeNull();
    expect(row.classList.contains("tk-v1-plan-row-unavailable")).toBe(true);
  });
});
