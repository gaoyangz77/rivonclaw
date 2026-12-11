// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TkPanelHeader } from "./Primitives.js";

afterEach(cleanup);

describe("TkPanelHeader density", () => {
  it("marks the compact band and leaves the default one unmarked", () => {
    const { container, rerender } = render(<TkPanelHeader title="Scope" />);
    expect(container.querySelector("header")?.hasAttribute("data-density")).toBe(false);
    rerender(<TkPanelHeader title="Scope" density="compact" />);
    expect(container.querySelector("header")?.getAttribute("data-density")).toBe("compact");
  });
});
