// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Shop } from "@rivonclaw/core/models";
import { ShopTable } from "./ShopTable.js";
import { tooltipTextOf } from "../../../../test/tooltip-text.js";

const translations: Record<string, string> = {
  "chat.collapseMessage": "Collapse",
  "chat.expandMessage": "Expand",
  "ecommerce.shops": "Shops",
  "ecommerce.shopsSubtitle": "Connected shops",
  "ecommerce.refreshShops": "Refresh shops",
  "ecommerce.addShop": "Add shop",
  "ecommerce.searchShops": "Search shops",
  "ecommerce.noMatchingShops": "No matching shops.",
  "ecommerce.table.headers.name": "Shop name",
  "ecommerce.table.headers.alias": "Alias",
  "ecommerce.table.headers.shopCode": "Shop code",
  "ecommerce.table.copyShopCode": "Copy shop code",
  "ecommerce.table.shopCodeCopied": "Shop code copied",
  "ecommerce.table.copyShopCodeFailed": "Couldn't copy",
  "ecommerce.table.headers.platform": "Platform",
  "ecommerce.table.headers.region": "Region",
  "ecommerce.table.headers.authStatus": "Authorization",
  "ecommerce.shopAi.on": "AI on",
  "ecommerce.shopAi.customerService": "AI Customer Service",
  "ecommerce.shopAi.affiliate": "AI Creators",
  "ecommerce.table.headers.actions": "Actions",
  "ecommerce.table.aliasPlaceholder": "Alias",
  "ecommerce.view": "View",
  "ecommerce.disconnect": "Disconnect",
  "tiktokShops.authStatus_AUTHORIZED": "Authorized",
  "tiktokShops.authStatus_TOKEN_EXPIRED": "Token expired",
  "ecommerce.supplementaryAuth.features.affiliate": "creator features",
  "ecommerce.supplementaryAuth.features.separator": ", ",
  "ecommerce.supplementaryAuth.badge.notAuthorized": "{{feature}} not authorized",
  "ecommerce.supplementaryAuth.badge.expired": "{{feature}} authorization expired",
  "ecommerce.supplementaryAuth.button.authorize": "Authorize {{feature}}",
  "ecommerce.supplementaryAuth.button.reauthorize": "Reauthorize {{feature}}",
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string>) =>
      (translations[key] ?? key).replace(/\{\{(\w+)\}\}/g, (_m, name: string) => params?.[name] ?? ""),
  }),
}));

const toast = vi.hoisted(() => vi.fn());
vi.mock("../../../components/Toast.js", () => ({ useToast: () => ({ showToast: toast }) }));

vi.mock("./BalanceBadge.js", () => ({
  BalanceBadge: () => <span>Balance</span>,
}));

vi.mock("../../../components/ecommerce/ShopAiStateBadge.js", () => ({
  ShopAiStateBadge: ({ kind, enabled }: { kind: string; enabled: boolean }) => (
    <span data-testid={`ai-${kind}`}>{enabled ? "on" : "off"}</span>
  ),
}));

function createShop(input: {
  id: string;
  shopName: string;
  alias?: string | null;
  shopCode?: string | null;
  collectionKey?: string;
  authStatus?: "AUTHORIZED" | "TOKEN_EXPIRED";
  customerServiceEnabled?: boolean;
  affiliateServiceEnabled?: boolean;
  supplementaryAuthorizations?: Array<{ features: string[]; status: string }>;
}): Shop {
  return {
    id: input.id,
    shopName: input.shopName,
    shopCode: input.shopCode ?? null,
    collectionKey: input.collectionKey,
    alias: input.alias ?? null,
    platform: "TIKTOK_SHOP",
    region: "US",
    authStatus: input.authStatus ?? "AUTHORIZED",
    supplementaryAuthorizations: input.supplementaryAuthorizations ?? [],
    services: {
      customerService: { enabled: input.customerServiceEnabled ?? true },
      affiliateService: { enabled: input.affiliateServiceEnabled ?? false },
    },
  } as unknown as Shop;
}

afterEach(() => {
  cleanup();
});

describe("ShopTable collection hierarchy", () => {
  it("filters loaded shops by name or alias and restores all rows when cleared", () => {
    render(
      <ShopTable
        shops={[
          createShop({ id: "one", shopName: "Alpha Store", alias: "主店" }),
          createShop({ id: "two", shopName: "Beta Store", alias: "Outlet" }),
          createShop({ id: "three", shopName: "Gamma Store" }),
        ]}
        oauthLoading={false}
        oauthWaiting={false}
        refreshing={false}
        onRefresh={vi.fn()}
        onAddShop={vi.fn()}
        onUpdateAlias={vi.fn()}
        onOpenDrawer={vi.fn()}
        onReauthorize={vi.fn()}
        onAuthorizeSupplementary={vi.fn()}
        onRequestDelete={vi.fn()}
      />,
    );

    const search = screen.getByRole("searchbox", { name: "Search shops" });
    fireEvent.change(search, { target: { value: "  aLPHa  " } });
    expect(screen.getByRole("row", { name: "View Alpha Store" })).toBeTruthy();
    expect(screen.queryByRole("row", { name: "View Beta Store" })).toBeNull();

    fireEvent.change(search, { target: { value: "主" } });
    expect(screen.getByRole("row", { name: "View Alpha Store" })).toBeTruthy();

    fireEvent.change(search, { target: { value: "outLET" } });
    expect(screen.getByRole("row", { name: "View Beta Store" })).toBeTruthy();
    expect(screen.queryByRole("row", { name: "View Alpha Store" })).toBeNull();

    fireEvent.change(search, { target: { value: "no match" } });
    expect(screen.getByRole("status").textContent).toBe("No matching shops.");
    expect(screen.queryByRole("table")).toBeNull();

    fireEvent.change(search, { target: { value: "" } });
    for (const name of ["Alpha Store", "Beta Store", "Gamma Store"]) {
      expect(screen.getByRole("row", { name: `View ${name}` })).toBeTruthy();
    }
  });

  it("reveals search matches in collapsed collections and restores the collapse state", () => {
    render(
      <ShopTable
        shops={[
          createShop({ id: "us", shopName: "Group", collectionKey: "group" }),
          createShop({ id: "fr", shopName: "Group France", collectionKey: "group" }),
        ]}
        oauthLoading={false}
        oauthWaiting={false}
        refreshing={false}
        onRefresh={vi.fn()}
        onAddShop={vi.fn()}
        onUpdateAlias={vi.fn()}
        onOpenDrawer={vi.fn()}
        onReauthorize={vi.fn()}
        onAuthorizeSupplementary={vi.fn()}
        onRequestDelete={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Collapse Group" }));
    expect(screen.queryByRole("row", { name: "View Group France" })).toBeNull();
    const search = screen.getByRole("searchbox", { name: "Search shops" });
    fireEvent.change(search, { target: { value: "group" } });
    expect(screen.getByRole("row", { name: "View Group France" })).toBeTruthy();
    fireEvent.change(search, { target: { value: "" } });
    expect(screen.queryByRole("row", { name: "View Group France" })).toBeNull();
  });

  it("shows semantic collection summaries, name sorting, and collapsible children", () => {
    render(
      <ShopTable
        shops={[
          createShop({ id: "solo", shopName: "Solo" }),
          createShop({
            id: "group-fr",
            shopName: "Group France",
            collectionKey: "group",
            customerServiceEnabled: false,
            affiliateServiceEnabled: true,
          }),
          createShop({ id: "group", shopName: "Group", collectionKey: "group" }),
        ]}
        oauthLoading={false}
        oauthWaiting={false}
        refreshing={false}
        onRefresh={vi.fn()}
        onAddShop={vi.fn()}
        onUpdateAlias={vi.fn().mockResolvedValue(undefined)}
        onOpenDrawer={vi.fn()}
        onReauthorize={vi.fn()}
        onAuthorizeSupplementary={vi.fn()}
        onRequestDelete={vi.fn()}
      />,
    );

    expect(screen.getByRole("columnheader", { name: "Shop name" }).getAttribute("aria-sort")).toBe(
      "ascending",
    );
    expect(screen.queryByText("Group + 1")).toBeNull();
    expect(screen.getByText("2 Shops")).toBeTruthy();
    expect(screen.getByText("2/2 Authorized")).toBeTruthy();
    // Both AI columns count the shops whose AI is on.
    expect(screen.getAllByText("1/2 AI on")).toHaveLength(2);
    expect(screen.getByText("Group France")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "AI Customer Service" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "AI Creators" })).toBeTruthy();
    // Rows in table order: Group, Group France, Solo. Only Group France has AI Creators on.
    expect(screen.getAllByTestId("ai-affiliate").map((node) => node.textContent)).toEqual([
      "off",
      "on",
      "off",
    ]);

    const collapseButton = screen.getByRole("button", { name: "Collapse Group" });
    expect(collapseButton.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(collapseButton);

    expect(screen.queryByText("Group France")).toBeNull();
    const expandButton = screen.getByRole("button", { name: "Expand Group" });
    expect(expandButton.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(expandButton);
    expect(screen.getByText("Group France")).toBeTruthy();
  });

  it("opens details from the row while keeping inline controls independent", () => {
    const onOpenDrawer = vi.fn();
    const onRequestDelete = vi.fn();
    render(
      <ShopTable
        shops={[createShop({ id: "solo", shopName: "Solo" })]}
        oauthLoading={false}
        oauthWaiting={false}
        refreshing={false}
        onRefresh={vi.fn()}
        onAddShop={vi.fn()}
        onUpdateAlias={vi.fn().mockResolvedValue(undefined)}
        onOpenDrawer={onOpenDrawer}
        onReauthorize={vi.fn()}
        onAuthorizeSupplementary={vi.fn()}
        onRequestDelete={onRequestDelete}
      />,
    );

    expect(screen.queryByRole("button", { name: "View" })).toBeNull();
    const row = screen.getByRole("row", { name: "View Solo" });
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(row, { key: " " });
    expect(onOpenDrawer).toHaveBeenCalledTimes(3);
    expect(onOpenDrawer).toHaveBeenLastCalledWith("solo");

    const aliasInput = screen.getByRole("textbox", { name: "Alias Solo" });
    fireEvent.click(aliasInput.closest("td")!);
    fireEvent.click(screen.getByRole("button", { name: "Disconnect" }));
    expect(onOpenDrawer).toHaveBeenCalledTimes(3);
    expect(onRequestDelete).toHaveBeenCalledWith("solo");
    expect(tooltipTextOf(screen.getByText("Solo"))).toBe("Solo");
  });
});

describe("ShopTable shop code", () => {
  function renderTable(onOpenDrawer = vi.fn()) {
    render(
      <ShopTable
        shops={[
          createShop({ id: "one", shopName: "Alpha Store", shopCode: "CNUSCBWSELHP" }),
          createShop({ id: "two", shopName: "Beta Store" }),
        ]}
        oauthLoading={false}
        oauthWaiting={false}
        refreshing={false}
        onRefresh={vi.fn()}
        onAddShop={vi.fn()}
        onUpdateAlias={vi.fn()}
        onOpenDrawer={onOpenDrawer}
        onReauthorize={vi.fn()}
        onAuthorizeSupplementary={vi.fn()}
        onRequestDelete={vi.fn()}
      />,
    );
  }

  it("shows TikTok's shop code, a dash without one, and finds a shop by its code", () => {
    renderTable();
    expect(screen.getByRole("columnheader", { name: "Shop code" })).toBeTruthy();
    const alpha = screen.getByRole("row", { name: "View Alpha Store" });
    expect(within(alpha).getByRole("button", { name: "Copy shop code CNUSCBWSELHP" })).toBeTruthy();
    const beta = screen.getByRole("row", { name: "View Beta Store" });
    expect(within(beta).queryByRole("button", { name: /Copy shop code/ })).toBeNull();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search shops" }), {
      target: { value: "cnuscbw" },
    });
    expect(screen.getByRole("row", { name: "View Alpha Store" })).toBeTruthy();
    expect(screen.queryByRole("row", { name: "View Beta Store" })).toBeNull();
  });

  it("copies the code without opening the shop", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onOpenDrawer = vi.fn();
    renderTable(onOpenDrawer);

    const chip = screen.getByRole("button", { name: "Copy shop code CNUSCBWSELHP" });
    fireEvent.keyDown(chip, { key: "Enter" });
    fireEvent.click(chip);
    await vi.waitFor(() => expect(toast).toHaveBeenCalledWith("Shop code copied", "success"));
    expect(writeText).toHaveBeenCalledWith("CNUSCBWSELHP");
    expect(onOpenDrawer).not.toHaveBeenCalled();
  });
});

describe("ShopTable supplementary TikTok authorization (ADR-176)", () => {
  function renderTable(onAuthorizeSupplementary = vi.fn()) {
    render(
      <ShopTable
        shops={[
          createShop({
            id: "missing",
            shopName: "Missing Store",
            supplementaryAuthorizations: [{ features: ["AFFILIATE"], status: "NOT_AUTHORIZED" }],
          }),
          createShop({
            id: "expired",
            shopName: "Expired Store",
            supplementaryAuthorizations: [{ features: ["AFFILIATE"], status: "TOKEN_EXPIRED" }],
          }),
          createShop({
            id: "done",
            shopName: "Done Store",
            supplementaryAuthorizations: [{ features: ["AFFILIATE"], status: "AUTHORIZED" }],
          }),
          createShop({ id: "plain", shopName: "Plain Store" }),
        ]}
        oauthLoading={false}
        oauthWaiting={false}
        refreshing={false}
        onRefresh={vi.fn()}
        onAddShop={vi.fn()}
        onUpdateAlias={vi.fn()}
        onOpenDrawer={vi.fn()}
        onReauthorize={vi.fn()}
        onAuthorizeSupplementary={onAuthorizeSupplementary}
        onRequestDelete={vi.fn()}
      />,
    );
  }

  it("shows a badge and a button only for shops with a pending entry", () => {
    renderTable();

    expect(screen.getAllByText("Creator features not authorized")).toHaveLength(1);
    expect(screen.getAllByText("Creator features authorization expired")).toHaveLength(1);
    expect(screen.getAllByRole("button", { name: /authorize creator features/i })).toHaveLength(2);
    // Authorized and plain shops look as before: one badge, no extra button.
    const doneRow = screen.getByRole("row", { name: "View Done Store" });
    expect(within(doneRow).queryByText(/creator features/i)).toBeNull();
    expect(within(doneRow).queryByRole("button", { name: /authorize/i })).toBeNull();
    const plainRow = screen.getByRole("row", { name: "View Plain Store" });
    expect(within(plainRow).queryByRole("button", { name: /authorize/i })).toBeNull();
  });

  it("starts the authorization of the clicked shop", () => {
    const onAuthorizeSupplementary = vi.fn();
    renderTable(onAuthorizeSupplementary);

    const missingRow = screen.getByRole("row", { name: "View Missing Store" });
    fireEvent.click(within(missingRow).getByRole("button", { name: "Authorize creator features" }));
    expect(onAuthorizeSupplementary).toHaveBeenCalledWith("missing");

    const expiredRow = screen.getByRole("row", { name: "View Expired Store" });
    expect(
      within(expiredRow).getByRole("button", { name: "Reauthorize creator features" }),
    ).toBeTruthy();
  });
});
