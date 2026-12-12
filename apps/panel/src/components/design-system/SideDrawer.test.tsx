// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkSideDrawer } from "./SideDrawer.js";

afterEach(cleanup);

describe("TkSideDrawer (README 6.74)", () => {
  it("is a named complementary landmark with a heading, a close button and one scroll body", () => {
    const onClose = vi.fn();
    render(
      <TkSideDrawer
        aria-label="Edit configuration"
        title="Edit configuration"
        closeLabel="Close"
        onClose={onClose}
      >
        <p>Form</p>
      </TkSideDrawer>,
    );
    const drawer = screen.getByRole("complementary", { name: "Edit configuration" });
    expect(drawer.className).toContain("tk-v1-side-drawer");
    expect(drawer.className).toContain("tk-v1-panel-raised");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Edit configuration");
    expect(drawer.querySelector(".tk-v1-panel-body-scroll")?.textContent).toBe("Form");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
