/**
 * Tests of the `legacy-btn-class`, `dialog-pixel-width` and `modal-actions-row` ratchets in
 * `scripts/check-panel-architecture.mjs`. The script is run against a fixture src tree and a
 * fixture baseline (`--src-root`, `--controls-baseline`); only lines tagged with one of these rule
 * names are asserted on, since the fixture tree is not a complete Panel.
 */
// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const SCRIPT = resolve(__dirname, "../../../scripts/check-panel-architecture.mjs");
const RULES = ["[legacy-btn-class]", "[dialog-pixel-width]", "[modal-actions-row]"];

type Baseline = Partial<
  Record<"legacy-btn-class" | "dialog-pixel-width" | "modal-actions-row", Record<string, number>>
>;

let dir: string;
let baselinePath: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "legacy-controls-"));
  baselinePath = join(dir, "baseline.json");
  mkdirSync(join(dir, "src"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function source(relPath: string, content: string) {
  const full = join(dir, "src", relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
function baseline(rules: Baseline) {
  writeFileSync(baselinePath, JSON.stringify({ rules }));
}
function run(...flags: string[]) {
  const result = spawnSync(
    "node",
    [SCRIPT, "--src-root", join(dir, "src"), "--controls-baseline", baselinePath, ...flags],
    { encoding: "utf8" },
  );
  const lines = `${result.stdout}\n${result.stderr}`.split("\n");
  return {
    status: result.status,
    rule: lines.filter((line) => RULES.some((rule) => line.includes(rule))),
    all: lines.join("\n"),
    stdout: result.stdout,
  };
}

describe("legacy control ratchets", () => {
  it("passes Design System buttons, a size step and TkModalFooter", () => {
    baseline({});
    source(
      "pages/a/A.tsx",
      `export const A = () => (
        <TkModal isOpen onClose={close} title="t" size="md" padding="none">
          <TkModalBody>body</TkModalBody>
          <TkModalFooter cancel={<TkButton variant="secondary">c</TkButton>} primary={<TkButton variant="primary">s</TkButton>} />
          <span className="skill-install-btn affiliate-load-more-btn">x</span>
        </TkModal>
      );`,
    );
    expect(run().rule).toEqual([]);
  });

  it.each([
    ["legacy-btn-class", `<button className="btn btn-primary">x</button>`],
    ["legacy-btn-class", "<button className={`btn-sm ${x}`}>x</button>"],
    ["dialog-pixel-width", `<TkModal isOpen title="t" maxWidth={560}>x</TkModal>`],
    ["modal-actions-row", `<div className="modal-actions">x</div>`],
    ["modal-actions-row", `<div className="tk-v1-modal-actions">x</div>`],
  ])("fails a new %s use and says what to use instead", (rule, jsx) => {
    baseline({});
    source("pages/a/A.tsx", `export const A = () => ${jsx};`);
    const { rule: lines } = run();
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`[${rule}] pages/a/A.tsx has 1 use(s)`);
  });

  it("skips the Design System and tests", () => {
    baseline({});
    source("components/design-system/Overlays.tsx", `<div className="tk-v1-modal-actions" />`);
    source(
      "pages/a/A.test.tsx",
      `<button className="btn btn-primary" />; <TkModal maxWidth={400} />`,
    );
    expect(run().rule).toEqual([]);
  });

  it("accepts a file at its baseline and fails above or below it", () => {
    source(
      "pages/a/A.tsx",
      `<button className="btn">a</button>; <button className="btn">b</button>`,
    );
    baseline({ "legacy-btn-class": { "pages/a/A.tsx": 2 } });
    expect(run().rule).toEqual([]);
    baseline({ "legacy-btn-class": { "pages/a/A.tsx": 1 } });
    expect(run().rule).toEqual([expect.stringContaining("has 2 use(s) (baseline 1)")]);
    baseline({ "legacy-btn-class": { "pages/a/A.tsx": 3 } });
    expect(run().rule).toEqual([expect.stringContaining("--update-controls-baseline")]);
  });

  it("update lowers counts and drops clean files, and never raises a count or adds an entry", () => {
    source("pages/a/A.tsx", `<button className="btn">a</button>`);
    baseline({ "legacy-btn-class": { "pages/a/A.tsx": 3, "pages/gone/G.tsx": 1 } });
    expect(run("--update-controls-baseline").status).toBe(0);
    expect(JSON.parse(readFileSync(baselinePath, "utf8")).rules).toEqual({
      "legacy-btn-class": { "pages/a/A.tsx": 1 },
      "dialog-pixel-width": {},
      "modal-actions-row": {},
    });

    source("pages/b/B.tsx", `<TkModal maxWidth={400} />`);
    const before = readFileSync(baselinePath, "utf8");
    const refused = run("--update-controls-baseline");
    expect(refused.status).toBe(1);
    expect(refused.all).toContain("may only go down");
    expect(refused.all).toContain("pages/b/B.tsx");
    expect(readFileSync(baselinePath, "utf8")).toBe(before);
  });
});

describe("legacy control baseline of the real Panel", () => {
  it("equals the current counts", () => {
    const result = spawnSync("node", [SCRIPT, "--controls-report"], { encoding: "utf8" });
    const report = JSON.parse(result.stdout) as { rules: Baseline };
    const recorded = JSON.parse(
      readFileSync(resolve(SCRIPT, "../panel-legacy-controls-baseline.json"), "utf8"),
    ) as { rules: Baseline };
    expect(report.rules).toEqual(recorded.rules);
  });
});
