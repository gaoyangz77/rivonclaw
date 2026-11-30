import { describe, expect, it } from "vitest";
import { toolRowDisplay } from "./agent-chat-tool-display.js";

const both = { showAgentEvents: true, preserveToolEvents: true };
const neither = { showAgentEvents: false, preserveToolEvents: false };

describe("toolRowDisplay", () => {
  it("shows a running tool call only with the agent status preference", () => {
    expect(toolRowDisplay("RUNNING", 0, { showAgentEvents: true, preserveToolEvents: false })).toBe(
      "line",
    );
    expect(toolRowDisplay("RUNNING", 0, { showAgentEvents: false, preserveToolEvents: true })).toBe(
      "hidden",
    );
  });

  it("keeps a finished or failed tool call only with the preserve preference", () => {
    for (const status of ["COMPLETED", "FAILED", "ABORTED"]) {
      expect(toolRowDisplay(status, 0, { showAgentEvents: false, preserveToolEvents: true })).toBe(
        "line",
      );
      expect(toolRowDisplay(status, 0, { showAgentEvents: true, preserveToolEvents: false })).toBe(
        "hidden",
      );
    }
  });

  it("never hides the files a tool call produced", () => {
    expect(toolRowDisplay("COMPLETED", 2, neither)).toBe("files");
    expect(toolRowDisplay("COMPLETED", 2, both)).toBe("line");
  });
});
