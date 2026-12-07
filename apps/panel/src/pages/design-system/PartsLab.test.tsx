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
    expect(container.querySelector(".tk-v1-row-keyboard-focus")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-chart-swatch").length).toBeGreaterThanOrEqual(8);
    expect(container.querySelector(".tk-v1-checkbox-description")).not.toBeNull();
    expect(container.querySelector(".tk-v1-field-support-error")).not.toBeNull();
    expect(container.querySelector(".tk-v1-skeleton-card")).not.toBeNull();
    expect(container.querySelector(".tk-v1-signal-trace")).not.toBeNull();
    expect(container.querySelector(".tk-v1-collapsible")).not.toBeNull();
    expect(container.querySelector(".tk-v1-kbd")).not.toBeNull();
    expect(container.querySelector(".tk-v1-number-ticker")).not.toBeNull();
    expect(container.querySelector(".tk-v1-stagger-group")).not.toBeNull();
    expect(container.querySelector(".tk-v1-chat-preview")).not.toBeNull();
    expect(container.querySelector(".tk-v1-triage-card")).not.toBeNull();
    expect(container.querySelector(".tk-v1-cmd-trigger")).not.toBeNull();
  });

  it("opens the record detail with its context column and hides it on request", () => {
    render(<PartsLab />);
    fireEvent.click(screen.getByRole("button", { name: "Open a record detail" }));
    expect(screen.getByRole("complementary", { name: "Creator details" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));
    expect(screen.queryByRole("complementary", { name: "Creator details" })).toBeNull();
  });

  it("supports interactive chat adoption, triage stack completion, and command palette launch", () => {
    const { container } = render(<PartsLab />);

    // Adopt AI chat draft
    expect(container.querySelector(".tk-v1-chat-bubble-ai")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Simulate adopt reply" }));
    expect(container.querySelector(".tk-v1-chat-bubble-sent")).not.toBeNull();

    // Triage through both specimen cards to completion state
    expect(screen.getByText("Maya Lin")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Approve/ }));
    expect(screen.getByText("Chloe Park")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Decline/ }));
    expect(container.querySelector(".tk-v1-triage-complete")).not.toBeNull();

    // Launch and select from command palette
    fireEvent.click(screen.getAllByRole("button", { name: /Quick commands/ })[0]);
    expect(screen.getByRole("dialog", { name: "Design lab command palette" })).toBeTruthy();
    fireEvent.click(screen.getByRole("option", { name: /Customer Service Inbox/ }));
    expect(screen.queryByRole("dialog", { name: "Design lab command palette" })).toBeNull();
    expect(screen.getByText("Last command: Customer Service Inbox")).toBeTruthy();
  });
});
