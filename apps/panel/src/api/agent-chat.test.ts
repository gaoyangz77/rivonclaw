import { beforeEach, describe, expect, it, vi } from "vitest";

const queryMock = vi.hoisted(() => vi.fn());
vi.mock("./apollo-client.js", () => ({ getClient: () => ({ query: queryMock }) }));

import { agentChatApi } from "./agent-chat.js";
import { WorkspaceFileUnavailableError } from "./workspace-file-unavailable.js";

beforeEach(() => queryMock.mockReset());

describe("workspace file reads", () => {
  it("turns the Backend's NOT_FOUND into a file-unavailable error for preview and download", async () => {
    queryMock.mockResolvedValue({ error: { errors: [{ extensions: { code: "NOT_FOUND", workspaceCode: "NOT_FOUND" } }] } });
    await expect(agentChatApi.preview("s1", "outputs/a.csv")).rejects.toBeInstanceOf(WorkspaceFileUnavailableError);
    await expect(agentChatApi.downloadUrl("s1", "outputs/a.csv")).rejects.toBeInstanceOf(WorkspaceFileUnavailableError);
  });

  it("treats a path the Backend refuses (BAD_USER_INPUT) as a file that is not available", async () => {
    queryMock.mockResolvedValue({ error: { errors: [{ extensions: { code: "BAD_USER_INPUT", workspaceCode: "INVALID_PATH" } }] } });
    await expect(agentChatApi.downloadUrl("s1", "../etc/passwd")).rejects.toBeInstanceOf(WorkspaceFileUnavailableError);
  });

  it("names the chat whose file it reads, since files belong to that chat's subject", async () => {
    queryMock.mockResolvedValue({ data: { workspaceFileDownloadUrl: { url: "https://signed.example/a.csv" } } });
    await expect(agentChatApi.downloadUrl("s1", "outputs/a.csv")).resolves.toBe("https://signed.example/a.csv");
    expect(queryMock.mock.calls[0][0].variables).toEqual({ path: "outputs/a.csv", sessionId: "s1" });
  });

  it("leaves every other failure as it is", async () => {
    const failure = { errors: [{ extensions: { code: "INTERNAL_SERVER_ERROR" } }] };
    queryMock.mockResolvedValue({ error: failure });
    await expect(agentChatApi.preview("s1", "outputs/a.csv")).rejects.toBe(failure);
  });
});
