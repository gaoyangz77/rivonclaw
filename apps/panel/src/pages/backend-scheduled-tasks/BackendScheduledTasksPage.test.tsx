import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import type {
  ScheduledTaskInfo,
  ScheduledTaskRunInfo,
  ScheduledTasksApi,
} from "../../api/scheduled-tasks.js";
import { getHost, installHost, type HostAdapter } from "../../host/index.js";
import { requestChatSession } from "../../lib/open-chat-session.js";
import { BackendScheduledTasksPageView } from "./BackendScheduledTasksPage.js";
import { ScheduledTasksServices } from "./ScheduledTasksProvider.js";
import { ScheduledTasksController } from "./controllers/ScheduledTasksController.js";
import { createScheduledTasksStore } from "./store/scheduled-tasks-store.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

vi.mock("../../lib/open-chat-session.js", () => ({ requestChatSession: vi.fn() }));

const NOW = "2026-11-28T10:00:00.000Z";
const IN_THREE_HOURS = new Date(Date.now() + 3 * 3_600_000).toISOString();
const LIMITS = {
  maxTasksPerUser: 3,
  minIntervalMinutes: 5,
  defaultTimeoutSeconds: 300,
  maxTimeoutSeconds: 900,
  availableToolIds: ["WEB_SEARCH", "READ_FILE"],
} as never;

/** What Apollo throws for a GraphQL error: the code is in `errors[0].extensions`. */
function gqlError(code: string, message: string): Error {
  return Object.assign(new Error(message), { errors: [{ message, extensions: { code } }] });
}

function task(id: string, overrides: Partial<ScheduledTaskInfo> = {}): ScheduledTaskInfo {
  return {
    id,
    name: `Task ${id}`,
    description: "",
    message: "Summarise yesterday's orders",
    scheduleKind: "CRON",
    atTime: null,
    everyValue: null,
    everyUnit: null,
    cronExpr: "0 9 * * *",
    timeZone: "Asia/Shanghai",
    toolIds: ["WEB_SEARCH"],
    timeoutSeconds: 300,
    enabled: true,
    deleteAfterRun: false,
    sessionId: `session-${id}`,
    nextRunAt: IN_THREE_HOURS,
    lastRunAt: NOW,
    lastRunStatus: "SUCCEEDED",
    running: false,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  } as ScheduledTaskInfo;
}

function run(
  id: string,
  taskId: string,
  overrides: Partial<ScheduledTaskRunInfo> = {},
): ScheduledTaskRunInfo {
  return {
    id,
    taskId,
    sessionId: `session-${taskId}`,
    agentRunId: `agent-${id}`,
    trigger: "SCHEDULE",
    scheduledFor: NOW,
    status: "SUCCEEDED",
    startedAt: NOW,
    finishedAt: NOW,
    durationMs: 65_000,
    errorClass: null,
    errorMessage: null,
    ...overrides,
  } as ScheduledTaskRunInfo;
}

async function mountPage(
  overrides: Partial<ScheduledTasksApi> = {},
  tasks: ScheduledTaskInfo[] = [
    task("t1"),
    task("t2", { name: "Weekly report", lastRunStatus: "FAILED", enabled: false, nextRunAt: null }),
  ],
) {
  const api = {
    limits: vi.fn(async () => LIMITS),
    list: vi.fn(async () => tasks),
    runs: vi.fn(async () => ({
      runs: [run("r1", "t1"), run("r2", "t1", { status: "FAILED", errorMessage: "Tool crashed" })],
      nextBefore: null,
    })),
    create: vi.fn(async (input) => task("new", { name: input.name })),
    update: vi.fn(async (id, input) => task(id, { name: input.name ?? "x" })),
    setEnabled: vi.fn(async (id, enabled) =>
      task(id, { enabled, ...(id === "t2" ? { name: "Weekly report" } : {}) }),
    ),
    remove: vi.fn(async () => undefined),
    runNow: vi.fn(async (id) => run("manual", id, { trigger: "MANUAL", status: "RUNNING" })),
    ...overrides,
  } as unknown as ScheduledTasksApi;
  const store = createScheduledTasksStore();
  const controller = new ScheduledTasksController({ store, api, pollMs: 0, reportError: () => {} });
  render(
    <ScheduledTasksServices store={store} controller={controller}>
      <BackendScheduledTasksPageView />
    </ScheduledTasksServices>,
  );
  await act(async () => {
    await controller.start();
  });
  return { api, store, controller };
}

const desktop = getHost();
beforeEach(() => {
  vi.mocked(requestChatSession).mockClear();
});
afterEach(() => {
  cleanup();
  installHost(desktop);
});

function rowOf(name: string): HTMLElement {
  return screen.getByText(name).closest("tr") as HTMLElement;
}

describe("the task list", () => {
  it("shows each task's schedule, last run result and next run", async () => {
    await mountPage();
    const first = within(rowOf("Task t1"));
    expect(first.getByText("Cron: 0 9 * * *")).toBeTruthy();
    expect(first.getByText("China Standard Time")).toBeTruthy();
    expect(first.getByText("Succeeded")).toBeTruthy();
    // Next run is a relative time ("in 3 hr."), its exact time is the tooltip.
    const next = first.getAllByRole("cell")[4].querySelector("span") as HTMLElement;
    expect(next.textContent).toMatch(/hr|hour/i);
    expect(tooltipTextOf(next)).toBeTruthy();

    const second = within(rowOf("Weekly report"));
    expect(second.getByText("Failed")).toBeTruthy();
    expect(second.getByText("—")).toBeTruthy();
    expect((second.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
  });

  it("shows a task that is running as running, and one that never ran as never run", async () => {
    await mountPage({}, [
      task("t1", { running: true }),
      task("t2", { lastRunAt: null, lastRunStatus: null }),
    ]);
    expect(within(rowOf("Task t1")).getByText("Running")).toBeTruthy();
    expect(within(rowOf("Task t2")).getByText("Never run")).toBeTruthy();
  });

  it("describes every-schedules and at-schedules in words", async () => {
    await mountPage({}, [
      task("e", { scheduleKind: "EVERY", everyValue: 2, everyUnit: "HOURS", cronExpr: null }),
      task("a", { scheduleKind: "AT", atTime: "2026-12-01T08:30:00.000Z", cronExpr: null }),
    ]);
    expect(within(rowOf("Task e")).getByText("Every 2 h")).toBeTruthy();
    expect(within(rowOf("Task a")).getByText(/^Once, /)).toBeTruthy();
  });

  it("shows an empty state with a way to create the first task", async () => {
    await mountPage({}, []);
    expect(screen.getByText("No scheduled tasks yet")).toBeTruthy();
    await userEvent.click(screen.getAllByRole("button", { name: "New task" })[0]);
    expect(screen.getByRole("dialog", { name: "New scheduled task" })).toBeTruthy();
  });

  it("says so when the backend has scheduled tasks off for this account, and offers nothing to create", async () => {
    const { api } = await mountPage({
      limits: vi.fn(async () => {
        throw gqlError("SCHEDULED_TASKS_DISABLED", "Scheduled tasks are not enabled");
      }),
    });
    expect(screen.getByText("Scheduled tasks aren't available")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "New task" })).toBeNull();
    expect(api.create).not.toHaveBeenCalled();
  });

  it("shows a failed load with the reason, and loads again on retry", async () => {
    let fail = true;
    await mountPage({
      list: vi.fn(async () => {
        if (fail) throw new Error("Network down");
        return [task("t1")];
      }),
    });
    expect(screen.getByText("Couldn't load scheduled tasks.")).toBeTruthy();
    expect(screen.getByText("Network down")).toBeTruthy();
    fail = false;
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Task t1")).toBeTruthy();
  });
});

describe("creating a task", () => {
  async function openCreate() {
    const page = await mountPage();
    await userEvent.click(screen.getByRole("button", { name: "New task" }));
    return { ...page, dialog: within(screen.getByRole("dialog", { name: "New scheduled task" })) };
  }

  it("sends a cron task with the browser's time zone and the default tools", async () => {
    const { api, dialog } = await openCreate();
    await userEvent.type(dialog.getByLabelText("Name"), "Morning digest");
    await userEvent.type(
      dialog.getByLabelText("What should the assistant do on each run?"),
      "Summarise yesterday",
    );
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    await userEvent.click(dialog.getByRole("button", { name: "Create task" }));

    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(1));
    expect(api.create).toHaveBeenCalledWith({
      name: "Morning digest",
      description: "",
      message: "Summarise yesterday",
      schedule: { kind: "CRON", cronExpr: "0 9 * * *", timeZone: zone },
      timeoutSeconds: 300,
      deleteAfterRun: false,
      toolIds: ["WEB_SEARCH", "READ_FILE"],
      enabled: true,
    });
    // The dialog closes and the new task is listed first.
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "New scheduled task" })).toBeNull(),
    );
    expect(screen.getByText("Morning digest")).toBeTruthy();
  });

  it("sends an every task with a number, a unit and the chosen time zone", async () => {
    const { api, dialog } = await openCreate();
    await userEvent.type(dialog.getByLabelText("Name"), "Poll");
    await userEvent.type(
      dialog.getByLabelText("What should the assistant do on each run?"),
      "Check stock",
    );
    await userEvent.click(dialog.getByRole("radio", { name: "Repeat" }));
    fireEvent.change(dialog.getByLabelText("Every"), { target: { value: "30" } });
    await userEvent.click(dialog.getByRole("button", { name: "Unit" }));
    await userEvent.click(screen.getByRole("option", { name: "minutes" }));
    // The time zone list is long, so it is searched by the zone's name.
    await userEvent.click(dialog.getByRole("button", { name: "Time zone" }));
    await userEvent.type(screen.getByRole("textbox", { name: "Search time zone..." }), "Europe/Berlin");
    await userEvent.click(screen.getAllByRole("option")[0]);
    await userEvent.click(dialog.getByRole("button", { name: "Create task" }));

    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(vi.mocked(api.create).mock.calls[0][0].schedule).toEqual({
      kind: "EVERY",
      everyValue: 30,
      everyUnit: "MINUTES",
      timeZone: "Europe/Berlin",
    });
  });

  it("sends an at task as the instant of the local date-time, with delete-after-run", async () => {
    const { api, dialog } = await openCreate();
    await userEvent.type(dialog.getByLabelText("Name"), "Once");
    await userEvent.type(
      dialog.getByLabelText("What should the assistant do on each run?"),
      "Remind me",
    );
    await userEvent.click(dialog.getByRole("radio", { name: "Once" }));
    const future = new Date(Date.now() + 2 * 86_400_000);
    future.setSeconds(0, 0);
    const local = new Date(future.getTime() - future.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 16);
    fireEvent.change(dialog.getByLabelText("Date and time"), { target: { value: local } });
    await userEvent.click(dialog.getByLabelText("Delete task after it succeeds"));
    await userEvent.click(dialog.getByRole("button", { name: "Create task" }));

    await waitFor(() => expect(api.create).toHaveBeenCalled());
    const input = vi.mocked(api.create).mock.calls[0][0];
    expect(input.schedule).toMatchObject({ kind: "AT", atTime: new Date(local).toISOString() });
    expect(input.deleteAfterRun).toBe(true);
  });

  it("shows what is wrong before sending anything", async () => {
    const { api, dialog } = await openCreate();
    await userEvent.click(dialog.getByRole("radio", { name: "Repeat" }));
    fireEvent.change(dialog.getByLabelText("Every"), { target: { value: "2" } });
    await userEvent.click(dialog.getByRole("button", { name: "Unit" }));
    await userEvent.click(screen.getByRole("option", { name: "minutes" }));
    await userEvent.click(dialog.getByRole("button", { name: "Create task" }));

    expect(dialog.getByText("Enter a name.")).toBeTruthy();
    expect(dialog.getByText("Enter what the assistant should do.")).toBeTruthy();
    expect(dialog.getByText("Interval must be at least 5 minutes.")).toBeTruthy();
    expect(api.create).not.toHaveBeenCalled();
  });

  it("shows the backend's reason when it refuses the input (BAD_USER_INPUT), and keeps the form", async () => {
    const { dialog } = await mountAndFill({
      create: vi.fn(async () => {
        throw gqlError("BAD_USER_INPUT", "Invalid cron expression: bad field");
      }),
    });
    await userEvent.click(dialog.getByRole("button", { name: "Create task" }));
    expect(await dialog.findByText("Invalid task settings.")).toBeTruthy();
    expect(dialog.getByText("Invalid cron expression: bad field")).toBeTruthy();
    expect((dialog.getByLabelText("Name") as HTMLInputElement).value).toBe("Digest");
  });

  it("tells the person the limit when they have too many tasks (LIMIT_REACHED)", async () => {
    const { dialog } = await mountAndFill({
      create: vi.fn(async () => {
        throw gqlError("LIMIT_REACHED", "At most 3 scheduled tasks per person");
      }),
    });
    await userEvent.click(dialog.getByRole("button", { name: "Create task" }));
    expect(
      await dialog.findByText(
        "You've reached the limit of 3 scheduled tasks. Delete one to add another.",
      ),
    ).toBeTruthy();
  });

  async function mountAndFill(overrides: Partial<ScheduledTasksApi>) {
    const page = await mountPage(overrides);
    await userEvent.click(screen.getByRole("button", { name: "New task" }));
    const dialog = within(screen.getByRole("dialog", { name: "New scheduled task" }));
    await userEvent.type(dialog.getByLabelText("Name"), "Digest");
    await userEvent.type(
      dialog.getByLabelText("What should the assistant do on each run?"),
      "Summarise",
    );
    return { ...page, dialog };
  }

  it("lets the person narrow the tools", async () => {
    const { api, dialog } = await openCreate();
    await userEvent.type(dialog.getByLabelText("Name"), "Narrow");
    await userEvent.type(
      dialog.getByLabelText("What should the assistant do on each run?"),
      "Do it",
    );
    await userEvent.click(dialog.getByRole("button", { name: "Select none" }));
    await userEvent.click(dialog.getByLabelText(/READ_FILE|Read/i));
    await userEvent.click(dialog.getByRole("button", { name: "Create task" }));
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(vi.mocked(api.create).mock.calls[0][0].toolIds).toEqual(["READ_FILE"]);
  });
});

describe("editing a task", () => {
  it("opens with the task's values, sends the whole schedule and no enabled flag", async () => {
    const { api } = await mountPage();
    await userEvent.click(within(rowOf("Task t1")).getByRole("button", { name: /^More actions/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Edit" }));
    const dialog = within(screen.getByRole("dialog", { name: "Edit scheduled task" }));
    expect((dialog.getByLabelText("Name") as HTMLInputElement).value).toBe("Task t1");
    expect(dialog.getByRole("button", { name: "Time zone" }).textContent).toBe(
      "China Standard Time · Asia/Shanghai",
    );
    expect(dialog.queryByLabelText("Enable task right away")).toBeNull();

    await userEvent.clear(dialog.getByLabelText("Name"));
    await userEvent.type(dialog.getByLabelText("Name"), "Renamed");
    await userEvent.click(dialog.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(api.update).toHaveBeenCalledTimes(1));
    const [id, input] = vi.mocked(api.update).mock.calls[0];
    expect(id).toBe("t1");
    expect(input).toMatchObject({
      name: "Renamed",
      schedule: { kind: "CRON", cronExpr: "0 9 * * *", timeZone: "Asia/Shanghai" },
    });
    expect(input).not.toHaveProperty("enabled");
    await waitFor(() => expect(screen.getByText("Renamed")).toBeTruthy());
  });

  it("opens by clicking the row", async () => {
    await mountPage();
    await userEvent.click(screen.getByText("Weekly report"));
    expect(screen.getByRole("dialog", { name: "Edit scheduled task" })).toBeTruthy();
  });
});

describe("switching a task on and off", () => {
  it("sends the new state and shows the answer", async () => {
    const { api } = await mountPage();
    await userEvent.click(within(rowOf("Weekly report")).getByRole("checkbox"));
    expect(api.setEnabled).toHaveBeenCalledWith("t2", true);
    await waitFor(() =>
      expect(
        (within(rowOf("Weekly report")).getByRole("checkbox") as HTMLInputElement).checked,
      ).toBe(true),
    );
  });

  it("shows a failure on the page and leaves the switch where it was", async () => {
    await mountPage({
      setEnabled: vi.fn(async () => {
        throw gqlError("NOT_FOUND", "Scheduled task not found");
      }),
    });
    await userEvent.click(within(rowOf("Task t1")).getByRole("checkbox"));
    expect(await screen.findByText("This task no longer exists.")).toBeTruthy();
    expect((within(rowOf("Task t1")).getByRole("checkbox") as HTMLInputElement).checked).toBe(true);
  });
});

describe("deleting a task", () => {
  async function askToDelete() {
    const page = await mountPage();
    await userEvent.click(within(rowOf("Task t1")).getByRole("button", { name: /^More actions/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
    return page;
  }

  it("asks first, and deletes nothing when the person backs out", async () => {
    const { api } = await askToDelete();
    expect(screen.getByText(/"Task t1" and its run history will be permanently deleted/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(api.remove).not.toHaveBeenCalled();
    expect(screen.getByText("Task t1")).toBeTruthy();
  });

  it("deletes the task once confirmed", async () => {
    const { api } = await askToDelete();
    const confirm = within(screen.getByRole("dialog", { name: "Delete this task?" }));
    await userEvent.click(confirm.getByRole("button", { name: "Delete" }));
    expect(api.remove).toHaveBeenCalledWith("t1");
    await waitFor(() => expect(screen.queryByText("Task t1")).toBeNull());
    expect(screen.getByText("Weekly report")).toBeTruthy();
  });
});

describe("running a task now", () => {
  it("starts a run and shows the task as running", async () => {
    let started = false;
    const { api } = await mountPage({
      runNow: vi.fn(async (id) => {
        started = true;
        return run("manual", id, { trigger: "MANUAL", status: "RUNNING" });
      }),
      list: vi.fn(async () => [task("t1", { running: started }), task("t2")]),
    });
    await userEvent.click(within(rowOf("Task t1")).getByRole("button", { name: /^Run now/ }));
    expect(api.runNow).toHaveBeenCalledWith("t1");
    await waitFor(() => expect(within(rowOf("Task t1")).getByText("Running")).toBeTruthy());
  });

  it("explains a refusal while the previous run is still going (ALREADY_RUNNING)", async () => {
    await mountPage({
      runNow: vi.fn(async () => {
        throw gqlError("ALREADY_RUNNING", "The task is already running");
      }),
    });
    await userEvent.click(within(rowOf("Task t1")).getByRole("button", { name: /^Run now/ }));
    expect(
      await screen.findByText("This task is still running. Try again once it finishes."),
    ).toBeTruthy();
    // The control is usable again, and the message can be dismissed.
    expect(
      (within(rowOf("Task t1")).getByRole("button", { name: /^Run now/ }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(
      screen.queryByText("This task is still running. Try again once it finishes."),
    ).toBeNull();
  });
});

describe("run history", () => {
  async function openHistory(overrides: Partial<ScheduledTasksApi> = {}) {
    const page = await mountPage(overrides);
    await userEvent.click(within(rowOf("Task t1")).getByRole("button", { name: /^More actions/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Run history" }));
    const dialog = within(await screen.findByRole("dialog", { name: "Run history: Task t1" }));
    return { ...page, dialog };
  }

  it("lists the runs with result, duration and the error", async () => {
    const { dialog, api } = await openHistory();
    expect(await dialog.findByText("Tool crashed")).toBeTruthy();
    expect(dialog.getAllByText("1 min 5 s")).toHaveLength(2);
    expect(dialog.getByText("Succeeded")).toBeTruthy();
    expect(dialog.getByText("Failed")).toBeTruthy();
    expect(api.runs).toHaveBeenCalledWith({ taskId: "t1", limit: 20 });
    expect(dialog.queryByRole("button", { name: "Load earlier runs" })).toBeNull();
  });

  it("pages backwards with the cursor the backend gave", async () => {
    const runs = vi
      .fn()
      .mockResolvedValueOnce({ runs: [run("r3", "t1")], nextBefore: "cursor-1" })
      .mockResolvedValueOnce({
        runs: [run("r2", "t1", { status: "SKIPPED", trigger: "MANUAL" })],
        nextBefore: null,
      });
    const { dialog } = await openHistory({ runs });
    await userEvent.click(await dialog.findByRole("button", { name: "Load earlier runs" }));
    expect(runs).toHaveBeenLastCalledWith({ taskId: "t1", before: "cursor-1", limit: 20 });
    expect(await dialog.findByText("Skipped")).toBeTruthy();
    expect(dialog.getByText("Succeeded")).toBeTruthy();
    expect(dialog.queryByRole("button", { name: "Load earlier runs" })).toBeNull();
  });

  it("says so when the task never ran", async () => {
    const { dialog } = await openHistory({
      runs: vi.fn(async () => ({ runs: [], nextBefore: null })),
    });
    expect(await dialog.findByText("This task hasn't run yet.")).toBeTruthy();
  });

  it("closes", async () => {
    const { dialog } = await openHistory();
    await userEvent.click(dialog.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog", { name: "Run history: Task t1" })).toBeNull();
  });
});

describe("the result chat", () => {
  function withChat() {
    installHost({
      ...desktop,
      kind: "web",
      capabilities: new Set(["backendChat", "backendScheduledTasks"]),
    } as unknown as HostAdapter);
  }

  it("opens the task's own chat on the chat page when the host has one", async () => {
    withChat();
    await mountPage();
    await userEvent.click(within(rowOf("Task t1")).getByRole("button", { name: /^More actions/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Open chat" }));
    expect(requestChatSession).toHaveBeenCalledWith("session-t1");
  });

  it("offers no chat when the build has no chat page", async () => {
    installHost({
      ...desktop,
      kind: "web",
      capabilities: new Set(["backendScheduledTasks"]),
    } as unknown as HostAdapter);
    await mountPage();
    await userEvent.click(within(rowOf("Task t1")).getByRole("button", { name: /^More actions/ }));
    await screen.findByRole("menuitem", { name: "Edit" });
    expect(screen.queryByRole("menuitem", { name: "Open chat" })).toBeNull();
  });
});
