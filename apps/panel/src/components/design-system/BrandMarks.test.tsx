// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TkGoogleMark } from "./BrandMarks.js";

afterEach(cleanup);

describe("TkGoogleMark", () => {
  it("is a decorative 18px mark with four token-painted paths and no literal fills", () => {
    const { container } = render(<TkGoogleMark />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("width")).toBe("18");
    expect(svg.getAttribute("height")).toBe("18");
    for (const colour of ["blue", "green", "yellow", "red"]) {
      expect(container.querySelector(`path.tk-v1-google-mark-${colour}`)).not.toBeNull();
    }
    expect(container.querySelectorAll("path[fill]").length).toBe(0);
  });

  it("takes a size and an extra class", () => {
    const { container } = render(<TkGoogleMark size={24} className="extra" />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe("24");
    expect(svg.getAttribute("height")).toBe("24");
    expect(svg.getAttribute("class")).toBe("tk-v1-google-mark extra");
  });
});
