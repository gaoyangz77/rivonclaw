/** The two chat display preferences (`chat_show_agent_events`, `chat_preserve_tool_events`). */
export interface ToolDisplaySettings {
  /** Show what the agent is doing while it works: here, the tool call that is running now. */
  showAgentEvents: boolean;
  /** Keep a tool call's line in the chat after the call has ended. */
  preserveToolEvents: boolean;
}

/** `line`: the tool call's own line (with its files); `files`: only the files it produced. */
export type ToolRowDisplay = "line" | "files" | "hidden";

/**
 * How one tool call row shows under the chat display preferences. Files a tool produced are the
 * result the person asked for, so they stay reachable whatever the preferences say.
 */
export function toolRowDisplay(
  status: string,
  fileCount: number,
  settings: ToolDisplaySettings,
): ToolRowDisplay {
  const lineShown = status === "RUNNING" ? settings.showAgentEvents : settings.preserveToolEvents;
  if (lineShown) return "line";
  return fileCount > 0 ? "files" : "hidden";
}
