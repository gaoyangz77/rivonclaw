// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkTagInput } from "./TagInput.js";

afterEach(cleanup);

function setup(tags: string[]) {
  const onChange = vi.fn();
  render(
    <TkTagInput
      tags={tags}
      onChange={onChange}
      placeholder="Add a tag"
      removeLabel={(tag) => `Remove ${tag}`}
      aria-label="Tags"
    />,
  );
  return { onChange, field: screen.getByRole("textbox", { name: "Tags" }) };
}

describe("TkTagInput", () => {
  it("adds a trimmed tag on Enter or a comma and ignores a duplicate", () => {
    const { onChange, field } = setup(["a"]);
    fireEvent.change(field, { target: { value: " b " } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
    fireEvent.change(field, { target: { value: "a" } });
    fireEvent.keyDown(field, { key: "," });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("adds what is typed when the field loses focus", () => {
    const { onChange, field } = setup([]);
    fireEvent.change(field, { target: { value: "c" } });
    fireEvent.blur(field);
    expect(onChange).toHaveBeenCalledWith(["c"]);
  });

  it("removes a tag from its button or with Backspace on an empty field", () => {
    const { onChange, field } = setup(["a", "b"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove a" }));
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
    fireEvent.keyDown(field, { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith(["a"]);
  });

  it("shows the placeholder only while there are no tags", () => {
    const { field } = setup(["a"]);
    expect(field.getAttribute("placeholder")).toBe("");
  });
});
