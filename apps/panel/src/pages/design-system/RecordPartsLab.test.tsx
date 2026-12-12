// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RecordPartsLab } from "./RecordPartsLab.js";

afterEach(cleanup);

describe("RecordPartsLab (Design System page, section 20)", () => {
  it("shows a specimen of every part", () => {
    const { container } = render(<RecordPartsLab />);
    expect(container.querySelector(".tk-v1-record-card")).not.toBeNull();
    expect(container.querySelector(".tk-v1-record-card-head")).not.toBeNull();
    expect(container.querySelector(".tk-v1-record-card-foot")).not.toBeNull();
    expect(container.querySelector(".tk-v1-record-name")).not.toBeNull();
    expect(container.querySelector(".tk-v1-badge-stacked")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-inset")).toHaveLength(8 + 3);
    expect(container.querySelector(".tk-v1-inset-dashed")).not.toBeNull();
    expect(container.querySelector(".tk-v1-round-avatar")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-copy-chip")).toHaveLength(2);
    expect(container.querySelector(".tk-v1-timeline-item-current")).not.toBeNull();
    expect(container.querySelector(".tk-v1-timeline-gap")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-chat-message")).toHaveLength(3);
    expect(container.querySelector(".tk-v1-chat-ref-card-product")).not.toBeNull();
    expect(container.querySelector(".tk-v1-product-summary")).not.toBeNull();
    expect(container.querySelector(".tk-v1-product-summary-missing")).not.toBeNull();
    expect(container.querySelector(".tk-v1-decision-lead")).not.toBeNull();
    expect(container.querySelector(".tk-v1-cell-stack-nowrap")).not.toBeNull();
    expect(container.querySelector(".tk-v1-person-cell")).not.toBeNull();
  });

  it("opens the big picture and picks a thumbnail", () => {
    render(<RecordPartsLab />);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge" }));
    expect(screen.getByRole("dialog")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "back" }));
    expect(screen.getByRole("button", { name: "back" }).getAttribute("aria-pressed")).toBe("true");
  });
});
