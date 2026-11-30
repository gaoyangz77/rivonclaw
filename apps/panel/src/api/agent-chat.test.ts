import { beforeEach, describe, expect, it, vi } from "vitest";

const queryMock = vi.hoisted(() => vi.fn());
vi.mock("./apollo-client.js", () => ({ getClient: () => ({ query: queryMock }) }));

import { agentChatApi } from "./agent-chat.js";
import { WorkspaceFileUnavailableError } from "./workspace-file-unavailable.js";

beforeEach(() => queryMock.mockReset());

describe("workspace file reads", () => {
  it("turns the Backend's NOT_FOUND into a file-unavailable error for preview and download", async () => {
    queryMock.mockResolvedValue({ error: { errors: [{ extensions: { code: "NOT_FOUND", workspaceCode: "NOT_FOUND" } }] } });
    await expect(agentChatApi.preview("outputs/a.csv")).rejects.toBeInstanceOf(WorkspaceFileUnavailableError);
    await expect(agentChatApi.downloadUrl("outputs/a.csv")).rejects.toBeInstanceOf(WorkspaceFileUnavailableError);
  });

  it("leaves every other failure as it is", async () => {
    const failure = { errors: [{ extensions: { code: "INTERNAL_SERVER_ERROR" } }] };
    queryMock.mockResolvedValue({ error: failure });
    await expect(agentChatApi.preview("outputs/a.csv")).rejects.toBe(failure);
  });
});
