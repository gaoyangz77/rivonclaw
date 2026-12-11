/**
 * Locale-aware date/time formatting for the panel.
 *
 * User-visible dates must use the panel language rather than the operating
 * system locale. `Intl` still owns the user's local timezone; only the locale
 * and presentation order are controlled here.
 */

export type LocalizedDateTimeValue = Date | string | number | null | undefined;

const MAX_FORMATTER_CACHE_SIZE = 64;
const dateTimeFormatterCache = new Map<string, Intl.DateTimeFormat>();
const relativeTimeFormatterCache = new Map<string, Intl.RelativeTimeFormat>();
const optionsKeyCache = new WeakMap<Intl.DateTimeFormatOptions, string>();
let lastDtfLocale = "";
let lastDtfOptions: Intl.DateTimeFormatOptions | null = null;
let lastDtfFormatter: Intl.DateTimeFormat | null = null;
let lastRtfLocale = "";
let lastRtfNumeric: Intl.RelativeTimeFormatNumeric | null = null;
let lastRtfFormatter: Intl.RelativeTimeFormat | null = null;

function getCachedFormatter<T>(
  cache: Map<string, T>,
  key: string,
  create: () => T,
  onEvict?: () => void,
): T {
  const existing = cache.get(key);
  if (existing !== undefined) {
    return existing;
  }
  const formatter = create();
  if (cache.size >= MAX_FORMATTER_CACHE_SIZE) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
      onEvict?.();
    }
  }
  cache.set(key, formatter);
  return formatter;
}

const DEFAULT_DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};
const DEFAULT_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
};
const CALENDAR_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
};
const DEFAULT_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
};
const SHORT_DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
};

function getOptionsKey(options: Intl.DateTimeFormatOptions): string {
  const cached = optionsKeyCache.get(options);
  if (cached !== undefined) return cached;
  const record = options as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  let key = "";
  for (const optionKey of keys) {
    const optionValue = record[optionKey];
    if (optionValue !== undefined) {
      key += `|${optionKey}=${String(optionValue)}`;
    }
  }
  optionsKeyCache.set(options, key);
  return key;
}

const EXACT_LOCALE_BY_INPUT: Record<string, string> = {
  de: "de-DE",
  "de-DE": "de-DE",
  en: "en-US",
  "en-US": "en-US",
  es: "es-ES",
  "es-ES": "es-ES",
  fr: "fr-FR",
  "fr-FR": "fr-FR",
  id: "id-ID",
  "id-ID": "id-ID",
  it: "it-IT",
  "it-IT": "it-IT",
  th: "th-TH",
  "th-TH": "th-TH",
  zh: "zh-CN",
  "zh-CN": "zh-CN",
};

const LOCALE_BY_LANGUAGE: Record<string, string> = {
  de: "de-DE",
  en: "en-US",
  es: "es-ES",
  fr: "fr-FR",
  id: "id-ID",
  it: "it-IT",
  th: "th-TH",
  zh: "zh-CN",
};

function resolveIntlLocale(panelLocale: string): string {
  const exact = EXACT_LOCALE_BY_INPUT[panelLocale];
  if (exact) return exact;
  const language = panelLocale.trim().toLowerCase().split(/[-_]/u)[0];
  return LOCALE_BY_LANGUAGE[language] ?? "en-US";
}

function validDate(value: LocalizedDateTimeValue): Date | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatLocalized(
  value: LocalizedDateTimeValue,
  panelLocale: string,
  options: Intl.DateTimeFormatOptions,
  fallback: string,
): string {
  const date = validDate(value);
  if (!date) return fallback;
  try {
    let formatter =
      panelLocale === lastDtfLocale && options === lastDtfOptions ? lastDtfFormatter : null;
    if (!formatter) {
      const intlLocale = resolveIntlLocale(panelLocale);
      const cacheKey = `${intlLocale}${getOptionsKey(options)}`;
      formatter = getCachedFormatter(
        dateTimeFormatterCache,
        cacheKey,
        () => new Intl.DateTimeFormat(intlLocale, options),
        () => {
          lastDtfFormatter = null;
        },
      );
      lastDtfLocale = panelLocale;
      lastDtfOptions = options;
      lastDtfFormatter = formatter;
    }
    return formatter.format(date);
  } catch {
    return fallback;
  }
}

/** Full local date and time for detail views, tables, and tooltips. */
export function formatLocalizedDateTime(
  value: LocalizedDateTimeValue,
  panelLocale: string,
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_TIME_OPTIONS,
  fallback = "—",
): string {
  return formatLocalized(value, panelLocale, options, fallback);
}

/** Date only for membership, expiry, and other day-level values. */
export function formatLocalizedDate(
  value: LocalizedDateTimeValue,
  panelLocale: string,
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_OPTIONS,
  fallback = "—",
): string {
  return formatLocalized(value, panelLocale, options, fallback);
}

/**
 * Calendar date of a day-precision value that arrives as a UTC-midnight instant
 * (warehouse `ds` dates). Formatting in the viewer's timezone would show the
 * previous day west of UTC, so the calendar date is read in UTC.
 */
export function formatLocalizedCalendarDate(
  value: LocalizedDateTimeValue,
  panelLocale: string,
  fallback = "—",
): string {
  return formatLocalized(value, panelLocale, CALENDAR_DATE_OPTIONS, fallback);
}

/**
 * The parts of a formatted date ("Sun", "11:00", "PT"), for a sentence that places them itself.
 * A time zone in `options` must be one the runtime knows; check it with `isKnownTimeZone`.
 */
export function formatLocalizedDateTimeParts(
  value: LocalizedDateTimeValue,
  panelLocale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormatPart[] {
  const date = validDate(value);
  if (!date) return [];
  const intlLocale = resolveIntlLocale(panelLocale);
  const formatter = getCachedFormatter(
    dateTimeFormatterCache,
    `${intlLocale}${getOptionsKey(options)}`,
    () => new Intl.DateTimeFormat(intlLocale, options),
  );
  return formatter.formatToParts(date);
}

/** Whether `Intl` knows this IANA time zone identifier. */
export function isKnownTimeZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch (error) {
    // `Intl` answers an identifier it does not know with a RangeError; any other error is a bug.
    if (error instanceof RangeError) return false;
    throw error;
  }
}

/** Time only for chart axes and recently-refreshed labels. */
export function formatLocalizedTime(
  value: LocalizedDateTimeValue,
  panelLocale: string,
  options: Intl.DateTimeFormatOptions = DEFAULT_TIME_OPTIONS,
  fallback = "—",
): string {
  return formatLocalized(value, panelLocale, options, fallback);
}

/** Compact month/day label, optionally pinned to a data timezone such as UTC. */
export function formatLocalizedMonthDay(
  value: LocalizedDateTimeValue,
  panelLocale: string,
  timeZone?: string,
  fallback = "—",
): string {
  return formatLocalized(
    value,
    panelLocale,
    { month: "short", day: "numeric", ...(timeZone ? { timeZone } : {}) },
    fallback,
  );
}

/** Localized relative time used by cron and activity surfaces. */
export function formatLocalizedRelativeTime(
  targetMs: number,
  nowMs: number,
  panelLocale: string,
  numeric: Intl.RelativeTimeFormatNumeric = "always",
): string {
  const diffMs = targetMs - nowMs;
  const absDiff = Math.abs(diffMs);
  let unit: Intl.RelativeTimeFormatUnit = "second";
  let divisor = 1_000;

  if (absDiff >= 86_400_000) {
    unit = "day";
    divisor = 86_400_000;
  } else if (absDiff >= 3_600_000) {
    unit = "hour";
    divisor = 3_600_000;
  } else if (absDiff >= 60_000) {
    unit = "minute";
    divisor = 60_000;
  }

  const value = Math.round(diffMs / divisor);
  try {
    let formatter =
      panelLocale === lastRtfLocale && numeric === lastRtfNumeric ? lastRtfFormatter : null;
    if (!formatter) {
      const intlLocale = resolveIntlLocale(panelLocale);
      const cacheKey = `${intlLocale}|numeric=${numeric}|style=short`;
      formatter = getCachedFormatter(
        relativeTimeFormatterCache,
        cacheKey,
        () =>
          new Intl.RelativeTimeFormat(intlLocale, {
            numeric,
            style: "short",
          }),
        () => {
          lastRtfFormatter = null;
        },
      );
      lastRtfLocale = panelLocale;
      lastRtfNumeric = numeric;
      lastRtfFormatter = formatter;
    }
    return formatter.format(value, unit);
  } catch {
    return formatLocalizedDateTime(targetMs, panelLocale);
  }
}

/** Compact date + 24h time embedded in sentence copy. */
export function formatShortDateTime(value: LocalizedDateTimeValue, panelLocale: string): string {
  return formatLocalizedDateTime(value, panelLocale, SHORT_DATE_TIME_OPTIONS);
}

/** Compatibility name for existing date-only call sites. */
export function formatShortDate(value: LocalizedDateTimeValue, panelLocale: string): string {
  return formatLocalizedDate(value, panelLocale);
}

/**
 * A time zone's long name in the panel language ("中国标准时间" for `Asia/Shanghai`), as it applies
 * at `at` (daylight saving changes it). The IANA identifier stays what is stored and sent; the name
 * is display only, so a zone the runtime does not know is shown as its identifier.
 */
export function formatLocalizedTimeZoneName(
  zone: string,
  panelLocale: string,
  at: Date = new Date(),
): string {
  const intlLocale = resolveIntlLocale(panelLocale);
  const options: Intl.DateTimeFormatOptions = { timeZone: zone, timeZoneName: "long" };
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = getCachedFormatter(
      dateTimeFormatterCache,
      `${intlLocale}${getOptionsKey(options)}`,
      () => new Intl.DateTimeFormat(intlLocale, options),
    );
  } catch (error) {
    // `Intl` answers an identifier it does not know with a RangeError; any other error is a bug.
    if (error instanceof RangeError) return zone;
    throw error;
  }
  return formatter.formatToParts(at).find((part) => part.type === "timeZoneName")?.value ?? zone;
}

/** "中国标准时间 · Asia/Shanghai": the name for people, the identifier to tell zones apart and search. */
export function formatLocalizedTimeZoneLabel(
  zone: string,
  panelLocale: string,
  at: Date = new Date(),
): string {
  const name = formatLocalizedTimeZoneName(zone, panelLocale, at);
  return name === zone ? zone : `${name} · ${zone}`;
}
