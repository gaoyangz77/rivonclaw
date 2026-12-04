// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { TkButton } from "./Primitives.js";
import { TkSelectionBar } from "./SelectionBar.js";

afterEach(cleanup);

describe("TkSelectionBar", () => {
  it("is a named region that reports the selection and offers its actions", () => {
    render(
      <TkSelectionBar
        label="Selected shops"
        summary="3 shops selected"
        actions={<TkButton size="sm">Follow</TkButton>}
      />,
    );
    const region = screen.getByRole("region", { name: "Selected shops" });
    expect(within(region).getByRole("status").textContent).toBe("3 shops selected");
    expect(within(region).getByRole("button", { name: "Follow" })).toBeTruthy();
  });
});
