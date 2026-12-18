import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MAX_CHANGELOG_TITLE_LENGTH,
  changelogEntryProblems,
  parseChangelogEntry,
  readChangelogEntries,
} from "../vite-changelog.js";
import { SUPPORTED_LANGUAGE_CODES } from "../src/i18n/meta.js";

function validEntry(): Record<string, unknown> {
  return {
    kind: "FEATURE",
    area: "AFFILIATE",
    text: Object.fromEntries(
      SUPPORTED_LANGUAGE_CODES.map((code) => [code, { title: `Title ${code}`, body: `Body ${code}.` }]),
    ),
  };
}

const ID = "2026-12-18-example";

describe("Panel changelog entry files (ADR-182)", () => {
  it("accepts a complete entry, with or without the optional keys", () => {
    expect(changelogEntryProblems(ID, validEntry())).toEqual([]);
    expect(
      changelogEntryProblems(ID, {
        ...validEntry(),
        reportedByAccountIds: ["0123456789abcdef01234567"],
        releasedOn: "2026-12-12",
      }),
    ).toEqual([]);
  });

  it("returns the entry with its id", () => {
    expect(parseChangelogEntry(ID, validEntry())).toMatchObject({ id: ID, kind: "FEATURE", area: "AFFILIATE" });
  });

  it("rejects an id that is not YYYY-MM-DD-slug", () => {
    for (const id of ["example", "2026-12-18", "2026-12-18-Example", "2026-12-18-a_b", "2026-12-18--a"]) {
      expect(changelogEntryProblems(id, validEntry()).join()).toContain("id:");
    }
  });

  it("rejects unknown keys, kinds and areas", () => {
    expect(changelogEntryProblems(ID, { ...validEntry(), extra: 1 })).toContain("extra: unknown key");
    expect(changelogEntryProblems(ID, { ...validEntry(), kind: "BUG" }).join()).toContain("kind:");
    expect(changelogEntryProblems(ID, { ...validEntry(), area: "BILLING" }).join()).toContain("area:");
    expect(changelogEntryProblems(ID, [])).toEqual(["<root>: expected an object"]);
  });

  it("requires every locale, with a title and a body and nothing else", () => {
    const missing = validEntry();
    delete (missing.text as Record<string, unknown>).th;
    expect(changelogEntryProblems(ID, missing)).toContain("text.th: missing");

    const extraLocale = validEntry();
    (extraLocale.text as Record<string, unknown>).pt = { title: "t", body: "b" };
    expect(changelogEntryProblems(ID, extraLocale)).toContain("text.pt: unknown locale");

    const badTexts = validEntry();
    (badTexts.text as Record<string, unknown>).en = { title: "  ", body: "", note: "x" };
    expect(changelogEntryProblems(ID, badTexts)).toEqual([
      "text.en.note: unknown key",
      "text.en.title: expected a non-empty string",
      "text.en.body: expected a non-empty string",
    ]);
  });

  it("limits a title to 80 characters after trimming", () => {
    const entry = validEntry();
    (entry.text as Record<string, unknown>).zh = { title: "x".repeat(MAX_CHANGELOG_TITLE_LENGTH + 1), body: "b" };
    expect(changelogEntryProblems(ID, entry)).toEqual([
      `text.zh.title: longer than ${MAX_CHANGELOG_TITLE_LENGTH} characters`,
    ]);
    (entry.text as Record<string, unknown>).zh = { title: ` ${"x".repeat(MAX_CHANGELOG_TITLE_LENGTH)} `, body: "b" };
    expect(changelogEntryProblems(ID, entry)).toEqual([]);
  });

  it("checks reporter ids and the release day", () => {
    expect(changelogEntryProblems(ID, { ...validEntry(), reportedByAccountIds: ["ABC"] }).join()).toContain(
      "reportedByAccountIds:",
    );
    expect(changelogEntryProblems(ID, { ...validEntry(), releasedOn: "2026-02-30" }).join()).toContain("releasedOn:");
    expect(changelogEntryProblems(ID, { ...validEntry(), releasedOn: "12/12/2026" }).join()).toContain("releasedOn:");
  });

  it("throws naming the entry when a file is invalid", () => {
    expect(() => parseChangelogEntry(ID, { ...validEntry(), kind: "BUG" })).toThrow(
      /^Invalid changelog entry 2026-12-18-example: kind:/,
    );
  });

  it("reads the json files of a directory in id order and ignores other files", () => {
    const directory = mkdtempSync(join(tmpdir(), "panel-changelog-"));
    writeFileSync(join(directory, ".gitkeep"), "");
    writeFileSync(join(directory, "2026-12-19-b.json"), JSON.stringify(validEntry()));
    writeFileSync(join(directory, "2026-12-18-a.json"), JSON.stringify({ ...validEntry(), releasedOn: "2026-12-12" }));
    const entries = readChangelogEntries(directory);
    expect(entries.map((entry) => entry.id)).toEqual(["2026-12-18-a", "2026-12-19-b"]);
    expect(entries[0]).toMatchObject({ releasedOn: "2026-12-12" });
  });

  it("fails on an invalid file in the directory", () => {
    const directory = mkdtempSync(join(tmpdir(), "panel-changelog-"));
    writeFileSync(join(directory, "2026-12-18-bad.json"), JSON.stringify({ kind: "FEATURE" }));
    expect(() => readChangelogEntries(directory)).toThrow(/Invalid changelog entry 2026-12-18-bad/);
  });

  it("accepts every file committed in apps/panel/changelog", () => {
    expect(() => readChangelogEntries(resolve(__dirname, "../changelog"))).not.toThrow();
  });
});
