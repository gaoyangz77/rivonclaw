import { afterEach, describe, expect, it, vi } from "vitest";
import type { ScheduledTaskInfo, ScheduledTaskRunInfo, ScheduledTasksApi } from "../../../api/scheduled-tasks.js";
import { createScheduledTasksStore } from "../store/scheduled-tasks-store.js";
import { ScheduledTasksController } from "./ScheduledTasksController.js";

const NOW = "2026-11-28T10:00:00.000Z";

function task(id: string, overrides: Partial<ScheduledTaskInfo> = {}): ScheduledTaskInfo {
  return {
    id,
    name: id,
    description: "",
    message: "m",
    scheduleKind: "CRON",
    cronExpr: "0 9 * * *",
    timeZone: "UTC",
    toolIds: [],
    timeoutSeconds: 300,
    enabled: true,
    deleteAfterRun: false,
    sessionId: `s-${id}`,
    running: false,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  } as ScheduledTaskInfo;
}

function run(id: string, overrides: Partial<ScheduledTaskRunInfo> = {}): ScheduledTaskRunInfo {
  return { id, taskId: "t1", sessionId: "s-t1", trigger: "SCHEDULE", status: "SUCCEEDED", startedAt: NOW, ...overrides } as ScheduledTaskRunInfo;
}

function setup(overrides: Partial<ScheduledTasksApi> = {}, pollMs = 0) {
  const api = {
    limits: vi.fn(async () => ({ maxTasksPerUser: 20, minIntervalMinutes: 5, defaultTimeoutSeconds: 300, maxTimeoutSeconds: 900, availableToolIds: [] })),
    list: vi.fn(async () => [task("t1")]),
    runs: vi.fn(async () => ({ runs: [], nextBefore: null })),
    create: vi.fn(),
    update: vi.fn(),
    setEnabled: vi.fn(),
    remove: vi.fn(async () => undefined),
    runNow: vi.fn(),
    ...overrides,
  } as unknown as ScheduledTasksApi;
  const store = createScheduledTasksStore();
  const reportError = vi.fn();
  const controller = new ScheduledTasksController({ store, api, pollMs, reportError });
  return { api, store, controller, reportError };
}

afterEach(() => vi.useRealTimers());

describe("ScheduledTasksController", () => {
  it("refreshes the list and an open history on every poll, and stops when stopped", async () => {
    vi.useFakeTimers();
    const { api, store, controller } = setup({}, 1000);
    await controller.start();
    await controller.openHistory("t1");
    vi.mocked(api.list).mockResolvedValue([task("t1", { running: true })]);
    vi.mocked(api.runs).mockResolvedValue({ runs: [run("r2", { status: "RUNNING" })], nextBefore: null });

    await vi.advanceTimersByTimeAsync(1000);
    expect(store.task("t1")?.running).toBe(true);
    expect(store.runs.map((r) => r.id)).toEqual(["r2"]);

    controller.stop();
    const calls = vi.mocked(api.list).mock.calls.length;
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.list).toHaveBeenCalledTimes(calls);
  });

  it("keeps what the page shows and logs when a background refresh fails", async () => {
    vi.useFakeTimers();
    const { api, store, controller, reportError } = setup({}, 1000);
    await controller.start();
    vi.mocked(api.list).mockRejectedValue(new Error("offline"));
    await vi.advanceTimersByTimeAsync(1000);
    expect(store.status).toBe("ready");
    expect(store.tasks).toHaveLength(1);
    expect(reportError).toHaveBeenCalledWith("refresh", expect.any(Error));
    controller.stop();
  });

  it("does not poll while the feature is off for the account", async () => {
    vi.useFakeTimers();
    const error = Object.assign(new Error("off"), { errors: [{ extensions: { code: "SCHEDULED_TASKS_DISABLED" } }] });
    const { api, store, controller } = setup({ limits: vi.fn(async () => Promise.reject(error)) }, 1000);
    await controller.start();
    expect(store.status).toBe("disabled");
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.list).toHaveBeenCalledTimes(1);
  });

  it("merges a refreshed first page into the runs already loaded: finished runs update in place, new ones go in front", async () => {
    const { api, store, controller } = setup();
    vi.mocked(api.runs).mockResolvedValueOnce({ runs: [run("r2", { status: "RUNNING" }), run("r1")], nextBefore: "c1" });
    await controller.start();
    await controller.openHistory("t1");
    vi.mocked(api.runs).mockResolvedValueOnce({ runs: [run("r0")], nextBefore: null });
    await controller.loadMoreRuns();
    expect(store.runs.map((r) => r.id)).toEqual(["r2", "r1", "r0"]);

    vi.mocked(api.runs).mockResolvedValueOnce({ runs: [run("r3", { status: "RUNNING" }), run("r2", { status: "SUCCEEDED" })], nextBefore: "c1" });
    vi.mocked(api.runNow).mockResolvedValueOnce(run("r3"));
    await controller.runNow("t1");
    expect(store.runs.map((r) => [r.id, r.status])).toEqual([
      ["r3", "RUNNING"],
      ["r2", "SUCCEEDED"],
      ["r1", "SUCCEEDED"],
      ["r0", "SUCCEEDED"],
    ]);
  });

  it("drops an open history and the busy mark with the task that is deleted", async () => {
    const { store, controller } = setup();
    await controller.start();
    await controller.openHistory("t1");
    await controller.remove("t1");
    expect(store.tasks).toHaveLength(0);
    expect(store.historyTaskId).toBeNull();
    expect(store.isBusy("t1")).toBe(false);
  });

  it("ignores a history page that arrives after the history was closed or switched", async () => {
    let release!: (page: { runs: ScheduledTaskRunInfo[]; nextBefore: null }) => void;
    const { api, store, controller } = setup();
    vi.mocked(api.runs).mockImplementationOnce(() => new Promise((resolve) => (release = resolve)));
    await controller.start();
    const opening = controller.openHistory("t1");
    controller.closeHistory();
    release({ runs: [run("late")], nextBefore: null });
    await opening;
    expect(store.historyTaskId).toBeNull();
    expect(store.runs).toHaveLength(0);
  });
});
