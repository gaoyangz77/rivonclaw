// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RowListPartsLab } from "./RowListPartsLab.js";

afterEach(cleanup);

describe("RowListPartsLab (Design System page, section 31)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<RowListPartsLab />);
    expect(container.querySelector(".tk-v1-row-list-header")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-row-list-row-interactive")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-lane-legend")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-lane-row")).toHaveLength(3);
  });

  it("opens a dialog whose side drawer sits inside it", () => {
    render(<RowListPartsLab />);
    fireEvent.click(screen.getByRole("button", { name: "Open a dialog with a side drawer" }));
    expect(screen.getByRole("complementary", { name: "Edit configuration" })).not.toBeNull();
  });
});
