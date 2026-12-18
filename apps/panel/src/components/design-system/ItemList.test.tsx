// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { TkItemList, TkItemListGroup, TkItemListRow } from "./ItemList.js";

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

describe("TkItemListGroup (README 6.85)", () => {
  it("is a section named by its own heading, with the aside and trailing run after the title", () => {
    render(
      <TkItemListGroup title="12 Dec" aside="Saturday" trailing={<span>3 unread</span>}>
        <TkItemList divided measure>
          <TkItemListRow title="Entry" />
        </TkItemList>
      </TkItemListGroup>,
    );
    const group = screen.getByRole("region", { name: /12 Dec/ });
    const heading = within(group).getByRole("heading", { level: 4 });
    expect(heading.textContent).toBe("12 DecSaturday3 unread");
    expect(within(group).getByRole("list").className).toContain("tk-v1-item-list-measure");
  });
});
