import { GQL } from "@rivonclaw/core";

/**
 * Time zones an account can choose, as the backend's `SupportedTimezone` enum.
 *
 * The wire value is the enum NAME (`ASIA_SHANGHAI`), derived by the backend from the IANA identifier
 * (`Asia/Shanghai`): upper-case, `/` -> `_`, `-` -> `_MINUS_`, `+` -> `_PLUS_`. The generated types
 * carry only the wire values, so the IANA identifier shown to the person is recovered by applying the
 * same derivation to the identifiers the runtime knows and reversing the result.
 */
export function ianaToWireTimeZone(iana: string): string {
  return iana.toUpperCase().replace(/\+/g, "_PLUS_").replace(/-/g, "_MINUS_").replace(/\//g, "_");
}

/** Supported identifiers that `Intl.supportedValuesOf` does not list (aliases and fixed offsets). */
const EXTRA_IANA_IDS = [
  "UTC",
  "Etc/UTC",
  "Etc/GMT",
  "Asia/Ho_Chi_Minh",
  ...Array.from({ length: 13 }, (_, hours) => `Etc/GMT+${hours}`),
  ...Array.from({ length: 14 }, (_, hours) => `Etc/GMT-${hours + 1}`),
];

function runtimeIanaIds(): string[] {
  const supported = (
    Intl as unknown as { supportedValuesOf: (key: "timeZone") => string[] }
  ).supportedValuesOf("timeZone");
  return [...supported, ...EXTRA_IANA_IDS];
}

export interface AccountTimeZoneOption {
  /** The `SupportedTimezone` wire value. */
  value: GQL.SupportedTimezone;
  /** The IANA identifier, or a readable form of the wire value when the runtime does not know it. */
  label: string;
}

function readableWireValue(wire: string): string {
  return wire
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Every supported time zone, UTC first and the rest by identifier. */
export function accountTimeZoneOptions(): AccountTimeZoneOption[] {
  const ianaByWire = new Map(runtimeIanaIds().map((iana) => [ianaToWireTimeZone(iana), iana]));
  return Object.values(GQL.SupportedTimezone)
    .map((value) => ({ value, label: ianaByWire.get(value) ?? readableWireValue(value) }))
    .sort((a, b) =>
      a.value === GQL.SupportedTimezone.Utc
        ? -1
        : b.value === GQL.SupportedTimezone.Utc
          ? 1
          : a.label.localeCompare(b.label),
    );
}
