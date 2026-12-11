// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TkModalBody } from "./Overlays.js";
import { tkTextRole } from "./Text.js";

afterEach(cleanup);

describe("TkModalBody tone", () => {
  it("puts a body on the quiet page colour", () => {
    const { container } = render(
      <TkModalBody scroll tone="subtle">
        cards
      </TkModalBody>,
    );
    const body = container.firstElementChild!;
    expect(body.classList.contains("tk-v1-modal-body-subtle")).toBe(true);
    expect(body.classList.contains("tk-v1-modal-body-scroll")).toBe(true);
  });
});

describe("tkTextRole", () => {
  it("gives the class lists a card repeats", () => {
    expect(tkTextRole.label).toContain("tk-v1-text-muted");
    expect(tkTextRole.title).toContain("tk-v1-text-strong");
    expect(tkTextRole.fine).toContain("tk-v1-text-micro");
  });
});
