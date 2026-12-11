// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DataPartsLab } from "./DataPartsLab.js";

afterEach(cleanup);

describe("DataPartsLab (Design System page, section 13)", () => {
  it("shows the funnel, the slide panes and the cell parts", () => {
    const { container } = render(<DataPartsLab />);
    expect(container.querySelectorAll(".tk-v1-funnel-mainline > article")).toHaveLength(4);
    expect(container.querySelectorAll(".tk-v1-funnel-branch")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-slide-panes")).not.toBeNull();
    expect(container.querySelector(".tk-v1-cell-stack")).not.toBeNull();
    expect(container.querySelector(".tk-v1-person-cell")).not.toBeNull();
  });

  it("slides to the creators and back", () => {
    const { container } = render(<DataPartsLab />);
    const panes = container.querySelector(".tk-v1-slide-panes")!;
    expect(panes.getAttribute("data-view")).toBe("first");
    fireEvent.click(screen.getByRole("button", { name: "View creators" }));
    expect(panes.getAttribute("data-view")).toBe("second");
  });

  it("shows the compact summary group", () => {
    const { container } = render(<DataPartsLab />);
    expect(container.querySelector('[data-density="compact"]')).not.toBeNull();
    expect(container.querySelector(".tk-v1-kv-compact")).not.toBeNull();
  });
});
