import { gql } from "@apollo/client/core";

/**
 * Backend chat (`agentChat*`, ADR-123 phase 4). The live stream is not here: it is the host's
 * `agentChatEvents` subscription (`host/web/web-subscriptions.ts`), which reaches the page as the
 * `agent-chat-event` host event.
 */

const SESSION_FIELDS = `
  id
  title
  pinned
  archivedAt
  channel
  lastMessageAt
  createdAt
  updatedAt
`;

export const AGENT_CHAT_SESSIONS_QUERY = gql`
  query AgentChatSessions($archived: Boolean, $limit: Int, $cursor: String) {
    agentChatSessions(archived: $archived, limit: $limit, cursor: $cursor) {
      sessions {
        ${SESSION_FIELDS}
      }
      nextCursor
    }
  }
`;

export const AGENT_CHAT_HISTORY_QUERY = gql`
  query AgentChatHistory($sessionId: ID!, $before: String, $limit: Int) {
    agentChatHistory(sessionId: $sessionId, before: $before, limit: $limit) {
      messages {
        id
        runId
        role
        text
        toolName
        files {
          path
          name
          sizeBytes
          contentType
        }
        status
        errorClass
        createdAt
      }
      hasMore
      nextBefore
      activeRun {
        runId
        state
        lastSequence
      }
    }
  }
`;

export const AGENT_CHAT_RUN_EVENTS_QUERY = gql`
  query AgentChatRunEvents($runId: ID!, $afterSequence: Int!, $limit: Int) {
    agentChatRunEvents(runId: $runId, afterSequence: $afterSequence, limit: $limit) {
      sessionId
      runId
      sequence
      type
      text
      toolName
      toolCallId
      success
      files {
        path
        name
        sizeBytes
        contentType
      }
      outcome
      errorClass
    }
  }
`;

export const CREATE_AGENT_CHAT_SESSION_MUTATION = gql`
  mutation CreateAgentChatSession {
    createAgentChatSession {
      ${SESSION_FIELDS}
    }
  }
`;

export const SEND_AGENT_CHAT_MESSAGE_MUTATION = gql`
  mutation SendAgentChatMessage(
    $sessionId: ID!
    $text: String!
    $attachmentPaths: [String!]!
    $idempotencyKey: String!
    $timeZone: String
  ) {
    sendAgentChatMessage(
      sessionId: $sessionId
      text: $text
      attachmentPaths: $attachmentPaths
      idempotencyKey: $idempotencyKey
      timeZone: $timeZone
    ) {
      runId
      replayed
      session {
        ${SESSION_FIELDS}
      }
    }
  }
`;

export const ABORT_AGENT_CHAT_RUN_MUTATION = gql`
  mutation AbortAgentChatRun($runId: ID!) {
    abortAgentChatRun(runId: $runId)
  }
`;

export const RENAME_AGENT_CHAT_SESSION_MUTATION = gql`
  mutation RenameAgentChatSession($sessionId: ID!, $title: String!) {
    renameAgentChatSession(sessionId: $sessionId, title: $title) {
      ${SESSION_FIELDS}
    }
  }
`;

export const SET_AGENT_CHAT_SESSION_PINNED_MUTATION = gql`
  mutation SetAgentChatSessionPinned($sessionId: ID!, $pinned: Boolean!) {
    setAgentChatSessionPinned(sessionId: $sessionId, pinned: $pinned) {
      ${SESSION_FIELDS}
    }
  }
`;

export const ARCHIVE_AGENT_CHAT_SESSION_MUTATION = gql`
  mutation ArchiveAgentChatSession($sessionId: ID!, $archived: Boolean!) {
    archiveAgentChatSession(sessionId: $sessionId, archived: $archived) {
      ${SESSION_FIELDS}
    }
  }
`;

export const DELETE_AGENT_CHAT_SESSION_MUTATION = gql`
  mutation DeleteAgentChatSession($sessionId: ID!) {
    deleteAgentChatSession(sessionId: $sessionId)
  }
`;

export const WORKSPACE_FILE_PREVIEW_QUERY = gql`
  query WorkspaceFilePreview($path: String!, $sessionId: String!) {
    workspaceFilePreview(path: $path, sessionId: $sessionId) {
      file {
        path
        name
        sizeBytes
        contentType
        previewKind
      }
      url
      urlExpiresAt
    }
  }
`;

export const WORKSPACE_FILE_DOWNLOAD_URL_QUERY = gql`
  query WorkspaceFileDownloadUrl($path: String!, $sessionId: String!) {
    workspaceFileDownloadUrl(path: $path, sessionId: $sessionId) {
      file {
        path
        name
      }
      url
      expiresAt
    }
  }
`;
