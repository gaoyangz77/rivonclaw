// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { ShopAiStateBadge } from "./ShopAiStateBadge.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

const translations: Record<string, string> = {
  "ecommerce.shopAi.on": "AI on",
  "ecommerce.shopAi.off": "AI off",
  "ecommerce.shopAi.openCustomerServiceRules": "Change it in Customer Service rules",
  "ecommerce.shopAi.openAffiliateRules": "Change it in Creator rules",
};

const store = vi.hoisted(() => ({
  currentUser: null as { isOwner: boolean; permissionScopes: string[] } | null,
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => translations[key] ?? key }),
}));

function captureOpenedRoutes() {
  const opened: string[] = [];
  const listener = (event: Event) => {
    opened.push((event as CustomEvent<{ path: string }>).detail.path);
  };
  window.addEventListener("rivonclaw:open-route", listener);
  return { opened, stop: () => window.removeEventListener("rivonclaw:open-route", listener) };
}

afterEach(() => {
  cleanup();
  store.currentUser = null;
});

describe("ShopAiStateBadge", () => {
  it.each([
    [true, "AI on", "tk-v1-badge-success"],
    [false, "AI off", "tk-v1-badge-neutral"],
  ] as const)("shows the AI state (enabled=%s)", (enabled, label, toneClass) => {
    store.currentUser = { isOwner: true, permissionScopes: [] };
    render(<ShopAiStateBadge kind="customerService" enabled={enabled} />);

    expect(screen.getByText(label).classList.contains(toneClass)).toBe(true);
  });

  it.each([
    ["customerService", "/commerce/customer-service/rules", "Change it in Customer Service rules"],
    ["affiliate", "/commerce/affiliate/rules", "Change it in Creator rules"],
  ] as const)("opens the %s rules page when clicked", (kind, path, title) => {
    store.currentUser = { isOwner: true, permissionScopes: [] };
    const { opened, stop } = captureOpenedRoutes();
    render(<ShopAiStateBadge kind={kind} enabled={false} />);

    const badge = screen.getByRole("button", { name: "AI off" });
    expect(tooltipTextOf(badge as HTMLElement)).toBe(title);
    fireEvent.click(badge);
    stop();

    expect(opened).toEqual([path]);
  });

  it("is plain text when the account cannot open the rules page", () => {
    // A member who manages shops but holds no Affiliate scope cannot open the Creator rules.
    store.currentUser = {
      isOwner: false,
      permissionScopes: [GQL.PermissionScope.ShopManagement],
    };
    render(<ShopAiStateBadge kind="affiliate" enabled />);

    expect(screen.getByText("AI on")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
