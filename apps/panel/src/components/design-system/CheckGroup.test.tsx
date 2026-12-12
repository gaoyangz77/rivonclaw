// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkCheckGroup, TkCheckGroupItem } from "./CheckGroup.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(cleanup);

function renderGroup(overrides: Partial<Parameters<typeof TkCheckGroup>[0]> = {}) {
  const onCheckedChange = vi.fn();
  const onExpandedChange = vi.fn();
  const onItem = vi.fn();
  render(
    <TkCheckGroup
      label="Shop tools"
      count="1/2"
      checked={false}
      indeterminate
      onCheckedChange={onCheckedChange}
      checkboxLabel="Select Shop tools"
      expanded
      onExpandedChange={onExpandedChange}
      {...overrides}
    >
      <TkCheckGroupItem label="List shops" checked onChange={onItem} title="Lists the shops" />
      <TkCheckGroupItem label="Old tool" checked={false} onChange={onItem} unavailable />
    </TkCheckGroup>,
  );
  return { onCheckedChange, onExpandedChange, onItem };
}

describe("TkCheckGroup", () => {
  it("ticks every item from the header checkbox and shows the count", () => {
    const { onCheckedChange } = renderGroup();
    const box = screen.getByRole("checkbox", { name: "Select Shop tools" }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(screen.getByText("1/2")).toBeTruthy();
    fireEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("opens and closes from the group name, a real button with aria-expanded", () => {
    const { onExpandedChange } = renderGroup();
    const toggle = screen.getByRole("button", { name: "Shop tools" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(toggle);
    expect(onExpandedChange).toHaveBeenCalledWith(false);
  });

  it("hides the items from assistive technology while closed", () => {
    renderGroup({ expanded: false });
    expect(screen.queryByRole("checkbox", { name: "List shops" })).toBeNull();
  });

  it("changes one item and marks an unavailable one", () => {
    const { onItem } = renderGroup();
    fireEvent.click(screen.getByRole("checkbox", { name: "Old tool" }));
    expect(onItem).toHaveBeenCalledWith(true);
    expect(
      screen.getByText("Old tool").closest(".tk-v1-check-group-item-unavailable"),
    ).not.toBeNull();
    expect(
      tooltipTextOf(screen.getByText("List shops").closest(".tk-v1-check-group-item") as HTMLElement),
    ).toBe("Lists the shops");
  });
});
