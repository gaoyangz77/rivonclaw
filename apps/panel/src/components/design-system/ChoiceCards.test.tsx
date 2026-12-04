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
});
