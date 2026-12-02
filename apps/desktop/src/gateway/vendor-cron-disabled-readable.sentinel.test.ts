import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const VENDOR_ROOT = resolve(
  process.env.OPENCLAW_VENDOR_ROOT ?? resolve(import.meta.dirname, "../../../../vendor/openclaw"),
);
const read = (relative: string) => readFileSync(resolve(VENDOR_ROOT, relative), "utf8");

// ADR-134 closeout build: the gateway runs with `cron.enabled: false` (written by the
// config builder) so the stored scheduled tasks can be listed for the upload while none
// can fire. The upload reads them with `cron.list`; this pins the two vendor behaviours
// that the arrangement depends on.
describe("OpenClaw cron scheduler disabled by config, jobs still listable", () => {
  it("derives the scheduler switch from cron.enabled in the gateway config", () => {
    expect(read("src/gateway/server-cron.ts")).toContain(
      'const cronEnabled = env.OPENCLAW_SKIP_CRON !== "1" && params.cfg.cron?.enabled !== false;',
    );
  });

  it("starts nothing and arms no timer when the switch is off", () => {
    const lifecycle = read("src/cron/service/ops-lifecycle.ts");
    expect(lifecycle).toMatch(
      /if \(!state\.deps\.cronEnabled\) \{\s*state\.deps\.log\.info\(\{ enabled: false \}, "cron: disabled"\);\s*return;\s*\}/,
    );
    const scheduler = read("src/cron/service/timer-scheduler.ts");
    expect(scheduler).toMatch(
      /if \(!state\.deps\.cronEnabled\) \{\s*state\.deps\.log\.debug\(\{\}, "cron: armTimer skipped - scheduler disabled"\);\s*return;\s*\}/,
    );
  });

  it("lists jobs through the read path, which never consults the switch", () => {
    const read_ = read("src/cron/service/ops-read.ts");
    const listPage = read_.slice(read_.indexOf("export async function listPage"));
    expect(listPage).toContain("await ensureLoadedForRead(state);");
    const shared = read("src/cron/service/ops-shared.ts");
    const ensureLoadedForRead = shared.slice(
      shared.indexOf("export async function ensureLoadedForRead"),
      shared.indexOf("/** Resolves the current configured default agent"),
    );
    expect(ensureLoadedForRead).not.toContain("cronEnabled");
  });
});
