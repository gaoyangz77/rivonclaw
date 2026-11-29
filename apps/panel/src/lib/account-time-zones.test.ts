import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import { accountTimeZoneOptions, ianaToWireTimeZone } from "./account-time-zones.js";

describe("account time zones", () => {
  it("derives the backend enum name from an IANA identifier", () => {
    expect(ianaToWireTimeZone("Asia/Shanghai")).toBe(GQL.SupportedTimezone.AsiaShanghai);
    expect(ianaToWireTimeZone("America/Argentina/La_Rioja")).toBe("AMERICA_ARGENTINA_LA_RIOJA");
    expect(ianaToWireTimeZone("America/Port-au-Prince")).toBe("AMERICA_PORT_MINUS_AU_MINUS_PRINCE");
    expect(ianaToWireTimeZone("Etc/GMT+5")).toBe("ETC_GMT_PLUS_5");
    expect(ianaToWireTimeZone("Etc/GMT-14")).toBe("ETC_GMT_MINUS_14");
  });

  it("offers every value of the enum exactly once, UTC first, each labelled by its identifier", () => {
    const options = accountTimeZoneOptions();
    expect(options.map((option) => option.value).sort()).toEqual(
      Object.values(GQL.SupportedTimezone).sort(),
    );
    expect(options[0]).toEqual({ value: GQL.SupportedTimezone.Utc, label: "UTC" });
    const label = (value: string) => options.find((option) => option.value === value)?.label;
    expect(label(GQL.SupportedTimezone.AsiaShanghai)).toBe("Asia/Shanghai");
    expect(label(GQL.SupportedTimezone.AsiaHoChiMinh)).toBe("Asia/Ho_Chi_Minh");
    expect(label(GQL.SupportedTimezone.EtcGmtMinus_2)).toBe("Etc/GMT-2");
  });

  it("recovers an identifier for every value, so no label falls back to the wire name", () => {
    for (const option of accountTimeZoneOptions()) {
      expect(option.label, option.value).toContain(option.value === "UTC" ? "UTC" : "/");
    }
  });
});
