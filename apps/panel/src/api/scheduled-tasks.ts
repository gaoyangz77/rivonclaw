import type { GQL } from "@rivonclaw/core";
import { getClient } from "./apollo-client.js";
import {
  CREATE_SCHEDULED_TASK_MUTATION,
  DELETE_SCHEDULED_TASK_MUTATION,
  RUN_SCHEDULED_TASK_NOW_MUTATION,
  SCHEDULED_TASKS_QUERY,
  SCHEDULED_TASK_LIMITS_QUERY,
  SCHEDULED_TASK_RUNS_QUERY,
  SET_SCHEDULED_TASK_ENABLED_MUTATION,
  UPDATE_SCHEDULED_TASK_MUTATION,
} from "./scheduled-tasks-queries.js";

export type ScheduledTaskInfo = GQL.ScheduledTaskInfo;
export type ScheduledTaskRunInfo = GQL.ScheduledTaskRunInfo;
export type ScheduledTaskLimitsInfo = GQL.ScheduledTaskLimitsInfo;
export type ScheduledTaskRunPage = GQL.ScheduledTaskRunPage;

/**
 * Everything the scheduled tasks page asks of the backend. The page and its controller depend on this
 * interface only, so tests drive them with a fake instead of a network.
 */
export interface ScheduledTasksApi {
  limits(): Promise<ScheduledTaskLimitsInfo>;
  list(): Promise<ScheduledTaskInfo[]>;
  runs(input: { taskId: string; before?: string | null; limit?: number }): Promise<ScheduledTaskRunPage>;
  create(input: GQL.CreateScheduledTaskInput): Promise<ScheduledTaskInfo>;
  update(id: string, input: GQL.UpdateScheduledTaskInput): Promise<ScheduledTaskInfo>;
  setEnabled(id: string, enabled: boolean): Promise<ScheduledTaskInfo>;
  remove(id: string): Promise<void>;
  runNow(id: string): Promise<ScheduledTaskRunInfo>;
}

async function query<T>(document: Parameters<ReturnType<typeof getClient>["query"]>[0]["query"], variables: Record<string, unknown> = {}): Promise<T> {
  const result = await getClient().query<T>({ query: document, variables, fetchPolicy: "no-cache" });
  if (result.error) throw result.error;
  return result.data as T;
}

async function mutate<T>(document: Parameters<ReturnType<typeof getClient>["mutate"]>[0]["mutation"], variables: Record<string, unknown>): Promise<T> {
  const result = await getClient().mutate<T>({ mutation: document, variables });
  if (result.error) throw result.error;
  return result.data as T;
}

export const scheduledTasksApi: ScheduledTasksApi = {
  async limits() {
    return (await query<{ scheduledTaskLimits: ScheduledTaskLimitsInfo }>(SCHEDULED_TASK_LIMITS_QUERY)).scheduledTaskLimits;
  },
  async list() {
    return (await query<{ scheduledTasks: ScheduledTaskInfo[] }>(SCHEDULED_TASKS_QUERY)).scheduledTasks;
  },
  async runs({ taskId, before, limit }) {
    return (
      await query<{ scheduledTaskRuns: ScheduledTaskRunPage }>(SCHEDULED_TASK_RUNS_QUERY, {
        taskId,
        before: before ?? null,
        limit: limit ?? null,
      })
    ).scheduledTaskRuns;
  },
  async create(input) {
    return (await mutate<{ createScheduledTask: ScheduledTaskInfo }>(CREATE_SCHEDULED_TASK_MUTATION, { input })).createScheduledTask;
  },
  async update(id, input) {
    return (await mutate<{ updateScheduledTask: ScheduledTaskInfo }>(UPDATE_SCHEDULED_TASK_MUTATION, { id, input })).updateScheduledTask;
  },
  async setEnabled(id, enabled) {
    return (await mutate<{ setScheduledTaskEnabled: ScheduledTaskInfo }>(SET_SCHEDULED_TASK_ENABLED_MUTATION, { id, enabled }))
      .setScheduledTaskEnabled;
  },
  async remove(id) {
    await mutate(DELETE_SCHEDULED_TASK_MUTATION, { id });
  },
  async runNow(id) {
    return (await mutate<{ runScheduledTaskNow: ScheduledTaskRunInfo }>(RUN_SCHEDULED_TASK_NOW_MUTATION, { id })).runScheduledTaskNow;
  },
};
