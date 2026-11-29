import { GQL } from "@rivonclaw/core";
import { applySnapshot, types, type Instance } from "mobx-state-tree";
import type {
  ScheduledTaskInfo,
  ScheduledTaskLimitsInfo,
  ScheduledTaskRunInfo,
} from "../../../api/scheduled-tasks.js";
import type { ScheduledTaskFailure } from "../scheduled-task-errors.js";

/**
 * State of the backend scheduled tasks page (ADR-123 decision 11).
 *
 * Page-local: the backend owns the tasks and answers every question again, so this store is rebuilt
 * from those answers and keyed by ids. It holds the task list, the form limits, the run history of
 * the task being looked at, and the state of the calls in flight. Components keep ids and primitives;
 * a refresh replaces the task nodes, so they look the current node up by id when they render.
 */

const TaskModel = types.model("BackendScheduledTask", {
  id: types.identifier,
  name: types.string,
  description: types.string,
  message: types.string,
  scheduleKind: types.enumeration<GQL.ScheduleKind>(
    "BackendScheduledTaskKind",
    Object.values(GQL.ScheduleKind),
  ),
  atTime: types.maybeNull(types.string),
  everyValue: types.maybeNull(types.number),
  everyUnit: types.maybeNull(
    types.enumeration<GQL.EveryUnit>("BackendScheduledTaskEveryUnit", Object.values(GQL.EveryUnit)),
  ),
  cronExpr: types.maybeNull(types.string),
  timeZone: types.string,
  toolIds: types.array(types.string),
  timeoutSeconds: types.number,
  enabled: types.boolean,
  deleteAfterRun: types.boolean,
  sessionId: types.string,
  nextRunAt: types.maybeNull(types.string),
  lastRunAt: types.maybeNull(types.string),
  lastRunStatus: types.maybeNull(types.string),
  running: types.boolean,
});

const RunModel = types.model("BackendScheduledTaskRun", {
  id: types.identifier,
  taskId: types.string,
  sessionId: types.string,
  agentRunId: types.maybeNull(types.string),
  trigger: types.enumeration<GQL.ScheduledTaskTrigger>(
    "BackendScheduledTaskTrigger",
    Object.values(GQL.ScheduledTaskTrigger),
  ),
  scheduledFor: types.maybeNull(types.string),
  status: types.string,
  startedAt: types.string,
  finishedAt: types.maybeNull(types.string),
  durationMs: types.maybeNull(types.number),
  errorClass: types.maybeNull(types.string),
  errorMessage: types.maybeNull(types.string),
});

const LimitsModel = types.model("BackendScheduledTaskLimits", {
  maxTasksPerUser: types.number,
  minIntervalMinutes: types.number,
  defaultTimeoutSeconds: types.number,
  maxTimeoutSeconds: types.number,
  availableToolIds: types.array(types.string),
});

/**
 * - `loading`: the first load is under way.
 * - `ready`: the list is shown.
 * - `disabled`: the backend runs with scheduled tasks off, or not for this account.
 * - `failed`: the first load failed; `loadFailure` says why.
 */
export type TasksStatus = "loading" | "ready" | "disabled" | "failed";

function taskSnapshot(task: ScheduledTaskInfo) {
  return {
    id: task.id,
    name: task.name,
    description: task.description,
    message: task.message,
    scheduleKind: task.scheduleKind,
    atTime: task.atTime ?? null,
    everyValue: task.everyValue ?? null,
    everyUnit: task.everyUnit ?? null,
    cronExpr: task.cronExpr ?? null,
    timeZone: task.timeZone,
    toolIds: [...task.toolIds],
    timeoutSeconds: task.timeoutSeconds,
    enabled: task.enabled,
    deleteAfterRun: task.deleteAfterRun,
    sessionId: task.sessionId,
    nextRunAt: task.nextRunAt ?? null,
    lastRunAt: task.lastRunAt ?? null,
    lastRunStatus: task.lastRunStatus ?? null,
    running: task.running,
  };
}

function runSnapshot(run: ScheduledTaskRunInfo) {
  return {
    id: run.id,
    taskId: run.taskId,
    sessionId: run.sessionId,
    agentRunId: run.agentRunId ?? null,
    trigger: run.trigger,
    scheduledFor: run.scheduledFor ?? null,
    status: run.status,
    startedAt: run.startedAt,
    finishedAt: run.finishedAt ?? null,
    durationMs: run.durationMs ?? null,
    errorClass: run.errorClass ?? null,
    errorMessage: run.errorMessage ?? null,
  };
}

export const ScheduledTasksStoreModel = types
  .model("BackendScheduledTasksStore", {
    status: types.optional(
      types.enumeration("BackendScheduledTasksStatus", ["loading", "ready", "disabled", "failed"]),
      "loading",
    ),
    loadFailure: types.maybeNull(types.frozen<ScheduledTaskFailure>()),
    limits: types.maybeNull(LimitsModel),
    tasks: types.array(TaskModel),
    /** Tasks with a call in flight (toggle, run now, delete): their controls wait. */
    busyTaskIds: types.array(types.string),
    /** The failure of the last action on the page (not of a form, which shows its own). */
    actionFailure: types.maybeNull(types.frozen<ScheduledTaskFailure>()),
    /** The task whose run history is open, if any. */
    historyTaskId: types.maybeNull(types.string),
    runs: types.array(RunModel),
    runsNextBefore: types.maybeNull(types.string),
    runsLoading: false,
    runsFailure: types.maybeNull(types.frozen<ScheduledTaskFailure>()),
  })
  .views((self) => ({
    task(id: string) {
      return self.tasks.find((task) => task.id === id) ?? null;
    },
    isBusy(id: string) {
      return self.busyTaskIds.includes(id);
    },
    get historyTask() {
      return self.historyTaskId
        ? (self.tasks.find((task) => task.id === self.historyTaskId) ?? null)
        : null;
    },
  }))
  .actions((self) => ({
    receiveLimits(limits: ScheduledTaskLimitsInfo) {
      self.limits = LimitsModel.create({
        maxTasksPerUser: limits.maxTasksPerUser,
        minIntervalMinutes: limits.minIntervalMinutes,
        defaultTimeoutSeconds: limits.defaultTimeoutSeconds,
        maxTimeoutSeconds: limits.maxTimeoutSeconds,
        availableToolIds: [...limits.availableToolIds],
      });
    },
    /** The whole list, as the backend answered (newest first). */
    receiveTasks(tasks: readonly ScheduledTaskInfo[]) {
      applySnapshot(self.tasks, tasks.map(taskSnapshot));
      self.status = "ready";
      self.loadFailure = null;
    },
    upsertTask(task: ScheduledTaskInfo) {
      const snapshot = taskSnapshot(task);
      const index = self.tasks.findIndex((existing) => existing.id === task.id);
      if (index >= 0) applySnapshot(self.tasks[index], snapshot);
      else self.tasks.unshift(snapshot);
    },
    /** A deleted task takes everything that pointed at it along: its history, its busy mark. */
    removeTask(id: string) {
      const index = self.tasks.findIndex((task) => task.id === id);
      if (index >= 0) self.tasks.splice(index, 1);
      self.busyTaskIds.replace(self.busyTaskIds.filter((busy) => busy !== id));
      if (self.historyTaskId === id) {
        self.historyTaskId = null;
        self.runs.clear();
        self.runsNextBefore = null;
        self.runsFailure = null;
      }
    },
    setDisabled() {
      self.status = "disabled";
    },
    setLoadFailed(failure: ScheduledTaskFailure) {
      self.status = "failed";
      self.loadFailure = failure;
    },
    setBusy(id: string, busy: boolean) {
      const without = self.busyTaskIds.filter((existing) => existing !== id);
      self.busyTaskIds.replace(busy ? [...without, id] : without);
    },
    setActionFailure(failure: ScheduledTaskFailure | null) {
      self.actionFailure = failure;
    },
    // --- Run history -----------------------------------------------------------------------
    beginHistory(taskId: string) {
      self.historyTaskId = taskId;
      self.runs.clear();
      self.runsNextBefore = null;
      self.runsFailure = null;
      self.runsLoading = true;
    },
    endHistory() {
      self.historyTaskId = null;
      self.runs.clear();
      self.runsNextBefore = null;
      self.runsFailure = null;
      self.runsLoading = false;
    },
    setRunsLoading(loading: boolean) {
      self.runsLoading = loading;
    },
    /** `replace`: the newest page again (a refresh); otherwise the next, older page. */
    receiveRuns(
      taskId: string,
      runs: readonly ScheduledTaskRunInfo[],
      nextBefore: string | null,
      replace: boolean,
    ) {
      if (self.historyTaskId !== taskId) return;
      if (replace) applySnapshot(self.runs, runs.map(runSnapshot));
      else
        for (const run of runs)
          if (!self.runs.some((existing) => existing.id === run.id))
            self.runs.push(runSnapshot(run));
      self.runsNextBefore = nextBefore;
      self.runsFailure = null;
    },
    /** The newest page again: known runs are updated in place (one finished), unknown ones go in front. */
    refreshNewestRuns(taskId: string, newest: readonly ScheduledTaskRunInfo[]) {
      if (self.historyTaskId !== taskId) return;
      const fresh = [];
      for (const run of newest) {
        const known = self.runs.find((existing) => existing.id === run.id);
        if (known) applySnapshot(known, runSnapshot(run));
        else fresh.push(runSnapshot(run));
      }
      self.runs.unshift(...fresh);
    },
    setRunsFailure(taskId: string, failure: ScheduledTaskFailure) {
      if (self.historyTaskId === taskId) self.runsFailure = failure;
    },
  }));

export type IScheduledTasksStore = Instance<typeof ScheduledTasksStoreModel>;

export function createScheduledTasksStore(): IScheduledTasksStore {
  return ScheduledTasksStoreModel.create({});
}
