// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkTextArea } from "./TextArea.js";

afterEach(cleanup);

function Counted({ hideLabel = false }: { hideLabel?: boolean }) {
  const [value, setValue] = useState("abc");
  return (
    <TkTextArea
      label="Business prompt"
      hideLabel={hideLabel}
      hint="Shown to the AI"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      maxLength={20}
      showCount
    />
  );
}

describe("TkTextArea", () => {
  it("is labelled, described by its hint and counter, and counts what is typed", () => {
    render(<Counted />);
    const field = screen.getByRole("textbox", { name: "Business prompt" });
    expect(screen.getByText("3 / 20")).toBeTruthy();
    const describedBy = field.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(describedBy).toHaveLength(2);
    expect(document.getElementById(describedBy[0])?.textContent).toBe("Shown to the AI");
    expect(document.getElementById(describedBy[1])?.textContent).toBe("3 / 20");

    fireEvent.change(field, { target: { value: "abcdef" } });
    expect(screen.getByText("6 / 20")).toBeTruthy();
    expect(field.getAttribute("maxlength")).toBe("20");
  });

  it("keeps an accessible name when the label is hidden", () => {
    render(<Counted hideLabel />);
    expect(screen.getByText("Business prompt").className).toContain("tk-v1-label-hidden");
    expect(screen.getByRole("textbox", { name: "Business prompt" })).toBeTruthy();
  });

  it("shows no counter unless asked and reports an error instead of the hint", () => {
    render(<TkTextArea label="Addition" value="x" onChange={() => {}} maxLength={9} error="Required" hint="ignored" />);
    expect(screen.queryByText("1 / 9")).toBeNull();
    const field = screen.getByRole("textbox", { name: "Addition" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Required")).toBeTruthy();
    expect(screen.queryByText("ignored")).toBeNull();
  });

  it("can be disabled", () => {
    render(<TkTextArea label="Addition" value="" onChange={() => {}} disabled />);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(true);
  });
});
