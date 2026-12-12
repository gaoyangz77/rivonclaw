// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkBanner } from "./Banner.js";

afterEach(cleanup);

describe("TkBanner", () => {
  it("is a neutral strip with its message", () => {
    const { container } = render(<TkBanner>Saved elsewhere</TkBanner>);
    const strip = container.firstElementChild!;
    expect(strip.classList.contains("tk-v1-banner")).toBe(true);
    expect(strip.classList.contains("tk-v1-banner-neutral")).toBe(true);
    expect(strip.textContent).toBe("Saved elsewhere");
  });

  it("leads with the title and closes with the actions", () => {
    render(
      <TkBanner tone="warning" role="alert" title="Credits are almost used up" actions={<button>View plans</button>}>
        <span>AI stops when they run out.</span>
      </TkBanner>,
    );
    const strip = screen.getByRole("alert");
    expect(strip.classList.contains("tk-v1-banner-warning")).toBe(true);
    expect(strip.firstElementChild?.tagName).toBe("STRONG");
    expect(strip.firstElementChild?.textContent).toBe("Credits are almost used up");
    expect(strip.lastElementChild?.classList.contains("tk-v1-banner-actions")).toBe(true);
    expect(screen.getByRole("button", { name: "View plans" })).toBeTruthy();
  });

  it("takes the louder form and a placement class", () => {
    const { container } = render(
      <TkBanner tone="danger" emphasis className="slot">
        Retired
      </TkBanner>,
    );
    const strip = container.firstElementChild!;
    expect(strip.classList.contains("tk-v1-banner-emphasis")).toBe(true);
    expect(strip.classList.contains("tk-v1-banner-danger")).toBe(true);
    expect(strip.classList.contains("slot")).toBe(true);
  });
});
