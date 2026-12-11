// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CardPartsLab } from "./CardPartsLab.js";

afterEach(cleanup);

describe("CardPartsLab (Design System page, section 10)", () => {
  it("shows every card part", () => {
    const { container } = render(<CardPartsLab />);
    expect(container.querySelector(".tk-v1-choice-card-note")).not.toBeNull();
    expect(container.querySelector(".tk-v1-choice-card-wrap")).not.toBeNull();
    expect(container.querySelector(".tk-v1-action-card-interactive")).not.toBeNull();
    expect(container.querySelector(".tk-v1-product-card")).not.toBeNull();
    expect(container.querySelector(".tk-v1-product-chip-grid")).not.toBeNull();
    expect(screen.getAllByRole("figure").length).toBe(2);
  });

  it("moves the picked product", () => {
    render(<CardPartsLab />);
    const oak = screen.getByRole("button", { name: /Oak Tray Set/ });
    fireEvent.click(oak);
    expect(oak.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: /Glow Desk Bar/ }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });
});
