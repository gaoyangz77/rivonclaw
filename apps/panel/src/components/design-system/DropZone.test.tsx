// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkDropZone } from "./DropZone.js";

afterEach(cleanup);

describe("TkDropZone", () => {
  it("shows title, description, action and hint, and leaves out what is not given", () => {
    const { container, rerender } = render(
      <TkDropZone
        icon={<svg />}
        title="Drop a file"
        description="One sheet"
        action={<button type="button">Choose</button>}
        hint=".xlsx"
      />,
    );
    expect(screen.getByRole("heading", { name: "Drop a file" })).toBeTruthy();
    expect(screen.getByText("One sheet")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Choose" })).toBeTruthy();
    expect(screen.getByText(".xlsx")).toBeTruthy();
    rerender(<TkDropZone icon={<svg />} title="Drop a file" />);
    expect(container.querySelector("p")).toBeNull();
    expect(container.querySelector("small")).toBeNull();
  });

  it("marks the dragging and busy states, and passes drag handlers through", () => {
    const onDrop = vi.fn();
    const { container, rerender } = render(
      <TkDropZone icon={<svg />} title="Drop" dragging onDrop={onDrop} />,
    );
    const zone = container.firstElementChild as HTMLElement;
    expect(zone.classList.contains("tk-v1-drop-zone-dragging")).toBe(true);
    expect(zone.getAttribute("aria-busy")).toBeNull();
    fireEvent.drop(zone);
    expect(onDrop).toHaveBeenCalledOnce();
    rerender(<TkDropZone icon={<svg />} title="Reading" busy />);
    const busy = container.firstElementChild as HTMLElement;
    expect(busy.classList.contains("tk-v1-drop-zone-busy")).toBe(true);
    expect(busy.getAttribute("aria-busy")).toBe("true");
  });
});
