// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Shop } from "@rivonclaw/core/models";
import { TikTokShopOverviewTab } from "./TikTokShopOverviewTab.js";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));
vi.mock("../../../components/ecommerce/ShopAiStateBadge.js", () => ({
  ShopAiStateBadge: ({ kind, enabled }: { kind: string; enabled: boolean }) => (
    <span data-testid={`ai-${kind}`}>{enabled ? "on" : "off"}</span>
  ),
}));

const shop = {
  id: "shop-1",
  shopName: "Demo",
  region: "US",
  platform: "TIKTOK_SHOP",
  authStatus: "AUTHORIZED",
  services: { customerService: { enabled: false }, affiliateService: { enabled: true } },
} as unknown as Shop;

afterEach(cleanup);

describe("TikTokShopOverviewTab", () => {
  it("shows the AI state read-only and keeps the business prompt editor for every shop", () => {
    render(
      <TikTokShopOverviewTab
        shop={shop}
        editBusinessPrompt=""
        onEditBusinessPrompt={vi.fn()}
        savingSettings={false}
        onSaveBusinessPrompt={vi.fn()}
      />,
    );

    expect(screen.getByTestId("ai-customerService").textContent).toBe("off");
    expect(screen.getByTestId("ai-affiliate").textContent).toBe("on");
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.getByRole("textbox")).toBeTruthy();
  });
});
