// @vitest-environment jsdom

import { createRef, useState } from "react";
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

  it("shows no counter unless asked, and shows the error first with the hint under it", () => {
    render(<TkTextArea label="Addition" value="x" onChange={() => {}} maxLength={9} error="Required" hint="Up to 9 characters" />);
    expect(screen.queryByText("1 / 9")).toBeNull();
    const field = screen.getByRole("textbox", { name: "Addition" });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    const described = (field.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id));
    expect(described.map((node) => node?.textContent)).toEqual(["Required", "Up to 9 characters"]);
    expect(described[0]?.className).toContain("tk-v1-field-support-error");
    expect(described[1]?.className).not.toContain("tk-v1-field-support-error");
  });

  it("lists error, hint and counter together in the description", () => {
    render(
      <TkTextArea label="Addition" value="ab" onChange={() => {}} maxLength={9} showCount error="Required" hint="Hint" />,
    );
    const field = screen.getByRole("textbox", { name: "Addition" });
    const described = (field.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(["Required", "Hint", "2 / 9"]);
  });

  it("reaches the textarea through ref", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<TkTextArea ref={ref} label="Addition" value="x" onChange={() => {}} />);
    expect(ref.current).toBe(screen.getByRole("textbox", { name: "Addition" }));
  });

  it("puts a label action at the trailing end of the label row, unless the label is hidden", () => {
    const { rerender } = render(
      <TkTextArea label="Template" value="" onChange={() => {}} labelAction={<button type="button">Reset</button>} />,
    );
    const row = screen.getByText("Template").parentElement;
    expect(row?.className).toBe("tk-v1-label-row");
    expect(row?.lastElementChild?.contains(screen.getByRole("button", { name: "Reset" }))).toBe(true);
    rerender(
      <TkTextArea label="Template" hideLabel value="" onChange={() => {}} labelAction={<button type="button">Reset</button>} />,
    );
    expect(screen.queryByRole("button", { name: "Reset" })).toBeNull();
  });

  it("passes readOnly through to the textarea", () => {
    render(<TkTextArea label="Prompt" value="Fixed" onChange={() => {}} readOnly />);
    expect((screen.getByRole("textbox", { name: "Prompt" }) as HTMLTextAreaElement).readOnly).toBe(true);
  });

  it("can be disabled", () => {
    render(<TkTextArea label="Addition" value="" onChange={() => {}} disabled />);
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).disabled).toBe(true);
  });
});
