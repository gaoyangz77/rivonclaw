import { graphQLErrorCode } from "../../lib/graphql-error-code.js";

/** The error codes the backend's scheduled tasks raise (`ScheduledTaskErrors.ts`), plus the rest. */
export type ScheduledTaskErrorCode =
  | "SCHEDULED_TASKS_DISABLED"
  | "NOT_FOUND"
  | "BAD_USER_INPUT"
  | "LIMIT_REACHED"
  | "ALREADY_RUNNING"
  | "OTHER";

export interface ScheduledTaskFailure {
  code: ScheduledTaskErrorCode;
  /** What the backend said (or the network error); shown beside the translated headline. */
  detail: string;
}

const KNOWN: readonly ScheduledTaskErrorCode[] = [
  "SCHEDULED_TASKS_DISABLED",
  "NOT_FOUND",
  "BAD_USER_INPUT",
  "LIMIT_REACHED",
  "ALREADY_RUNNING",
];

/** Sort a failed call into a code the page can translate. Unknown failures keep their own message. */
export function failureOf(error: unknown): ScheduledTaskFailure {
  const code = graphQLErrorCode(error);
  const known = KNOWN.find((candidate) => candidate === code);
  return { code: known ?? "OTHER", detail: error instanceof Error ? error.message : String(error) };
}
