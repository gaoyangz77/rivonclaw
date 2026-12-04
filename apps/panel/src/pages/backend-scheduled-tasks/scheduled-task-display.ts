import type { TFunction } from "i18next";
import { formatLocalizedDateTime, formatLocalizedTimeZoneName } from "../../lib/format-datetime.js";

const PREFIX = "backendScheduledTasks";

/**
 * How a schedule reads in the list: the line, and the time zone beneath it when the zone matters,
 * named in the panel language ("中国标准时间"), not as its identifier.
 */
export function describeSchedule(
  task: {
    scheduleKind: string;
    atTime: string | null;
    everyValue: number | null;
    everyUnit: string | null;
    cronExpr: string | null;
    timeZone: string;
  },
  t: TFunction,
  locale: string,
): { text: string; zone: string | null } {
  if (task.scheduleKind === "AT") {
    return {
      text: t(`${PREFIX}.schedule.at`, { time: formatLocalizedDateTime(task.atTime, locale) }),
      zone: null,
    };
  }
  if (task.scheduleKind === "EVERY") {
    return {
      text: t(`${PREFIX}.schedule.every`, {
        value: task.everyValue,
        unit: task.everyUnit ? t(`${PREFIX}.schedule.unit.${task.everyUnit}`) : "",
      }),
      zone: null,
    };
  }
  return {
    text: t(`${PREFIX}.schedule.cron`, { expr: task.cronExpr ?? "" }), zone: formatLocalizedTimeZoneName(task.timeZone, locale),
  };
}

/** A run's length: `45 s`, `3 min 4 s`. Units are the same in every language. */
export function formatRunDuration(ms: number | null | undefined): string {
  if (ms == null) return "—";
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min ${seconds % 60} s`;
}

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

export function runStatusTone(status: string): StatusTone {
  switch (status) {
    case "SUCCEEDED":
      return "success";
    case "RUNNING":
      return "info";
    case "FAILED":
    case "TIMED_OUT":
      return "danger";
    case "ABORTED":
    case "SKIPPED":
      return "warning";
    default:
      return "neutral";
  }
}
