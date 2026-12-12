// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TkSwatchPicker, type TkSwatchOption } from "./SwatchPicker.js";

afterEach(cleanup);

const OPTIONS: readonly TkSwatchOption<"blue" | "rose">[] = [
  { value: "blue", label: "Blue", tone: "blue" },
  { value: "rose", label: "Rose", tone: "rose" },
];

describe("TkSwatchPicker", () => {
  it("is a radio group named by its label, each swatch named by its colour", () => {
    render(
      <TkSwatchPicker label="Accent colour" options={OPTIONS} value="blue" onChange={() => {}} />,
    );
    expect(screen.getByRole("radiogroup", { name: "Accent colour" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Blue" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "Rose" }).getAttribute("aria-checked")).toBe("false");
  });

  it("reports the colour that was clicked", () => {
    const onChange = vi.fn();
    render(
      <TkSwatchPicker label="Accent colour" options={OPTIONS} value="blue" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "Rose" }));
    expect(onChange).toHaveBeenCalledWith("rose");
  });

  it("puts the colour on the swatch as a tone class and disables every swatch together", () => {
    render(
      <TkSwatchPicker
        label="Accent colour"
        options={OPTIONS}
        value="blue"
        onChange={() => {}}
        disabled
      />,
    );
    const rose = screen.getByRole("radio", { name: "Rose" }) as HTMLButtonElement;
    expect(rose.className).toContain("tk-v1-swatch-rose");
    expect(rose.disabled).toBe(true);
  });
});
