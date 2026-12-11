// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WizardPartsLab } from "./WizardPartsLab.js";

afterEach(cleanup);

describe("WizardPartsLab (Design System page, section 11)", () => {
  it("shows every wizard and form part", () => {
    const { container } = render(<WizardPartsLab />);
    expect(container.querySelector(".tk-v1-step-rail")).not.toBeNull();
    expect(container.querySelector(".tk-v1-step-intro")).not.toBeNull();
    expect(container.querySelector(".tk-v1-form-group-actions")).not.toBeNull();
    expect(container.querySelectorAll(".tk-v1-disclosure").length).toBe(3);
    expect(screen.getAllByRole("radiogroup", { name: "Applies to" }).length).toBe(1);
  });

  it("locks the later steps of a new record and opens them all for an existing one", () => {
    render(<WizardPartsLab />);
    const rail = () => screen.getByRole("list", { name: /Plan steps, (create|edit)/ });
    expect(rail().querySelectorAll("button:disabled").length).toBe(2);
    fireEvent.click(screen.getByRole("radio", { name: "Existing record" }));
    expect(rail().querySelectorAll("button:disabled").length).toBe(0);
  });

  it("opens the wizard dialog with a narrow step rail beside the work area", () => {
    render(<WizardPartsLab />);
    fireEvent.click(screen.getByRole("button", { name: "Open a wizard dialog" }));
    const aside = screen.getByRole("complementary", { name: "Plan steps" });
    expect(aside.parentElement?.className).toContain("tk-v1-modal-panes-xs");
    expect(aside.parentElement?.hasAttribute("data-fill-height")).toBe(true);
    expect(aside.querySelector(".tk-v1-step-rail")).not.toBeNull();
  });

  it("toggles a controlled disclosure and changes its label", () => {
    render(<WizardPartsLab />);
    fireEvent.click(screen.getByRole("button", { name: /Show creator list/ }));
    expect(screen.getByRole("button", { name: /Hide creator list/ }).getAttribute("aria-expanded")).toBe("true");
  });
});
