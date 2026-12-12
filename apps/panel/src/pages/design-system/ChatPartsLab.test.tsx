// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ChatPartsLab } from "./ChatPartsLab.js";

afterEach(cleanup);

describe("ChatPartsLab (Design System page, section 24)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<ChatPartsLab />);
    expect(container.querySelector(".tk-v1-selectable-row-selected")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-ai-bubble")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-prose-streaming")).not.toBeNull();
    expect(container.querySelector(".tk-v1-code-block-copy")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-file-row")).toHaveLength(4);
    expect(container.querySelector(".tk-v1-table-nowrap")).not.toBeNull();
    expect(container.querySelector(".tk-v1-tag-input")).not.toBeNull();
    expect(container.querySelector(".tk-v1-check-group")).not.toBeNull();
    expect(container.querySelector(".tk-v1-media-card")).not.toBeNull();
  });

  it("changes the current chat, adds a tag and opens a media card", () => {
    const { container } = render(<ChatPartsLab />);
    fireEvent.click(screen.getByRole("button", { name: /A very long conversation/ }));
    expect(
      screen.getByRole("button", { name: /A very long conversation/ }).getAttribute("aria-current"),
    ).toBe("true");
    const field = screen.getByRole("textbox", { name: "Tags" });
    fireEvent.change(field, { target: { value: "New" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(screen.getByText("New")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /lamp-front\.png/ }));
    expect(container.querySelector(".tk-v1-media-card-preview")).not.toBeNull();
  });
});
