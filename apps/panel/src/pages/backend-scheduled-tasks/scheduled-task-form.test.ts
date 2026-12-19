import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  draftFromPreset,
  draftFromTask,
  resolvePresetToolIds,
  newDraft,
  toCreateInput,
  toLocalInputValue,
  toUpdateInput,
  validateDraft,
  type TaskDraft,
  type TaskLimits,
} from "./scheduled-task-form.js";

const LIMITS: TaskLimits = {
  maxTasksPerUser: 20,
  minIntervalMinutes: 5,
  defaultTimeoutSeconds: 300,
  maxTimeoutSeconds: 900,
  availableToolIds: ["WEB_SEARCH", "READ_FILE"],
};
const NOW = new Date("2026-11-28T10:00:00");

function draft(overrides: Partial<TaskDraft> = {}): TaskDraft {
  return {
    ...newDraft(LIMITS, "Asia/Shanghai"),
    name: "Daily digest",
    message: "Summarise yesterday",
    ...overrides,
  };
}

describe("a new draft", () => {
  it("starts on a cron schedule in the given time zone, with every available tool and the default timeout", () => {
    const fresh = newDraft(LIMITS, "Europe/Berlin");
    expect(fresh).toMatchObject({
      kind: GQL.ScheduleKind.Cron,
      timeZone: "Europe/Berlin",
      timeoutSeconds: "300",
      toolIds: ["WEB_SEARCH", "READ_FILE"],
      enabled: true,
    });
  });
});

describe("validateDraft", () => {
  it("accepts a complete cron draft", () => {
    expect(validateDraft(draft(), LIMITS, NOW)).toEqual({});
  });

  it("asks for a name and a message, and bounds their length", () => {
    expect(validateDraft(draft({ name: "  ", message: "" }), LIMITS, NOW)).toEqual({
      name: "nameRequired",
      message: "messageRequired",
    });
    expect(validateDraft(draft({ name: "x".repeat(81) }), LIMITS, NOW).name).toBe("nameTooLong");
    expect(validateDraft(draft({ description: "x".repeat(501) }), LIMITS, NOW).description).toBe(
      "descriptionTooLong",
    );
    expect(validateDraft(draft({ message: "x".repeat(20_001) }), LIMITS, NOW).message).toBe(
      "messageTooLong",
    );
  });

  it("checks a cron expression has five fields", () => {
    expect(validateDraft(draft({ cronExpr: "" }), LIMITS, NOW).cron).toBe("cronRequired");
    expect(validateDraft(draft({ cronExpr: "0 9 * *" }), LIMITS, NOW).cron).toBe("cronFields");
    expect(validateDraft(draft({ cronExpr: "0 9 * * 1-5" }), LIMITS, NOW).cron).toBeUndefined();
  });

  it("keeps an every-interval between the backend's minimum and 365 days, in whole numbers", () => {
    const every = (everyValue: string, everyUnit: GQL.EveryUnit) =>
      validateDraft(draft({ kind: GQL.ScheduleKind.Every, everyValue, everyUnit }), LIMITS, NOW)
        .every;
    expect(every("", GQL.EveryUnit.Hours)).toBe("everyInvalid");
    expect(every("1.5", GQL.EveryUnit.Hours)).toBe("everyInvalid");
    expect(every("0", GQL.EveryUnit.Hours)).toBe("everyInvalid");
    expect(every("4", GQL.EveryUnit.Minutes)).toBe("everyTooShort");
    expect(every("5", GQL.EveryUnit.Minutes)).toBeUndefined();
    expect(every("366", GQL.EveryUnit.Days)).toBe("everyTooLong");
    expect(every("365", GQL.EveryUnit.Days)).toBeUndefined();
  });

  it("wants an at-time that exists and lies in the future", () => {
    const at = (atLocal: string) =>
      validateDraft(draft({ kind: GQL.ScheduleKind.At, atLocal }), LIMITS, NOW).at;
    expect(at("")).toBe("atRequired");
    expect(at("2026-11-28T09:00")).toBe("atPast");
    expect(at("2026-11-28T10:00")).toBe("atPast");
    expect(at("2026-11-28T10:01")).toBeUndefined();
  });

  it("bounds the timeout and wants a time zone", () => {
    expect(validateDraft(draft({ timeoutSeconds: "29" }), LIMITS, NOW).timeout).toBe(
      "timeoutRange",
    );
    expect(validateDraft(draft({ timeoutSeconds: "901" }), LIMITS, NOW).timeout).toBe(
      "timeoutRange",
    );
    expect(validateDraft(draft({ timeoutSeconds: "900" }), LIMITS, NOW).timeout).toBeUndefined();
    expect(validateDraft(draft({ timeZone: "" }), LIMITS, NOW).timeZone).toBe("timeZoneRequired");
  });
});

describe("conversion to the GraphQL inputs", () => {
  it("sends a cron schedule with its time zone", () => {
    expect(toCreateInput(draft({ cronExpr: " 0 9 * * 1-5 " }))).toEqual({
      name: "Daily digest",
      description: "",
      message: "Summarise yesterday",
      schedule: { kind: "CRON", cronExpr: "0 9 * * 1-5", timeZone: "Asia/Shanghai" },
      timeoutSeconds: 300,
      deleteAfterRun: false,
      toolIds: ["WEB_SEARCH", "READ_FILE"],
      enabled: true,
    });
  });

  it("sends an every schedule as a number and a unit", () => {
    const input = toCreateInput(
      draft({ kind: GQL.ScheduleKind.Every, everyValue: "2", everyUnit: GQL.EveryUnit.Days }),
    );
    expect(input.schedule).toEqual({
      kind: "EVERY",
      everyValue: 2,
      everyUnit: "DAYS",
      timeZone: "Asia/Shanghai",
    });
  });

  it("sends an at-time as the instant of the person's local date-time", () => {
    const local = "2026-12-01T08:30";
    const input = toCreateInput(
      draft({ kind: GQL.ScheduleKind.At, atLocal: local, deleteAfterRun: true }),
    );
    expect(input.schedule).toEqual({
      kind: "AT",
      atTime: new Date(local).toISOString(),
      timeZone: "Asia/Shanghai",
    });
    expect(input.deleteAfterRun).toBe(true);
  });

  it("never asks a non-at task to delete itself, even when the box was ticked before the kind changed", () => {
    expect(
      toCreateInput(draft({ kind: GQL.ScheduleKind.Cron, deleteAfterRun: true })).deleteAfterRun,
    ).toBe(false);
  });

  it("leaves whether the task is on out of an edit", () => {
    expect(toUpdateInput(draft())).not.toHaveProperty("enabled");
    expect(toUpdateInput(draft())).toMatchObject({
      name: "Daily digest",
      schedule: { kind: "CRON" },
    });
  });
});

describe("draftFromTask", () => {
  it("shows an at-time in the person's local time and keeps the task's own zone", () => {
    const instant = new Date("2026-12-01T08:30");
    const source = draftFromTask({
      name: "Once",
      description: "",
      message: "m",
      scheduleKind: GQL.ScheduleKind.At,
      atTime: instant.toISOString(),
      timeZone: "America/New_York",
      timeoutSeconds: 120,
      deleteAfterRun: true,
      toolIds: ["WEB_SEARCH"],
      enabled: false,
    });
    expect(source).toMatchObject({
      kind: "AT",
      atLocal: toLocalInputValue(instant),
      timeZone: "America/New_York",
      timeoutSeconds: "120",
      deleteAfterRun: true,
      enabled: false,
    });
  });
});

describe("draftFromPreset", () => {
  it("prefills name, description, cron schedule and prompt, keeping only available preferred tools", () => {
    const limitsWithShopTools: TaskLimits = {
      ...LIMITS,
      availableToolIds: [
        GQL.ToolId.EcomListShops,
        GQL.ToolId.EcomSearchReturns,
        GQL.ToolId.AffiliateManageCampaign,
      ],
    };
    const presetDraft = draftFromPreset(
      {
        id: "dailyOps",
        name: "Daily 09:00 sales & returns anomaly digest",
        description: "Morning patrol digest",
        message: "Summarise net orders and top return SKUs",
        cronExpr: "0 9 * * *",
        preferredToolIds: [
          GQL.ToolId.EcomListShops,
          GQL.ToolId.EcomSearchReturns,
          GQL.ToolId.EcomGetOrderSalesStats,
        ],
      },
      limitsWithShopTools,
      "Asia/Shanghai",
    );

    expect(presetDraft).toMatchObject({
      name: "Daily 09:00 sales & returns anomaly digest",
      description: "Morning patrol digest",
      message: "Summarise net orders and top return SKUs",
      kind: GQL.ScheduleKind.Cron,
      cronExpr: "0 9 * * *",
      timeZone: "Asia/Shanghai",
      toolIds: [GQL.ToolId.EcomListShops, GQL.ToolId.EcomSearchReturns],
      enabled: true,
    });
    expect(validateDraft(presetDraft, limitsWithShopTools, NOW)).toEqual({});
  });

  it("falls back to the account availableToolIds when none of preferredToolIds are entitled", () => {
    expect(
      resolvePresetToolIds(
        [GQL.ToolId.EcomListShops, GQL.ToolId.EcomGetInventoryAnalysis],
        ["WEB_SEARCH", "READ_FILE"],
      ),
    ).toEqual(["WEB_SEARCH", "READ_FILE"]);
  });
});
