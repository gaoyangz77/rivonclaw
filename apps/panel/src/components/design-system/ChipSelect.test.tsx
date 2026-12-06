// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkChipSelect } from "./ChipSelect.js";

afterEach(cleanup);

const OPTIONS = [
  { id: "mon", label: "Monday" },
  { id: "tue", label: "Tuesday" },
  { id: "wed", label: "Wednesday" },
] as const;

function Harness({ initial = [] as string[] }: { initial?: string[] }) {
  const [ids, setIds] = useState<string[]>(initial);
  return <TkChipSelect label="Days" options={OPTIONS} selectedIds={ids} onChange={setIds} />;
}

describe("TkChipSelect", () => {
  it("is a group named by its label with one pressable button per option", () => {
    render(<Harness initial={["tue"]} />);
    const group = screen.getByRole("group", { name: "Days" });
    const chips = group.querySelectorAll("button");
    expect(chips).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Tuesday" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "Monday" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    expect(screen.getByRole("button", { name: "Monday" }).getAttribute("type")).toBe("button");
  });

  it("toggles a chip on and off and reports ids only", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TkChipSelect label="Days" options={OPTIONS} selectedIds={["tue"]} onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Monday" }));
    expect(onChange).toHaveBeenLastCalledWith(["tue", "mon"]);
    fireEvent.click(screen.getByRole("button", { name: "Tuesday" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    rerender(<TkChipSelect label="Days" options={OPTIONS} selectedIds={[]} onChange={onChange} />);
  });

  it("keeps a selected id that is no longer an option when another chip toggles", () => {
    const onChange = vi.fn();
    render(
      <TkChipSelect
        label="Days"
        options={OPTIONS}
        selectedIds={["gone", "mon"]}
        onChange={onChange}
        warning="1 selected day no longer exists."
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Monday" }));
    expect(onChange).toHaveBeenLastCalledWith(["gone"]);
    expect(screen.getByText("1 selected day no longer exists.").className).toContain(
      "tk-v1-chip-select-warning",
    );
  });

  it("describes the group by its hint, summary and warning", () => {
    render(
      <TkChipSelect
        label="Days"
        hint="Pick any."
        summary="1 selected"
        warning="Check this."
        options={OPTIONS}
        selectedIds={["mon"]}
        onChange={() => {}}
      />,
    );
    const group = screen.getByRole("group", { name: "Days" });
    const text = (group.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(text).toEqual(["Pick any.", "1 selected", "Check this."]);
  });

  it("shows the empty label in place of the chips", () => {
    render(
      <TkChipSelect
        label="Days"
        options={[]}
        selectedIds={[]}
        onChange={() => {}}
        emptyLabel="No days yet."
      />,
    );
    expect(screen.getByText("No days yet.")).toBeTruthy();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("keeps the name without a visible label and offers the explanation behind an info tip", () => {
    render(
      <TkChipSelect
        label="Days"
        hideLabel
        labelInfo="Matches any selected day."
        options={OPTIONS}
        selectedIds={[]}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("group", { name: "Days" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Matches any selected day." })).toBeTruthy();
  });

  it("disables every chip", () => {
    render(
      <TkChipSelect label="Days" options={OPTIONS} selectedIds={[]} onChange={() => {}} disabled />,
    );
    for (const chip of screen.getAllByRole("button"))
      expect((chip as HTMLButtonElement).disabled).toBe(true);
  });
});
