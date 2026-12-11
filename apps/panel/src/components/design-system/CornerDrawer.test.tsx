// @vitest-environment jsdom

import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkCornerDrawer } from "./CornerDrawer.js";

afterEach(cleanup);

describe("TkCornerDrawer (README 6.45)", () => {
  it("is a named complementary landmark built from the raised panel pieces", () => {
    render(
      <TkCornerDrawer
        aria-label="Setup guide"
        title="Setup guide"
        badge={<span>2/4</span>}
        description="One step at a time."
        footer={<p>Need help?</p>}
      >
        <p>Row</p>
      </TkCornerDrawer>,
    );
    const drawer = screen.getByRole("complementary", { name: "Setup guide" });
    expect(drawer.className).toContain("tk-v1-corner-drawer");
    expect(drawer.className).toContain("tk-v1-panel-raised");
    expect(drawer.getAttribute("data-state")).toBe("open");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Setup guide2/4");
    expect(screen.getByText("One step at a time.")).toBeTruthy();
    expect(drawer.querySelector(".tk-v1-panel-body-scroll")?.textContent).toBe("Row");
    expect(drawer.querySelector("footer.tk-v1-corner-drawer-footer")?.textContent).toBe("Need help?");
  });

  it("draws a close button only with onClose and a label, and calls it", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <TkCornerDrawer aria-label="Guide" title="Guide" closeLabel="Close the guide" onClose={onClose}>
        <p>Row</p>
      </TkCornerDrawer>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close the guide" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <TkCornerDrawer aria-label="Guide" title="Guide">
        <p>Row</p>
      </TkCornerDrawer>,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.querySelector("footer")).toBeNull();
  });

  it("tucks away while closing: closed state, inert, and still reachable by ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <TkCornerDrawer aria-label="Guide" title="Guide" closing innerRef={ref} data-testid="drawer">
        <p>Row</p>
      </TkCornerDrawer>,
    );
    const drawer = screen.getByTestId("drawer");
    expect(ref.current).toBe(drawer);
    expect(drawer.getAttribute("data-state")).toBe("closed");
    expect(drawer.hasAttribute("inert")).toBe(true);
  });
});
