import type { TFunction } from "i18next";
import { describe, expect, it } from "vitest";
import { describeSchedule } from "./scheduled-task-display.js";

const t = ((key: string) => key) as unknown as TFunction;

const CRON_TASK = {
  scheduleKind: "CRON",
  atTime: null,
  everyValue: null,
  everyUnit: null,
  cronExpr: "0 9,18 * * *",
  timeZone: "Asia/Shanghai",
};

describe("describeSchedule", () => {
  it("names a cron task's time zone in the panel language", () => {
    expect(describeSchedule(CRON_TASK, t, "zh").zone).toBe("中国标准时间");
    expect(describeSchedule(CRON_TASK, t, "en").zone).toBe("China Standard Time");
  });

  it("shows the identifier when the runtime does not know the zone", () => {
    expect(describeSchedule({ ...CRON_TASK, timeZone: "Mars/Olympus_Mons" }, t, "zh").zone).toBe(
      "Mars/Olympus_Mons",
    );
  });

  it("has no zone line for an every task", () => {
    expect(
      describeSchedule({ ...CRON_TASK, scheduleKind: "EVERY", everyValue: 2, everyUnit: "HOURS" }, t, "zh").zone,
    ).toBeNull();
  });
});
