// @vitest-environment jsdom

import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkCheckbox } from "./Checkbox.js";
import { TkInteractiveTableRow, TkTableFrame } from "./Primitives.js";

afterEach(cleanup);

describe("TkCheckbox", () => {
  it("is named by its label and reports the new state", () => {
    const onChange = vi.fn();
    render(<TkCheckbox label="Select Lumen Home" checked={false} onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Select Lumen Home" });
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("keeps its name without a visible label", () => {
    render(<TkCheckbox label="Select all" hideLabel checked onChange={() => {}} />);
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBeTruthy();
    expect(document.querySelector(".tk-v1-checkbox-label")).toBeNull();
  });

  it("shows a partial selection as indeterminate, until everything is checked", () => {
    const { rerender } = render(
      <TkCheckbox label="All" hideLabel checked={false} indeterminate onChange={() => {}} />,
    );
    const box = screen.getByRole("checkbox", { name: "All" }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    rerender(<TkCheckbox label="All" hideLabel checked indeterminate onChange={() => {}} />);
    expect(box.indeterminate).toBe(false);
  });

  it("does not activate a clickable table row", () => {
    const onActivate = vi.fn();
    function Row() {
      const [checked, setChecked] = useState(false);
      return (
        <TkTableFrame>
          <table>
            <tbody>
            <TkInteractiveTableRow onActivate={onActivate}>
              <td>
                <TkCheckbox label="Select row" hideLabel checked={checked} onChange={setChecked} />
              </td>
            </TkInteractiveTableRow>
            </tbody>
          </table>
        </TkTableFrame>
      );
    }
    render(<Row />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select row" }));
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("marks a sub-option as nested so it is indented under its parent", () => {
    const { container } = render(<TkCheckbox nested label="Sub-option" checked={false} onChange={() => {}} />);
    expect(container.querySelector(".tk-v1-checkbox")?.classList.contains("tk-v1-checkbox-nested")).toBe(true);
    render(<TkCheckbox label="Top-level" checked={false} onChange={() => {}} />);
    expect(screen.getByText("Top-level").closest(".tk-v1-checkbox")?.classList.contains("tk-v1-checkbox-nested")).toBe(false);
  });

  it("is disabled with its input", () => {
    render(<TkCheckbox label="Locked" checked={false} disabled onChange={() => {}} />);
    expect((screen.getByRole("checkbox", { name: "Locked" }) as HTMLInputElement).disabled).toBe(true);
  });

  it("shows a muted description under the label, names the box by the label alone and describes it", () => {
    render(
      <TkCheckbox
        label="Notify me"
        description="Sent once a day."
        checked={false}
        onChange={() => {}}
      />,
    );
    const box = screen.getByRole("checkbox", { name: "Notify me" });
    const description = document.getElementById(box.getAttribute("aria-describedby") ?? "");
    expect(description?.textContent).toBe("Sent once a day.");
    expect(description?.className).toContain("tk-v1-checkbox-description");
    expect(box.closest("label")?.className).toContain("tk-v1-checkbox-described");
  });

  it("ignores the description when the label is hidden", () => {
    render(
      <TkCheckbox label="Select row" hideLabel description="Ignored." checked onChange={() => {}} />,
    );
    expect(screen.queryByText("Ignored.")).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Select row" }).getAttribute("aria-describedby")).toBeNull();
  });
  it("masks a sensitive visible label and keeps the box's name", () => {
    render(<TkCheckbox label="Windboss Benessere" labelSensitive checked={false} onChange={() => {}} />);

    const box = screen.getByRole("checkbox", { name: "Windboss Benessere" });
    expect(box).toBeTruthy();
    expect(screen.getByText("Windboss Benessere").getAttribute("data-tk-private")).toBe("text");
  });
});
