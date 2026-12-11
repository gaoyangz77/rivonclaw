// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Shop } from "@rivonclaw/core/models";
import { TikTokShopsList } from "./TikTokShopsList.js";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));
vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({ billingOverview: null }),
}));
vi.mock("../../../components/ecommerce/ShopAiStateBadge.js", () => ({
  ShopAiStateBadge: () => <span />,
}));

function shop(id: string, authStatus: string, promotionPriceAccess: string): Shop {
  return {
    id,
    shopName: id,
    region: "US",
    platform: "TIKTOK_SHOP",
    authStatus,
    promotionPriceAccess,
    services: null,
  } as unknown as Shop;
}

function renderList(shops: Shop[]) {
  return render(
    <TikTokShopsList
      shops={shops}
      oauthLoading={false}
      oauthWaiting={false}
      onConnectClick={vi.fn()}
      onView={vi.fn()}
      onReauthorize={vi.fn()}
      onDelete={vi.fn()}
    />,
  );
}

const HINT = "tiktokShops.promotionPriceReauthorizeHint";

afterEach(cleanup);

describe("TikTokShopsList promotion price re-authorization", () => {
  it("shows the hint and a reauthorize button only for REAUTHORIZE_REQUIRED shops", () => {
    renderList([
      shop("need", "AUTHORIZED", "REAUTHORIZE_REQUIRED"),
      shop("ok", "AUTHORIZED", "AVAILABLE"),
      shop("pending-app", "AUTHORIZED", "APP_NOT_GRANTED"),
      shop("other", "AUTHORIZED", "NOT_APPLICABLE"),
    ]);
    expect(screen.getByText(HINT)).toBeTruthy();
    expect(screen.getAllByText("tiktokShops.reauthorize")).toHaveLength(1);
  });

  it("shows nothing for shops that do not need it", () => {
    renderList([
      shop("ok", "AUTHORIZED", "AVAILABLE"),
      shop("pending-app", "AUTHORIZED", "APP_NOT_GRANTED"),
    ]);
    expect(screen.queryByText(HINT)).toBeNull();
    expect(screen.queryByText("tiktokShops.reauthorize")).toBeNull();
  });

  it("keeps the reauthorize button for TOKEN_EXPIRED shops without the hint", () => {
    renderList([shop("expired", "TOKEN_EXPIRED", "AVAILABLE")]);
    expect(screen.getAllByText("tiktokShops.reauthorize")).toHaveLength(1);
    expect(screen.queryByText(HINT)).toBeNull();
  });
});
