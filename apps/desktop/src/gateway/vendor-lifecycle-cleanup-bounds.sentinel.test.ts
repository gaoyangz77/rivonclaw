import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PATCH_FILE = resolve(
  __dirname,
  "../../../../vendor-patches/openclaw/0044-vendor-openclaw-bound-lifecycle-cleanup-planning-to-.patch",
);
const PATCHED_VENDOR_ROOT = resolve(__dirname, "../../../../tmp/vendor-patched/openclaw");
const VENDOR_ROOT = process.env.OPENCLAW_VENDOR_ROOT
  ? resolve(process.env.OPENCLAW_VENDOR_ROOT)
  : existsSync(PATCHED_VENDOR_ROOT)
    ? PATCHED_VENDOR_ROOT
    : resolve(__dirname, "../../../../vendor/openclaw");

/**
 * memory-core's startup cleanup plans against every agent store on each
 * Gateway start. On a large customer-service store the unbounded planner
 * exhausted the 4 GB Gateway heap seconds after ready, on every restart.
 */
describe("vendor patch 0044: bounded lifecycle cleanup planning", () => {
  const patch = readFileSync(PATCH_FILE, "utf8");
  const planner = readFileSync(
    resolve(VENDOR_ROOT, "src/config/sessions/session-accessor.sqlite-lifecycle-state.ts"),
    "utf8",
  );
  const plannerBody = planner.slice(
    planner.indexOf("export function planSessionLifecycleArtifactCleanup("),
    planner.indexOf("export function deletePlannedLifecycleArtifactEntries("),
  );

  it("never selects or parses every session's saved entry while planning", () => {
    expect(plannerBody).toContain('.select(["session_key", "current_session_id", "updated_at"])');
    expect(plannerBody).not.toContain('.select(["entry_json", "session_key"');
    expect(plannerBody).not.toContain("readSessionEntryStore(database)");
    expect(plannerBody).toContain("readSessionEntryStore(database, { sessionKeys:");
  });

  it("takes references from the streamed metadata projection", () => {
    expect(plannerBody).toContain("readReferencedSessionIds(");
    expect(plannerBody).not.toContain("collectProjectedReferencedSessionIds(");
  });

  it("records the removal condition and its tests", () => {
    expect(patch).toContain("Removal:");
    expect(patch).toContain(
      "apps/desktop/src/gateway/vendor-lifecycle-cleanup-bounds.sentinel.test.ts",
    );
    expect(patch).toContain("session-accessor.sqlite-lifecycle-cleanup-bounds.test.ts");
  });
});
