#!/usr/bin/env node

/**
 * Panel CSS ratchet, checked against origin/main (ADR-169, guard 1).
 *
 * The Panel keeps three baselines whose numbers may only go down:
 *   scripts/panel-feature-css-baseline.json   visual declarations per feature stylesheet
 *   scripts/panel-css-ratchet-baseline.json   `.tk-v1-*` selector lines, legacy bridge declarations
 *   scripts/panel-legacy-controls-baseline.json  legacy button / dialog-width / modal-actions uses
 * `check-panel-architecture.mjs` already fails when a number differs from the code, but a
 * contributor can make code and baseline agree by editing the baseline up. This script closes
 * that: it compares each baseline at the pushed commit with the same file at the merge base with
 * origin/main and fails on
 *   - a number that is larger than at the merge base,
 *   - an entry (file) that did not exist at the merge base, unless git sees it as a rename of one
 *     that did (the old entry's number is then the reference),
 *   - a baseline file that was deleted.
 * A baseline file that did not exist at the merge base at all is the ratchet being introduced and
 * is accepted once.
 *
 * Run by the pre-push hook for every pushed commit:
 *   node scripts/check-panel-css-ratchet.mjs --head <sha> --fetch
 *
 * Flags: --head <ref> (default HEAD), --base <ref> (default: merge base of head and origin/main),
 * --fetch (refresh origin/main first; a failed fetch is reported and the local ref is used),
 * --repo <dir> (default: the repository this script lives in).
 * Exit 0 = pass, 1 = a number went up or an entry was added, 2 = could not compare.
 */

import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const BASELINES = [
  "scripts/panel-feature-css-baseline.json",
  "scripts/panel-css-ratchet-baseline.json",
  "scripts/panel-legacy-controls-baseline.json",
];
const SRC_PREFIX = "apps/panel/src/";

const flag = (name) => {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
};
const repo = resolve(flag("--repo") ?? resolve(import.meta.dirname, ".."));
const headRef = flag("--head") ?? "HEAD";

function git(...args) {
  return execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

function fail(message) {
  console.error(`check-panel-css-ratchet: ${message}`);
  process.exit(2);
}

if (process.argv.includes("--fetch")) {
  try {
    git("fetch", "--quiet", "origin", "main");
  } catch (error) {
    console.warn(
      `check-panel-css-ratchet: WARNING could not fetch origin/main (${String(error.stderr ?? error.message).trim()}); comparing with the local origin/main.`,
    );
  }
}

let baseSha;
try {
  baseSha = (flag("--base") ? git("rev-parse", flag("--base")) : git("merge-base", headRef, "origin/main")).trim();
} catch (error) {
  fail(
    `cannot find the merge base of ${headRef} and origin/main (${String(error.stderr ?? error.message).trim()}). Fetch origin/main, or pass --base <ref>.`,
  );
}
const headSha = git("rev-parse", headRef).trim();

/** The baseline JSON at a commit, or null when the file does not exist there. */
function readAt(sha, path) {
  try {
    return JSON.parse(git("show", `${sha}:${path}`));
  } catch (error) {
    if (/exists on disk, but not in|does not exist in|path .* does not exist/i.test(String(error.stderr))) {
      return null;
    }
    throw error;
  }
}

/** Every numeric leaf as { path: [...keys], value }; the last key is the stylesheet / source file. */
function leaves(node, trail = [], out = []) {
  if (typeof node === "number") {
    out.push({ trail, value: node });
  } else if (node && typeof node === "object") {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$")) continue;
      leaves(child, [...trail, key], out);
    }
  }
  return out;
}

const lookup = (node, trail) => trail.reduce((current, key) => current?.[key], node);

// New path -> old path for files git sees as renamed between the merge base and the pushed commit.
const renamedFrom = new Map();
for (const line of git("diff", "-M", "--name-status", baseSha, headSha).split("\n")) {
  const [status, from, to] = line.split("\t");
  if (status?.startsWith("R") && from?.startsWith(SRC_PREFIX) && to?.startsWith(SRC_PREFIX)) {
    renamedFrom.set(to.slice(SRC_PREFIX.length), from.slice(SRC_PREFIX.length));
  }
}

const problems = [];
for (const path of BASELINES) {
  const head = readAt(headSha, path);
  const base = readAt(baseSha, path);
  if (base === null) continue; // introduced by this change
  if (head === null) {
    problems.push(`${path} was deleted. A ratchet baseline is not removed.`);
    continue;
  }
  for (const { trail, value } of leaves(head)) {
    const file = trail[trail.length - 1];
    let before = lookup(base, trail);
    let renamedNote = "";
    if (before === undefined && renamedFrom.has(file)) {
      const oldFile = renamedFrom.get(file);
      before = lookup(base, [...trail.slice(0, -1), oldFile]);
      renamedNote = ` (renamed from ${oldFile})`;
    }
    const where = `${path} ${trail.join(" > ")}`;
    if (before === undefined) {
      problems.push(`${where}: new entry (${value}). A new file may not start with a violation, so a ratchet gains no entries.`);
    } else if (value > before) {
      problems.push(`${where}: raised ${before} -> ${value}${renamedNote}. A ratchet number only goes down.`);
    }
  }
}

if (problems.length > 0) {
  console.error(
    `Panel CSS ratchet FAILED against merge base ${baseSha.slice(0, 10)} (pushed ${headSha.slice(0, 10)}):\n` +
      problems.map((problem) => `  - ${problem}`).join("\n") +
      "\n\nRemove the violations instead of raising the baseline (ADR-169; apps/panel/src/styles/README.md).",
  );
  process.exit(1);
}
console.log(`Panel CSS ratchet ok (merge base ${baseSha.slice(0, 10)}, pushed ${headSha.slice(0, 10)}).`);
