import type { GQL } from "@rivonclaw/core";
import type { ScheduledTasksApi } from "../../../api/scheduled-tasks.js";
import { failureOf } from "../scheduled-task-errors.js";
import type { IScheduledTasksStore } from "../store/scheduled-tasks-store.js";

const RUNS_PAGE_SIZE = 20;
/** The backend's worker ticks about this often: a faster poll would only see the same state. */
const DEFAULT_POLL_MS = 15_000;

export interface ScheduledTasksControllerDeps {
  store: IScheduledTasksStore;
  api: ScheduledTasksApi;
  /** 0 turns the poll off. */
  pollMs?: number;
  /** Where a failure nobody awaits (a background refresh) is logged. */
  reportError?: (what: string, error: unknown) => void;
}

/**
 * Drives the backend scheduled tasks page: loads the list and the form limits, follows the tasks
 * while they run (a poll, the backend has no subscription for them), and carries out the person's
 * actions.
 *
 * Calls that belong to a form (`create`, `update`, `loadMoreRuns`) throw, so the form shows its own
 * failure; the actions of the list (`setEnabled`, `remove`, `runNow`) put theirs in the store.
 * Everything crosses async boundaries as ids and primitives.
 */
export class ScheduledTasksController {
  private readonly store: IScheduledTasksStore;
  private readonly api: ScheduledTasksApi;
  private readonly pollMs: number;
  private readonly reportError: (what: string, error: unknown) => void;
  private timer: ReturnType<typeof setInterval> | null = null;
  private runsToken = 0;

  constructor(deps: ScheduledTasksControllerDeps) {
    this.store = deps.store;
    this.api = deps.api;
    this.pollMs = deps.pollMs ?? DEFAULT_POLL_MS;
    this.reportError =
      deps.reportError ?? ((what, error) => console.error(`[scheduled-tasks] ${what}`, error));
  }

  // --- Lifecycle -------------------------------------------------------------------------------

  async start(): Promise<void> {
    this.stop();
    await this.load();
    if (this.pollMs > 0 && this.store.status === "ready") {
      this.timer = setInterval(() => void this.poll(), this.pollMs);
    }
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** The first load, and the retry after a failed one. */
  async load(): Promise<void> {
    try {
      const [limits, tasks] = await Promise.all([this.api.limits(), this.api.list()]);
      this.store.receiveLimits(limits);
      this.store.receiveTasks(tasks);
    } catch (error) {
      const failure = failureOf(error);
      if (failure.code === "SCHEDULED_TASKS_DISABLED") this.store.setDisabled();
      else this.store.setLoadFailed(failure);
    }
  }

  /** A background refresh: the list, and the open history. A failure is logged, the page keeps what it shows. */
  private async poll(): Promise<void> {
    try {
      this.store.receiveTasks(await this.api.list());
      const open = this.store.historyTaskId;
      if (open) await this.refreshRuns(open);
    } catch (error) {
      this.reportError("refresh", error);
    }
  }

  // --- Tasks -----------------------------------------------------------------------------------

  /** Throws the backend's failure; the form shows it. Returns the new task's id. */
  async create(input: GQL.CreateScheduledTaskInput): Promise<string> {
    const task = await this.api.create(input);
    this.store.upsertTask(task);
    return task.id;
  }

  /** Throws the backend's failure; the form shows it. */
  async update(id: string, input: GQL.UpdateScheduledTaskInput): Promise<void> {
    this.store.upsertTask(await this.api.update(id, input));
  }

  async setEnabled(id: string, enabled: boolean): Promise<void> {
    await this.act(id, async () => this.store.upsertTask(await this.api.setEnabled(id, enabled)));
  }

  async remove(id: string): Promise<void> {
    await this.act(id, async () => {
      await this.api.remove(id);
      this.store.removeTask(id);
    });
  }

  /** Start a run now. A task whose previous run is still going is refused (`ALREADY_RUNNING`). */
  async runNow(id: string): Promise<void> {
    await this.act(id, async () => {
      await this.api.runNow(id);
      // The run is what the person watches next: show it as running, and in the history if it is open.
      this.store.receiveTasks(await this.api.list());
      if (this.store.historyTaskId === id) await this.refreshRuns(id);
    });
  }

  private async act(id: string, run: () => Promise<void>): Promise<void> {
    this.store.setActionFailure(null);
    this.store.setBusy(id, true);
    try {
      await run();
    } catch (error) {
      this.store.setActionFailure(failureOf(error));
    } finally {
      this.store.setBusy(id, false);
    }
  }

  dismissActionFailure(): void {
    this.store.setActionFailure(null);
  }

  // --- Run history -----------------------------------------------------------------------------

  async openHistory(taskId: string): Promise<void> {
    this.store.beginHistory(taskId);
    const token = ++this.runsToken;
    try {
      const page = await this.api.runs({ taskId, limit: RUNS_PAGE_SIZE });
      if (token === this.runsToken)
        this.store.receiveRuns(taskId, page.runs, page.nextBefore ?? null, true);
    } catch (error) {
      if (token === this.runsToken) this.store.setRunsFailure(taskId, failureOf(error));
    } finally {
      if (token === this.runsToken) this.store.setRunsLoading(false);
    }
  }

  closeHistory(): void {
    this.runsToken++;
    this.store.endHistory();
  }

  async loadMoreRuns(): Promise<void> {
    const taskId = this.store.historyTaskId;
    const before = this.store.runsNextBefore;
    if (!taskId || !before || this.store.runsLoading) return;
    const token = ++this.runsToken;
    this.store.setRunsLoading(true);
    try {
      const page = await this.api.runs({ taskId, before, limit: RUNS_PAGE_SIZE });
      if (token === this.runsToken)
        this.store.receiveRuns(taskId, page.runs, page.nextBefore ?? null, false);
    } catch (error) {
      if (token === this.runsToken) this.store.setRunsFailure(taskId, failureOf(error));
    } finally {
      if (token === this.runsToken) this.store.setRunsLoading(false);
    }
  }

  /**
   * The newest page again while the history is open (a poll or a run just started). It only adds
   * what is new: the older pages the person already loaded stay.
   */
  private async refreshRuns(taskId: string): Promise<void> {
    const page = await this.api.runs({ taskId, limit: RUNS_PAGE_SIZE });
    if (this.store.historyTaskId === taskId) this.store.refreshNewestRuns(taskId, page.runs);
  }
}
