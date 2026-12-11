// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkSegmentedField } from "./SegmentedField.js";

afterEach(cleanup);

const ITEMS = [
  { id: "account", label: "Account setting" },
  { id: "shop", label: "This shop only" },
];

describe("TkSegmentedField", () => {
  it("shows the label above a radio group named by it, with the hint under it", () => {
    render(
      <TkSegmentedField
        label="Applies to"
        hint="New shops follow it."
        items={ITEMS}
        value="account"
        onChange={() => {}}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Applies to" });
    expect(group.getAttribute("aria-describedby")).toBeTruthy();
    const hint = document.getElementById(group.getAttribute("aria-describedby")!);
    expect(hint?.textContent).toBe("New shops follow it.");
    expect(document.querySelector(".tk-v1-field > .tk-v1-label")?.textContent).toBe("Applies to");
    expect(screen.getByRole("radio", { name: "Account setting" }).getAttribute("aria-checked")).toBe(
      "true",
    );
  });

  it("reports the chosen id", () => {
    const onChange = vi.fn();
    render(<SegmentedHarness onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "This shop only" }));
    expect(onChange).toHaveBeenCalledWith("shop");
  });

  it("keeps a hidden label as the accessible name only", () => {
    render(
      <TkSegmentedField label="Applies to" hideLabel items={ITEMS} value="shop" onChange={() => {}} />,
    );
    expect(document.querySelector(".tk-v1-label-hidden")?.textContent).toBe("Applies to");
    expect(screen.getByRole("radiogroup", { name: "Applies to" })).toBeTruthy();
    expect(document.querySelector(".tk-v1-field-support-group")).toBeNull();
  });

  it("puts an info tip beside a visible label", () => {
    render(
      <TkSegmentedField
        label="Applies to"
        labelInfo="Account setting covers every shop."
        items={ITEMS}
        value="shop"
        onChange={() => {}}
      />,
    );
    expect(document.querySelector(".tk-v1-label-info-row .tk-v1-label")?.textContent).toBe(
      "Applies to",
    );
    expect(document.querySelector(".tk-v1-label-info-row button")).not.toBeNull();
  });
});

function SegmentedHarness({ onChange }: { onChange: (value: string) => void }) {
  return <TkSegmentedField label="Applies to" items={ITEMS} value="account" onChange={onChange} />;
}
