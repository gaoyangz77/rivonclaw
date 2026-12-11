// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkActionCard } from "./ActionCard.js";

afterEach(cleanup);

describe("TkActionCard", () => {
  it("is a heading, a description, a status and one action in the foot", () => {
    const onClick = vi.fn();
    const { container } = render(
      <TkActionCard
        icon={<svg data-testid="icon" />}
        title="Connect a shop"
        description="Takes about a minute."
        status={<span>Step 1</span>}
      >
        <button type="button" onClick={onClick}>
          Connect
        </button>
      </TkActionCard>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Connect a shop" })).toBeTruthy();
    expect(screen.getByText("Takes about a minute.")).toBeTruthy();
    expect(screen.getByText("Step 1")).toBeTruthy();
    expect(screen.getByTestId("icon")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Connect" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".tk-v1-action-card-foot")).not.toBeNull();
  });

  it("uses a level 4 heading inside a section, and carries emphasis and state as data", () => {
    const { container } = render(
      <TkActionCard
        headingLevel={4}
        emphasis="primary"
        state="done"
        title="Next"
        description="d"
      />,
    );
    expect(screen.getByRole("heading", { level: 4, name: "Next" })).toBeTruthy();
    const card = container.querySelector(".tk-v1-action-card")!;
    expect(card.getAttribute("data-emphasis")).toBe("primary");
    expect(card.getAttribute("data-state")).toBe("done");
    expect(container.querySelector(".tk-v1-action-card-foot")).toBeNull();
  });

  it("renders the body between the description and the action", () => {
    const { container } = render(
      <TkActionCard title="T" description="d" body={<ul data-testid="body" />}>
        <button type="button">Go</button>
      </TkActionCard>,
    );
    const parts = Array.from(container.querySelector(".tk-v1-action-card")!.children).map(
      (node) => node.className,
    );
    expect(parts).toEqual([
      "tk-v1-action-card-head",
      "tk-v1-action-card-body",
      "tk-v1-action-card-foot",
    ]);
  });

  it("interactive: the whole card is one button named by title and description", () => {
    const onClick = vi.fn();
    render(
      <TkActionCard
        interactive
        title="Which orders are late?"
        description="Fills the question into the box."
        status={<span>Tried</span>}
        onClick={onClick}
        data-testid="example"
      />,
    );
    const card = screen.getByRole("button", { name: /Which orders are late\?/ });
    expect(card.textContent).toContain("Fills the question into the box.");
    expect(card.textContent).toContain("Tried");
    expect(card.getAttribute("data-testid")).toBe("example");
    expect(screen.queryByRole("heading")).toBeNull();
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("interactive busy: disabled and announced as busy", () => {
    const onClick = vi.fn();
    render(<TkActionCard interactive busy title="T" description="d" onClick={onClick} />);
    const card = screen.getByRole("button") as HTMLButtonElement;
    expect(card.disabled).toBe(true);
    expect(card.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(card);
    expect(onClick).not.toHaveBeenCalled();
  });
});
