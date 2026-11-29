import { gql } from "@apollo/client/core";

/**
 * Backend scheduled tasks (`scheduledTask*`, ADR-123 decision 11). The task list and the run history
 * are plain queries; the page refreshes them by polling, because the backend has no subscription for
 * them.
 */

const TASK_FIELDS = `
  id
  name
  description
  message
  scheduleKind
  atTime
  everyValue
  everyUnit
  cronExpr
  timeZone
  toolIds
  timeoutSeconds
  enabled
  deleteAfterRun
  sessionId
  nextRunAt
  lastRunAt
  lastRunStatus
  running
  createdAt
  updatedAt
`;

const RUN_FIELDS = `
  id
  taskId
  sessionId
  agentRunId
  trigger
  scheduledFor
  status
  startedAt
  finishedAt
  durationMs
  errorClass
  errorMessage
`;

export const SCHEDULED_TASK_LIMITS_QUERY = gql`
  query ScheduledTaskLimits {
    scheduledTaskLimits {
      maxTasksPerUser
      minIntervalMinutes
      defaultTimeoutSeconds
      maxTimeoutSeconds
      availableToolIds
    }
  }
`;

export const SCHEDULED_TASKS_QUERY = gql`
  query ScheduledTasks {
    scheduledTasks {
      ${TASK_FIELDS}
    }
  }
`;

export const SCHEDULED_TASK_RUNS_QUERY = gql`
  query ScheduledTaskRuns($taskId: ID!, $before: String, $limit: Int) {
    scheduledTaskRuns(taskId: $taskId, before: $before, limit: $limit) {
      runs {
        ${RUN_FIELDS}
      }
      nextBefore
    }
  }
`;

export const CREATE_SCHEDULED_TASK_MUTATION = gql`
  mutation CreateScheduledTask($input: CreateScheduledTaskInput!) {
    createScheduledTask(input: $input) {
      ${TASK_FIELDS}
    }
  }
`;

export const UPDATE_SCHEDULED_TASK_MUTATION = gql`
  mutation UpdateScheduledTask($id: ID!, $input: UpdateScheduledTaskInput!) {
    updateScheduledTask(id: $id, input: $input) {
      ${TASK_FIELDS}
    }
  }
`;

export const SET_SCHEDULED_TASK_ENABLED_MUTATION = gql`
  mutation SetScheduledTaskEnabled($id: ID!, $enabled: Boolean!) {
    setScheduledTaskEnabled(id: $id, enabled: $enabled) {
      ${TASK_FIELDS}
    }
  }
`;

export const DELETE_SCHEDULED_TASK_MUTATION = gql`
  mutation DeleteScheduledTask($id: ID!) {
    deleteScheduledTask(id: $id)
  }
`;

export const RUN_SCHEDULED_TASK_NOW_MUTATION = gql`
  mutation RunScheduledTaskNow($id: ID!) {
    runScheduledTaskNow(id: $id) {
      ${RUN_FIELDS}
    }
  }
`;
