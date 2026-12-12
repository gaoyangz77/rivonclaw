// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkInteractiveTableRow, TkTableFrame } from "./Primitives.js";
import { TkCellStack, TkPersonCell } from "./TableCells.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(cleanup);

describe("TkCellStack", () => {
  it("shows the value and its quiet lines, and no empty line without one", () => {
    const { container, rerender } = render(
      <TkCellStack primary="12" secondary="3 unique" tertiary="note" />,
    );
    expect(container.querySelectorAll(".tk-v1-cell-stack-secondary")).toHaveLength(2);
    rerender(<TkCellStack primary="12" />);
    expect(container.querySelectorAll(".tk-v1-cell-stack-secondary")).toHaveLength(0);
  });
});

describe("TkPersonCell", () => {
  it("falls back to the first letter when the picture fails, and opens as one button", () => {
    const onOpen = vi.fn();
    const { container } = render(
      <TkPersonCell
        name="amy"
        detail="@amy"
        avatarSrc="/a.png"
        openLabel="Open amy"
        onOpen={onOpen}
      />,
    );
    const image = container.querySelector("img")!;
    fireEvent.error(image);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("A")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Open amy" }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it("is plain content without an open action", () => {
    render(<TkPersonCell name="Bo" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("TkInteractiveTableRow highlighted", () => {
  it("marks the row the seller just created", () => {
    render(
      <TkTableFrame>
        <table>
          <tbody>
            <TkInteractiveTableRow aria-label="New" highlighted onActivate={() => undefined}>
              <td>x</td>
            </TkInteractiveTableRow>
          </tbody>
        </table>
      </TkTableFrame>,
    );
    expect(screen.getByLabelText("New").getAttribute("data-highlighted")).toBe("true");
  });
});

describe("TkCellStack nowrap", () => {
  it("keeps each line on one row only on request", () => {
    const { container } = render(
      <>
        <TkCellStack nowrap primary="01:00" secondary="Dec 1" />
        <TkCellStack primary="x" />
      </>,
    );
    expect(container.querySelectorAll(".tk-v1-cell-stack-nowrap")).toHaveLength(1);
  });
});

describe("TkPersonCell avatar slot and disabled", () => {
  it("shows the given avatar in place of the picture and the letter", () => {
    const { container } = render(
      <TkPersonCell name="Bo" avatar={<i data-testid="mine" />} />,
    );
    expect(screen.getByTestId("mine")).toBeTruthy();
    expect(container.querySelector(".tk-v1-person-avatar")).toBeNull();
  });

  it("keeps the button look and opens nothing when disabled", () => {
    const onOpen = vi.fn();
    render(<TkPersonCell name="Bo" openLabel="Open Bo" onOpen={onOpen} disabled />);
    const button = screen.getByRole("button", { name: "Open Bo" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onOpen).not.toHaveBeenCalled();
  });
});

describe("TkPersonCell truncate", () => {
  it("keeps name and detail to one line and gives each its full text as the tooltip", () => {
    const { container } = render(<TkPersonCell truncate name="A very long creator name" detail="@handle" />);
    expect(container.querySelector(".tk-v1-person-cell-truncate")).not.toBeNull();
    expect(tooltipTextOf(screen.getByText("A very long creator name"), { clipped: true })).toBe("A very long creator name");
    expect(tooltipTextOf(screen.getByText("@handle"), { clipped: true })).toBe("@handle");
  });

  it("sets no tooltip when it does not truncate", () => {
    render(<TkPersonCell name="Bo" detail="@bo" />);
    expect(tooltipTextOf(screen.getByText("Bo"))).toBeNull();
  });
});
