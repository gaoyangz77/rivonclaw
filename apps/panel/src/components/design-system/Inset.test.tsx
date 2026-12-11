// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TkInset, tkFocusRegionClass } from "./Inset.js";

afterEach(cleanup);

describe("TkInset", () => {
  it("defaults to a subtle box with medium padding", () => {
    const { container } = render(<TkInset>Body</TkInset>);
    const box = container.firstElementChild!;
    expect(box.tagName).toBe("DIV");
    expect(box.classList.contains("tk-v1-inset-subtle")).toBe(true);
    expect(box.classList.contains("tk-v1-inset-padding-md")).toBe(true);
  });

  it("takes a tone, a padding, a tag and a dashed border", () => {
    const { container } = render(
      <TkInset as="section" tone="warning" padding="none" dashed className="slot">
        Body
      </TkInset>,
    );
    const box = container.firstElementChild!;
    expect(box.tagName).toBe("SECTION");
    expect(box.classList.contains("tk-v1-inset-warning")).toBe(true);
    expect(box.classList.contains("tk-v1-inset-padding-none")).toBe(true);
    expect(box.classList.contains("tk-v1-inset-dashed")).toBe(true);
    expect(box.classList.contains("slot")).toBe(true);
  });

  it("names the class of a keyboard-scrollable region", () => {
    expect(tkFocusRegionClass).toBe("tk-v1-focus-region");
  });
});
