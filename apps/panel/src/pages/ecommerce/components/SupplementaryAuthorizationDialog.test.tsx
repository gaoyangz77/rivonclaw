// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SupplementaryAuthorizationDialog } from "./SupplementaryAuthorizationDialog.js";

const { store } = vi.hoisted(() => ({ store: { shops: [] as unknown[] } }));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string | number>) =>
      params ? `${key}|${Object.values(params).join("|")}` : key,
  }),
}));

const affiliate = ["AFFILIATE"];
function shop(id: string, status: string) {
  return {
    id,
    shopName: `Shop ${id}`,
    alias: null,
    platformShopId: id,
    supplementaryAuthorizations: [{ features: affiliate, status }],
  };
}

afterEach(cleanup);

describe("SupplementaryAuthorizationDialog", () => {
  it("opens for a connected shop that still lacks the extra authorization", () => {
    store.shops = [shop("a", "NOT_AUTHORIZED")];
    const onAuthorize = vi.fn();
    render(
      <SupplementaryAuthorizationDialog
        shopIds={["a"]}
        hidden={false}
        onClose={vi.fn()}
        onAuthorize={onAuthorize}
      />,
    );

    expect(screen.getByText(/ecommerce.supplementaryAuth.dialog.title/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /supplementaryAuth.button.authorize/ }));
    expect(onAuthorize).toHaveBeenCalledWith("a");
  });

  it("stays closed when every connected shop is authorized or has no extra entry", () => {
    store.shops = [shop("a", "AUTHORIZED"), { ...shop("b", "AUTHORIZED"), supplementaryAuthorizations: [] }];
    render(
      <SupplementaryAuthorizationDialog
        shopIds={["a", "b"]}
        hidden={false}
        onClose={vi.fn()}
        onAuthorize={vi.fn()}
      />,
    );

    expect(screen.queryByText(/ecommerce.supplementaryAuth.dialog.title/)).toBeNull();
  });

  it("ignores shops that were not just connected", () => {
    store.shops = [shop("old", "NOT_AUTHORIZED")];
    render(
      <SupplementaryAuthorizationDialog
        shopIds={[]}
        hidden={false}
        onClose={vi.fn()}
        onAuthorize={vi.fn()}
      />,
    );

    expect(screen.queryByText(/ecommerce.supplementaryAuth.dialog.title/)).toBeNull();
  });

  it("lists several shops with one button each", () => {
    store.shops = [shop("a", "NOT_AUTHORIZED"), shop("b", "NOT_AUTHORIZED")];
    const onAuthorize = vi.fn();
    render(
      <SupplementaryAuthorizationDialog
        shopIds={["a", "b"]}
        hidden={false}
        onClose={vi.fn()}
        onAuthorize={onAuthorize}
      />,
    );

    const buttons = screen.getAllByRole("button", { name: /supplementaryAuth.button.authorize/ });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]!);
    expect(onAuthorize).toHaveBeenCalledWith("b");
  });
});
