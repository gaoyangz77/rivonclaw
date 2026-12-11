// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkCopyChip } from "./CopyChip.js";

afterEach(cleanup);

describe("TkCopyChip", () => {
  it("is a button that carries the id and fires its click", () => {
    const onClick = vi.fn();
    render(
      <TkCopyChip tone="accent" aria-label="Copy id" onClick={onClick}>
        70123456789
      </TkCopyChip>,
    );
    const chip = screen.getByRole("button", { name: "Copy id" });
    expect(chip.textContent).toBe("70123456789");
    expect(chip.classList.contains("tk-v1-copy-chip-accent")).toBe(true);
    fireEvent.click(chip);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
