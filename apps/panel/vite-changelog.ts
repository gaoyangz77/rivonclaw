import { readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import type { Plugin } from "vite";
import { GQL } from "@rivonclaw/core";
import { SUPPORTED_LANGUAGE_CODES } from "./src/i18n/meta.js";

/**
 * The Panel's changelog entries (ADR-182).
 *
 * A change a seller can notice only once the Panel ships adds one file, `changelog/<id>.json`, in the
 * commit that makes the change. `vite build --mode web` merges them into `panel-changelog.json` next
 * to the build (as it writes `panel-release.json`), and `server/scripts/deploy-panel-static.sh` pipes
 * that file into the backend's `publish-changelog.js` after the release is live.
 *
 * The rules below are the backend parser's (`server/backend/src/changelog/ChangelogEntryFile.ts`):
 * the build fails on a file the backend would refuse, so a bad entry is caught before the deploy
 * that would otherwise fail after the release is already live.
 */

/** `YYYY-MM-DD-<slug>`: the file name without `.json`, and the entry's id everywhere. */
export const CHANGELOG_ENTRY_ID = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The longest title, in characters, after trimming. */
export const MAX_CHANGELOG_TITLE_LENGTH = 80;

const KINDS: readonly string[] = Object.values(GQL.ChangelogEntryKind);
const AREAS: readonly string[] = Object.values(GQL.ChangelogArea);
const ACCOUNT_ID = /^[0-9a-f]{24}$/;
const RELEASED_ON = /^\d{4}-\d{2}-\d{2}$/;
const ENTRY_KEYS = ["kind", "area", "text", "reportedByAccountIds", "releasedOn"] as const;

export interface PanelChangelogEntry {
  id: string;
  kind: string;
  area: string;
  text: Record<string, { title: string; body: string }>;
  reportedByAccountIds?: string[];
  releasedOn?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unknownKeys(value: Record<string, unknown>, allowed: readonly string[]): string[] {
  return Object.keys(value).filter((key) => !allowed.includes(key));
}

/** The problems of one entry file's content, empty when it is valid. */
export function changelogEntryProblems(id: string, raw: unknown): string[] {
  const problems: string[] = [];
  if (!CHANGELOG_ENTRY_ID.test(id)) {
    problems.push(`id: ${JSON.stringify(id)} is not YYYY-MM-DD-<slug>`);
  }
  if (!isRecord(raw)) return [...problems, "<root>: expected an object"];
  for (const key of unknownKeys(raw, ENTRY_KEYS)) problems.push(`${key}: unknown key`);

  if (typeof raw.kind !== "string" || !KINDS.includes(raw.kind)) {
    problems.push(`kind: expected one of ${KINDS.join(", ")}`);
  }
  if (typeof raw.area !== "string" || !AREAS.includes(raw.area)) {
    problems.push(`area: expected one of ${AREAS.join(", ")}`);
  }

  if (!isRecord(raw.text)) {
    problems.push("text: expected an object with every locale");
  } else {
    for (const key of unknownKeys(raw.text, SUPPORTED_LANGUAGE_CODES)) {
      problems.push(`text.${key}: unknown locale`);
    }
    for (const locale of SUPPORTED_LANGUAGE_CODES) {
      const entry = raw.text[locale];
      if (!isRecord(entry)) {
        problems.push(`text.${locale}: missing`);
        continue;
      }
      for (const key of unknownKeys(entry, ["title", "body"])) {
        problems.push(`text.${locale}.${key}: unknown key`);
      }
      const title = typeof entry.title === "string" ? entry.title.trim() : "";
      if (!title) problems.push(`text.${locale}.title: expected a non-empty string`);
      else if (title.length > MAX_CHANGELOG_TITLE_LENGTH) {
        problems.push(`text.${locale}.title: longer than ${MAX_CHANGELOG_TITLE_LENGTH} characters`);
      }
      if (typeof entry.body !== "string" || !entry.body.trim()) {
        problems.push(`text.${locale}.body: expected a non-empty string`);
      }
    }
  }

  if (raw.reportedByAccountIds !== undefined) {
    const ids = raw.reportedByAccountIds;
    if (!Array.isArray(ids) || !ids.every((value) => typeof value === "string" && ACCOUNT_ID.test(value))) {
      problems.push("reportedByAccountIds: expected an array of 24-character lowercase hex ids");
    }
  }
  if (raw.releasedOn !== undefined) {
    const day = raw.releasedOn;
    const real =
      typeof day === "string" &&
      RELEASED_ON.test(day) &&
      new Date(`${day}T00:00:00.000Z`).toISOString().startsWith(day);
    if (!real) problems.push("releasedOn: expected a calendar date YYYY-MM-DD");
  }
  return problems;
}

/** Throws, naming the entry, when its content is invalid; otherwise returns it with its id. */
export function parseChangelogEntry(id: string, raw: unknown): PanelChangelogEntry {
  const problems = changelogEntryProblems(id, raw);
  if (problems.length > 0) {
    throw new Error(`Invalid changelog entry ${id}: ${problems.join("; ")}`);
  }
  return { id, ...(raw as Omit<PanelChangelogEntry, "id">) };
}

/** Every `<id>.json` in the directory, validated, in id order. Other files (`.gitkeep`) are ignored. */
export function readChangelogEntries(directory: string): PanelChangelogEntry[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => {
      const id = basename(file, ".json");
      return parseChangelogEntry(id, JSON.parse(readFileSync(resolve(directory, file), "utf8")));
    });
}

/** Writes `panel-changelog.json` (`{"entries": [...]}`) next to the web build, for the release script. */
export function panelChangelogFile(directory: string): Plugin {
  return {
    name: "panel-changelog-file",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "panel-changelog.json",
        source: `${JSON.stringify({ entries: readChangelogEntries(directory) })}\n`,
      });
    },
  };
}
