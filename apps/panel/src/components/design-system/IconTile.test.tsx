// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkBarRow } from "./BarRow.js";
import { TkFigureBadge, TkIconTile } from "./IconTile.js";

afterEach(cleanup);

describe("TkIconTile", () => {
  it("is decorative and carries its tone and size", () => {
    const { container } = render(
      <TkIconTile tone="success" size="sm">
        <svg />
      </TkIconTile>,
    );
    const tile = container.querySelector(".tk-v1-icon-tile") as HTMLElement;
    expect(tile.getAttribute("aria-hidden")).toBe("true");
    expect(tile.classList.contains("tk-v1-icon-tile-success")).toBe(true);
    expect(tile.classList.contains("tk-v1-icon-tile-sm")).toBe(true);
  });
});

describe("TkFigureBadge", () => {
  it("shows the figure with its caption in the chosen tone", () => {
    const { container } = render(<TkFigureBadge value="+19.4%" caption="Same budget" tone="danger" />);
    expect(container.querySelector(".tk-v1-figure-badge-danger")).not.toBeNull();
    expect(screen.getByText("+19.4%").tagName).toBe("STRONG");
    expect(screen.getByText("Same budget")).toBeTruthy();
  });
});

describe("TkBarRow", () => {
  it("names its bar by the label and clamps the share to 0..100", () => {
    render(<TkBarRow icon={<svg />} label="AI picks" value="4,071.0" share={140} />);
    const bar = screen.getByRole("progressbar", { name: "AI picks" });
    expect((bar as HTMLProgressElement).value).toBe(100);
    expect(screen.getByText("4,071.0")).toBeTruthy();
  });

  it("uses the neutral tone for the baseline row", () => {
    const { container } = render(<TkBarRow icon={<svg />} label="Staff" value="3" share={40} tone="neutral" />);
    expect(container.querySelector(".tk-v1-icon-tile-neutral")).not.toBeNull();
  });
});

describe("TkIconTile info and whatsapp tones", () => {
  it("takes the info and whatsapp tones", () => {
    const { container } = render(
      <>
        <TkIconTile tone="info"><svg /></TkIconTile>
        <TkIconTile tone="whatsapp"><svg /></TkIconTile>
      </>,
    );
    expect(container.querySelector(".tk-v1-icon-tile-info")).not.toBeNull();
    expect(container.querySelector(".tk-v1-icon-tile-whatsapp")).not.toBeNull();
  });
});
