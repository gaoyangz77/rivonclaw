// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkPersonaBadge, TkPersonaCard, TkPersonaNote } from "./Persona.js";

afterEach(cleanup);

describe("TkPersonaBadge", () => {
  it("shows a decorative portrait, the name and the job title", () => {
    const { container } = render(
      <TkPersonaBadge src="lin.webp" name="Lin" title="AI customer service lead" size="sm" />,
    );
    const portrait = container.querySelector(".tk-v1-persona-portrait")!;
    expect(portrait.getAttribute("aria-hidden")).toBe("true");
    expect(portrait.classList.contains("tk-v1-persona-portrait-ai")).toBe(true);
    expect(portrait.classList.contains("tk-v1-persona-portrait-sm")).toBe(true);
    expect(container.querySelector("img")!.getAttribute("alt")).toBe("");
    expect(screen.getByText("Lin")).toBeTruthy();
    expect(screen.getByText("AI customer service lead")).toBeTruthy();
  });

  it("rings a seller in T Blue", () => {
    const { container } = render(<TkPersonaBadge src="me.webp" name="You" agency="seller" />);
    expect(
      container.querySelector(".tk-v1-persona-portrait")!.classList.contains(
        "tk-v1-persona-portrait-seller",
      ),
    ).toBe(true);
  });
});

describe("TkPersonaCard", () => {
  it("is one toggle button that reports its selection", () => {
    const onSelect = vi.fn();
    render(
      <TkPersonaCard
        src="leo.webp"
        name="Leo"
        title="Creator outreach lead"
        summary="Finds creators and follows up on samples."
        selected
        onSelect={onSelect}
      />,
    );
    const card = screen.getByRole("button", { name: /Leo/ });
    expect(card.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(card);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("is not pressed by default", () => {
    render(<TkPersonaCard src="a.webp" name="Vera" title="Analyst" summary="Reads the data." onSelect={() => {}} />);
    expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("false");
  });
});

describe("TkPersonaNote", () => {
  it("shows what the specialist says and one action", () => {
    render(
      <TkPersonaNote src="jiang.webp" name="Jiang" action={<button type="button">Open</button>}>
        Next, try the 30-second tryout.
      </TkPersonaNote>,
    );
    expect(screen.getByText("Next, try the 30-second tryout.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Open" })).toBeTruthy();
  });
});
