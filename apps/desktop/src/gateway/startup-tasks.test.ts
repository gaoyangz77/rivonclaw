import { describe, expect, it, vi } from "vitest";
import { buildGatewayStartupTasks } from "./startup-tasks.js";

describe("buildGatewayStartupTasks", () => {
  const deps = () => ({
    loadClientToolSpecs: vi.fn(),
    startCsBridge: vi.fn(),
  });

  it("starts the CS bridge after the gateway connects when the build runs business services", async () => {
    const d = deps();
    const tasks = buildGatewayStartupTasks({ runsBusinessServices: true, ...d });
    expect(tasks.map((task) => task.name)).toEqual(["client-tool-specs", "cs-bridge"]);
    for (const task of tasks) await task.run();
    expect(d.startCsBridge).toHaveBeenCalledTimes(1);
  });

  it("never starts the CS bridge on the closeout build", async () => {
    const d = deps();
    const tasks = buildGatewayStartupTasks({ runsBusinessServices: false, ...d });
    expect(tasks.map((task) => task.name)).toEqual(["client-tool-specs"]);
    for (const task of tasks) await task.run();
    expect(d.startCsBridge).not.toHaveBeenCalled();
    expect(d.loadClientToolSpecs).toHaveBeenCalledTimes(1);
  });
});
