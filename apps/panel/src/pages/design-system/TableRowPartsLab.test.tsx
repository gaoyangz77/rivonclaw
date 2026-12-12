// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TableRowPartsLab } from "./TableRowPartsLab.js";

afterEach(cleanup);

describe("TableRowPartsLab (Design System page, section 30)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<TableRowPartsLab />);
    expect(container.querySelector(".tk-v1-table-sticky-header")).not.toBeNull();
    expect(container.querySelector(".tk-v1-table-sticky-end")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-table-child-row")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-table-detail-row")).not.toBeNull();
    expect(container.querySelector(".tk-v1-table-more-row")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-product-line")).toHaveLength(2);
    expect(container.querySelectorAll(".tk-v1-image-slot")).toHaveLength(3);
    expect(container.querySelector(".tk-v1-chart-key")).not.toBeNull();
    expect(container.querySelector(".tk-v1-chart-tooltip")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-numbered-step")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-link-box")).not.toBeNull();
    expect(container.querySelector(".tk-v1-access-card-card")).not.toBeNull();
    expect(container.querySelector(".tk-v1-access-card-inline")).not.toBeNull();
    expect(container.querySelector(".tk-v1-qr-image-empty")).not.toBeNull();
  });

  it("collapses the group's children", () => {
    const { container } = render(<TableRowPartsLab />);
    fireEvent.click(screen.getAllByRole("button", { expanded: true })[0]);
    expect(container.querySelectorAll(".tk-v1-table-child-row")).toHaveLength(0);
  });
});
