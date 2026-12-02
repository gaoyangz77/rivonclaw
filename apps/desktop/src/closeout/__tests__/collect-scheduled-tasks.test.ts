import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  collectScheduledTasks,
  extractJobPathCandidates,
  splitCommandLine,
  type CronRpc,
} from "../collect-scheduled-tasks.js";
import { CLOSEOUT_LIMITS } from "../closeout-types.js";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "closeout-cron-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function pagedRpc(jobs: Array<Record<string, unknown>>, calls: unknown[] = []): CronRpc {
  return {
    async request(method, params) {
      calls.push({ method, params });
      const { limit, offset } = params as { limit: number; offset: number };
      const slice = jobs.slice(offset, offset + limit);
      const next = offset + slice.length;
      return {
        jobs: slice,
        total: jobs.length,
        offset,
        limit,
        hasMore: next < jobs.length,
        nextOffset: next < jobs.length ? next : null,
        snapshotRevision: "rev1",
      } as never;
    },
  };
}

describe("collectScheduledTasks", () => {
  it("pages through every job including disabled ones", async () => {
    const jobs = Array.from({ length: 450 }, (_, i) => ({
      id: `job-${i}`,
      enabled: i % 2 === 0,
      payload: { kind: "agentTurn", message: `see /etc/hosts ${i}` },
      schedule: { kind: "every", everyMs: 1000 },
    }));
    const calls: Array<{ method: string; params: Record<string, unknown> }> = [];
    const { scheduledTasks, files } = await collectScheduledTasks(pagedRpc(jobs, calls));
    expect(scheduledTasks.cronJobs).toHaveLength(450);
    expect(calls.map((c) => c.params.offset)).toEqual([0, 200, 400]);
    expect(calls.every((c) => c.method === "cron.list" && c.params.includeDisabled === true)).toBe(true);
    expect(calls.every((c) => (c.params.limit as number) <= 200)).toBe(true);
    // agent-turn message text is never scanned
    expect(files).toEqual([]);
  });

  it("fails when a page disagrees with the first snapshot", async () => {
    let n = 0;
    const rpc: CronRpc = {
      async request() {
        n += 1;
        return {
          jobs: [{ id: `j${n}` }],
          total: 2,
          offset: n - 1,
          limit: 200,
          hasMore: n === 1,
          nextOffset: n === 1 ? 1 : null,
          snapshotRevision: `rev${n}`,
        } as never;
      },
    };
    await expect(collectScheduledTasks(rpc)).rejects.toThrow(/changed while/);
  });

  it("attaches referenced text files with size and sha256, and lists large and binary files without text", async () => {
    const small = join(dir, "run.sh");
    writeFileSync(small, "#!/bin/sh\necho hi\n");
    const exactlyCap = join(dir, "cap.txt");
    writeFileSync(exactlyCap, "a".repeat(CLOSEOUT_LIMITS.fileTextBytes));
    const big = join(dir, "big.txt");
    writeFileSync(big, "b".repeat(CLOSEOUT_LIMITS.fileTextBytes + 1));
    const binary = join(dir, "tool.bin");
    writeFileSync(binary, Buffer.from([0x7f, 0x45, 0x00, 0x01]));

    const jobs = [
      { id: "cmd", payload: { kind: "command", argv: ["sh", small, binary, join(dir, "missing.sh"), dir] } },
      { id: "caps", payload: { kind: "command", argv: ["cat", exactlyCap, big] } },
    ];
    const { files } = await collectScheduledTasks(pagedRpc(jobs));
    const byKey = new Map(files.map((f) => [`${f.jobId}:${f.path}`, f]));

    const smallFile = byKey.get(`cmd:${small}`)!;
    expect(smallFile.text).toBe("#!/bin/sh\necho hi\n");
    expect(smallFile.sizeBytes).toBe(18);
    expect(smallFile.sha256).toBe(createHash("sha256").update("#!/bin/sh\necho hi\n").digest("hex"));
    expect(byKey.get(`cmd:${binary}`)!.text).toBeNull();
    expect(byKey.get(`cmd:${binary}`)!.sizeBytes).toBe(4);
    // missing path and directory are not regular files
    expect(files.some((f) => f.path === dir || f.path.endsWith("missing.sh"))).toBe(false);
    expect(byKey.get(`caps:${exactlyCap}`)!.text).toHaveLength(CLOSEOUT_LIMITS.fileTextBytes);
    const bigFile = byKey.get(`caps:${big}`)!;
    expect(bigFile.text).toBeNull();
    expect(bigFile.sizeBytes).toBe(CLOSEOUT_LIMITS.fileTextBytes + 1);
    expect(bigFile.sha256).toHaveLength(64);
  });

  it("resolves relative argv entries against cwd and finds paths in script payloads and schedule commands", async () => {
    writeFileSync(join(dir, "rel.py"), "print(1)");
    writeFileSync(join(dir, "inline.txt"), "data");
    writeFileSync(join(dir, "watch.sh"), "echo");
    writeFileSync(join(dir, "stream.sh"), "echo");
    const jobs = [
      { id: "rel", payload: { kind: "command", argv: ["python3", "rel.py"], cwd: dir } },
      { id: "scr", payload: { kind: "script", script: `const f = "${join(dir, "inline.txt")}"; read(f)` } },
      { id: "exit", schedule: { kind: "on-exit", command: `sh '${join(dir, "watch.sh")}' --x`, cwd: dir }, payload: { kind: "agentTurn", message: "m" } },
      { id: "stream", schedule: { kind: "stream", command: ["sh", join(dir, "stream.sh")] }, payload: { kind: "agentTurn", message: "m" } },
    ];
    const { files } = await collectScheduledTasks(pagedRpc(jobs));
    expect(files.map((f) => [f.jobId, f.path, f.text])).toEqual([
      ["rel", join(dir, "rel.py"), "print(1)"],
      ["scr", join(dir, "inline.txt"), "data"],
      ["exit", join(dir, "watch.sh"), "echo"],
      ["stream", join(dir, "stream.sh"), "echo"],
    ]);
  });

  it("withholds text once the total cap is spent but still lists the file", async () => {
    const chunk = "c".repeat(CLOSEOUT_LIMITS.fileTextBytes);
    const paths: string[] = [];
    for (let i = 0; i < 22; i++) {
      const p = join(dir, `f${i}.txt`);
      writeFileSync(p, chunk); // exactly the per-file cap, so each qualifies for text on its own
      paths.push(p);
    }
    const jobs = [{ id: "many", payload: { kind: "command", argv: ["cat", ...paths] } }];
    const result = await collectScheduledTasks(pagedRpc(jobs));
    const withText = result.files.filter((f) => f.text !== null);
    expect(withText).toHaveLength(20);
    expect(result.files).toHaveLength(22);
    expect(result.filesOverTotalCap).toBe(2);
  });
});

describe("extractJobPathCandidates", () => {
  it("ignores bare relative words without a cwd and also reads --flag=path values", () => {
    expect(
      extractJobPathCandidates({ payload: { kind: "command", argv: ["node", "script.js", "--config=/abs/c.json"] } }),
    ).toEqual(["/abs/c.json"]);
  });
  it("splits quoted command lines", () => {
    expect(splitCommandLine(`sh "/a b/c.sh" 'x y' z`)).toEqual(["sh", "/a b/c.sh", "x y", "z"]);
  });
});
