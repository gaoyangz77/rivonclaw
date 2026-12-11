import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildSchema, NoUnusedFragmentsRule, specifiedRules, type DocumentNode, validate } from "graphql";
import { describe, expect, it } from "vitest";
import * as documents from "./backend-channels-queries.js";

function isDocumentNode(value: unknown): value is DocumentNode {
  return Boolean(value && typeof value === "object" && (value as { kind?: string }).kind === "Document");
}

describe("Backend channels GraphQL documents", () => {
  it("validate against the current Backend schema", () => {
    const schema = buildSchema(readFileSync(resolve(process.cwd(), "../../server/backend/schema.graphql"), "utf8"));
    const all = Object.entries(documents).filter((entry): entry is [string, DocumentNode] => isDocumentNode(entry[1]));
    expect(all.length).toBe(15);
    const failures: string[] = [];
    for (const [name, document] of all) {
      for (const error of validate(schema, document, specifiedRules.filter((rule) => rule !== NoUnusedFragmentsRule))) {
        failures.push(`${name}: ${error.message}`);
      }
    }
    expect(failures).toEqual([]);
  });
});
