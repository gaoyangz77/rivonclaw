// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkMediaCard } from "./MediaCard.js";

afterEach(cleanup);

describe("TkMediaCard", () => {
  it("is one row with a button that reports whether the media is open", () => {
    const onToggle = vi.fn();
    const { rerender, container } = render(
      <TkMediaCard
        kind="IMAGE"
        thumb={<img alt="" src="a.png" />}
        name="front.png"
        meta="Image · 12 KB"
        actionLabel="Preview"
        expanded={false}
        onToggle={onToggle}
      >
        <img alt="front.png" src="a.png" />
      </TkMediaCard>,
    );
    const button = screen.getByRole("button", { name: /front\.png/ });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".tk-v1-media-card-preview")).toBeNull();
    expect(container.querySelector("figure")?.getAttribute("data-kind")).toBe("IMAGE");
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledTimes(1);

    rerender(
      <TkMediaCard
        thumb={<img alt="" src="a.png" />}
        name="front.png"
        actionLabel="Collapse"
        expanded
        onToggle={onToggle}
      >
        <img alt="front.png" src="a.png" />
      </TkMediaCard>,
    );
    expect(screen.getByRole("button", { name: /front\.png/ }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(container.querySelector(".tk-v1-media-card-preview img")).not.toBeNull();
  });
});
