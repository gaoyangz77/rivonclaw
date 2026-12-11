import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import { backendRouteOf, findRouteAccount } from "./backend-channel-routes.js";

const feishu = { platform: GQL.ChannelPlatform.Feishu, platformAccountId: "cli_A1b2c3d4e5f6a7b8" };
const otherFeishu = {
  platform: GQL.ChannelPlatform.Feishu,
  platformAccountId: "cli_ffffffffffffffff",
};
const wechat = { platform: GQL.ChannelPlatform.Wechat, platformAccountId: "abc123@im.bot" };
const accounts = [feishu, wechat];

describe("backend channel routes", () => {
  it("stores the channel the backend resolves and the platform's own account id", () => {
    expect(backendRouteOf(feishu)).toBe("feishu:cli_A1b2c3d4e5f6a7b8");
    expect(backendRouteOf(wechat)).toBe("openclaw-weixin:abc123@im.bot");
    expect(findRouteAccount(backendRouteOf(feishu), accounts)).toBe(feishu);
    expect(findRouteAccount(backendRouteOf(wechat), accounts)).toBe(wechat);
  });

  it("reads the ids the desktop app stored", () => {
    // `feishu-<app id made safe>-<8 hex>`; the hash is not recomputed here.
    expect(findRouteAccount("feishu:feishu-cli_a1b2c3d4e5f6a7b8-0f1e2d3c", accounts)).toBe(feishu);
    expect(findRouteAccount("feishu:default", accounts)).toBe(feishu);
    expect(findRouteAccount("openclaw-weixin:abc123-im-bot", accounts)).toBe(wechat);
    const scanner = { ...wechat, platformAccountId: "xyz@im.wechat" };
    expect(findRouteAccount("openclaw-weixin:xyz-im-wechat", [scanner])).toBe(scanner);
  });

  it("names no account when it cannot tell which one", () => {
    expect(findRouteAccount("feishu:default", [feishu, otherFeishu])).toBeNull();
    expect(findRouteAccount("feishu:default", [wechat])).toBeNull();
    expect(findRouteAccount("feishu:feishu-cli_0000000000000000-0f1e2d3c", accounts)).toBeNull();
    expect(findRouteAccount("feishu:feishu-cli_a1b2c3d4e5f6a7b8-nothex12", accounts)).toBeNull();
    expect(findRouteAccount("wechat:abc123@im.bot", accounts)).toBeNull();
    expect(findRouteAccount("telegram:abc", accounts)).toBeNull();
    expect(findRouteAccount("feishu:abc123@im.bot", accounts)).toBeNull();
    expect(findRouteAccount("", accounts)).toBeNull();
  });
});
