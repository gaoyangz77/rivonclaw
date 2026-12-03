import { describe, expect, it } from "vitest";
import {
  formatLocalizedCalendarDate,
  formatLocalizedDate,
  formatLocalizedDateTime,
  formatLocalizedMonthDay,
  formatLocalizedRelativeTime,
  formatLocalizedTime,
} from "./format-datetime.js";

const VALUE = new Date(2026, 4, 15, 13, 30, 0);

describe("localized panel date/time formatting", () => {
  it("uses different English and Chinese date ordering", () => {
    expect(formatLocalizedDate(VALUE, "en")).toBe("May 15, 2026");
    expect(formatLocalizedDate(VALUE, "zh")).toBe("2026年5月15日");
  });

  it("uses the active language for combined date and time", () => {
    expect(formatLocalizedDateTime(VALUE, "en-US")).toMatch(/^May 15, 2026,/u);
    expect(formatLocalizedDateTime(VALUE, "zh-CN")).toMatch(/^2026年5月15日/u);
  });

  it("formats time and month/day labels through the same locale protocol", () => {
    expect(formatLocalizedTime(VALUE, "en")).toMatch(/1:30\sPM/u);
    expect(formatLocalizedTime(VALUE, "zh")).toBe("13:30");
    expect(formatLocalizedMonthDay(VALUE, "en")).toBe("May 15");
    expect(formatLocalizedMonthDay(VALUE, "zh")).toBe("5月15日");
  });

  it("localizes relative times", () => {
    expect(formatLocalizedRelativeTime(120_000, 0, "en")).toContain("2 min");
    expect(formatLocalizedRelativeTime(120_000, 0, "zh")).toBe("2分钟后");
    expect(formatLocalizedRelativeTime(0, 86_400_000, "en", "auto")).toBe("yesterday");
    expect(formatLocalizedRelativeTime(0, 86_400_000, "zh", "auto")).toBe("昨天");
  });

  it("returns a stable empty value for missing or invalid input", () => {
    expect(formatLocalizedDateTime(null, "en")).toBe("—");
    expect(formatLocalizedDateTime("not-a-date", "zh")).toBe("—");
  });
});

describe("formatLocalizedCalendarDate", () => {
  it("reads a UTC-midnight date-only value as that calendar day", () => {
    expect(formatLocalizedCalendarDate("2026-10-30T00:00:00.000Z", "en")).toBe("Oct 30, 2026");
    expect(formatLocalizedCalendarDate("2026-10-30T00:00:00.000Z", "zh")).toBe("2026年10月30日");
  });
  it("falls back for an absent or invalid value", () => {
    expect(formatLocalizedCalendarDate(null, "en")).toBe("—");
    expect(formatLocalizedCalendarDate("not a date", "en")).toBe("—");
  });
});

describe("formatter caching", () => {
  it("produces identical output across >64 distinct cache keys and evicts cleanly", () => {
    const locales = ["en", "zh", "de", "es", "fr", "id", "it", "th"];
    const intlLocaleByCode: Record<string, string> = {
      en: "en-US",
      zh: "zh-CN",
      de: "de-DE",
      es: "es-ES",
      fr: "fr-FR",
      id: "id-ID",
      it: "it-IT",
      th: "th-TH",
    };
    const optionVariants: Intl.DateTimeFormatOptions[] = [
      { year: "numeric", month: "short", day: "numeric" },
      { year: "2-digit", month: "long", day: "2-digit" },
      { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" },
      { dateStyle: "medium", timeStyle: "short" },
      { dateStyle: "short", timeStyle: "medium" },
      { weekday: "short", month: "short", day: "numeric" },
      { hour: "2-digit", minute: "2-digit", second: "2-digit" },
      { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" },
      { month: "long", day: "numeric", timeZone: "UTC" },
    ];

    // 8 locales * 9 option sets = 72 unique keys (> 64 bounded cache size)
    for (const locale of locales) {
      for (const options of optionVariants) {
        const expected = new Intl.DateTimeFormat(intlLocaleByCode[locale], options).format(VALUE);
        expect(formatLocalizedDateTime(VALUE, locale, options)).toBe(expected);
      }
    }

    // Re-query the earliest evicted keys to confirm identical output after eviction
    for (const locale of locales) {
      const options = optionVariants[0]!;
      const expected = new Intl.DateTimeFormat(intlLocaleByCode[locale], options).format(VALUE);
      expect(formatLocalizedDateTime(VALUE, locale, options)).toBe(expected);
    }

    expect(formatLocalizedRelativeTime(120_000, 0, "en", "always")).toBe(
      new Intl.RelativeTimeFormat("en-US", { numeric: "always", style: "short" }).format(
        2,
        "minute",
      ),
    );
  });

  it("formats 1,000 localized date-time and relative-time calls in under 10 ms", () => {
    // Warm up the cached formatter and JIT once before timing 1,000 steady-state calls
    for (let i = 0; i < 20; i += 1) {
      formatLocalizedDateTime(VALUE, "en");
      formatLocalizedRelativeTime(120_000, 0, "en");
    }

    const start = performance.now();
    for (let i = 0; i < 1_000; i += 1) {
      formatLocalizedDateTime(VALUE, "en");
    }
    const dateTimeElapsedMs = performance.now() - start;

    const relStart = performance.now();
    for (let i = 0; i < 1_000; i += 1) {
      formatLocalizedRelativeTime(120_000, 0, "en");
    }
    const relElapsedMs = performance.now() - relStart;

    expect(dateTimeElapsedMs).toBeLessThan(10);
    expect(relElapsedMs).toBeLessThan(10);
  });
});
