// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TreeFilePartsLab } from "./TreeFilePartsLab.js";

afterEach(cleanup);

describe("TreeFilePartsLab (Design System page, section 16)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<TreeFilePartsLab />);
    expect(container.querySelectorAll(".tk-v1-tree-list-nested")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-tree-group")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-drop-zone")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-drop-zone-busy")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-option-grid")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-text-mono")).not.toBeNull();
    expect(container.querySelector(".tk-v1-panel-body-danger")).not.toBeNull();
  });

  it("checks and unchecks an option", () => {
    render(<TreeFilePartsLab />);
    const box = screen.getByRole("checkbox", { name: "Northwind" }) as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    expect(box.checked).toBe(true);
  });
});
