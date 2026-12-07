// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { formatCountPill, TkCountPill } from "./CountPill.js";

afterEach(cleanup);

describe("TkCountPill", () => {
  it("spells out the count up to 99 and reads 99+ above it", () => {
    expect(formatCountPill(1)).toBe("1");
    expect(formatCountPill(99)).toBe("99");
    expect(formatCountPill(100)).toBe("99+");
  });

  it("renders nothing for a count that is not positive", () => {
    const { container, rerender } = render(<TkCountPill count={0} />);
    expect(container.firstChild).toBeNull();
    rerender(<TkCountPill count={-3} />);
    expect(container.firstChild).toBeNull();
    rerender(<TkCountPill count={Number.NaN} />);
    expect(container.firstChild).toBeNull();
  });

  it("is red by default, amber as a warning, and hidden from assistive technology", () => {
    const { container, rerender } = render(<TkCountPill count={4} />);
    const pill = container.firstElementChild!;
    expect(pill.className).toBe("tk-v1-count-pill");
    expect(pill.getAttribute("aria-hidden")).toBe("true");
    rerender(<TkCountPill count={4} tone="warning" />);
    expect(container.firstElementChild!.className).toContain("tk-v1-count-pill-warning");

    rerender(<TkCountPill count={4} tone="accent" />);
    expect(container.firstElementChild!.className).toBe("tk-v1-count-pill tk-v1-count-pill-accent");
  });
});
