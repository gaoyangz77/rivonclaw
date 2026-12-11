// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { TkSlidePanes } from "./SlidePanes.js";

afterEach(cleanup);

describe("TkSlidePanes", () => {
  it("hides the pane that is not showing from focus and the screen reader", () => {
    const { container, rerender } = render(
      <TkSlidePanes view="first" first={<button>One</button>} second={<button>Two</button>} />,
    );
    const panes = () => [...container.querySelectorAll<HTMLElement>(".tk-v1-slide-pane")];
    expect(panes()[0].getAttribute("aria-hidden")).toBe("false");
    expect(panes()[0].hasAttribute("inert")).toBe(false);
    expect(panes()[1].getAttribute("aria-hidden")).toBe("true");
    expect(panes()[1].hasAttribute("inert")).toBe(true);
    rerender(
      <TkSlidePanes view="second" first={<button>One</button>} second={<button>Two</button>} />,
    );
    expect(container.querySelector(".tk-v1-slide-panes")?.getAttribute("data-view")).toBe("second");
    expect(panes()[0].hasAttribute("inert")).toBe(true);
    expect(panes()[1].hasAttribute("inert")).toBe(false);
  });
});
