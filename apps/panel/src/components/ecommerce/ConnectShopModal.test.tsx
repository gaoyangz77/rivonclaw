// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PlatformApp } from "@rivonclaw/core/models";
import i18n from "../../i18n/index.js";
import { ConnectShopModal } from "./ConnectShopModal.js";

const platformApps = [
  {
    id: "us-local-app",
    market: "US",
    platform: "TIKTOK_SHOP",
    sellerType: "LOCAL",
    status: "ACTIVE",
    label: "TikTok Shop US Local",
    apiBaseUrl: "https://open-api.tiktokglobalshop.com",
    authLinkUrl: "https://services.tiktokshop.com/open/authorize",
  },
  {
    id: "gb-local-app",
    market: "GB",
    platform: "TIKTOK_SHOP",
    sellerType: "LOCAL",
    status: "ACTIVE",
    label: "TikTok Shop GB Local",
    apiBaseUrl: "https://open-api.tiktokglobalshop.com",
    authLinkUrl: "https://services.tiktokshop.com/open/authorize",
  },
  {
    id: "mx-local-app",
    market: "MX",
    platform: "TIKTOK_SHOP",
    sellerType: "LOCAL",
    status: "ACTIVE",
    label: "TikTok Shop MX Local",
    apiBaseUrl: "https://open-api.tiktokglobalshop.com",
    authLinkUrl: "https://services.tiktokshop.com/open/authorize",
  },
  {
    id: "mx-cross-border-app",
    market: "MX",
    platform: "TIKTOK_SHOP",
    sellerType: "CROSS_BORDER",
    status: "ACTIVE",
    label: "TikTok Shop MX Cross-Border",
    apiBaseUrl: "https://open-api.tiktokglobalshop.com",
    authLinkUrl: "https://services.tiktokshop.com/open/authorize",
  },
] as unknown as PlatformApp[];

const usCrossBorderApp = {
  id: "us-cross-border-app",
  market: "US",
  platform: "TIKTOK_SHOP",
  sellerType: "CROSS_BORDER",
  status: "ACTIVE",
  label: "TikTok Shop US Cross-Border",
  apiBaseUrl: "https://open-api.tiktokglobalshop.com",
  authLinkUrl: "https://services.tiktokshop.us/open/authorize",
} as unknown as PlatformApp;

function modalElement(oauthWaiting: boolean, apps = platformApps, onConnectShop = vi.fn()) {
  return (
    <ConnectShopModal
      isOpen
      onClose={() => {}}
      platformApps={apps}
      oauthLoading={false}
      oauthWaiting={oauthWaiting}
      oauthAuthUrl={oauthWaiting ? "https://services.tiktokshop.us/open/authorize?x=1" : null}
      linkCopied={false}
      onConnectShop={onConnectShop}
      onCopyAuthUrl={() => {}}
      onCancelOAuth={() => {}}
    />
  );
}

function renderModal(onConnectShop = vi.fn()) {
  render(modalElement(false, platformApps, onConnectShop));
  return onConnectShop;
}

function choose(label: string, option: string) {
  fireEvent.click(screen.getByRole("button", { name: label }));
  fireEvent.click(screen.getByRole("option", { name: option }));
}

// These tests verify onboarding selection, not the wording of the platform label.
function tiktokShopLabel() {
  return i18n.t("ecommerce.platform.TIKTOK_SHOP");
}

describe("ConnectShopModal", () => {
  afterEach(cleanup);

  beforeEach(async () => {
    await i18n.changeLanguage("zh");
  });

  it("requires platform, market, and seller type before authorization", () => {
    const onConnectShop = renderModal();
    const platformSelect = screen.getByRole("button", { name: "平台" });
    const marketSelect = screen.getByRole("button", { name: "地区 / 市场" });
    const sellerTypeSelect = screen.getByRole("button", { name: "卖家类型" });
    const authorizeButton = screen.getByRole("button", { name: "授权" }) as HTMLButtonElement;

    expect(platformSelect.textContent).toContain(tiktokShopLabel());
    expect((marketSelect as HTMLButtonElement).disabled).toBe(false);
    expect((sellerTypeSelect as HTMLButtonElement).disabled).toBe(true);
    expect(authorizeButton.disabled).toBe(true);

    choose("地区 / 市场", "英国");
    expect((sellerTypeSelect as HTMLButtonElement).disabled).toBe(false);
    expect(sellerTypeSelect.textContent).toContain("本土卖家");
    expect(authorizeButton.disabled).toBe(false);
    fireEvent.click(authorizeButton);
    expect(onConnectShop).toHaveBeenCalledWith({ market: "GB", sellerType: "LOCAL" });
  });

  it("exposes local and cross-border sellers only for Mexico", () => {
    const onConnectShop = renderModal();
    choose("平台", tiktokShopLabel());
    choose("地区 / 市场", "墨西哥");

    expect(screen.getByRole("button", { name: "卖家类型" }).textContent).toContain("本土卖家");

    fireEvent.click(screen.getByRole("button", { name: "卖家类型" }));
    expect(screen.getByRole("option", { name: "本土卖家" })).toBeTruthy();
    fireEvent.click(screen.getByRole("option", { name: "跨境卖家" }));

    fireEvent.click(screen.getByRole("button", { name: "授权" }));
    expect(onConnectShop).toHaveBeenCalledWith({ market: "MX", sellerType: "CROSS_BORDER" });
  });

  it("exposes only local sellers for the United States", () => {
    renderModal();
    choose("平台", tiktokShopLabel());
    choose("地区 / 市场", "美国");

    fireEvent.click(screen.getByRole("button", { name: "卖家类型" }));
    expect(screen.getByRole("option", { name: "本土卖家" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "跨境卖家" })).toBeNull();
  });

  it("searches markets by both raw region code and localized label", () => {
    renderModal();
    choose("平台", tiktokShopLabel());
    fireEvent.click(screen.getByRole("button", { name: "地区 / 市场" }));

    const searchInput = screen.getByRole("textbox", { name: "搜索地区代码或名称..." });
    fireEvent.change(searchInput, { target: { value: "MX" } });
    expect(screen.getByRole("option", { name: "墨西哥" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "美国" })).toBeNull();

    fireEvent.change(searchInput, { target: { value: "墨西哥" } });
    expect(screen.getByRole("option", { name: "墨西哥" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "美国" })).toBeNull();
  });

  describe("cross-border account-type guide", () => {
    const guideTitle = () => i18n.t("ecommerce.addShopModal.crossBorderGuide.title");

    it("shows for US cross-border on the copy-link step only, not in the form", () => {
      const apps = [...platformApps, usCrossBorderApp];
      const { rerender } = render(modalElement(false, apps));
      choose("地区 / 市场", "美国");
      choose("卖家类型", "跨境卖家");

      expect(screen.queryByText(guideTitle())).toBeNull();

      rerender(modalElement(true, apps));
      expect(screen.getByText(guideTitle())).toBeTruthy();
      expect(screen.getByRole("button", { name: "查看大图" })).toBeTruthy();
    });

    it("stays hidden for US local sellers while waiting", () => {
      const apps = [...platformApps, usCrossBorderApp];
      const { rerender } = render(modalElement(false, apps));
      choose("地区 / 市场", "美国");
      choose("卖家类型", "本土卖家");

      rerender(modalElement(true, apps));
      expect(screen.queryByText(guideTitle())).toBeNull();
    });

    it("stays hidden for Mexico cross-border sellers while waiting", () => {
      const { rerender } = render(modalElement(false));
      choose("地区 / 市场", "墨西哥");
      choose("卖家类型", "跨境卖家");

      rerender(modalElement(true));
      expect(screen.queryByText(guideTitle())).toBeNull();
    });
  });
});
