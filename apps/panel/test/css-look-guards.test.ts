/**
 * Tests of the ADR-169 guards in `scripts/check-panel-architecture.mjs`:
 *   feature-css-ds-selector, legacy-bridge-css, literal-colour, css-phase-map, and `--css-report`.
 * The script runs against a fixture src tree and fixture baselines (`--src-root`,
 * `--css-baseline`, `--css-ratchet-baseline`, `--css-phases`); only lines tagged with these rule
 * names are asserted on, since the fixture tree is not a complete Panel.
 */
// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const SCRIPT = resolve(__dirname, "../../../scripts/check-panel-architecture.mjs");
const RULES = ["[feature-css-ds-selector]", "[legacy-bridge-css]", "[literal-colour]", "[css-phase-map]"];

let dir: string;
let featurePath: string;
let ratchetPath: string;
let phasesPath: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "css-look-"));
  featurePath = join(dir, "feature.json");
  ratchetPath = join(dir, "ratchet.json");
  phasesPath = join(dir, "phases.json");
  mkdirSync(join(dir, "src"));
  writeFileSync(featurePath, JSON.stringify({ files: {} }));
  ratchet({});
  phases({}, []);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function source(relPath: string, content: string) {
  const full = join(dir, "src", relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}
function ratchet(rules: Record<string, Record<string, number>>) {
  writeFileSync(ratchetPath, JSON.stringify({ rules }));
}
function phases(map: Record<string, string[]>, frozen: string[], start: object = {}) {
  writeFileSync(
    phasesPath,
    JSON.stringify({
      phases: Object.fromEntries(
        Object.entries(map).map(([id, files]) => [id, { title: `Phase ${id}`, files }]),
      ),
      frozen: frozen.map((file) => ({ file, reason: "test" })),
      start,
    }),
  );
}
function run(...flags: string[]) {
  const result = spawnSync(
    "node",
    [
      SCRIPT,
      "--src-root",
      join(dir, "src"),
      "--css-baseline",
      featurePath,
      "--css-ratchet-baseline",
      ratchetPath,
      "--css-phases",
      phasesPath,
      ...flags,
    ],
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

describe("literal-colour", () => {
  it.each([
    ["a hex colour", ".a { color: #fff; }"],
    ["an eight digit hex colour", ".a { background: #11223344; }"],
    ["rgb()", ".a { border-color: rgb(1 2 3 / 50%); }"],
    ["rgba()", ".a { box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1); }"],
    ["hsl()", ".a { color: hsl(10 20% 30%); }"],
    ["a fallback inside var()", ".a { color: var(--x, #123456); }"],
    ["a colour in a custom property", ".a { --mine: #abcdef; }"],
    ["a colour inside color-mix()", ".a { background: color-mix(in srgb, #0754ad 10%, white); }"],
  ])("fails %s in a feature stylesheet", (_name, css) => {
    source("pages/a/A.css", css);
    const { rule } = run();
    expect(rule.filter((line) => line.includes("[literal-colour]"))).toHaveLength(1);
    expect(rule[0]).toContain("pages/a/A.css");
  });

  it("fails in the styles/ layer and in a legacy bridge too", () => {
    source("styles/foundation.css", ".a { color: #fff; }");
    source("components/modals/ModalLegacy.css", ".a { color: #fff; }");
    const { rule } = run();
    expect(rule.filter((line) => line.includes("[literal-colour]"))).toHaveLength(2);
  });

  it("passes tokens, keywords, url fragments, comments and the design system", () => {
    source(
      "pages/a/A.css",
      `/* the old colour was #fff and rgb(0,0,0) */
       .a { color: var(--tk-v1-fg-default); background: transparent; fill: currentColor; mask-image: linear-gradient(black, transparent); filter: url(#abc); }
       #bad { display: flex; }`,
    );
    source("components/design-system/styles/x.css", ".a { color: #fff; }");
    source("theme-blue.css", ":root { --color-primary: #0754ad; }");
    expect(run().rule.filter((line) => line.includes("[literal-colour]"))).toEqual([]);
  });

  it.each([
    ["a hex string", `const c = "#4285F4";`],
    ["an eight digit hex string", `const c = { dark: "#000000FF" };`],
    ["a six digit hex inside a longer string", `const s = "1px solid #cbd5e1";`],
    ["rgb()", "const c = `rgb(${r}, ${g}, ${b})`;"],
    ["a JSX fill", `<path fill="#EA4335" />`],
  ])("fails %s in TSX", (_name, code) => {
    source("pages/a/A.tsx", `export const A = () => { ${code}; return null; };`);
    expect(run().rule.filter((line) => line.includes("[literal-colour]"))).toHaveLength(1);
  });

  it("does not take HTML entities, ticket numbers or comments for colours", () => {
    source(
      "pages/a/A.tsx",
      `// the brand colour #4285F4 is a token now
       /* #fff */
       export const A = () => <span title="Order #1234">&#9656; &#9881;</span>;`,
    );
    expect(run().rule.filter((line) => line.includes("[literal-colour]"))).toEqual([]);
  });

  it("skips the design system, tests and theme token files", () => {
    source("components/design-system/qr-colors.ts", `export const c = "#000000FF";`);
    source("pages/a/A.test.tsx", `const c = "#ffffff";`);
    expect(run().rule.filter((line) => line.includes("[literal-colour]"))).toEqual([]);
  });
});

describe("feature-css-ds-selector", () => {
  it("fails a new stylesheet that names a Design System class, once per selector line", () => {
    source(
      "pages/a/A.css",
      `.a .tk-v1-button { margin: 0; }
       .tk-v1-panel,
       .tk-v1-card { margin: 0; }
       .b { margin: 0; }
       @media (min-width: 1px) { .x .tk-v1-tabs { margin: 0; } }`,
    );
    const { rule } = run();
    const found = rule.filter((line) => line.includes("[feature-css-ds-selector]"));
    expect(found).toHaveLength(1);
    expect(found[0]).toContain("4 selector line(s)");
  });

  it("does not count declarations, comments or the design system itself", () => {
    source("pages/a/A.css", `/* .tk-v1-x */ .a { --uses: var(--tk-v1-space-2); margin: var(--tk-v1-space-3); }`);
    source("components/design-system/styles/x.css", ".tk-v1-x { margin: 0; }");
    expect(run().rule).toEqual([]);
  });

  it("accepts the recorded count, fails above it, and asks to update below it", () => {
    source("pages/a/A.css", ".tk-v1-a { margin: 0; }\n.tk-v1-b { margin: 0; }\n");
    phases({ "1": ["pages/a/A.css"] }, []);
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 2 } });
    expect(run().rule).toEqual([]);
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 1 } });
    expect(run().rule[0]).toContain("(baseline 1)");
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 3 } });
    expect(run().rule[0]).toContain("--update-css-baseline");
  });
});

describe("legacy-bridge-css", () => {
  it("counts every declaration of a bridge, layout ones included", () => {
    source("styles/legacy-x.css", ".a { display: flex; margin: 0; color: var(--tk-v1-fg-default); }");
    source("components/modals/ModalLegacy.css", ".a { display: flex; }");
    const { rule } = run();
    expect(rule.filter((line) => line.includes("[legacy-bridge-css]"))).toHaveLength(2);
    expect(rule.join("\n")).toContain("3 declaration(s) in a legacy bridge");
  });

  it("only goes down, and an emptied bridge is dropped from the baseline", () => {
    source("styles/legacy-x.css", ".a { display: flex; margin: 0; }");
    phases({ "6": ["styles/legacy-x.css"] }, []);
    ratchet({ "legacy-bridge-css": { "styles/legacy-x.css": 2 } });
    expect(run().rule).toEqual([]);
    ratchet({ "legacy-bridge-css": { "styles/legacy-x.css": 1 } });
    expect(run().rule[0]).toContain("(baseline 1)");
    source("styles/legacy-x.css", "/* all moved */");
    ratchet({ "legacy-bridge-css": { "styles/legacy-x.css": 2 } });
    expect(run().rule[0]).toContain("has none left");
  });

  it("update lowers counts and refuses to raise one or add an entry", () => {
    source("styles/legacy-x.css", ".a { margin: 0; }");
    source("pages/a/A.css", ".tk-v1-a { margin: 0; }");
    phases({ "1": ["pages/a/A.css"], "6": ["styles/legacy-x.css"] }, []);
    ratchet({
      "legacy-bridge-css": { "styles/legacy-x.css": 5 },
      "feature-css-ds-selector": { "pages/a/A.css": 1 },
    });
    expect(run("--update-css-baseline").status).toBe(0);
    expect(JSON.parse(readFileSync(ratchetPath, "utf8")).rules).toEqual({
      "feature-css-ds-selector": { "pages/a/A.css": 1 },
      "legacy-bridge-css": { "styles/legacy-x.css": 1 },
    });
    source("pages/new/N.css", ".tk-v1-a { margin: 0; }");
    const before = readFileSync(ratchetPath, "utf8");
    const refused = run("--update-css-baseline");
    expect(refused.status).toBe(1);
    expect(refused.all).toContain("may only go down");
    expect(readFileSync(ratchetPath, "utf8")).toBe(before);
  });
});

describe("css-phase-map", () => {
  it("fails a tracked stylesheet that belongs to no phase", () => {
    source("pages/a/A.css", ".tk-v1-a { margin: 0; }");
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 1 } });
    expect(run().rule).toEqual([expect.stringContaining("[css-phase-map] pages/a/A.css")]);
  });

  it("accepts a stylesheet in a phase or in the frozen list, and a listed one that is already clean", () => {
    source("pages/a/A.css", ".tk-v1-a { margin: 0; }");
    source("pages/b/B.css", "/* frozen */ .b { color: red; }");
    writeFileSync(featurePath, JSON.stringify({ files: { "pages/b/B.css": 1 } }));
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 1 } });
    phases({ "1": ["pages/a/A.css", "pages/done/Done.css"] }, ["pages/b/B.css"]);
    expect(run().rule).toEqual([]);
  });

  it("fails when the phase map file is missing", () => {
    rmSync(phasesPath);
    expect(run().rule).toEqual([expect.stringContaining("is missing")]);
  });
});

describe("--css-report", () => {
  it("prints, per phase, the start snapshot against the current counts", () => {
    source("pages/a/A.css", ".tk-v1-a { color: red; margin: 0; }");
    source("pages/f/F.css", ".f { color: red; }");
    writeFileSync(featurePath, JSON.stringify({ files: { "pages/a/A.css": 1, "pages/f/F.css": 1 } }));
    ratchet({ "feature-css-ds-selector": { "pages/a/A.css": 1 } });
    phases({ "1": ["pages/a/A.css"] }, ["pages/f/F.css"], {
      at: "2026-12-11",
      files: {
        "pages/a/A.css": { visual: 4, dsSelectors: 3, bridge: 0 },
        "pages/f/F.css": { visual: 1, dsSelectors: 0, bridge: 0 },
      },
      literalColours: 9,
    });
    const json = JSON.parse(run("--css-report", "--json").stdout);
    expect(json.phases).toEqual([
      expect.objectContaining({ phase: "1", files: 1, filesOpen: 1, visual: [4, 1], dsSelectors: [3, 1] }),
    ]);
    expect(json.frozen.visual).toEqual([1, 1]);
    expect(json.files).toEqual({ "pages/a/A.css": 1, "pages/f/F.css": 1 });
    const table = run("--css-report").stdout;
    expect(table).toContain("start snapshot 2026-12-11");
    expect(table).toMatch(/1\s+1\/1\s+4 ->\s+1\s+3 ->\s+1/);
    expect(table).toContain("literal colours");
  });
});

describe("the real Panel", () => {
  it("passes every ADR-169 guard", () => {
    const result = spawnSync("node", [SCRIPT], { encoding: "utf8" });
    const failures = `${result.stdout}\n${result.stderr}`
      .split("\n")
      .filter((line) => RULES.some((rule) => line.includes(rule)));
    expect(failures).toEqual([]);
  });

  it("assigns every stylesheet of the baselines to exactly one phase or the frozen list", () => {
    const phasesFile = JSON.parse(
      readFileSync(resolve(SCRIPT, "../panel-css-phases.json"), "utf8"),
    ) as { phases: Record<string, { files: string[] }>; frozen: { file: string }[] };
    const all = [
      ...Object.values(phasesFile.phases).flatMap((phase) => phase.files),
      ...phasesFile.frozen.map((entry) => entry.file),
    ];
    expect(new Set(all).size).toBe(all.length);
  });
});
