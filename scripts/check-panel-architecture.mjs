#!/usr/bin/env node

/**
 * Panel Architecture Guard
 *
 * Enforces structural rules for the Panel app to maintain clean feature
 * isolation and dependency direction.
 *
 * Rules:
 *   1. no-root-page          — No page files directly under pages/
 *   2. no-cross-feature      — pages/<A>/ must not import from pages/<B>/
 *   3. no-upward-import      — Shared layers must not import from pages/
 *   4. no-direct-page-import — App.tsx must not import directly from pages/
 *   5. no-route-metadata-in-layout — Layout.tsx must not declare route metadata
 *   6. route-registry-exists — routes.tsx must exist
 *   7. route-registry-used   — App.tsx and Layout.tsx must import from routes
 *   8. table-contract        — Product tables use native semantics, TkTableFrame, and shared rows
 *   9. panel-contract        — Legacy card hooks use TkPanel
 *  10. radius-contract       — Radius scale stays compact; product CSS has no large raw radii
 *  11. tab-contract          — Tab-list interaction uses TkTabs
 *  12. modal-contract        — Modal backdrops use the shared Modal component
 *  13. state-contract        — Generic feedback states use design-system primitives
 *  14. shell-layout-contract — Page sections do not compress; sidebar overlays stay visible
 *  15. contrast-contract     — Shared secondary text meets the WCAG AA contrast floor
 *  16. overlay-boundary      — Product pages use shared overlay primitives
 *  17. switch-contract       — Product code uses the shared switch implementation
 *  18. css-ownership-contract — CSS manifests stay import-only and no monolith can regrow
 *  19. control-boundary       — Legacy focus bridges cannot override Design System controls
 *  20. scroll-axis-contract   — Horizontal navigation declares and suppresses vertical overflow
 *  21. workspace-url-contract — Pages delegate URL navigation to the workspace controller
 *  22. feature-css-layout-only — Feature stylesheets declare layout only (ratcheted baseline)
 *  23. legacy-btn-class      — Product code renders buttons with TkButton, not a `btn` class (ratchet)
 *  24. dialog-pixel-width    — Dialogs take a `size` step, not a pixel `maxWidth` (ratchet)
 *  25. modal-actions-row     — Dialog action rows are TkModalFooter, not a `modal-actions` row (ratchet)
 *  26. motion-boundary       — Only the design system and the shell root import `motion`; `m` only
 *  27. feature-css-ds-selector — No `.tk-v1-*` selector outside the design system (ratchet, ADR-169)
 *  28. legacy-bridge-css     — Compatibility bridge stylesheets only shrink (ratchet, ADR-169)
 *  29. literal-colour        — No hex / rgb() / hsl() colour outside the design system and theme tokens
 *  30. css-phase-map         — Every ratcheted stylesheet belongs to an ADR-169 phase
 *
 * Exit 0 = PASS
 * Exit 1 = FAIL
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import {
  cssDeclarations,
  designSystemSelectorLines,
  cssLiteralColours,
  isBridgeCss,
  isDesignSystemSelectorScope,
  isFeatureCssInScope,
  isLiteralColourScope,
  tsLiteralColours,
} from "./panel-css-lib.mjs";

const ROOT = resolve(import.meta.dirname, "..");

// Test hooks: the rule's own tests point the script at a fixture tree and baseline.
const cliValue = (flag) => {
  const index = process.argv.indexOf(flag);
  return index === -1 ? undefined : process.argv[index + 1];
};
const SRC_ROOT = cliValue("--src-root")
  ? resolve(cliValue("--src-root"))
  : join(ROOT, "apps", "panel", "src");
const CSS_BASELINE_PATH = cliValue("--css-baseline")
  ? resolve(cliValue("--css-baseline"))
  : join(import.meta.dirname, "panel-feature-css-baseline.json");
const UPDATE_CSS_BASELINE = process.argv.includes("--update-css-baseline");
const CONTROLS_BASELINE_PATH = cliValue("--controls-baseline")
  ? resolve(cliValue("--controls-baseline"))
  : join(import.meta.dirname, "panel-legacy-controls-baseline.json");
const UPDATE_CONTROLS_BASELINE = process.argv.includes("--update-controls-baseline");
const REPORT_CONTROLS = process.argv.includes("--controls-report");
const REPORT_CSS = process.argv.includes("--css-report");
const REPORT_JSON = process.argv.includes("--json");
const CSS_RATCHET_BASELINE_PATH = cliValue("--css-ratchet-baseline")
  ? resolve(cliValue("--css-ratchet-baseline"))
  : join(import.meta.dirname, "panel-css-ratchet-baseline.json");
const CSS_PHASES_PATH = cliValue("--css-phases")
  ? resolve(cliValue("--css-phases"))
  : join(import.meta.dirname, "panel-css-phases.json");
const PAGES_DIR = join(SRC_ROOT, "pages");

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx"]);
const SKIP_DIRS = new Set(["node_modules", "dist", ".git"]);

const SHARED_LAYERS = new Set([
  "api",
  "lib",
  "store",
  "components",
  "providers",
  "layout",
  "i18n",
  "hooks",
  "host",
]);

const IMPORT_FROM_RE = /from\s+["']([^"']+)["']/g;
const SIDE_EFFECT_IMPORT_RE = /^\s*import\s+["']([^"']+)["']/gm;

function relativeLuminance(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [value >> 16, (value >> 8) & 255, value & 255].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(foreground, background) {
  const values = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (left, right) => right - left,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

// ---------------------------------------------------------------------------
// Walk directories
// ---------------------------------------------------------------------------

function extOf(name) {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot);
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
    } else if (SOURCE_EXTENSIONS.has(extOf(entry.name))) {
      files.push(full);
    }
  }
  return files;
}

function walkFilesByExtension(dir, extension, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFilesByExtension(full, extension, files);
    } else if (entry.name.endsWith(extension)) {
      files.push(full);
    }
  }
  return files;
}

function readCssGraph(entryPath, seen = new Set()) {
  const resolvedEntry = resolve(entryPath);
  if (seen.has(resolvedEntry)) return "";
  seen.add(resolvedEntry);

  const source = readFileSync(resolvedEntry, "utf-8");
  return source.replace(/^\s*@import\s+["']([^"']+)["'];\s*$/gm, (_statement, importPath) =>
    readCssGraph(resolve(dirname(resolvedEntry), importPath), seen),
  );
}

function isImportOnlyCssManifest(source) {
  return (
    source
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*@import\s+["'][^"']+["'];\s*$/gm, "")
      .trim() === ""
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract all import paths: both `from "..."` and side-effect `import "..."`. */
function extractImports(content) {
  const imports = [];
  let match;
  IMPORT_FROM_RE.lastIndex = 0;
  while ((match = IMPORT_FROM_RE.exec(content)) !== null) {
    imports.push(match[1]);
  }
  SIDE_EFFECT_IMPORT_RE.lastIndex = 0;
  while ((match = SIDE_EFFECT_IMPORT_RE.exec(content)) !== null) {
    imports.push(match[1]);
  }
  return imports;
}

/** Get the feature directory name for a path under pages/, or null. */
function getFeature(relPath) {
  const m = relPath.match(/^pages\/([^/]+)\//);
  return m ? m[1] : null;
}

/** Check if a relative-to-src path is under pages/. */
function isUnderPages(relPath) {
  return relPath.startsWith("pages/") || relPath.startsWith("pages\\");
}

/** Resolve a relative import and return path relative to SRC_ROOT, or null. */
function resolveRelativeImport(filePath, importPath) {
  if (!importPath.startsWith(".")) return null;
  const resolved = resolve(dirname(filePath), importPath);
  const rel = relative(SRC_ROOT, resolved);
  // Ignore imports that escape src/
  if (rel.startsWith("..")) return null;
  return rel.replace(/\\/g, "/");
}

// Rule 26: motion-boundary — animation is a design-system contract (README 5.7). Product code
// composes TkTabs, TkSegmented, TkStepTransition, TkAnimatedQueue and the toast; it never writes a
// spring or a presence animation of its own. Only these may import `motion`: the design system, the
// shell root that installs <LazyMotion>/<MotionConfig> (App.tsx) and the workspace tab slot that
// isolates each tab's layout group, plus tests. Everywhere:
//   - `framer-motion` is never imported (the package is `motion`);
//   - only `motion/react` and `motion/react-m` are used, and the full `motion.*` component is never
//     imported: components render `m.*` under <LazyMotion strict>, which keeps the bundle lean.
const MOTION_PACKAGE_IMPORT = /^(?:motion|framer-motion)(?:\/|$)/;
const MOTION_ALLOWED_SPECIFIERS = new Set(["motion/react", "motion/react-m"]);
const FULL_MOTION_COMPONENT_IMPORT =
  /import\s*(?:type\s+)?\{([^}]*)\}\s*from\s*["']motion\/react["']/g;

function isMotionBoundaryOwner(relPath) {
  return (
    relPath.startsWith("components/design-system/") ||
    relPath === "App.tsx" ||
    relPath === "components/WorkspaceTabSlot.tsx" ||
    /\.test\.tsx?$/.test(relPath)
  );
}

function motionBoundaryViolations(relPath, content, imports) {
  const found = [];
  const motionImports = imports.filter((imp) => MOTION_PACKAGE_IMPORT.test(imp));
  if (motionImports.length === 0) return found;
  if (!isMotionBoundaryOwner(relPath)) {
    found.push(
      `${relPath} imports ${motionImports.join(", ")}. Compose a design-system motion primitive (TkTabs, TkSegmented, TkStepTransition, TkAnimatedQueue, TkToast) instead.`,
    );
  }
  for (const imp of motionImports) {
    if (imp.startsWith("framer-motion")) {
      found.push(`${relPath} imports ${imp}. The package is \`motion\`; framer-motion is never installed.`);
    } else if (!MOTION_ALLOWED_SPECIFIERS.has(imp)) {
      found.push(`${relPath} imports ${imp}. Use \`m\` from motion/react-m and helpers from motion/react.`);
    }
  }
  for (const match of content.matchAll(FULL_MOTION_COMPONENT_IMPORT)) {
    const names = match[1].split(",").map((name) => name.trim().split(/\s+as\s+/)[0]);
    if (names.includes("motion")) {
      found.push(
        `${relPath} imports the full \`motion\` component. Render \`m\` from motion/react-m under <LazyMotion strict>.`,
      );
    }
  }
  return found;
}

function countTablesOutsideFrames(content) {
  const tokens = content.matchAll(/<\/TkTableFrame\s*>|<TkTableFrame\b[^>]*>|<table\b/g);
  let frameDepth = 0;
  let outsideCount = 0;
  for (const match of tokens) {
    const token = match[0];
    if (token.startsWith("</")) {
      frameDepth = Math.max(0, frameDepth - 1);
    } else if (token.startsWith("<TkTableFrame")) {
      frameDepth += 1;
    } else if (frameDepth === 0) {
      outsideCount += 1;
    }
  }
  return outsideCount;
}

/**
 * The opening JSX tags of `name` in a file, read up to the `>` that closes each one: braces are
 * counted, so an arrow function inside an attribute does not end the tag early.
 */
function jsxOpeningTags(content, name) {
  const tags = [];
  const start = new RegExp(`<${name}\\b`, "g");
  let match;
  while ((match = start.exec(content)) !== null) {
    let depth = 0;
    let end = match.index + match[0].length;
    for (; end < content.length; end += 1) {
      const ch = content[end];
      if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
      else if (ch === ">" && depth === 0) break;
    }
    tags.push(content.slice(match.index, end + 1));
  }
  return tags;
}

/**
 * Controls the browser draws itself ("Choose Files", a grey select, a disclosure triangle). Outside
 * the design system every control is a design-system part; a file input is only the hidden half of a
 * styled button, so it carries `hidden` or the visually-hidden class (ADR-169).
 */
const NATIVE_CONTROL_ELEMENTS = ["select", "textarea", "details", "progress", "meter"];
const NATIVE_INPUT_TYPES = new Set([
  "checkbox", "radio", "range", "date", "time", "datetime-local", "month", "week", "color", "number",
]);
function nativeControls(content) {
  const found = [];
  for (const name of NATIVE_CONTROL_ELEMENTS) {
    if (jsxOpeningTags(content, name).length > 0) found.push(`<${name}>`);
  }
  for (const tag of jsxOpeningTags(content, "input")) {
    const type = tag.match(/\btype="([a-z-]+)"/)?.[1];
    if (type && NATIVE_INPUT_TYPES.has(type)) found.push(`<input type="${type}">`);
    if (type === "file" && !/\shidden(?=[\s/>])/.test(tag) && !tag.includes("tkVisuallyHiddenClass")) {
      found.push('<input type="file"> without hidden');
    }
  }
  return found;
}

/**
 * Intrinsic elements that carry a native `title` attribute: the browser draws that bubble itself,
 * so the tip is the shared portal tooltip instead (TkHoverTip, TkTooltip, useTkTooltip, the
 * `title` prop of TkPrivate). An iframe's `title` is its accessible name, not a tip, and stays.
 */
function nativeTitles(content) {
  const found = [];
  const start = /<([a-z][a-z0-9]*)\b/g;
  let match;
  while ((match = start.exec(content)) !== null) {
    const name = match[1];
    if (name === "iframe") continue;
    let depth = 0;
    let end = match.index + match[0].length;
    for (; end < content.length; end += 1) {
      const ch = content[end];
      if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
      else if (ch === ">" && depth === 0) break;
    }
    // Only the tag's own attributes: drop the contents of {...} expressions first.
    let attrs = "";
    let level = 0;
    for (const ch of content.slice(match.index, end)) {
      if (ch === "{") level += 1;
      if (level === 0) attrs += ch;
      if (ch === "}") level -= 1;
    }
    if (/\stitle=/.test(attrs)) found.push(`<${name} title> (line ${content.slice(0, match.index).split("\n").length})`);
  }
  return found;
}

function pseudoTableClasses(content) {
  const violations = [];
  const openingTags = content.matchAll(
    /<([A-Za-z][\w.-]*)\b[^>]*\bclassName=(?:"([^"]*)"|\{`([^`]*)`\})[^>]*>/g,
  );
  for (const match of openingTags) {
    const tag = match[1];
    if (
      tag === "table" ||
      tag === "tr" ||
      tag === "TkTableFrame" ||
      tag === "TkInteractiveTableRow"
    ) {
      continue;
    }
    const classes = (match[2] ?? match[3] ?? "").split(/\s+/);
    for (const className of classes) {
      if (/(?:^|-)table$/.test(className) || /-table-(?:head|row)$/.test(className)) {
        violations.push(`${tag}.${className}`);
      }
    }
  }
  return violations;
}

// ---------------------------------------------------------------------------
// Scan
// ---------------------------------------------------------------------------

const violations = [];

let files;
try {
  files = walk(SRC_ROOT);
} catch {
  console.error(`Could not scan ${SRC_ROOT}`);
  process.exit(1);
}

// Header and body primitives whose own inset the design system owns outright.
const OWNED_INSET_PRIMITIVES =
  /\.tk-v1-(?:page-header|panel-header|section-header|modal-header|panel-body|section-body)\b/;

const fileCount = files.length;
const rawSurfacePattern =
  /<(?:div|section|article)\b[^>]*className=(?:"[^"]*\b(?:section-card|panel-card)\b[^"]*"|\{`[^`]*\b(?:section-card|panel-card)\b[^`]*`\})/g;
const rawBackdropPattern =
  /<(?:div|section)\b[^>]*className=(?:"[^"]*\bmodal-backdrop\b[^"]*"|\{`[^`]*\bmodal-backdrop\b[^`]*`\})/;

for (const filePath of files) {
  const relPath = relative(SRC_ROOT, filePath).replace(/\\/g, "/");
  const content = readFileSync(filePath, "utf-8");
  const imports = extractImports(content);

  for (const message of motionBoundaryViolations(relPath, content, imports)) {
    violations.push(`FAIL [motion-boundary] ${message}`);
  }

  if (relPath.startsWith("pages/") && !relPath.includes(".test.") &&
      /window\.history\.(?:pushState|replaceState)|window\.location\.(?:pathname|search)/.test(content)) {
    violations.push(
      `FAIL [workspace-url-contract] ${relPath} writes or reads the global route URL. Use the workspace tab view or route event.`,
    );
  }

  // Rule 1: no-root-page — no files directly under pages/
  if (/^pages\/[^/]+$/.test(relPath)) {
    const fileName = relPath.replace("pages/", "");
    violations.push(
      `FAIL [no-root-page] ${relPath} must live inside pages/<feature>/, not directly under pages/.`,
    );
  }

  // Rule 2: no-cross-feature — pages/<A>/ must not import from pages/<B>/
  const fileFeature = getFeature(relPath);
  if (fileFeature) {
    for (const imp of imports) {
      const resolved = resolveRelativeImport(filePath, imp);
      if (!resolved) continue;
      const impFeature = getFeature(resolved);
      if (impFeature && impFeature !== fileFeature) {
        violations.push(
          `FAIL [no-cross-feature] ${relPath} imports from pages/${impFeature}/. Move shared code to lib/ or api/.`,
        );
      }
    }
  }

  // Rule 3: no-upward-import — shared layers must not import from pages/
  const topDir = relPath.split("/")[0];
  if (SHARED_LAYERS.has(topDir)) {
    for (const imp of imports) {
      const resolved = resolveRelativeImport(filePath, imp);
      if (!resolved) continue;
      if (isUnderPages(resolved)) {
        violations.push(
          `FAIL [no-upward-import] ${relPath} imports from pages/. Move shared types to lib/.`,
        );
      }
    }
  }

  // Rule 4: no-direct-page-import — App.tsx must not import from pages/
  if (relPath === "App.tsx") {
    for (const imp of imports) {
      if (/^\.\/pages\//.test(imp) || /^\.\.\/pages\//.test(imp)) {
        violations.push(
          `FAIL [no-direct-page-import] App.tsx imports directly from pages/. Use routes.tsx instead.`,
        );
      }
    }
  }

  // Rule 5: no-route-metadata-in-layout — Layout.tsx must not declare route metadata
  if (relPath === "layout/Layout.tsx") {
    const metadataPatterns = [
      { re: /\bconst\s+NAV_ITEMS\b/, name: "NAV_ITEMS" },
      { re: /\bconst\s+NAV_ICONS\b/, name: "NAV_ICONS" },
      { re: /\bconst\s+AUTH_REQUIRED_PATHS\b/, name: "AUTH_REQUIRED_PATHS" },
    ];
    for (const { re, name } of metadataPatterns) {
      if (re.test(content)) {
        violations.push(
          `FAIL [no-route-metadata-in-layout] Layout.tsx declares ${name}. Route metadata belongs in routes.tsx.`,
        );
      }
    }
  }

  if (filePath.endsWith(".tsx")) {
    // Rule 9: scroll-region-contract — a panel scrolls through one
    // `TkPanelBody scroll` inside `TkPanel padding="none"`. In a padded panel the
    // padding sits outside the scroll box, so the scrollbar floats in the gutter
    // pressed against the content - the defect this contract exists to remove.
    if (relPath !== "components/design-system/Primitives.tsx") {
      for (const body of content.matchAll(/<TkPanelBody\b[^>]*?\bscroll\b(?![-\w])[^>]*>/g)) {
        const before = content.slice(0, body.index);
        const panels = [...before.matchAll(/<TkPanel\b(?![A-Za-z])[^>]*>/g)];
        const panel = panels.at(-1);
        const line = before.split("\n").length;
        if (!panel || !/\bpadding=["{]\s*["']?none["']?/.test(panel[0])) {
          violations.push(
            `FAIL [scroll-region-contract] ${relPath}:${line} puts TkPanelBody scroll in a panel without padding="none". The panel's padding would sit outside the scroll box.`,
          );
        }
      }
    }

    const tableCount = content.match(/<table\b/g)?.length ?? 0;
    const frameCount = content.match(/<TkTableFrame\b/g)?.length ?? 0;
    if (tableCount !== frameCount) {
      violations.push(
        `FAIL [table-frame-contract] ${relPath} has ${tableCount} table(s) and ${frameCount} TkTableFrame(s).`,
      );
    }
    const unframedTableCount = countTablesOutsideFrames(content);
    if (unframedTableCount > 0) {
      violations.push(
        `FAIL [table-frame-contract] ${relPath} has ${unframedTableCount} table(s) outside TkTableFrame.`,
      );
    }

    const pseudoTables = pseudoTableClasses(content);
    if (pseudoTables.length > 0) {
      violations.push(
        `FAIL [table-semantic-contract] ${relPath} implements table UI with non-table markup (${pseudoTables.join(", ")}). Use native table elements inside TkTableFrame.`,
      );
    }

    const ariaTables = content.match(/<[^>]*\brole="table"[^>]*>/g) ?? [];
    const undocumentedAriaTables = ariaTables.filter(
      (tag) => !tag.includes('data-tk-table-exception="analytics-matrix"'),
    );
    if (undocumentedAriaTables.length > 0) {
      violations.push(
        `FAIL [table-semantic-contract] ${relPath} declares role="table" without the documented analytics-matrix exception. Use a native table inside TkTableFrame.`,
      );
    }

    if (relPath !== "components/design-system/Primitives.tsx") {
      const rawInteractiveRows = content.match(
        /<tr\b[^>]*(?:\btabIndex=|\bonClick=|\bonKeyDown=|\brole="button")/g,
      );
      if (rawInteractiveRows?.length) {
        violations.push(
          `FAIL [table-row-contract] ${relPath} hand-wires ${rawInteractiveRows.length} interactive table row(s). Use TkInteractiveTableRow.`,
        );
      }
    }

    rawSurfacePattern.lastIndex = 0;
    if (rawSurfacePattern.test(content)) {
      violations.push(`FAIL [panel-contract] ${relPath} uses a legacy card hook without TkPanel.`);
    }

    if (
      relPath !== "components/design-system/Primitives.tsx" &&
      relPath !== "components/design-system/WorkspaceTabs.tsx" &&
      content.includes('role="tablist"')
    ) {
      violations.push(
        `FAIL [tab-contract] ${relPath} declares custom tab-list markup. Use TkTabs.`,
      );
    }

    if (relPath !== "components/modals/Modal.tsx" && rawBackdropPattern.test(content)) {
      violations.push(
        `FAIL [modal-contract] ${relPath} declares a custom modal backdrop. Use Modal.`,
      );
    }

    if (relPath.startsWith("pages/") && /\bcreatePortal\s*\(/.test(content)) {
      violations.push(
        `FAIL [overlay-boundary] ${relPath} creates a portal. Use TkModal, TkTooltip, TkPopover, or TkMenu.`,
      );
    }

    const importsLowLevelModal = imports.some((imp) =>
      /(?:^|\/)components\/modals\/Modal\.js$|^\.\/Modal\.js$/.test(imp),
    );
    const lowLevelModalAllowed =
      relPath === "components/design-system/Overlays.tsx" ||
      relPath === "components/modals/Modal.test.tsx";
    if (importsLowLevelModal && !lowLevelModalAllowed) {
      violations.push(
        `FAIL [overlay-boundary] ${relPath} imports the low-level Modal. Use TkModal.`,
      );
    }

    // AuthModal is the frozen Desktop closeout sign-in (ADR-169): its agreement checkbox is styled by
    // AuthModal.css and the file goes when the Desktop closeout gate does.
    if (
      !relPath.startsWith("components/design-system/") &&
      !relPath.includes(".test.") &&
      relPath !== "components/modals/AuthModal.tsx"
    ) {
      const controls = nativeControls(content);
      if (controls.length > 0) {
        violations.push(
          `FAIL [native-control] ${relPath} renders browser-drawn control(s): ${controls.join(", ")}. Use the design-system part (TkChoiceSelect, TkTextArea, TkCheckbox, TkDisclosure, TkProgress, ...); a file input behind a styled button carries \`hidden\`.`,
        );
      }
    }

    if (!relPath.includes(".test.") && relPath !== "components/modals/AuthModal.tsx") {
      const titles = nativeTitles(content);
      if (titles.length > 0) {
        violations.push(
          `FAIL [native-title] ${relPath} puts a native title on ${titles.join(", ")}. The browser draws that bubble; use TkHoverTip (text), TkTooltip (a button) or the title prop of TkPrivate.`,
        );
      }
    }

    // A native <select> opens a list the operating system draws, which no stylesheet reaches, so
    // not even the Design System may wrap one: every choice from a list is TkChoiceSelect / Select.
    // (Outside the Design System the rule above already reports it.)
    if (
      relPath.startsWith("components/design-system/") &&
      !relPath.includes(".test.") &&
      jsxOpeningTags(content, "select").length > 0
    ) {
      violations.push(
        `FAIL [native-control] ${relPath} renders a native <select>, whose option list the operating system draws. Use TkChoiceSelect (searchable for a long list).`,
      );
    }

    if (/\b(?:toggle-switch|toggle-track|toggle-thumb|extras-toggle)\b/.test(content)) {
      violations.push(
        `FAIL [switch-contract] ${relPath} recreates switch markup. Use TkSwitch or TkSwitchControl.`,
      );
    }

    const forbiddenStateClasses = new Set([
      "error-alert",
      "warning-alert",
      "loading-state",
      "empty-state",
      "centered-muted",
      "modal-error-box",
      "modal-loading",
      "modal-empty-state",
    ]);
    for (const match of content.matchAll(/className="([^"]+)"/g)) {
      const legacyClasses = match[1].split(/\s+/).filter((name) => forbiddenStateClasses.has(name));
      if (legacyClasses.length > 0) {
        violations.push(
          `FAIL [state-contract] ${relPath} uses ${legacyClasses.join(", ")}. Use TkAlert, TkLoadingState, or TkEmptyState.`,
        );
      }
    }
  }
}

const designSystemCssPath = join(SRC_ROOT, "components", "design-system", "tk-v1.css");
if (existsSync(designSystemCssPath)) {
  const manifest = readFileSync(designSystemCssPath, "utf-8");
  const css = readCssGraph(designSystemCssPath);
  if (!isImportOnlyCssManifest(manifest)) {
    violations.push(
      "FAIL [css-ownership-contract] design-system/tk-v1.css must remain an import-only manifest.",
    );
  }
  const radiusValues = [...css.matchAll(/^\s*--tk-v1-radius-[\w-]+:\s*([^;]+);/gm)].map((match) =>
    match[1].trim(),
  );
  const expectedRadiusValues = ["2px", "4px", "6px", "8px", "12px", "999px"];
  if (JSON.stringify(radiusValues) !== JSON.stringify(expectedRadiusValues)) {
    violations.push(`FAIL [radius-contract] tk-v1.css radius scale is ${radiusValues.join(", ")}.`);
  }

  if (!/\.tk-v1-page\s*>\s*\*\s*\{[^}]*flex-shrink:\s*0;/s.test(css)) {
    violations.push(
      "FAIL [shell-layout-contract] TkPageFrame children may compress and overlap inside the scroll pane.",
    );
  }
  if (!/\.tk-v1-page\s*\{[^}]*flex:\s*1\s+0\s+auto;[^}]*min-height:\s*100%;/s.test(css)) {
    violations.push(
      "FAIL [shell-layout-contract] TkPageFrame must grow with long content so the shell bottom inset remains after the final section.",
    );
  }
  if (
    !/\.tk-v1-page\.tk-v1-page-workspace\s*\{[^}]*flex:\s*1;[^}]*min-height:\s*0;/s.test(css)
  ) {
    violations.push(
      "FAIL [shell-layout-contract] Workspace-mode TkPageFrame must stay viewport-bound for internal scrolling.",
    );
  }
  if (
    !/\[data-theme="dark"\]\s+\.main-content\s*\{[^}]*background-image:\s*var\(--tk-v1-canvas-optical\);/s.test(
      css,
    )
  ) {
    violations.push(
      "FAIL [shell-layout-contract] Dark mode can fall back to the legacy dotted canvas.",
    );
  }

  const lightMuted = css.match(/:root,[\s\S]*?--tk-v1-fg-muted:\s*(#[0-9a-f]{6});/i)?.[1];
  const darkMuted = css.match(
    /\[data-theme="dark"\][\s\S]*?--tk-v1-fg-muted:\s*(#[0-9a-f]{6});/i,
  )?.[1];
  if (!lightMuted || contrastRatio(lightMuted, "#f2f4f6") < 4.5) {
    violations.push(
      "FAIL [contrast-contract] Light muted text falls below the WCAG AA contrast floor.",
    );
  }
  if (!darkMuted || contrastRatio(darkMuted, "#171a1f") < 4.5) {
    violations.push(
      "FAIL [contrast-contract] Dark muted text falls below the WCAG AA contrast floor.",
    );
  }
}

const appStylesPath = join(SRC_ROOT, "styles.css");
if (existsSync(appStylesPath)) {
  const manifest = readFileSync(appStylesPath, "utf-8");
  const css = readCssGraph(appStylesPath);
  const lineCount = manifest.split("\n").length;
  if (lineCount > 64) {
    violations.push(
      `FAIL [css-ownership-contract] styles.css grew to ${lineCount} lines. It is an import manifest, not a stylesheet owner.`,
    );
  }
  if (!isImportOnlyCssManifest(manifest)) {
    violations.push(
      "FAIL [css-ownership-contract] styles.css must remain import-only; put declarations in their owning component or feature.",
    );
  }
  if (!/\.sidebar\s*\{[^}]*z-index:\s*var\(--tk-v1-z-shell/s.test(css)) {
    violations.push(
      "FAIL [shell-layout-contract] Sidebar must use the semantic shell layer below portal overlays.",
    );
  }
}

const layoutSourcePath = join(SRC_ROOT, "layout", "Layout.tsx");
if (existsSync(layoutSourcePath)) {
  const layoutSource = readFileSync(layoutSourcePath, "utf-8");
  if (!layoutSource.includes("<TkHierarchicalNav")) {
    violations.push(
      "FAIL [shell-layout-contract] Sidebar navigation must use the shared two-level navigation.",
    );
  }
  const appSource = readFileSync(join(SRC_ROOT, "App.tsx"), "utf-8");
  if (!layoutSource.includes("<PageErrorBoundary") && !appSource.includes("<PageErrorBoundary")) {
    violations.push(
      "FAIL [shell-layout-contract] A page render failure can erase the application shell.",
    );
  }
}

for (const filePath of walkFilesByExtension(SRC_ROOT, ".css")) {
  const content = readFileSync(filePath, "utf-8");
  const relPath = relative(SRC_ROOT, filePath).replace(/\\/g, "/");
  const lineCount = content.split("\n").length;
  if (lineCount > 4500) {
    violations.push(
      `FAIL [css-ownership-contract] ${relPath} has ${lineCount} lines. Split it by component or domain responsibility.`,
    );
  }
  const broadFocusBridge =
    /:is\(\s*input\s*,\s*select\s*,\s*textarea\s*,\s*summary\s*,\s*button\s*\)(?!:not\(\[class\*=["']tk-v1-["']\]\)):focus-visible/;
  if (broadFocusBridge.test(content)) {
    violations.push(
      `FAIL [control-boundary] ${relPath} has a broad focus bridge that can override tk-v1 controls. Exclude [class*="tk-v1-"].`,
    );
  }
  const navigationSelectorPattern = /(?:^|[-_.])(?:tabs?|nav|rail|strip)(?:[-_.\s:#]|$)/i;
  for (const match of content.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = match[1].trim();
    const declarations = match[2];
    if (!navigationSelectorPattern.test(selector)) continue;
    if (!/overflow-x:\s*(?:auto|scroll)\s*;/.test(declarations)) continue;
    if (/overflow-y:\s*(?:hidden|clip|auto|scroll)\s*;/.test(declarations)) continue;
    violations.push(
      `FAIL [scroll-axis-contract] ${relPath} lets horizontal navigation implicitly become a vertical scroller: ${selector}`,
    );
  }
  for (const match of content.matchAll(/border-radius:\s*(\d+)px/g)) {
    if (Number(match[1]) <= 8) continue;
    const line = content.slice(0, match.index).split("\n").length;
    violations.push(
      `FAIL [radius-contract] ${relPath}:${line} hard-codes a radius larger than 8px.`,
    );
  }
  // Rule 8: spacing-ownership — the design system owns header and body insets.
  // A page that hand-writes them is how the Ads page ended up with its section
  // titles flush against the card edge: the class had no padding of its own and
  // silently relied on a parent TkPanel that later passed padding="none".
  if (!relPath.startsWith("components/design-system/")) {
    // Blank comments but keep line numbers, so a "header" mentioned in prose
    // cannot be mistaken for a selector.
    const declarationSource = content.replace(/\/\*[\s\S]*?\*\//g, (block) =>
      block.replace(/[^\n]/g, " "),
    );
    for (const rule of declarationSource.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selectorList = rule[1].trim();
      if (!selectorList || selectorList.startsWith("@")) continue;
      const declarations = rule[2];
      const line = declarationSource.slice(0, rule.index).split("\n").length;

      for (const selector of selectorList
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)) {
        // Only the element the rule actually targets counts. A tk-v1 class used
        // as an ancestor scope, or a margin between siblings, is legitimate.
        const target =
          selector
            .split(/[\s>+~]+/)
            .filter(Boolean)
            .pop() ?? "";

        for (const declaration of declarations.matchAll(
          /(?:^|[\s;])(padding|margin)(?:-[\w-]+)?:\s*([^;]+)/g,
        )) {
          const [, property, value] = declaration;

          if (property === "padding" && OWNED_INSET_PRIMITIVES.test(target)) {
            violations.push(
              `FAIL [spacing-ownership] ${relPath}:${line} sets padding on ${target}. TkPageHeader/TkPanelHeader/TkModalHeader own their inset; do not restate it.`,
            );
          }

          if (!/-header\b/.test(target)) continue;
          if (/var\(--tk-v1-/.test(value)) continue;
          // Zero and negative values are hairline pulls, not spacing.
          const pixels = [...value.matchAll(/(-?\d*\.?\d+)px/g)].map((px) => Number(px[1]));
          if (pixels.some((px) => px > 0)) {
            violations.push(
              `FAIL [spacing-ownership] ${relPath}:${line} hard-codes header spacing on ${target} (${property}: ${value.trim()}). Use --tk-v1-space-* or a design-system header.`,
            );
          }
        }
      }
    }
  }
}

// Rule 22: feature-css-layout-only — a feature stylesheet may place things, not paint them.
//
// Principle: a visual pattern (colour, surface, border, radius, shadow, type, motion) belongs in
// the design system, where it has one definition, a contract, a test and a demo entry. A feature
// stylesheet that declares one is a page-local clone of a missing component. Add or extend the
// component (apps/panel/src/components/design-system/README.md, "Feature stylesheets are
// layout-only") and compose it; do not restyle in the feature.
//
// Scope: every .css under apps/panel/src EXCEPT
//   - components/design-system/   (the owner of visual contracts)
//   - styles/                      (global layers: foundation and the legacy-* bridges)
//   - theme-*.css                  (per-theme brand tokens, in src/ root)
//   - any file whose name contains "legacy" (case-insensitive): the compatibility bridges named
//     in styles/README.md ("files containing `Legacy`"), which are policy-frozen separately.
//
// Ratchet: existing violations are recorded per stylesheet in panel-feature-css-baseline.json.
// A stylesheet absent from the baseline must have zero. A count above the baseline fails; a count
// below it also fails, so the baseline always equals reality and a reduction cannot be silently
// spent later. `--update-css-baseline` lowers counts and drops deleted/clean files; it refuses to
// raise a count or add an entry (raising is a deliberate hand edit that review will see).
// `--css-report` prints the current per-file counts as JSON.
const LAYOUT_PROPERTY_ALLOW_LIST = [
  // box and flow
  /^display$/,
  /^box-sizing$/,
  /^float$/,
  /^clear$/,
  /^vertical-align$/,
  /^table-layout$/,
  // flex / grid / alignment
  /^flex(-[a-z]+)?$/,
  /^grid(-[a-z]+)*$/,
  /^(row-|column-)?gap$/,
  /^order$/,
  /^place-(items|content|self)$/,
  /^(align|justify)-(items|content|self)$/,
  /^columns?$/,
  /^column-(count|width)$/,
  // spacing
  /^margin(-[a-z]+)*$/,
  /^padding(-[a-z]+)*$/,
  /^scroll-(margin|padding)(-[a-z]+)*$/,
  // sizing
  /^(min-|max-)?(width|height|inline-size|block-size)$/,
  /^aspect-ratio$/,
  // position and stacking
  /^position$/,
  /^(top|right|bottom|left)$/,
  /^inset(-[a-z]+)*$/,
  /^z-index$/,
  // overflow
  /^overflow(-[a-z]+)*$/,
  /^overscroll-behavior(-[a-z]+)*$/,
  // container-query plumbing
  /^container(-type|-name)?$/,
];

// A custom property may carry a layout value only, so it cannot smuggle a colour, shadow, url or
// gradient past the property allow-list: after removing math functions and operators, every token
// must be a number (length, %, fr or unitless; no time units), `auto`, or a layout design token.
const LAYOUT_CUSTOM_PROPERTY_TOKEN =
  /^(?:-?\d*\.?\d+(?:px|rem|em|%|vh|vw|vi|vb|dvh|svh|lvh|ch|fr|cqw|cqh)?|auto|__layout-token__)$/;
const LAYOUT_TOKEN_VAR =
  /var\(--tk-v1-(?:space-\d+|control-[\w-]+|row-[\w-]+|shell-content-[\w-]+|page-gap)\)/g;

function isLayoutDeclaration(property, value) {
  if (property.startsWith("--")) {
    const stripped = value
      .replace(/!important/g, "")
      .replace(/\b(?:calc|min|max|clamp|minmax|repeat)\(/g, "( ")
      .replace(LAYOUT_TOKEN_VAR, " __layout-token__ ")
      .replace(/[(),*/+]|\s-\s/g, " ");
    const tokens = stripped.split(/\s+/).filter(Boolean);
    return tokens.length > 0 && tokens.every((token) => LAYOUT_CUSTOM_PROPERTY_TOKEN.test(token));
  }
  return LAYOUT_PROPERTY_ALLOW_LIST.some((pattern) => pattern.test(property));
}

const featureCssViolations = new Map();
for (const filePath of walkFilesByExtension(SRC_ROOT, ".css")) {
  const relPath = relative(SRC_ROOT, filePath).replace(/\\/g, "/");
  if (!isFeatureCssInScope(relPath)) continue;
  featureCssViolations.set(
    relPath,
    cssDeclarations(readFileSync(filePath, "utf-8")).filter(
      (declaration) => !isLayoutDeclaration(declaration.property, declaration.value),
    ),
  );
}

const baselineFiles = existsSync(CSS_BASELINE_PATH)
  ? (JSON.parse(readFileSync(CSS_BASELINE_PATH, "utf-8")).files ?? {})
  : {};

// Rules 27-30 (ADR-169, "The Panel's look lives only in the Design System"): the guards that keep
// page code from carrying its own look while the migration lowers the ratchets to zero.
//
//   feature-css-ds-selector  A stylesheet outside the design system may not name a Design System
//                            class (`.tk-v1-*`): re-skinning a part locally makes a second copy of
//                            the look. Counted per file in selector lines; ratchet.
//   legacy-bridge-css        A compatibility bridge (`styles/legacy-*.css`, any `*Legacy*.css`)
//                            declares nothing new: every declaration counts, ratchet; the files
//                            are deleted when they reach zero. (Rule 22 does not cover them.)
//   literal-colour           A hex, `rgb()` or `hsl()` colour in a stylesheet or a TS/TSX file
//                            outside the design system and the theme token files fails outright:
//                            a colour is a token (`var(--tk-v1-*)`) or a design-system part.
//   css-phase-map            Every file a ratchet tracks belongs to a migration phase or is frozen
//                            (`panel-css-phases.json`), so `--css-report` can print each phase's
//                            before / after.
//
// The ratchets live in panel-css-ratchet-baseline.json (same shape and semantics as the controls
// baseline). Raising a number or adding a file is also caught on push, against the merge base with
// origin/main: scripts/check-panel-css-ratchet.mjs, run by the pre-push hook.
const dsSelectorLines = new Map();
const bridgeDeclarations = new Map();
const literalColours = new Map();
for (const filePath of walkFilesByExtension(SRC_ROOT, ".css")) {
  const relPath = relative(SRC_ROOT, filePath).replace(/\\/g, "/");
  const source = readFileSync(filePath, "utf-8");
  if (isDesignSystemSelectorScope(relPath)) {
    const lines = designSystemSelectorLines(source);
    if (lines.length > 0) dsSelectorLines.set(relPath, lines);
  }
  if (isBridgeCss(relPath) && !relPath.startsWith("components/design-system/")) {
    bridgeDeclarations.set(relPath, cssDeclarations(source).length);
  }
  if (isLiteralColourScope(relPath)) {
    const hits = cssLiteralColours(source);
    if (hits.length > 0) literalColours.set(relPath, hits);
  }
}
for (const filePath of files) {
  const relPath = relative(SRC_ROOT, filePath).replace(/\\/g, "/");
  if (!isLiteralColourScope(relPath)) continue;
  const hits = tsLiteralColours(readFileSync(filePath, "utf-8"));
  if (hits.length > 0) literalColours.set(relPath, hits);
}

const RATCHET_RULES = {
  "feature-css-ds-selector": {
    counts: new Map([...dsSelectorLines].map(([relPath, lines]) => [relPath, lines.length])),
    unit: "selector line(s) naming a Design System class",
    advice:
      "Use the part as it is, or extend it in components/design-system/ (README 6, \"Feature stylesheets are layout-only\"); a page does not restyle `.tk-v1-*`.",
  },
  "legacy-bridge-css": {
    counts: new Map([...bridgeDeclarations].filter(([, count]) => count > 0)),
    unit: "declaration(s) in a legacy bridge",
    advice:
      "A bridge only shrinks: move the rule to the design system or delete it (styles/README.md, \"Legacy policy\").",
  },
};
const RATCHET_UPDATE_HINT =
  "Run `node scripts/check-panel-architecture.mjs --update-css-baseline` to record the reduction.";
const ratchetBaseline = existsSync(CSS_RATCHET_BASELINE_PATH)
  ? (JSON.parse(readFileSync(CSS_RATCHET_BASELINE_PATH, "utf-8")).rules ?? {})
  : {};
const phaseMap = existsSync(CSS_PHASES_PATH) ? JSON.parse(readFileSync(CSS_PHASES_PATH, "utf-8")) : null;

/** Per-file metrics used by the report and the start snapshot. */
function cssMetricsByFile() {
  const metrics = {};
  const touch = (relPath) => (metrics[relPath] ??= { visual: 0, dsSelectors: 0, bridge: 0 });
  for (const [relPath, list] of featureCssViolations) if (list.length > 0) touch(relPath).visual = list.length;
  for (const [relPath, lines] of dsSelectorLines) touch(relPath).dsSelectors = lines.length;
  for (const [relPath, count] of bridgeDeclarations) if (count > 0) touch(relPath).bridge = count;
  return Object.fromEntries(Object.entries(metrics).sort(([a], [b]) => a.localeCompare(b)));
}

if (REPORT_CSS) {
  const byFile = cssMetricsByFile();
  const colourTotal = [...literalColours.values()].reduce((sum, hits) => sum + hits.length, 0);
  const sumOf = (relPaths, metrics, key) =>
    relPaths.reduce((sum, relPath) => sum + (metrics[relPath]?.[key] ?? 0), 0);
  const phaseRows = [];
  const frozenFiles = (phaseMap?.frozen ?? []).map((entry) => entry.file);
  for (const [id, phase] of Object.entries(phaseMap?.phases ?? {})) {
    const start = phaseMap.start?.files ?? {};
    phaseRows.push({
      phase: id,
      title: phase.title,
      files: phase.files.length,
      filesOpen: phase.files.filter((f) => Object.values(byFile[f] ?? {}).some((n) => n > 0)).length,
      visual: [sumOf(phase.files, start, "visual"), sumOf(phase.files, byFile, "visual")],
      dsSelectors: [sumOf(phase.files, start, "dsSelectors"), sumOf(phase.files, byFile, "dsSelectors")],
      bridge: [sumOf(phase.files, start, "bridge"), sumOf(phase.files, byFile, "bridge")],
    });
  }
  const start = phaseMap?.start?.files ?? {};
  const frozen = {
    files: frozenFiles.length,
    visual: [sumOf(frozenFiles, start, "visual"), sumOf(frozenFiles, byFile, "visual")],
    dsSelectors: [sumOf(frozenFiles, start, "dsSelectors"), sumOf(frozenFiles, byFile, "dsSelectors")],
  };
  if (REPORT_JSON) {
    console.log(
      JSON.stringify(
        {
          inScope: featureCssViolations.size,
          files: Object.fromEntries(
            [...featureCssViolations].filter(([, list]) => list.length > 0).map(([f, l]) => [f, l.length]),
          ),
          byFile,
          literalColours: colourTotal,
          literalColourFiles: Object.fromEntries([...literalColours].map(([f, h]) => [f, h.length])),
          phases: phaseRows,
          frozen,
        },
        null,
        2,
      ),
    );
    process.exit(0);
  }
  const cell = ([before, after]) => `${String(before).padStart(5)} -> ${String(after).padStart(5)}`;
  console.log(`Panel CSS migration report (ADR-169), start snapshot ${phaseMap?.start?.at ?? "missing"}`);
  console.log("");
  console.log("phase  files open/total  visual decls        ds selectors        bridge decls");
  for (const row of phaseRows) {
    console.log(
      `${row.phase.padEnd(6)} ${`${row.filesOpen}/${row.files}`.padEnd(16)} ${cell(row.visual)}   ${cell(row.dsSelectors)}   ${cell(row.bridge)}  ${row.title}`,
    );
  }
  console.log(
    `frozen ${`${frozenFiles.filter((f) => byFile[f]).length}/${frozen.files}`.padEnd(16)} ${cell(frozen.visual)}   ${cell(frozen.dsSelectors)}   (Desktop-only, deleted with Desktop)`,
  );
  const startColours = phaseMap?.start?.literalColours ?? 0;
  console.log("");
  console.log(`literal colours (fail outright, no baseline): ${cell([startColours, colourTotal])}`);
  const totalOf = (key) => [
    Object.values(start).reduce((sum, m) => sum + (m[key] ?? 0), 0),
    Object.values(byFile).reduce((sum, m) => sum + (m[key] ?? 0), 0),
  ];
  console.log(
    `total  visual ${cell(totalOf("visual"))}   ds selectors ${cell(totalOf("dsSelectors"))}   bridge ${cell(totalOf("bridge"))}`,
  );
  process.exit(0);
}

if (UPDATE_CSS_BASELINE) {
  const next = {};
  const refused = [];
  for (const [relPath, list] of [...featureCssViolations].sort(([a], [b]) => a.localeCompare(b))) {
    if (list.length === 0) continue;
    const recorded = baselineFiles[relPath];
    if (recorded === undefined || list.length > recorded) {
      refused.push(
        `${relPath}: ${list.length} violation(s), baseline ${recorded ?? "none"} — remove the visual declarations instead`,
      );
    } else {
      next[relPath] = list.length;
    }
  }
  const nextRatchet = {};
  for (const [rule, { counts }] of Object.entries(RATCHET_RULES)) {
    nextRatchet[rule] = {};
    const recordedFiles = ratchetBaseline[rule] ?? {};
    for (const [relPath, n] of [...counts].sort(([a], [b]) => a.localeCompare(b))) {
      const recorded = recordedFiles[relPath];
      if (recorded === undefined || n > recorded) {
        refused.push(`[${rule}] ${relPath}: ${n}, baseline ${recorded ?? "none"} — remove the uses instead`);
      } else {
        nextRatchet[rule][relPath] = n;
      }
    }
  }
  if (refused.length > 0) {
    console.error(
      "Refusing to update the CSS baselines: they may only go down.\n  " + refused.join("\n  "),
    );
    process.exit(1);
  }
  writeFileSync(
    CSS_RATCHET_BASELINE_PATH,
    `${JSON.stringify(
      {
        $comment:
          "ADR-169 ratchets: feature-css-ds-selector (selector lines naming a `.tk-v1-*` class, per stylesheet) and legacy-bridge-css (declarations left in a compatibility bridge, per file). May only decrease; update with `node scripts/check-panel-architecture.mjs --update-css-baseline`. Raising a number or adding a file also fails on push (scripts/check-panel-css-ratchet.mjs).",
        rules: nextRatchet,
      },
      null,
      2,
    )}\n`,
  );
  writeFileSync(
    CSS_BASELINE_PATH,
    `${JSON.stringify(
      {
        $comment:
          "Rule feature-css-layout-only: visual declarations per feature stylesheet. May only decrease; update with `node scripts/check-panel-architecture.mjs --update-css-baseline`. Raising a number needs a deliberate manual edit.",
        files: next,
      },
      null,
      2,
    )}\n`,
  );
  console.log(`Feature CSS baseline updated (${Object.keys(next).length} stylesheets).`);
  process.exit(0);
}

const FEATURE_CSS_ADVICE =
  "Use or add a design-system component instead of styling it here (apps/panel/src/components/design-system/README.md, \"Feature stylesheets are layout-only\").";
const UPDATE_HINT =
  "Run `node scripts/check-panel-architecture.mjs --update-css-baseline` to record the reduction.";
for (const [relPath, list] of featureCssViolations) {
  const recorded = baselineFiles[relPath] ?? 0;
  if (list.length === recorded) continue;
  if (list.length > recorded) {
    const shown = list
      .slice(0, 3)
      .map((d) => `${d.line}: ${d.property}: ${d.value.length > 40 ? `${d.value.slice(0, 37)}...` : d.value}`)
      .join("; ");
    violations.push(
      `FAIL [feature-css-layout-only] ${relPath} has ${list.length} visual declaration(s)${recorded ? ` (baseline ${recorded})` : ""}, e.g. line ${shown}. ${FEATURE_CSS_ADVICE}`,
    );
  } else {
    violations.push(
      `FAIL [feature-css-layout-only] ${relPath} has ${list.length} visual declaration(s) but the baseline records ${recorded}. ${UPDATE_HINT}`,
    );
  }
}
for (const relPath of Object.keys(baselineFiles)) {
  if (featureCssViolations.has(relPath)) continue;
  violations.push(
    `FAIL [feature-css-layout-only] baseline lists ${relPath}, which no longer exists or is out of scope. ${UPDATE_HINT}`,
  );
}

for (const [rule, { counts, unit, advice }] of Object.entries(RATCHET_RULES)) {
  const recordedFiles = ratchetBaseline[rule] ?? {};
  for (const [relPath, n] of counts) {
    const recorded = recordedFiles[relPath] ?? 0;
    if (n > recorded) {
      violations.push(
        `FAIL [${rule}] ${relPath} has ${n} ${unit}${recorded ? ` (baseline ${recorded})` : ""}. ${advice}`,
      );
    } else if (n < recorded) {
      violations.push(
        `FAIL [${rule}] ${relPath} has ${n} ${unit} but the baseline records ${recorded}. ${RATCHET_UPDATE_HINT}`,
      );
    }
  }
  for (const relPath of Object.keys(recordedFiles)) {
    if (counts.has(relPath)) continue;
    violations.push(
      `FAIL [${rule}] baseline lists ${relPath}, which has none left or no longer exists. ${RATCHET_UPDATE_HINT}`,
    );
  }
}

for (const [relPath, hits] of literalColours) {
  const shown = hits
    .slice(0, 3)
    .map(({ line, text }) => `${line}: ${text.length > 48 ? `${text.slice(0, 45)}...` : text}`)
    .join("; ");
  violations.push(
    `FAIL [literal-colour] ${relPath} has ${hits.length} literal colour(s), e.g. line ${shown}. Use a Design System token (var(--tk-v1-*)) or a design-system part; a colour that has no token is added to components/design-system/styles/tokens.css first.`,
  );
}

if (phaseMap === null) {
  violations.push(
    `FAIL [css-phase-map] ${relative(ROOT, CSS_PHASES_PATH)} is missing: it assigns every tracked stylesheet to an ADR-169 phase.`,
  );
} else {
  const assigned = new Set([
    ...Object.values(phaseMap.phases ?? {}).flatMap((phase) => phase.files),
    ...(phaseMap.frozen ?? []).map((entry) => entry.file),
  ]);
  const tracked = new Set([
    ...Object.keys(baselineFiles),
    ...Object.values(ratchetBaseline).flatMap((recordedFiles) => Object.keys(recordedFiles)),
    ...[...featureCssViolations].filter(([, list]) => list.length > 0).map(([relPath]) => relPath),
  ]);
  for (const { counts } of Object.values(RATCHET_RULES)) for (const relPath of counts.keys()) tracked.add(relPath);
  for (const relPath of [...tracked].sort()) {
    if (!assigned.has(relPath)) {
      violations.push(
        `FAIL [css-phase-map] ${relPath} is tracked by a CSS ratchet but belongs to no phase in ${relative(ROOT, CSS_PHASES_PATH)}.`,
      );
    }
  }
}

// Rules 23-25: legacy control ratchets — one way to render a button, size a dialog and lay out its
// actions (README 6.1, 6.19, 6.24).
//
//   legacy-btn-class   a string in product code that carries a legacy `btn` / `btn-*` class token.
//                      Buttons are TkButton / TkIconButton; a group of choices is TkSegmented.
//   dialog-pixel-width a `maxWidth=` prop: a dialog takes `TkModal size` (sm 440, md 560, lg 760,
//                      xl 960, 2xl 1200), never a pixel width.
//   modal-actions-row  a `modal-actions` class (`tk-v1-modal-actions`, `*-modal-actions`): the action
//                      row of a dialog is TkModalFooter; an inline row elsewhere is TkCluster.
//
// Scope: .ts/.tsx under apps/panel/src except components/design-system/ (the owner of the
// contracts) and tests. Ratchet as in rule 22: the counts per file live in
// panel-legacy-controls-baseline.json; a file absent from a rule's map must have zero; a count
// above or below the recorded one fails, so the baseline always equals reality.
// `--update-controls-baseline` lowers counts and drops clean files and refuses to raise one;
// `--controls-report` prints the current counts as JSON.
const LEGACY_BTN_STRING = /(["'`])(?:(?!\1)[^\n\\]|\\.)*?\1/g;
const LEGACY_BTN_TOKEN = /(?:^|[\s"'`])btn(?:-[a-z]+)*(?=[\s"'`$]|$)/;
const CONTROL_RULES = {
  "legacy-btn-class": {
    count: (content) =>
      (content.match(LEGACY_BTN_STRING) ?? []).filter((literal) => LEGACY_BTN_TOKEN.test(literal))
        .length,
    advice: "Render it with TkButton / TkIconButton (a group of choices: TkSegmented).",
  },
  "dialog-pixel-width": {
    count: (content) => (content.match(/\bmaxWidth=[{"]/g) ?? []).length,
    advice: 'Give the dialog a width step: `size="sm" | "md" | "lg" | "xl" | "2xl"` (README 6.19).',
  },
  "modal-actions-row": {
    count: (content) =>
      (content.match(/(["'`])[^"'`\n]*(?<=[\s"'`-])modal-actions(?=[\s"'`])[^"'`\n]*\1/g) ?? [])
        .length,
    advice:
      "Use TkModalFooter (cancel, primary, actions, start) for a dialog's action row, TkCluster for an inline row.",
  },
};

function isControlScope(relPath) {
  return !relPath.startsWith("components/design-system/") && !/\.test\.tsx?$/.test(relPath);
}

const controlCounts = Object.fromEntries(Object.keys(CONTROL_RULES).map((rule) => [rule, {}]));
for (const filePath of files) {
  const relPath = relative(SRC_ROOT, filePath).replace(/\\/g, "/");
  if (!isControlScope(relPath)) continue;
  const content = readFileSync(filePath, "utf-8");
  for (const [rule, { count }] of Object.entries(CONTROL_RULES)) {
    const n = count(content);
    if (n > 0) controlCounts[rule][relPath] = n;
  }
}

const controlBaseline = existsSync(CONTROLS_BASELINE_PATH)
  ? (JSON.parse(readFileSync(CONTROLS_BASELINE_PATH, "utf-8")).rules ?? {})
  : {};

if (REPORT_CONTROLS) {
  console.log(JSON.stringify({ rules: controlCounts }, null, 2));
  process.exit(0);
}

if (UPDATE_CONTROLS_BASELINE) {
  const next = {};
  const refused = [];
  for (const rule of Object.keys(CONTROL_RULES)) {
    next[rule] = {};
    const recordedFiles = controlBaseline[rule] ?? {};
    for (const [relPath, n] of Object.entries(controlCounts[rule]).sort(([a], [b]) => a.localeCompare(b))) {
      const recorded = recordedFiles[relPath];
      if (recorded === undefined || n > recorded) {
        refused.push(`[${rule}] ${relPath}: ${n}, baseline ${recorded ?? "none"} — replace the uses instead`);
      } else {
        next[rule][relPath] = n;
      }
    }
  }
  if (refused.length > 0) {
    console.error(
      "Refusing to update the legacy controls baseline: it may only go down.\n  " + refused.join("\n  "),
    );
    process.exit(1);
  }
  writeFileSync(
    CONTROLS_BASELINE_PATH,
    `${JSON.stringify(
      {
        $comment:
          "Rules legacy-btn-class, dialog-pixel-width, modal-actions-row: remaining legacy uses per file. May only decrease; update with `node scripts/check-panel-architecture.mjs --update-controls-baseline`. Raising a number needs a deliberate manual edit.",
        rules: next,
      },
      null,
      2,
    )}\n`,
  );
  console.log("Legacy controls baseline updated.");
  process.exit(0);
}

const CONTROLS_UPDATE_HINT =
  "Run `node scripts/check-panel-architecture.mjs --update-controls-baseline` to record the reduction.";
for (const [rule, { advice }] of Object.entries(CONTROL_RULES)) {
  const recordedFiles = controlBaseline[rule] ?? {};
  for (const [relPath, n] of Object.entries(controlCounts[rule])) {
    const recorded = recordedFiles[relPath] ?? 0;
    if (n > recorded) {
      violations.push(
        `FAIL [${rule}] ${relPath} has ${n} use(s)${recorded ? ` (baseline ${recorded})` : ""}. ${advice}`,
      );
    } else if (n < recorded) {
      violations.push(`FAIL [${rule}] ${relPath} has ${n} use(s) but the baseline records ${recorded}. ${CONTROLS_UPDATE_HINT}`);
    }
  }
  for (const relPath of Object.keys(recordedFiles)) {
    if (controlCounts[rule][relPath] !== undefined) continue;
    violations.push(`FAIL [${rule}] baseline lists ${relPath}, which has no use left. ${CONTROLS_UPDATE_HINT}`);
  }
}

// Rule 6: route-registry-exists — routes.tsx must exist
const routesFile = join(SRC_ROOT, "routes.tsx");
if (!existsSync(routesFile)) {
  violations.push(`FAIL [route-registry-missing] apps/panel/src/routes.tsx does not exist.`);
}

// Rule 7: route-registry-used — App.tsx and Layout.tsx must import from routes
const checkRouteImports = [
  { rel: "App.tsx", label: "App.tsx" },
  { rel: "layout/Layout.tsx", label: "Layout.tsx" },
];
for (const { rel, label } of checkRouteImports) {
  const absPath = join(SRC_ROOT, rel);
  if (existsSync(absPath)) {
    const content = readFileSync(absPath, "utf-8");
    const imports = extractImports(content);
    const hasRoutesImport = imports.some((imp) => /routes/.test(imp));
    if (!hasRoutesImport) {
      violations.push(`FAIL [route-registry-unused] ${label} does not import from routes.tsx.`);
    }
  }
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

console.log("");

if (violations.length > 0) {
  console.log("Panel architecture check:\n");
  for (const v of violations) {
    console.log(`  ${v}`);
  }
  console.log("");
  console.log(
    `Result: FAIL — ${violations.length} violation${violations.length === 1 ? "" : "s"} found`,
  );
  process.exit(1);
} else {
  console.log(`\u2713 Panel architecture check passed (${fileCount} files scanned)`);
}
