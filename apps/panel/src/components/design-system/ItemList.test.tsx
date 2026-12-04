// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { TkItemList, TkItemListRow } from "./ItemList.js";

afterEach(cleanup);

describe("TkItemList", () => {
  it("renders each record with its description and trailing action", () => {
    render(
      <TkItemList>
        <TkItemListRow title="Shop A" description="Excerpt of A" action={<button type="button">Use</button>} />
        <TkItemListRow title="Shop B" />
      </TkItemList>,
    );
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("Shop A")).toBeTruthy();
    expect(within(rows[0]).getByText("Excerpt of A")).toBeTruthy();
    expect(within(rows[0]).getByRole("button", { name: "Use" })).toBeTruthy();
    expect(within(rows[1]).queryByRole("button")).toBeNull();
  });
});
