import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildSchema,
  NoUnusedFragmentsRule,
  specifiedRules,
  type DocumentNode,
  validate,
} from "graphql";
import { describe, expect, it } from "vitest";
import * as documents from "./partner-queries.js";

function isDocumentNode(value: unknown): value is DocumentNode {
  return Boolean(
    value && typeof value === "object" && (value as { kind?: string }).kind === "Document",
  );
}

describe("agent portal GraphQL documents", () => {
  it("validate against the current Backend schema", () => {
    const schema = buildSchema(
      readFileSync(resolve(process.cwd(), "../../server/backend/schema.graphql"), "utf8"),
    );
    const failures: string[] = [];
    let checked = 0;
    for (const [name, document] of Object.entries(documents)) {
      if (!isDocumentNode(document)) continue;
      checked += 1;
      for (const error of validate(
        schema,
        document,
        specifiedRules.filter((rule) => rule !== NoUnusedFragmentsRule),
      )) {
        failures.push(`${name}: ${error.message}`);
      }
    }
    // Two fragments, four queries, one mutation.
    expect(checked).toBe(7);
    expect(failures).toEqual([]);
  });
});
