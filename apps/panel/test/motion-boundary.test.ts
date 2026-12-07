/**
 * Tests of the `motion-boundary` rule in `scripts/check-panel-architecture.mjs`. The script is run
 * against a fixture src tree (`--src-root`); only lines tagged with the rule are asserted on, since
 * the fixture tree is not a complete Panel.
 */
// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const SCRIPT = resolve(__dirname, "../../../scripts/check-panel-architecture.mjs");
const RULE = "[motion-boundary]";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "motion-boundary-"));
  mkdirSync(join(dir, "src"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function source(relPath: string, content: string) {
  const full = join(dir, "src", relPath);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

function run(): string[] {
  const result = spawnSync("node", [SCRIPT, "--src-root", join(dir, "src")], { encoding: "utf8" });
  return `${result.stdout}\n${result.stderr}`.split("\n").filter((line) => line.includes(RULE));
}

describe("motion-boundary", () => {
  it("lets the design system, the shell root, the tab slot and tests import motion", () => {
    source(
      "components/design-system/Tabs.tsx",
      `import * as m from "motion/react-m";\nimport { LayoutGroup } from "motion/react";`,
    );
    source(
      "App.tsx",
      `import { LazyMotion, MotionConfig, domMax } from "motion/react";`,
    );
    source("components/WorkspaceTabSlot.tsx", `import { LayoutGroup } from "motion/react";`);
    source("pages/a/A.test.tsx", `import { MotionGlobalConfig } from "motion/react";`);
    expect(run()).toEqual([]);
  });

  it.each([
    ["pages/a/A.tsx", `import * as m from "motion/react-m";`],
    ["pages/a/hooks/useSpring.ts", `import { useSpring } from "motion/react";`],
    ["components/onboarding/Card.tsx", `import { AnimatePresence } from "motion/react";`],
    ["layout/SidebarPulse.tsx", `import { LayoutGroup } from "motion/react";`],
  ])("fails %s importing motion and names the primitives to use", (path, code) => {
    source(path, code);
    const lines = run();
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(path);
    expect(lines[0]).toContain("TkStepTransition");
  });

  it("fails framer-motion everywhere, even inside the design system", () => {
    source("components/design-system/Old.tsx", `import { motion } from "framer-motion";`);
    const lines = run();
    expect(lines.some((line) => line.includes("framer-motion is never installed"))).toBe(true);
  });

  it("fails the full motion component and motion subpaths other than react and react-m", () => {
    source(
      "components/design-system/Full.tsx",
      `import { AnimatePresence, motion } from "motion/react";`,
    );
    source("components/design-system/Client.tsx", `import * as motion from "motion/react-client";`);
    const lines = run();
    expect(lines).toHaveLength(2);
    expect(lines).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Client.tsx imports motion/react-client"),
        expect.stringContaining("Full.tsx imports the full `motion` component"),
      ]),
    );
  });

  it("is quiet for unrelated packages whose names start with motion", () => {
    source("pages/a/A.tsx", `import x from "motionless";\nimport y from "./motion.js";`);
    expect(run()).toEqual([]);
  });
});
