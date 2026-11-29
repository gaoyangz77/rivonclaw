import type { GQL } from "@rivonclaw/core";
import type { HostCapability } from "../host-adapter.js";
import type { GraphQLRequester } from "./web-graphql.js";

/** Kept in step with `ViewerAgentFeatures` by `agent-chat-queries-schema.test.ts`. */
export const VIEWER_AGENT_FEATURES_QUERY = `query ViewerAgentFeatures {
  viewerAgentFeatures { chat channels scheduledTasks }
}`;

/** The capabilities this build compiled in (`VITE_AGENT_*`); the backend can only narrow them. */
export interface AgentFeatureBuild {
  backendChat?: boolean;
  backendChannels?: boolean;
  backendScheduledTasks?: boolean;
}

export function compiledAgentCapabilities(build: AgentFeatureBuild): Set<HostCapability> {
  const compiled = new Set<HostCapability>();
  if (build.backendChat) compiled.add("backendChat");
  if (build.backendChannels) compiled.add("backendChannels");
  if (build.backendScheduledTasks) compiled.add("backendScheduledTasks");
  return compiled;
}

/**
 * What the signed-in person may use: a capability the build has AND the backend allows them. Does
 * not ask the backend when the build has none of them, so a build without the features never
 * touches the query.
 */
export async function loadAgentCapabilities(
  request: GraphQLRequester,
  compiled: ReadonlySet<HostCapability>,
): Promise<Set<HostCapability>> {
  const allowed = new Set<HostCapability>();
  if (compiled.size === 0) return allowed;
  const { viewerAgentFeatures: features } = await request<{ viewerAgentFeatures: GQL.ViewerAgentFeatures }>(
    VIEWER_AGENT_FEATURES_QUERY,
  );
  if (features.chat && compiled.has("backendChat")) allowed.add("backendChat");
  if (features.channels && compiled.has("backendChannels")) allowed.add("backendChannels");
  if (features.scheduledTasks && compiled.has("backendScheduledTasks")) allowed.add("backendScheduledTasks");
  return allowed;
}
