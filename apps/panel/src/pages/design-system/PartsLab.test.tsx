// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PartsLab } from "./PartsLab.js";

afterEach(cleanup);

describe("PartsLab (Design System page, section 09)", () => {
  it("shows a specimen of every added part", () => {
    const { container } = render(<PartsLab />);
    expect(screen.getAllByRole("list", { name: /Setup steps/ }).length).toBeGreaterThan(0);
    expect(screen.getByRole("group", { name: "Open days" })).toBeTruthy();
    expect(container.querySelector(".tk-v1-form-row")).not.toBeNull();
    expect(screen.getAllByRole("progressbar").length).toBeGreaterThan(0);
    expect(container.querySelector(".tk-v1-table-frame-busy")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-chart-swatch").length).toBeGreaterThanOrEqual(8);
    expect(container.querySelector(".tk-v1-checkbox-description")).not.toBeNull();
    expect(container.querySelector(".tk-v1-field-support-error")).not.toBeNull();
    expect(container.querySelector(".tk-v1-skeleton-card")).not.toBeNull();
    expect(container.querySelector(".tk-v1-signal-trace")).not.toBeNull();
    expect(container.querySelector(".tk-v1-collapsible")).not.toBeNull();
  });

  it("opens the record detail with its context column and hides it on request", () => {
    render(<PartsLab />);
    fireEvent.click(screen.getByRole("button", { name: "Open a record detail" }));
    expect(screen.getByRole("complementary", { name: "Creator details" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));
    expect(screen.queryByRole("complementary", { name: "Creator details" })).toBeNull();
  });
});
