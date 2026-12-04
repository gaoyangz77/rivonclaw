// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkMasterDetail } from "./MasterDetail.js";

afterEach(cleanup);

describe("TkMasterDetail", () => {
  it("renders the master before the detail so the stacked order reads list first", () => {
    render(
      <TkMasterDetail master={<nav aria-label="Groups">master</nav>} data-testid="layout">
        <section aria-label="Selected">detail</section>
      </TkMasterDetail>,
    );
    const layout = screen.getByTestId("layout");
    expect(layout.classList.contains("tk-v1-master-detail")).toBe(true);
    const columns = Array.from(layout.children);
    expect(columns).toHaveLength(2);
    expect(columns[0].contains(screen.getByRole("navigation", { name: "Groups" }))).toBe(true);
    expect(columns[1].contains(screen.getByRole("region", { name: "Selected" }))).toBe(true);
  });
});
