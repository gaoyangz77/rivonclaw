import { GQL } from "@rivonclaw/core";

/**
 * Pure form logic of the backend scheduled tasks page: the draft a person edits, its client-side
 * checks, and the conversion to the GraphQL inputs. No React, no host.
 *
 * The checks mirror the backend's (`server/backend/src/scheduled-tasks/README.md`, "Limits that are
 * validated") so a person sees a mistake before the round trip. The backend stays the authority: a
 * `BAD_USER_INPUT` it still raises is shown as it comes.
 */

export const NAME_MAX_CHARS = 80;
export const DESCRIPTION_MAX_CHARS = 500;
export const MESSAGE_MAX_CHARS = 20_000;
/** An every-schedule is at most this many days (the backend's own cap). */
export const EVERY_MAX_DAYS = 365;

const EVERY_UNIT_MINUTES: Record<GQL.EveryUnit, number> = {
  [GQL.EveryUnit.Minutes]: 1,
  [GQL.EveryUnit.Hours]: 60,
  [GQL.EveryUnit.Days]: 24 * 60,
};

/** The backend's limits for the form (`scheduledTaskLimits`); the store holds a copy of the same fields. */
export interface TaskLimits {
  maxTasksPerUser: number;
  minIntervalMinutes: number;
  defaultTimeoutSeconds: number;
  maxTimeoutSeconds: number;
  availableToolIds: readonly string[];
}

/** Localized template values used to pre-fill a new scheduled task draft in one click. */
export interface ScheduledTaskPreset {
  id: string;
  name: string;
  description: string;
  message: string;
  cronExpr: string;
  preferredToolIds?: readonly string[];
}

/** What the person edits. Text inputs stay strings; they become numbers and instants on submit. */
export interface TaskDraft {
  name: string;
  description: string;
  message: string;
  kind: GQL.ScheduleKind;
  /** `datetime-local` value (`YYYY-MM-DDTHH:mm`) in the person's local time zone. */
  atLocal: string;
  everyValue: string;
  everyUnit: GQL.EveryUnit;
  cronExpr: string;
  /** IANA zone: reads the cron expression and sets the date the agent is told. */
  timeZone: string;
  timeoutSeconds: string;
  deleteAfterRun: boolean;
  toolIds: GQL.ToolId[];
  /** Create only: a task is switched on and off with its own control afterwards. */
  enabled: boolean;
}

/** `draft.<field>` error codes; the page translates them (`backendScheduledTasks.form.error.<code>`). */
export type DraftErrorCode =
  | "nameRequired"
  | "nameTooLong"
  | "descriptionTooLong"
  | "messageRequired"
  | "messageTooLong"
  | "atRequired"
  | "atPast"
  | "everyInvalid"
  | "everyTooShort"
  | "everyTooLong"
  | "cronRequired"
  | "cronFields"
  | "timeZoneRequired"
  | "timeoutRange";

export type DraftField =
  | "name"
  | "description"
  | "message"
  | "at"
  | "every"
  | "cron"
  | "timeZone"
  | "timeout";
export type DraftErrors = Partial<Record<DraftField, DraftErrorCode>>;

/** The browser's own time zone: the default of every schedule. */
export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/** Every IANA zone the browser knows, with `current` included even when the list lacks it. */
export function timeZoneOptions(current: string): string[] {
  const supported =
    (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.(
      "timeZone",
    ) ?? [];
  const zones = new Set<string>(["UTC", ...supported]);
  if (current) zones.add(current);
  return [...zones].sort();
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** An instant as the local `datetime-local` value. */
export function toLocalInputValue(instant: Date): string {
  return `${instant.getFullYear()}-${pad(instant.getMonth() + 1)}-${pad(instant.getDate())}T${pad(instant.getHours())}:${pad(instant.getMinutes())}`;
}

/** The `datetime-local` value as an instant (local time zone); null when it is empty or not a time. */
export function fromLocalInputValue(value: string): Date | null {
  if (!value) return null;
  const instant = new Date(value);
  return Number.isNaN(instant.getTime()) ? null : instant;
}

export function newDraft(limits: TaskLimits, timeZone = browserTimeZone()): TaskDraft {
  return {
    name: "",
    description: "",
    message: "",
    kind: GQL.ScheduleKind.Cron,
    atLocal: "",
    everyValue: "1",
    everyUnit: GQL.EveryUnit.Hours,
    cronExpr: "0 9 * * *",
    timeZone,
    timeoutSeconds: String(limits.defaultTimeoutSeconds),
    deleteAfterRun: false,
    toolIds: [...limits.availableToolIds] as GQL.ToolId[],
    enabled: true,
  };
}

/**
 * Resolves tool selection for a preset strictly within `availableToolIds`.
 * If any recommended tools are entitled on this account, narrows to that subset;
 * otherwise falls back to all `availableToolIds` — never emitting an unavailable ToolId.
 */
export function resolvePresetToolIds(
  preferredToolIds: readonly string[] | undefined,
  availableToolIds: readonly string[],
): GQL.ToolId[] {
  if (preferredToolIds && preferredToolIds.length > 0) {
    const preferred = new Set(preferredToolIds);
    const matched = availableToolIds.filter((id) => preferred.has(id));
    if (matched.length > 0) return [...matched] as GQL.ToolId[];
  }
  return [...availableToolIds] as GQL.ToolId[];
}

export function draftFromPreset(
  preset: ScheduledTaskPreset,
  limits: TaskLimits,
  timeZone = browserTimeZone(),
): TaskDraft {
  return {
    ...newDraft(limits, timeZone),
    name: preset.name,
    description: preset.description,
    message: preset.message,
    kind: GQL.ScheduleKind.Cron,
    cronExpr: preset.cronExpr,
    toolIds: resolvePresetToolIds(preset.preferredToolIds, limits.availableToolIds),
  };
}

/** The fields of a task a draft starts from: a backend answer or the store's copy of one. */
export interface TaskDraftSource {
  name: string;
  description: string;
  message: string;
  scheduleKind: GQL.ScheduleKind;
  atTime?: string | null;
  everyValue?: number | null;
  everyUnit?: GQL.EveryUnit | null;
  cronExpr?: string | null;
  timeZone: string;
  timeoutSeconds: number;
  deleteAfterRun: boolean;
  toolIds: readonly string[];
  enabled: boolean;
}

export function draftFromTask(task: TaskDraftSource): TaskDraft {
  return {
    name: task.name,
    description: task.description,
    message: task.message,
    kind: task.scheduleKind,
    atLocal: task.atTime ? toLocalInputValue(new Date(task.atTime)) : "",
    everyValue: String(task.everyValue ?? 1),
    everyUnit: task.everyUnit ?? GQL.EveryUnit.Hours,
    cronExpr: task.cronExpr ?? "0 9 * * *",
    timeZone: task.timeZone,
    timeoutSeconds: String(task.timeoutSeconds),
    deleteAfterRun: task.deleteAfterRun,
    toolIds: [...task.toolIds] as GQL.ToolId[],
    enabled: task.enabled,
  };
}

function parseWhole(text: string): number | null {
  return /^\d+$/.test(text.trim()) ? Number(text.trim()) : null;
}

/** The checks the backend also makes. An empty result means the draft may be sent. */
export function validateDraft(
  draft: TaskDraft,
  limits: TaskLimits,
  now: Date = new Date(),
): DraftErrors {
  const errors: DraftErrors = {};
  const name = draft.name.trim();
  if (!name) errors.name = "nameRequired";
  else if (Array.from(name).length > NAME_MAX_CHARS) errors.name = "nameTooLong";
  if (Array.from(draft.description.trim()).length > DESCRIPTION_MAX_CHARS)
    errors.description = "descriptionTooLong";
  const message = draft.message.trim();
  if (!message) errors.message = "messageRequired";
  else if (Array.from(message).length > MESSAGE_MAX_CHARS) errors.message = "messageTooLong";
  if (!draft.timeZone.trim()) errors.timeZone = "timeZoneRequired";

  if (draft.kind === GQL.ScheduleKind.At) {
    const at = fromLocalInputValue(draft.atLocal);
    if (!at) errors.at = "atRequired";
    else if (at.getTime() <= now.getTime()) errors.at = "atPast";
  } else if (draft.kind === GQL.ScheduleKind.Every) {
    const value = parseWhole(draft.everyValue);
    if (value === null || value < 1) errors.every = "everyInvalid";
    else {
      const minutes = value * EVERY_UNIT_MINUTES[draft.everyUnit];
      if (minutes < limits.minIntervalMinutes) errors.every = "everyTooShort";
      else if (minutes > EVERY_MAX_DAYS * 24 * 60) errors.every = "everyTooLong";
    }
  } else {
    const expr = draft.cronExpr.trim();
    if (!expr) errors.cron = "cronRequired";
    else if (expr.split(/\s+/).length !== 5) errors.cron = "cronFields";
  }

  const timeout = parseWhole(draft.timeoutSeconds);
  if (timeout === null || timeout < 30 || timeout > limits.maxTimeoutSeconds)
    errors.timeout = "timeoutRange";
  return errors;
}

/** The schedule a valid draft stands for. Throws on an invalid draft: validate first. */
export function draftSchedule(draft: TaskDraft): GQL.ScheduledTaskScheduleInput {
  const timeZone = draft.timeZone.trim();
  switch (draft.kind) {
    case GQL.ScheduleKind.At: {
      const at = fromLocalInputValue(draft.atLocal);
      if (!at) throw new Error("An at-schedule needs a valid time");
      return { kind: draft.kind, atTime: at.toISOString(), timeZone };
    }
    case GQL.ScheduleKind.Every:
      return {
        kind: draft.kind,
        everyValue: Number(draft.everyValue),
        everyUnit: draft.everyUnit,
        timeZone,
      };
    case GQL.ScheduleKind.Cron:
      return { kind: draft.kind, cronExpr: draft.cronExpr.trim(), timeZone };
  }
}

export function toCreateInput(draft: TaskDraft): GQL.CreateScheduledTaskInput {
  return {
    name: draft.name.trim(),
    description: draft.description.trim(),
    message: draft.message.trim(),
    schedule: draftSchedule(draft),
    timeoutSeconds: Number(draft.timeoutSeconds),
    // Only an at-schedule may delete itself; the backend refuses `true` on any other kind.
    deleteAfterRun: draft.kind === GQL.ScheduleKind.At ? draft.deleteAfterRun : false,
    toolIds: draft.toolIds,
    enabled: draft.enabled,
  };
}

/** An edit replaces the schedule as a whole; whether the task is on is not part of it. */
export function toUpdateInput(draft: TaskDraft): GQL.UpdateScheduledTaskInput {
  const { enabled: _enabled, ...create } = toCreateInput(draft);
  return create;
}
