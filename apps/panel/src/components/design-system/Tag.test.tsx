// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkBadge } from "./Primitives.js";
import { TkTag } from "./Tag.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(cleanup);

describe("TkTag", () => {
  it("is static text by default, with the accent tone", () => {
    const { container } = render(<TkTag>VIP</TkTag>);
    expect(container.querySelector(".tk-v1-tag-accent")?.textContent).toBe("VIP");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("marks a tone, a dashed overflow tag and a tooltip", () => {
    const { container } = render(
      <TkTag tone="warning" dashed title="A, B">
        +2
      </TkTag>,
    );
    const tag = container.querySelector(".tk-v1-tag") as HTMLElement;
    expect(tag.classList.contains("tk-v1-tag-warning")).toBe(true);
    expect(tag.classList.contains("tk-v1-tag-dashed")).toBe(true);
    expect(tooltipTextOf(tag)).toBe("A, B");
  });

  it("carries its own edit and remove buttons, named by the caller", () => {
    const onEdit = vi.fn();
    const onRemove = vi.fn();
    render(
      <TkTag onEdit={onEdit} editLabel="Rename VIP" onRemove={onRemove} removeLabel="Remove VIP">
        VIP
      </TkTag>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Rename VIP" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove VIP" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("disables its buttons together", () => {
    render(
      <TkTag onRemove={() => {}} removeLabel="Remove VIP" disabled>
        VIP
      </TkTag>,
    );
    expect((screen.getByRole("button", { name: "Remove VIP" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});

describe("TkBadge dashed", () => {
  it("adds the dashed outline class", () => {
    const { container } = render(<TkBadge dashed>+3</TkBadge>);
    expect(container.querySelector(".tk-v1-badge-dashed")?.textContent).toBe("+3");
  });
});
