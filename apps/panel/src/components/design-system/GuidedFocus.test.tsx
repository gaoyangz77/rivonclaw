// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkGuidedFocus } from "./GuidedFocus.js";

afterEach(cleanup);

const COACH = {
  progress: "1 / 6",
  title: "Daily target",
  description: "How many creators the AI contacts each day.",
  nextLabel: "Next",
  onNext: () => {},
};

describe("TkGuidedFocus (README 6.46)", () => {
  it("renders only the children in a plain wrapper while inactive", () => {
    const { container } = render(
      <TkGuidedFocus active={false} label="Pick one" className="layout-class">
        <input aria-label="Target" />
      </TkGuidedFocus>,
    );
    expect(container.querySelector("[data-guided-focus]")).toBeNull();
    expect(container.querySelector(".tk-v1-guided-focus-pill")).toBeNull();
    expect(container.firstElementChild?.className).toBe("layout-class");
    expect(screen.getByLabelText("Target")).toBeTruthy();
  });

  it("renders no wrapper at all when inline and inactive", () => {
    const { container } = render(
      <TkGuidedFocus active={false} inline label="Pick one">
        <button type="button">Go</button>
      </TkGuidedFocus>,
    );
    expect(container.firstElementChild?.tagName).toBe("BUTTON");
  });

  it("rings the control and points at it with the label, hidden from assistive technology", () => {
    const { container } = render(
      <TkGuidedFocus active label="Click here" placement="bottom" align="end" className="layout-class">
        <input aria-label="Target" />
      </TkGuidedFocus>,
    );
    const wrapper = container.querySelector('[data-guided-focus="active"]')!;
    expect(wrapper.className).toContain("tk-v1-guided-focus");
    expect(wrapper.className).toContain("layout-class");
    const pill = wrapper.querySelector(".tk-v1-guided-focus-pill")!;
    expect(pill.getAttribute("aria-hidden")).toBe("true");
    expect(pill.getAttribute("data-placement")).toBe("bottom");
    expect(pill.getAttribute("data-align")).toBe("end");
    expect(pill.textContent).toBe("Click here");
    expect(screen.getByLabelText("Target")).toBeTruthy();
  });

  it("hugs its content when inline and active", () => {
    const { container } = render(
      <TkGuidedFocus active inline label="Click here">
        <button type="button">Go</button>
      </TkGuidedFocus>,
    );
    expect(container.querySelector('[data-guided-focus="active"]')?.className).toContain(
      "tk-v1-guided-focus-inline",
    );
  });

  it("scrolls into view only when asked to", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const { rerender } = render(
      <TkGuidedFocus active label="One">
        <input aria-label="Target" />
      </TkGuidedFocus>,
    );
    expect(scrollIntoView).not.toHaveBeenCalled();
    rerender(
      <TkGuidedFocus active autoScroll label="One">
        <input aria-label="Target" />
      </TkGuidedFocus>,
    );
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "nearest" });
  });

  it("shows the coach card with only the buttons it was given handlers and labels for", () => {
    const onNext = vi.fn();
    const onPrev = vi.fn();
    const onSkip = vi.fn();
    const { rerender } = render(
      <TkGuidedFocus
        active
        label="Click here"
        coach={{ ...COACH, onNext, prevLabel: "Back", onPrev, skipLabel: "Skip tour", onSkip }}
      >
        <input aria-label="Target" />
      </TkGuidedFocus>,
    );
    const card = screen.getByTestId("guided-coach-card");
    expect(card.textContent).toContain("1 / 6");
    expect(card.textContent).toContain("Daily target");
    fireEvent.click(screen.getByTestId("guided-coach-next"));
    fireEvent.click(screen.getByTestId("guided-coach-prev"));
    fireEvent.click(screen.getByTestId("guided-coach-skip"));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(onSkip).toHaveBeenCalledTimes(1);

    rerender(
      <TkGuidedFocus active label="Click here" coach={COACH}>
        <input aria-label="Target" />
      </TkGuidedFocus>,
    );
    expect(screen.queryByTestId("guided-coach-prev")).toBeNull();
    expect(screen.queryByTestId("guided-coach-skip")).toBeNull();
    expect(screen.getByTestId("guided-coach-next")).toBeTruthy();
  });
});
