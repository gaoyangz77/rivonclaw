import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { UNPAID_ORDER_SYSTEM_WORDING } from "./unpaid-system-wording.js";

/** The backend source the list is copied from; present in a full checkout (`server/` next to `apps/`). */
const BACKEND_SOURCE = resolve(
  __dirname,
  "../../../../../server/backend/src/ecommerce/service/cs/CsDeterministicMessages.ts",
);

/** Every double-quoted (possibly concatenated) string literal that follows `marker`. */
function stringsAfter(source: string, marker: RegExp): string[] {
  const found: string[] = [];
  for (const match of source.matchAll(marker)) {
    const parts = [...match[1]!.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((part) => JSON.parse(`"${part[1]}"`) as string);
    found.push(parts.join(""));
  }
  return found;
}

describe("the system wording of unpaid-order reminders", () => {
  it("holds a distinct text for each language", () => {
    expect(UNPAID_ORDER_SYSTEM_WORDING.size).toBeGreaterThan(30);
    for (const text of UNPAID_ORDER_SYSTEM_WORDING) expect(text).toContain("{{order_id}}");
  });

  it.skipIf(!existsSync(BACKEND_SOURCE))("equals the reminder and follow-up texts of the backend source", () => {
    const source = readFileSync(BACKEND_SOURCE, "utf8");
    const reminders = stringsAfter(source, /unpaidOrderReminder:\s*((?:"(?:[^"\\]|\\.)*"\s*\+?\s*)+),/g);
    const followUpBlock = source.slice(source.indexOf("const followUps"));
    const followUps = stringsAfter(
      followUpBlock.slice(0, followUpBlock.indexOf("};")),
      /^\s*(?:"[\w-]+"|\w+):\s*((?:"(?:[^"\\]|\\.)*"\s*)+),/gm,
    );
    expect(reminders.length).toBeGreaterThan(30);
    expect(new Set([...reminders, ...followUps].map((text) => text.trim()))).toEqual(
      new Set([...UNPAID_ORDER_SYSTEM_WORDING].map((text) => text.trim())),
    );
  });
});
