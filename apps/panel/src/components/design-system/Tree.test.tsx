// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkTreeGroup, TkTreeList, TkTreeNode, TkTreeRow } from "./Tree.js";

afterEach(cleanup);

describe("TkTree", () => {
  it("renders a hierarchy as nested lists of nodes", () => {
    const { container } = render(
      <TkTreeList>
        <TkTreeNode>
          <TkTreeRow identity="Lead" />
          <TkTreeList nested>
            <TkTreeNode>
              <TkTreeRow identity="Report" />
            </TkTreeNode>
          </TkTreeList>
        </TkTreeNode>
      </TkTreeList>,
    );
    const lists = container.querySelectorAll("ul.tk-v1-tree-list");
    expect(lists).toHaveLength(2);
    expect(lists[0]?.classList.contains("tk-v1-tree-list-nested")).toBe(false);
    expect(lists[1]?.classList.contains("tk-v1-tree-list-nested")).toBe(true);
    expect(container.querySelectorAll("li.tk-v1-tree-node")).toHaveLength(2);
  });

  it("shows the controls and actions slots only when given", () => {
    const { container, rerender } = render(<TkTreeRow identity="Avery" />);
    expect(container.querySelector(".tk-v1-tree-row-controls")).toBeNull();
    expect(container.querySelector(".tk-v1-tree-row-actions")).toBeNull();
    rerender(<TkTreeRow identity="Avery" controls={<span>Reports to</span>} actions="Edit" />);
    expect(screen.getByText("Reports to").closest(".tk-v1-tree-row-controls")).toBeTruthy();
    expect(screen.getByText("Edit").classList.contains("tk-v1-tree-row-actions")).toBe(true);
  });

  it("titles a group and omits the count when none is given", () => {
    const { container, rerender } = render(<TkTreeGroup title="Unparented">body</TkTreeGroup>);
    expect(screen.getByText("Unparented").closest("header")).toBeTruthy();
    expect(container.querySelector("small")).toBeNull();
    rerender(
      <TkTreeGroup title="Unparented" count="3 BDs">
        body
      </TkTreeGroup>,
    );
    expect(container.querySelector("small")?.textContent).toBe("3 BDs");
  });
});
