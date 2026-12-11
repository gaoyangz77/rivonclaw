// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkSelectableList, TkSelectableListItem } from "./SelectableList.js";

afterEach(cleanup);

describe("TkSelectableList", () => {
  it("marks exactly the selected row as current and reports a selection", () => {
    const onSelect = vi.fn();
    render(
      <TkSelectableList>
        <TkSelectableListItem title="Business prompt" description="12 follow" selected onSelect={() => {}} />
        <TkSelectableListItem title="Greeting" description="Not set" selected={false} onSelect={onSelect} />
      </TkSelectableList>,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    const current = screen.getByRole("button", { name: /Business prompt/ });
    const other = screen.getByRole("button", { name: /Greeting/ });
    expect(current.getAttribute("aria-current")).toBe("true");
    expect(other.getAttribute("aria-current")).toBeNull();
    expect(other.textContent).toContain("Not set");

    fireEvent.click(other);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("does not select a disabled row", () => {
    const onSelect = vi.fn();
    render(
      <TkSelectableList>
        <TkSelectableListItem title="Locked" selected={false} onSelect={onSelect} disabled />
      </TkSelectableList>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Locked" }));
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("TkSelectableList rail layout", () => {
  it("marks the rail layout and carries an icon, a trailing mark and a muted title", () => {
    const { container } = render(
      <TkSelectableList layout="rail">
        <TkSelectableListItem
          title="Brightloom US"
          description="Model ready"
          selected
          onSelect={() => {}}
          icon={<span data-testid="icon" />}
          trailing={<span data-testid="mark" />}
        />
        <TkSelectableListItem title="Empty shop" selected={false} muted onSelect={() => {}} />
      </TkSelectableList>,
    );
    expect(container.querySelector(".tk-v1-selectable-list-rail")).not.toBeNull();
    expect(container.querySelector(".tk-v1-selectable-list-item-rich")).not.toBeNull();
    expect(screen.getByTestId("icon")).toBeTruthy();
    expect(screen.getByTestId("mark")).toBeTruthy();
    expect(container.querySelector(".tk-v1-selectable-list-item-muted")?.textContent).toBe("Empty shop");
  });
});
