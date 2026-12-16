import { describe, expect, it } from "vitest";
import { needsCrossBorderAccountTypeGuide } from "./CrossBorderAccountTypeGuide.js";

describe("needsCrossBorderAccountTypeGuide", () => {
  it("is true only for TikTok Shop, US, cross-border", () => {
    expect(needsCrossBorderAccountTypeGuide("TIKTOK_SHOP", "US", "CROSS_BORDER")).toBe(true);
    expect(needsCrossBorderAccountTypeGuide("TIKTOK_SHOP", "US", "LOCAL")).toBe(false);
    expect(needsCrossBorderAccountTypeGuide("TIKTOK_SHOP", "MX", "CROSS_BORDER")).toBe(false);
    expect(needsCrossBorderAccountTypeGuide("", "US", "CROSS_BORDER")).toBe(false);
    expect(needsCrossBorderAccountTypeGuide("TIKTOK_SHOP", "", "")).toBe(false);
  });
});
