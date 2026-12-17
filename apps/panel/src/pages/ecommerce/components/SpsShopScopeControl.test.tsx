// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import i18n from "../../../i18n/index.js";
import type { SpsScopeShop } from "../sps-analytics.js";
import { SpsShopScopeControl } from "./SpsShopScopeControl.js";

const shops: SpsScopeShop[] = Array.from({ length: 201 }, (_, index) => ({
  id: `shop-${index}`,
  shopName: `Shop ${index}`,
  alias: null,
  region: "US",
  platform: "TIKTOK_SHOP",
  authStatus: "AUTHORIZED",
}));

function Harness() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  return <SpsShopScopeControl shops={shops} selectedIds={selectedIds} onChange={setSelectedIds} />;
}

describe("SpsShopScopeControl", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  afterEach(() => {
    cleanup();
  });

  const selectAll = () =>
    screen.getByRole("checkbox", { name: "Select all shown (up to 200)" }) as HTMLInputElement;

  it("selects at most 200 shown shops and disables the remaining choice", () => {
    render(<Harness />);

    fireEvent.click(screen.getByText("0 of 201 stores selected"));
    fireEvent.click(selectAll());

    expect(screen.getAllByRole("checkbox", { checked: true })).toHaveLength(200);
    expect((screen.getByRole("checkbox", { name: "Shop 200" }) as HTMLInputElement).disabled).toBe(
      true,
    );
    expect(screen.getAllByText("200 of 201 stores selected")).not.toHaveLength(0);
    expect(screen.getByText("You can select up to 200 stores. The limit is reached.")).toBeTruthy();
  });

  it("filters the picker, then selects and unselects only the shown shops", () => {
    render(<Harness />);

    fireEvent.click(screen.getByText("0 of 201 stores selected"));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Shop 20" } });
    fireEvent.click(selectAll());

    // "Shop 20" matches Shop 20 and Shop 200.
    expect(screen.getAllByText("2 of 201 stores selected")).not.toHaveLength(0);
    expect(selectAll().checked).toBe(true);

    fireEvent.click(selectAll());
    expect(screen.getAllByText("0 of 201 stores selected")).not.toHaveLength(0);
    expect(selectAll().checked).toBe(false);
  });

  it("keeps earlier choices when selecting the shown shops, and shows a partial state", () => {
    render(<Harness />);

    fireEvent.click(screen.getByText("0 of 201 stores selected"));
    fireEvent.click(screen.getByRole("checkbox", { name: "Shop 5" }));
    expect(selectAll().indeterminate).toBe(true);

    fireEvent.click(selectAll());
    expect(screen.getAllByText("200 of 201 stores selected")).not.toHaveLength(0);
    expect((screen.getByRole("checkbox", { name: "Shop 5" }) as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it("clears only the shown shops when the limit is full and some of them are chosen", () => {
    render(<Harness />);

    fireEvent.click(screen.getByText("0 of 201 stores selected"));
    fireEvent.click(selectAll());
    expect(selectAll().indeterminate).toBe(true);

    fireEvent.click(selectAll());
    expect(screen.getAllByText("0 of 201 stores selected")).not.toHaveLength(0);
  });
});
