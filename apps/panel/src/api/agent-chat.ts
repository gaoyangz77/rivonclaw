import type { GQL } from "@rivonclaw/core";
import { cloudRestPath } from "@rivonclaw/core/api-contract";
import { getClient } from "./apollo-client.js";
import { getHost } from "../host/index.js";
import { graphQLErrorCode } from "../lib/graphql-error-code.js";
import { WorkspaceFileUnavailableError } from "./workspace-file-unavailable.js";
import {
  ABORT_AGENT_CHAT_RUN_MUTATION,
  AGENT_CHAT_HISTORY_QUERY,
  AGENT_CHAT_RUN_EVENTS_QUERY,
  AGENT_CHAT_SESSIONS_QUERY,
  ARCHIVE_AGENT_CHAT_SESSION_MUTATION,
  CREATE_AGENT_CHAT_SESSION_MUTATION,
  DELETE_AGENT_CHAT_SESSION_MUTATION,
  RENAME_AGENT_CHAT_SESSION_MUTATION,
  SEND_AGENT_CHAT_MESSAGE_MUTATION,
  SET_AGENT_CHAT_SESSION_PINNED_MUTATION,
  WORKSPACE_FILE_DOWNLOAD_URL_QUERY,
  WORKSPACE_FILE_PREVIEW_QUERY,
} from "./agent-chat-queries.js";

/** The REST path of a chat upload (`POST /api/workspace/uploads`, multipart `sessionId` + `file`, 25 MB). */
const UPLOAD_PATH = cloudRestPath("/api/workspace/uploads");

export const MAX_CHAT_UPLOAD_BYTES = 25 * 1024 * 1024;

export type AgentChatSessionInfo = GQL.AgentChatSessionInfo;
export type AgentChatMessage = GQL.AgentChatMessage;
export type AgentChatFile = GQL.AgentChatFile;
export type AgentChatEvent = GQL.AgentChatEvent;
export type AgentChatHistory = GQL.AgentChatHistory;

export interface WorkspaceFilePreviewInfo {
  file: Pick<GQL.WorkspaceFileEntry, "path" | "name" | "sizeBytes" | "contentType" | "previewKind">;
  url: string;
}

/**
 * Everything the chat page asks of the backend. The page and its controller depend on this
 * interface only, so tests drive them with a fake instead of a network.
 */
export interface AgentChatApi {
  listSessions(input: { archived: boolean; cursor?: string | null; limit?: number }): Promise<GQL.AgentChatSessionPage>;
  createSession(): Promise<AgentChatSessionInfo>;
  renameSession(sessionId: string, title: string): Promise<AgentChatSessionInfo>;
  setPinned(sessionId: string, pinned: boolean): Promise<AgentChatSessionInfo>;
  setArchived(sessionId: string, archived: boolean): Promise<AgentChatSessionInfo>;
  deleteSession(sessionId: string): Promise<void>;
  history(input: { sessionId: string; before?: string | null; limit?: number }): Promise<AgentChatHistory>;
  runEvents(input: { runId: string; afterSequence: number; limit?: number }): Promise<AgentChatEvent[]>;
  send(input: {
    sessionId: string;
    text: string;
    attachmentPaths: string[];
    idempotencyKey: string;
    timeZone: string;
  }): Promise<GQL.AgentChatSendResult>;
  abort(runId: string): Promise<GQL.AgentAbortDisposition>;
  /** Put one file into the chat's workspace folder; the returned path is what `send` takes. */
  upload(sessionId: string, file: File): Promise<AgentChatFile>;
  /** A file of one chat: files belong to the chat's subject, so the chat is always named. */
  preview(sessionId: string, path: string): Promise<WorkspaceFilePreviewInfo>;
  downloadUrl(sessionId: string, path: string): Promise<string>;
}

async function query<T>(document: Parameters<ReturnType<typeof getClient>["query"]>[0]["query"], variables: Record<string, unknown>): Promise<T> {
  const result = await getClient().query<T>({ query: document, variables, fetchPolicy: "no-cache" });
  if (result.error) throw result.error;
  return result.data as T;
}

/**
 * A workspace file read. The Backend's NOT_FOUND becomes {@link WorkspaceFileUnavailableError}, and so
 * does BAD_USER_INPUT: the only input is the path, and a path the Backend refuses (for example a link
 * the AI wrote that points outside the workspace) names no file the person can get.
 */
async function queryWorkspaceFile<T>(document: Parameters<typeof query>[0], sessionId: string, path: string): Promise<T> {
  try {
    return await query<T>(document, { path, sessionId });
  } catch (error) {
    const code = graphQLErrorCode(error);
    if (code === "NOT_FOUND" || code === "BAD_USER_INPUT") throw new WorkspaceFileUnavailableError(path);
    throw error;
  }
}

async function mutate<T>(document: Parameters<ReturnType<typeof getClient>["mutate"]>[0]["mutation"], variables: Record<string, unknown>): Promise<T> {
  const result = await getClient().mutate<T>({ mutation: document, variables });
  if (result.error) throw result.error;
  return result.data as T;
}

async function uploadError(response: Response): Promise<Error> {
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  return new Error(body?.error ?? `Upload failed: ${response.status} ${response.statusText}`);
}

export const agentChatApi: AgentChatApi = {
  async listSessions({ archived, cursor, limit }) {
    const data = await query<{ agentChatSessions: GQL.AgentChatSessionPage }>(AGENT_CHAT_SESSIONS_QUERY, {
      archived,
      cursor: cursor ?? null,
      limit: limit ?? null,
    });
    return data.agentChatSessions;
  },
  async createSession() {
    return (await mutate<{ createAgentChatSession: AgentChatSessionInfo }>(CREATE_AGENT_CHAT_SESSION_MUTATION, {}))
      .createAgentChatSession;
  },
  async renameSession(sessionId, title) {
    return (
      await mutate<{ renameAgentChatSession: AgentChatSessionInfo }>(RENAME_AGENT_CHAT_SESSION_MUTATION, { sessionId, title })
    ).renameAgentChatSession;
  },
  async setPinned(sessionId, pinned) {
    return (
      await mutate<{ setAgentChatSessionPinned: AgentChatSessionInfo }>(SET_AGENT_CHAT_SESSION_PINNED_MUTATION, {
        sessionId,
        pinned,
      })
    ).setAgentChatSessionPinned;
  },
  async setArchived(sessionId, archived) {
    return (
      await mutate<{ archiveAgentChatSession: AgentChatSessionInfo }>(ARCHIVE_AGENT_CHAT_SESSION_MUTATION, {
        sessionId,
        archived,
      })
    ).archiveAgentChatSession;
  },
  async deleteSession(sessionId) {
    await mutate(DELETE_AGENT_CHAT_SESSION_MUTATION, { sessionId });
  },
  async history({ sessionId, before, limit }) {
    return (
      await query<{ agentChatHistory: AgentChatHistory }>(AGENT_CHAT_HISTORY_QUERY, {
        sessionId,
        before: before ?? null,
        limit: limit ?? null,
      })
    ).agentChatHistory;
  },
  async runEvents({ runId, afterSequence, limit }) {
    return (
      await query<{ agentChatRunEvents: AgentChatEvent[] }>(AGENT_CHAT_RUN_EVENTS_QUERY, {
        runId,
        afterSequence,
        limit: limit ?? null,
      })
    ).agentChatRunEvents;
  },
  async send(input) {
    return (await mutate<{ sendAgentChatMessage: GQL.AgentChatSendResult }>(SEND_AGENT_CHAT_MESSAGE_MUTATION, input))
      .sendAgentChatMessage;
  },
  async abort(runId) {
    return (await mutate<{ abortAgentChatRun: GQL.AgentAbortDisposition }>(ABORT_AGENT_CHAT_RUN_MUTATION, { runId }))
      .abortAgentChatRun;
  },
  async upload(sessionId, file) {
    const body = new FormData();
    body.append("sessionId", sessionId);
    body.append("file", file);
    const response = await getHost().cloud.fetch(UPLOAD_PATH, { method: "POST", body });
    if (!response.ok) throw await uploadError(response);
    return (await response.json()) as AgentChatFile;
  },
  async preview(sessionId, path) {
    const data = await queryWorkspaceFile<{ workspaceFilePreview: WorkspaceFilePreviewInfo }>(WORKSPACE_FILE_PREVIEW_QUERY, sessionId, path);
    return data.workspaceFilePreview;
  },
  async downloadUrl(sessionId, path) {
    const data = await queryWorkspaceFile<{ workspaceFileDownloadUrl: { url: string } }>(WORKSPACE_FILE_DOWNLOAD_URL_QUERY, sessionId, path);
    return data.workspaceFileDownloadUrl.url;
  },
};
