import { describe, expect, it } from "vitest";
import { formatLocalizedTimeZoneName, formatLocalizedTimeZoneLabel } from "./format-datetime.js";

const WINTER = new Date("2026-01-15T12:00:00Z");

describe("formatLocalizedTimeZoneName", () => {
  it("names Asia/Shanghai in Chinese and English", () => {
    expect(formatLocalizedTimeZoneName("Asia/Shanghai", "zh", WINTER)).toBe("中国标准时间");
    expect(formatLocalizedTimeZoneName("Asia/Shanghai", "en", WINTER)).toBe("China Standard Time");
  });

  it("names America/Los_Angeles by the season", () => {
    expect(formatLocalizedTimeZoneName("America/Los_Angeles", "en", WINTER)).toBe("Pacific Standard Time");
    expect(
      formatLocalizedTimeZoneName("America/Los_Angeles", "en", new Date("2026-07-15T12:00:00Z")),
    ).toBe("Pacific Daylight Time");
    expect(formatLocalizedTimeZoneName("America/Los_Angeles", "zh", WINTER)).toBe("北美太平洋标准时间");
  });

  it("falls back to the identifier for a zone the runtime does not know", () => {
    expect(formatLocalizedTimeZoneName("Mars/Olympus_Mons", "zh", WINTER)).toBe("Mars/Olympus_Mons");
  });
});

describe("formatLocalizedTimeZoneLabel", () => {
  it("puts the identifier after the name", () => {
    expect(formatLocalizedTimeZoneLabel("Asia/Shanghai", "zh", WINTER)).toBe("中国标准时间 · Asia/Shanghai");
  });

  it("is just the identifier when there is no name", () => {
    expect(formatLocalizedTimeZoneLabel("Mars/Olympus_Mons", "zh", WINTER)).toBe("Mars/Olympus_Mons");
  });
});
