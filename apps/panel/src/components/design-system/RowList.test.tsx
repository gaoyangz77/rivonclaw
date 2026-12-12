// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkRowList, TkRowListHeader, TkRowListRow } from "./RowList.js";

afterEach(cleanup);

describe("TkRowList (README 6.74)", () => {
  it("lays a header band over rows and marks an openable row interactive", () => {
    const { container } = render(
      <TkRowList aria-label="Creators">
        <TkRowListHeader aria-hidden="true">
          <span>Creator</span>
          <span>Owner</span>
        </TkRowListHeader>
        <TkRowListRow interactive data-testid="row">
          <span>Maya</span>
        </TkRowListRow>
        <TkRowListRow as="div">
          <span>Noor</span>
        </TkRowListRow>
      </TkRowList>,
    );
    expect(screen.getByLabelText("Creators").className).toContain("tk-v1-row-list");
    expect(container.querySelector(".tk-v1-row-list-header")?.textContent).toBe("CreatorOwner");
    const row = screen.getByTestId("row");
    expect(row.tagName).toBe("ARTICLE");
    expect(row.className).toContain("tk-v1-row-list-row-interactive");
    expect(container.querySelectorAll("div.tk-v1-row-list-row")).toHaveLength(1);
    expect(container.querySelectorAll(".tk-v1-row-list-row-interactive")).toHaveLength(1);
  });
});
