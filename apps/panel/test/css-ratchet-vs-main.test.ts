/**
 * Tests of `scripts/check-panel-css-ratchet.mjs`: the CSS ratchet baselines may not go up, and
 * may not gain an entry, compared with the merge base on origin/main (ADR-169, guard 1).
 * Each test builds a throwaway git repository with a `main` commit and a `feature` commit.
 */
// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const SCRIPT = resolve(__dirname, "../../../scripts/check-panel-css-ratchet.mjs");
const FEATURE = "scripts/panel-feature-css-baseline.json";
const RATCHET = "scripts/panel-css-ratchet-baseline.json";
const CONTROLS = "scripts/panel-legacy-controls-baseline.json";

let repo: string;

const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

function write(path: string, content: string) {
  const full = join(repo, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
const feature = (files: Record<string, number>) => write(FEATURE, JSON.stringify({ files }));
const ratchet = (rules: Record<string, Record<string, number>>) =>
  write(RATCHET, JSON.stringify({ rules }));
function move(from: string, to: string) {
  mkdirSync(dirname(join(repo, to)), { recursive: true });
  git("mv", from, to);
}
function commit(message: string) {
  git("add", "-A");
  git("commit", "-q", "-m", message);
}
function run(...flags: string[]) {
  const result = spawnSync(
    "node",
    [SCRIPT, "--repo", repo, "--base", "main", "--head", "feature", ...flags],
    { encoding: "utf8" },
  );
  return { status: result.status, out: `${result.stdout}\n${result.stderr}` };
}

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), "css-ratchet-"));
  git("init", "-q", "-b", "main");
  git("config", "user.email", "t@example.com");
  git("config", "user.name", "t");
  feature({ "pages/a/A.css": 10, "pages/b/B.css": 4 });
  ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 3 } });
  write(CONTROLS, JSON.stringify({ rules: { "legacy-btn-class": { "pages/a/A.tsx": 2 } } }));
  commit("main");
  git("checkout", "-q", "-b", "feature");
});
afterEach(() => rmSync(repo, { recursive: true, force: true }));

describe("check-panel-css-ratchet", () => {
  it("passes when nothing changed", () => {
    write("pages/a/A.css", "x");
    commit("feature");
    expect(run().status).toBe(0);
  });

  it("passes when numbers go down and entries are removed", () => {
    feature({ "pages/a/A.css": 7 });
    ratchet({ "feature-css-ds-selector": {} });
    commit("lower");
    expect(run().status).toBe(0);
  });

  it("fails when a number goes up, naming the file, the old and the new number", () => {
    feature({ "pages/a/A.css": 11, "pages/b/B.css": 4 });
    commit("raise");
    const { status, out } = run();
    expect(status).toBe(1);
    expect(out).toContain("pages/a/A.css");
    expect(out).toContain("raised 10 -> 11");
  });

  it("fails when a new file appears in a baseline, even with a small number", () => {
    feature({ "pages/a/A.css": 10, "pages/b/B.css": 4, "pages/new/N.css": 1 });
    commit("new entry");
    const { status, out } = run();
    expect(status).toBe(1);
    expect(out).toContain("pages/new/N.css");
    expect(out).toContain("new entry");
  });

  it("checks nested rule maps too (a raised selector count)", () => {
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 4 } });
    commit("raise nested");
    const { status, out } = run();
    expect(status).toBe(1);
    expect(out).toContain("feature-css-ds-selector");
    expect(out).toContain("raised 3 -> 4");
  });

  it("fails on a legacy-controls baseline that grows", () => {
    write(CONTROLS, JSON.stringify({ rules: { "legacy-btn-class": { "pages/a/A.tsx": 3 } } }));
    commit("raise controls");
    expect(run().status).toBe(1);
  });

  it("accepts a renamed stylesheet that keeps its number, and rejects one that raises it", () => {
    write("apps/panel/src/pages/a/A.css", "x");
    commit("add file");
    git("checkout", "-q", "main");
    git("merge", "-q", "--ff-only", "feature");
    git("checkout", "-q", "-b", "feature2");
    move("apps/panel/src/pages/a/A.css", "apps/panel/src/pages/z/Z.css");
    feature({ "pages/z/Z.css": 10, "pages/b/B.css": 4 });
    commit("rename");
    expect(
      spawnSync("node", [SCRIPT, "--repo", repo, "--base", "main", "--head", "feature2"], {
        encoding: "utf8",
      }).status,
    ).toBe(0);
    git("checkout", "-q", "-b", "feature3", "main");
    move("apps/panel/src/pages/a/A.css", "apps/panel/src/pages/z/Z.css");
    feature({ "pages/z/Z.css": 12, "pages/b/B.css": 4 });
    commit("rename and raise");
    const { status, out } = (() => {
      const result = spawnSync(
        "node",
        [SCRIPT, "--repo", repo, "--base", "main", "--head", "feature3"],
        { encoding: "utf8" },
      );
      return { status: result.status, out: `${result.stdout}${result.stderr}` };
    })();
    expect(status).toBe(1);
    expect(out).toContain("renamed from pages/a/A.css");
  });

  it("accepts a baseline file introduced by the change, and rejects one that is deleted", () => {
    git("checkout", "-q", "main");
    git("rm", "-q", RATCHET);
    commit("main without ratchet baseline");
    git("checkout", "-q", "-b", "feature4");
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 99 } });
    commit("introduce");
    const introduce = spawnSync(
      "node",
      [SCRIPT, "--repo", repo, "--base", "main", "--head", "feature4"],
      { encoding: "utf8" },
    );
    expect(introduce.status).toBe(0);

    git("checkout", "-q", "-b", "feature5", "main");
    git("rm", "-q", FEATURE);
    commit("delete feature baseline");
    const deleted = spawnSync(
      "node",
      [SCRIPT, "--repo", repo, "--base", "main", "--head", "feature5"],
      { encoding: "utf8" },
    );
    expect(deleted.status).toBe(1);
    expect(`${deleted.stdout}${deleted.stderr}`).toContain("was deleted");
  });

  it("exits 2 when there is no origin/main to compare with", () => {
    const result = spawnSync("node", [SCRIPT, "--repo", repo, "--head", "feature"], {
      encoding: "utf8",
    });
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("origin/main");
  });

  it("uses the merge base on origin/main, not main's tip", () => {
    const bare = mkdtempSync(join(tmpdir(), "css-ratchet-remote-"));
    try {
      execFileSync("git", ["init", "-q", "--bare", "-b", "main", bare]);
      git("remote", "add", "origin", bare);
      git("push", "-q", "origin", "main");
      git("fetch", "-q", "origin");
      feature({ "pages/a/A.css": 11, "pages/b/B.css": 4 });
      commit("raise");
      const result = spawnSync("node", [SCRIPT, "--repo", repo, "--head", "feature"], {
        encoding: "utf8",
      });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("raised 10 -> 11");
    } finally {
      rmSync(bare, { recursive: true, force: true });
    }
  });
});
