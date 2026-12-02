import type { GatewayStartupTask } from "./startup-coordinator.js";

export interface GatewayStartupTaskDeps {
  /** False on the ADR-134 closeout build: no business service starts. */
  runsBusinessServices: boolean;
  loadClientToolSpecs: () => Promise<void> | void;
  startCsBridge: () => Promise<void> | void;
}

/**
 * The tasks that run once the gateway RPC connects. Client tool specs are plumbing the agent
 * runtime needs; the CS bridge is the one business service started from here.
 */
export function buildGatewayStartupTasks(deps: GatewayStartupTaskDeps): GatewayStartupTask[] {
  return [
    { name: "client-tool-specs", run: deps.loadClientToolSpecs },
    ...(deps.runsBusinessServices
      ? [{ name: "cs-bridge", run: deps.startCsBridge } satisfies GatewayStartupTask]
      : []),
  ];
}
