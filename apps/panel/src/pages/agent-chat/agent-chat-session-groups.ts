import { formatLocalizedDate, formatLocalizedTime } from "../../lib/format-datetime.js";

/** Where a chat sits in the list by when it was last active, in the person's own calendar. */
export type SessionTimeGroup = "today" | "yesterday" | "week" | "month" | "older";

export const SESSION_TIME_GROUPS: readonly SessionTimeGroup[] = ["today", "yesterday", "week", "month", "older"];

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Whole calendar days between `iso` and `now` (0 = same day); a future or unreadable time counts as today. */
function calendarDaysAgo(iso: string, now: Date): number {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return 0;
  return Math.max(0, Math.round((startOfDay(now) - startOfDay(then)) / DAY_MS));
}

export function sessionTimeGroup(iso: string, now: Date): SessionTimeGroup {
  const days = calendarDaysAgo(iso, now);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return "week";
  if (days < 30) return "month";
  return "older";
}

/**
 * The short time a row shows: the clock for today, "Yesterday", the weekday within a week, and a
 * date beyond that (with the year only when it is not this year).
 */
export function sessionTimeLabel(iso: string, now: Date, locale: string, yesterday: string): string {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "";
  const group = sessionTimeGroup(iso, now);
  if (group === "today") return formatLocalizedTime(then, locale, { hour: "2-digit", minute: "2-digit" });
  if (group === "yesterday") return yesterday;
  if (group === "week") return formatLocalizedDate(then, locale, { weekday: "short" });
  if (then.getFullYear() === now.getFullYear()) {
    return formatLocalizedDate(then, locale, { month: "numeric", day: "numeric" });
  }
  return formatLocalizedDate(then, locale, { year: "numeric", month: "numeric", day: "numeric" });
}

/** Case- and width-insensitive title match for the list's quick filter. */
export function sessionMatchesQuery(title: string, query: string): boolean {
  const needle = query.trim().normalize("NFKC").toLocaleLowerCase();
  if (!needle) return true;
  return title.normalize("NFKC").toLocaleLowerCase().includes(needle);
}

/**
 * The time shown above a message: the clock for today, "Yesterday" plus the clock, and a date plus
 * the clock beyond that (with the year only when it is not this year).
 */
export function messageTimeLabel(iso: string, now: Date, locale: string, yesterday: string): string {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "";
  const clock = formatLocalizedTime(then, locale, { hour: "2-digit", minute: "2-digit" });
  const days = calendarDaysAgo(iso, now);
  if (days === 0) return clock;
  if (days === 1) return `${yesterday} ${clock}`;
  const date =
    then.getFullYear() === now.getFullYear()
      ? formatLocalizedDate(then, locale, { month: "numeric", day: "numeric" })
      : formatLocalizedDate(then, locale, { year: "numeric", month: "numeric", day: "numeric" });
  return `${date} ${clock}`;
}
