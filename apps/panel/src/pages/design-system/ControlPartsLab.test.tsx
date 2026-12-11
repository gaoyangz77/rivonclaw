// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ControlPartsLab } from "./ControlPartsLab.js";

afterEach(cleanup);

describe("ControlPartsLab (Design System page, section 12)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<ControlPartsLab />);
    expect(container.querySelector(".tk-v1-button-link")).not.toBeNull();
    expect(container.querySelector("a.tk-v1-button")).not.toBeNull();
    expect(container.querySelector(".tk-v1-alert-heading")).not.toBeNull();
    expect(container.querySelector(".tk-v1-empty-state-busy")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-tag-picker").length).toBeGreaterThanOrEqual(3);
    expect(container.querySelectorAll(".tk-v1-check-list").length).toBe(2);
  });

  it("dismisses the guide on request and can bring it back", () => {
    render(<ControlPartsLab />);
    fireEvent.click(screen.getByRole("button", { name: "Got it, hide this guide" }));
    expect(screen.queryByText("After-sale review")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show the guide again" }));
    expect(screen.getByText("After-sale review")).toBeTruthy();
  });

  it("creates a tag from the search in the creatable picker", () => {
    render(<ControlPartsLab />);
    const search = screen.getAllByRole("textbox", { name: "Search tags" })[3] as HTMLInputElement;
    fireEvent.change(search, { target: { value: "Window light" } });
    fireEvent.click(screen.getByRole("button", { name: "Create tag “Window light”" }));
    expect(screen.getByRole("button", { name: "Remove tag Window light" })).toBeTruthy();
  });
});
