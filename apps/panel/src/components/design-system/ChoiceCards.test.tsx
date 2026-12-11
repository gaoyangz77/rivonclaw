// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkChoiceCards } from "./ChoiceCards.js";

afterEach(cleanup);

const OPTIONS = [
  { value: "follow", title: "Follow", description: "Use the account setting" },
  { value: "append", title: "Append", description: "Account setting plus an addition" },
  { value: "own", title: "Own", description: "Its own text" },
] as const;

function Harness({ onChange }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState<(typeof OPTIONS)[number]["value"]>("follow");
  return (
    <TkChoiceCards
      label="Source"
      options={OPTIONS}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}

describe("TkChoiceCards", () => {
  it("is a named radio group whose cards show title and description", () => {
    render(<Harness />);
    const group = screen.getByRole("radiogroup", { name: "Source" });
    expect(group).toBeTruthy();
    const radios = screen.getAllByRole("radio");
    expect(radios.map((radio) => radio.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
      "false",
    ]);
    expect(screen.getByRole("radio", { name: /Append/ }).textContent).toContain(
      "Account setting plus an addition",
    );
  });

  it("selects on click", () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: /Own/ }));
    expect(onChange).toHaveBeenCalledWith("own");
    expect(screen.getByRole("radio", { name: /Own/ }).getAttribute("aria-checked")).toBe("true");
  });

  it("keeps a single tab stop on the selected card and moves with the arrow keys", () => {
    render(<Harness />);
    const [follow, append, own] = screen.getAllByRole("radio");
    expect([follow, append, own].map((radio) => radio.tabIndex)).toEqual([0, -1, -1]);

    fireEvent.keyDown(follow, { key: "ArrowRight" });
    expect(append.getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(append);
    expect(append.tabIndex).toBe(0);

    fireEvent.keyDown(append, { key: "ArrowLeft" });
    fireEvent.keyDown(follow, { key: "ArrowLeft" });
    expect(own.getAttribute("aria-checked")).toBe("true");

    fireEvent.keyDown(own, { key: "Home" });
    expect(follow.getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(follow, { key: "End" });
    expect(own.getAttribute("aria-checked")).toBe("true");
  });

  it("skips disabled options and ignores everything when the group is disabled", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TkChoiceCards
        label="Source"
        options={[
          { value: "a", title: "A" },
          { value: "b", title: "B", disabled: true },
          { value: "c", title: "C" },
        ]}
        value="a"
        onChange={onChange}
      />,
    );
    fireEvent.keyDown(screen.getByRole("radio", { name: "A" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith("c");

    onChange.mockClear();
    rerender(
      <TkChoiceCards
        label="Source"
        options={[{ value: "a", title: "A" }]}
        value="a"
        onChange={onChange}
        disabled
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "A" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("falls back to the first enabled card as tab stop when nothing is selected", () => {
    render(
      <TkChoiceCards
        label="Source"
        options={[
          { value: "a", title: "A", disabled: true },
          { value: "b", title: "B" },
        ]}
        value=""
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("radio", { name: "B" }).tabIndex).toBe(0);
  });

  it("shows a note line and links it to the card as its description", () => {
    render(
      <TkChoiceCards
        label="Source"
        options={[{ value: "a", title: "A", description: "Does a", note: "No AI" }]}
        value="a"
        onChange={() => {}}
      />,
    );
    const radio = screen.getByRole("radio", { name: /A/ });
    expect(radio.textContent).toContain("No AI");
    expect(radio.getAttribute("aria-describedby")).toBe(screen.getByText("No AI").id);
  });

  it("renders a tip beside the button, never inside it, and keeps it usable on a disabled card", () => {
    const { container } = render(
      <TkChoiceCards
        label="Source"
        options={[
          { value: "a", title: "A" },
          { value: "b", title: "B", disabled: true, tip: <button type="button">Help B</button> },
        ]}
        value="a"
        onChange={() => {}}
      />,
    );
    const tip = screen.getByRole("button", { name: "Help B" });
    expect(tip.closest("[role='radio']")).toBeNull();
    expect(tip.closest(".tk-v1-choice-card-wrap")?.querySelector("[role='radio']")).toBe(
      screen.getByRole("radio", { name: "B" }),
    );
    expect((tip as HTMLButtonElement).disabled).toBe(false);
    // Options without a tip keep the original markup: the card is a direct child of the group.
    expect(screen.getByRole("radio", { name: "A" }).parentElement).toBe(
      container.querySelector(".tk-v1-choice-cards"),
    );
  });

  it("shows the reason instead of the note while an option is disabled", () => {
    render(
      <TkChoiceCards
        label="Source"
        options={[
          {
            value: "a",
            title: "A",
            note: "Available",
            disabled: true,
            disabledReason: "Cannot change after creation",
          },
          { value: "b", title: "B", note: "Available" },
        ]}
        value="b"
        onChange={() => {}}
      />,
    );
    const [a, b] = screen.getAllByRole("radio");
    expect(a.textContent).toContain("Cannot change after creation");
    expect(a.textContent).not.toContain("Available");
    expect(b.textContent).toContain("Available");
  });
});
