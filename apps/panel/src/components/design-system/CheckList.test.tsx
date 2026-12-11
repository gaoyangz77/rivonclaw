// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { TkBadge } from "./Primitives.js";
import { TkCheckList, TkCheckListItem } from "./CheckList.js";

afterEach(cleanup);

describe("TkCheckList", () => {
  it("is a list with one row per statement, ok by default", () => {
    const { container } = render(
      <TkCheckList aria-label="What you can rely on">
        <TkCheckListItem>Official authorisation only.</TkCheckListItem>
        <TkCheckListItem>Unlink any time.</TkCheckListItem>
      </TkCheckList>,
    );
    const list = screen.getByRole("list", { name: "What you can rely on" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(container.querySelectorAll('[data-state="ok"]')).toHaveLength(2);
    expect(container.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(2);
  });

  it("shows each state and a trailing badge", () => {
    const { container } = render(
      <TkCheckList>
        <TkCheckListItem state="fail" badge={<TkBadge tone="danger">Cannot filter</TkBadge>}>
          Only creators who post daily
        </TkCheckListItem>
        <TkCheckListItem state="warning">Close match</TkCheckListItem>
        <TkCheckListItem state="pending">Not checked yet</TkCheckListItem>
      </TkCheckList>,
    );
    expect(
      ["fail", "warning", "pending"].map((s) => container.querySelectorAll(`[data-state="${s}"]`).length),
    ).toEqual([1, 1, 1]);
    expect(container.querySelector(".tk-v1-check-list-badge")?.textContent).toBe("Cannot filter");
  });

  it("gives a screen reader the state through stateLabel, ahead of the statement", () => {
    render(
      <TkCheckList>
        <TkCheckListItem state="fail" stateLabel="Needs attention">
          Shop rules not saved
        </TkCheckListItem>
      </TkCheckList>,
    );
    expect(screen.getByRole("listitem").textContent).toBe("Needs attentionShop rules not saved");
  });
});
