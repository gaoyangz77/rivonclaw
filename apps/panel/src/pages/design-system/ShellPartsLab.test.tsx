// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ShellPartsLab } from "./ShellPartsLab.js";

afterEach(cleanup);

describe("ShellPartsLab (Design System page, section 28)", () => {
  it("shows every banner tone, the louder form, the avatar tones and the icon parts", () => {
    const { container } = render(<ShellPartsLab />);
    for (const tone of ["neutral", "info", "warning", "danger"]) {
      expect(container.querySelector(`.tk-v1-banner-${tone}`)).not.toBeNull();
    }
    expect(container.querySelector(".tk-v1-banner-emphasis")).not.toBeNull();
    expect(container.querySelector(".tk-v1-round-avatar-solid")).not.toBeNull();
    expect(container.querySelector(".tk-v1-round-avatar-muted")).not.toBeNull();
    expect(screen.getByRole("link", { name: "Open website" })).toBeTruthy();
    expect(container.querySelector(".tk-v1-button-floating")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Language" })).toBeTruthy();
  });
});
