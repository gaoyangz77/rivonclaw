// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TkProgress } from "./Progress.js";

afterEach(cleanup);

describe("TkProgress", () => {
  it("is a native progress bar named by its label, with the value text at the end of the row", () => {
    render(<TkProgress label="Messages sent" value={32} max={80} valueText="32 / 80" />);
    const bar = screen.getByRole("progressbar", { name: "Messages sent" }) as HTMLProgressElement;
    expect(bar.tagName).toBe("PROGRESS");
    expect(bar.value).toBe(32);
    expect(bar.max).toBe(80);
    expect(bar.getAttribute("aria-valuetext")).toBe("32 / 80");
    expect(screen.getByText("32 / 80").className).toContain("tk-v1-progress-value");
  });

  it("counts from 0 to 1 by default and keeps the value inside the bar", () => {
    const { rerender } = render(<TkProgress label="Used" value={0.4} />);
    expect((screen.getByRole("progressbar") as HTMLProgressElement).max).toBe(1);
    rerender(<TkProgress label="Used" value={3} />);
    expect((screen.getByRole("progressbar") as HTMLProgressElement).value).toBe(1);
    rerender(<TkProgress label="Used" value={-2} />);
    expect((screen.getByRole("progressbar") as HTMLProgressElement).value).toBe(0);
  });

  it("takes a tone and a size, and keeps the name when the label is hidden", () => {
    const { container } = render(
      <TkProgress label="Used" hideLabel value={0.5} tone="danger" size="sm" />,
    );
    expect(container.firstElementChild?.className).toContain("tk-v1-progress-danger");
    expect(container.firstElementChild?.className).toContain("tk-v1-progress-sm");
    expect(screen.getByText("Used").className).toContain("tk-v1-label-hidden");
    expect(screen.getByRole("progressbar", { name: "Used" })).toBeTruthy();
  });

  it("has a neutral tone for the baseline a toned bar is compared with", () => {
    const { container } = render(<TkProgress label="Before" value={0.4} tone="neutral" />);
    expect(container.firstElementChild?.className).toContain("tk-v1-progress-neutral");
  });

  it("throws on a bar that cannot be drawn", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TkProgress label="Used" value={1} max={0} />)).toThrow(RangeError);
    expect(() => render(<TkProgress label="Used" value={Number.NaN} />)).toThrow(RangeError);
    quiet.mockRestore();
  });
});
