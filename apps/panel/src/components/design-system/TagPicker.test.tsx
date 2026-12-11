// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { TkTagPicker, type TkTagPickerOption } from "./TagPicker.js";

afterEach(cleanup);

const TAGS: TkTagPickerOption<string>[] = [
  { id: "t1", label: "Desk setup" },
  { id: "t2", label: "Home office" },
  { id: "t3", label: "Lighting" },
];

const TEXT = {
  label: "Tags",
  searchLabel: "Search tags",
  selectedLabel: "Chosen tags",
  optionsLabel: "Choices",
  removeLabel: (name: string) => `Remove tag ${name}`,
  emptyLabel: "No tags yet.",
  noMatchLabel: "No tag matches.",
};

function Harness({
  initial = [],
  options = TAGS,
  onCreate,
}: {
  initial?: string[];
  options?: TkTagPickerOption<string>[];
  onCreate?: (name: string) => void;
}) {
  const [ids, setIds] = useState<string[]>(initial);
  return (
    <TkTagPicker
      {...TEXT}
      options={options}
      selectedIds={ids}
      onChange={setIds}
      onCreate={onCreate}
      createLabel={(name) => `Create tag “${name}”`}
    />
  );
}

describe("TkTagPicker", () => {
  it("is a group named by its label with a search box and one chip per tag", () => {
    render(<Harness />);
    const group = screen.getByRole("group", { name: "Tags" });
    expect(within(group).getByRole("textbox", { name: "Search tags" })).toBeTruthy();
    expect(within(screen.getByRole("group", { name: "Choices" })).getAllByRole("button")).toHaveLength(3);
    expect(screen.queryByRole("list", { name: "Chosen tags" })).toBeNull();
  });

  it("selecting a chip lists it as a removable tag above the search, in order chosen", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Lighting" }));
    fireEvent.click(screen.getByRole("button", { name: "Desk setup" }));
    const chosen = screen.getByRole("list", { name: "Chosen tags" });
    expect(within(chosen).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Lighting",
      "Desk setup",
    ]);
    expect(screen.getByRole("button", { name: "Lighting" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("removing a chosen tag unselects it", () => {
    render(<Harness initial={["t2"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove tag Home office" }));
    expect(screen.queryByRole("list", { name: "Chosen tags" })).toBeNull();
    expect(screen.getByRole("button", { name: "Home office" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("filters the choices by the search but keeps chosen tags in view", () => {
    render(<Harness initial={["t1"]} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search tags" }), {
      target: { value: "ho" },
    });
    const choices = screen.getByRole("group", { name: "Choices" });
    expect(within(choices).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Home office",
    ]);
    expect(within(screen.getByRole("list", { name: "Chosen tags" })).getByText("Desk setup")).toBeTruthy();
  });

  it("says so when the search matches nothing, and when no tag exists", () => {
    render(<Harness />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search tags" }), {
      target: { value: "zzz" },
    });
    expect(screen.getByText("No tag matches.")).toBeTruthy();
    cleanup();
    render(<Harness options={[]} />);
    expect(screen.getByText("No tags yet.")).toBeTruthy();
  });

  it("offers to create a tag from a search with no exact match, and reports the trimmed name", () => {
    const onCreate = vi.fn();
    render(<Harness onCreate={onCreate} />);
    const search = screen.getByRole("textbox", { name: "Search tags" });
    fireEvent.change(search, { target: { value: "lighting" } });
    expect(screen.queryByRole("button", { name: /Create tag/ })).toBeNull();
    fireEvent.change(search, { target: { value: "  Window light " } });
    fireEvent.click(screen.getByRole("button", { name: "Create tag “Window light”" }));
    expect(onCreate).toHaveBeenCalledWith("Window light");
    expect((search as HTMLInputElement).value).toBe("");
  });

  it("creates on Enter instead of submitting a surrounding form", () => {
    const onCreate = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Harness onCreate={onCreate} />
      </form>,
    );
    const search = screen.getByRole("textbox", { name: "Search tags" });
    fireEvent.change(search, { target: { value: "Gift guide" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onCreate).toHaveBeenCalledWith("Gift guide");
  });

  it("never offers to create without onCreate, and disables everything when disabled", () => {
    render(
      <TkTagPicker
        {...TEXT}
        options={TAGS}
        selectedIds={["t1"]}
        onChange={() => {}}
        disabled
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Search tags" }), {
      target: { value: "new" },
    });
    expect(screen.queryByRole("button", { name: /Create/ })).toBeNull();
    expect((screen.getByRole("button", { name: "Remove tag Desk setup" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("textbox", { name: "Search tags" }) as HTMLInputElement).disabled).toBe(true);
  });

  it("puts the choices in a scroll region inside a padding-none subtle panel", () => {
    const { container } = render(<Harness />);
    const panel = container.querySelector(".tk-v1-tag-picker-list");
    expect(panel?.className).toContain("tk-v1-panel-subtle");
    expect(panel?.className).toContain("tk-v1-panel-padding-none");
    expect(panel?.querySelector(":scope > .tk-v1-panel-body-scroll")).not.toBeNull();
  });
});
