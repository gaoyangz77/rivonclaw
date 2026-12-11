/**
 * Tests of the `feature-css-layout-only` rule in `scripts/check-panel-architecture.mjs`.
 * The script is run against a fixture src tree and a fixture baseline (`--src-root`,
 * `--css-baseline`); only lines tagged with the rule name are asserted on, since the fixture
 * tree is not a complete Panel.
 */
// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const SCRIPT = resolve(__dirname, "../../../scripts/check-panel-architecture.mjs");
const RULE = "[feature-css-layout-only]";

let dir: string;
let baselinePath: string;
let ratchetPath: string;
let phasesPath: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "feature-css-"));
  baselinePath = join(dir, "baseline.json");
  ratchetPath = join(dir, "ratchet.json");
  phasesPath = join(dir, "phases.json");
  mkdirSync(join(dir, "src"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function css(relPath: string, content: string) {
  const full = join(dir, "src", relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
function baseline(files: Record<string, number>) {
  writeFileSync(baselinePath, JSON.stringify({ files }));
}
function run(...flags: string[]) {
  const result = spawnSync(
    "node",
    [
      SCRIPT,
      "--src-root",
      join(dir, "src"),
      "--css-baseline",
      baselinePath,
      "--css-ratchet-baseline",
      ratchetPath,
      "--css-phases",
      phasesPath,
      ...flags,
    ],
    { encoding: "utf8" },
  );
  const lines = `${result.stdout}\n${result.stderr}`.split("\n");
  return { status: result.status, rule: lines.filter((line) => line.includes(RULE)), all: lines.join("\n") };
}

describe("feature-css-layout-only", () => {
  it("passes a layout-only stylesheet, including nested at-rules and layout custom properties", () => {
    baseline({});
    css(
      "pages/a/A.css",
      `.a { display: grid; gap: var(--tk-v1-space-3); padding: 0 12px; --a-width: calc(100% - var(--tk-v1-space-2));
         container-type: inline-size; }
       @media (max-width: 900px) { .a { grid-template-columns: 1fr; } }`,
    );
    expect(run().rule).toEqual([]);
  });

  it("fails a new stylesheet with a visual declaration and names file, line and the fix", () => {
    baseline({});
    css("pages/a/A.css", `.a {\n  display: flex;\n  color: red;\n  background: url(x.png);\n}\n`);
    const { rule } = run();
    expect(rule).toHaveLength(1);
    expect(rule[0]).toContain("pages/a/A.css");
    expect(rule[0]).toContain("2 visual declaration(s)");
    expect(rule[0]).toContain("3: color: red");
    expect(rule[0]).toContain("design-system");
  });

  it.each([
    ["colour smuggled through a custom property", "--x: #fff;"],
    ["a gradient in a custom property", "--x: linear-gradient(red, blue);"],
    ["a time value in a custom property", "--x: 200ms;"],
    ["a shadow", "box-shadow: 0 0 1px red;"],
    ["a transition", "transition: all 1s;"],
    ["opacity", "opacity: .5;"],
  ])("counts %s as visual", (_name, declaration) => {
    baseline({});
    css("pages/a/A.css", `.a { ${declaration} }`);
    expect(run().rule).toHaveLength(1);
  });

  it("counts declarations inside keyframes and media blocks, ignoring comments and strings", () => {
    baseline({ "pages/a/A.css": 2 });
    css(
      "pages/a/A.css",
      `/* color: red; */ @keyframes k { from { opacity: 0 } to { opacity: 1 } }
       @media (min-width: 1px) { .a::after { content: "a; color: red"; } }`,
    );
    // opacity x2 and `content` (a visual declaration); the commented and quoted colour do not count.
    expect(run().rule).toEqual([expect.stringContaining("3 visual declaration(s)")]);
  });

  it("skips the design system, styles/, themes and legacy bridges", () => {
    baseline({});
    for (const rel of [
      "components/design-system/styles/x.css",
      "styles/foundation.css",
      "theme-blue.css",
      "components/modals/ModalLegacy.css",
      "styles/legacy-dark.css",
    ]) {
      css(rel, ".a { color: red; }");
    }
    expect(run().rule).toEqual([]);
  });

  it("accepts a stylesheet at its baseline", () => {
    css("pages/a/A.css", ".a { color: red; border: 0; }");
    baseline({ "pages/a/A.css": 2 });
    expect(run().rule).toEqual([]);
  });

  it("fails a count above the baseline", () => {
    css("pages/a/A.css", ".a { color: red; border: 0; }");
    baseline({ "pages/a/A.css": 1 });
    const { rule } = run();
    expect(rule).toHaveLength(1);
    expect(rule[0]).toContain("2 visual declaration(s) (baseline 1)");
  });

  it("fails a count below the baseline and tells the contributor to update it", () => {
    css("pages/a/A.css", ".a { color: red; }");
    baseline({ "pages/a/A.css": 3 });
    const { rule } = run();
    expect(rule).toHaveLength(1);
    expect(rule[0]).toContain("baseline records 3");
    expect(rule[0]).toContain("--update-css-baseline");
  });

  it("fails for a baseline entry whose stylesheet was deleted, and the update drops it", () => {
    baseline({ "pages/gone/Gone.css": 4 });
    expect(run().rule[0]).toContain("pages/gone/Gone.css");
    const update = run("--update-css-baseline");
    expect(update.status).toBe(0);
    expect(JSON.parse(readFileSync(baselinePath, "utf8")).files).toEqual({});
    expect(run().rule).toEqual([]);
  });

  it("update lowers counts and drops clean files", () => {
    css("pages/a/A.css", ".a { color: red; }");
    css("pages/b/B.css", ".b { display: flex; }");
    baseline({ "pages/a/A.css": 3, "pages/b/B.css": 2 });
    expect(run("--update-css-baseline").status).toBe(0);
    expect(JSON.parse(readFileSync(baselinePath, "utf8")).files).toEqual({ "pages/a/A.css": 1 });
    expect(run().rule).toEqual([]);
  });

  it("update never raises a count or adds a new entry", () => {
    css("pages/a/A.css", ".a { color: red; border: 0; }");
    css("pages/new/N.css", ".n { color: red; }");
    baseline({ "pages/a/A.css": 1 });
    const before = readFileSync(baselinePath, "utf8");
    const update = run("--update-css-baseline");
    expect(update.status).toBe(1);
    expect(update.all).toContain("may only go down");
    expect(update.all).toContain("pages/new/N.css");
    expect(readFileSync(baselinePath, "utf8")).toBe(before);
  });
});

describe("feature-css-layout-only baseline of the real Panel", () => {
  it("equals the current counts", () => {
    const result = spawnSync("node", [SCRIPT, "--css-report", "--json"], { encoding: "utf8" });
    const report = JSON.parse(result.stdout) as { files: Record<string, number> };
    const recorded = JSON.parse(
      readFileSync(resolve(SCRIPT, "../panel-feature-css-baseline.json"), "utf8"),
    ) as { files: Record<string, number> };
    expect(report.files).toEqual(recorded.files);
  });
});
