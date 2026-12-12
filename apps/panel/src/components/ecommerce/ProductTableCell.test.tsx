// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { applySnapshot } from "mobx-state-tree";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { ProductTableCell } from "./ProductTableCell.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

afterEach(() => {
  cleanup();
  applySnapshot(runtimeStatusStore.appSettings, { privacyMode: false });
});

describe("ProductTableCell", () => {
  it("shows a 48px media slot, full title tooltip, and compact seller SKU count", () => {
    render(
      <ProductTableCell
        title="A long product name"
        skus={["SELLER-A", "SELLER-B"]}
        skuLabel="SKU"
        productId="product-1"
      />,
    );
    expect(document.querySelector(".tk-v1-product-line-media")).not.toBeNull();
    expect(tooltipTextOf(screen.getByText("A long product name"))).toBe("A long product name");
    expect(tooltipTextOf(screen.getByText("SELLER-A"))).toBe("SELLER-A · SELLER-B");
    expect(screen.getByText("+1")).not.toBeNull();
  });

  it("keeps seller-authored text and tooltips private", () => {
    render(<ProductTableCell title="Secret product" skus={["SECRET-SKU"]} skuLabel="SKU" />);
    act(() => applySnapshot(runtimeStatusStore.appSettings, { privacyMode: true }));
    expect(tooltipTextOf(screen.getByText("Secret product"))).toBeNull();
    expect(tooltipTextOf(screen.getByText("SECRET-SKU"))).toBeNull();
  });
});
