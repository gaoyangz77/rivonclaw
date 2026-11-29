import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildSchema, parse, specifiedRules, validate, type DocumentNode } from "graphql";
import { describe, expect, it } from "vitest";
import * as documents from "./scheduled-tasks-queries.js";

function isDocumentNode(value: unknown): value is DocumentNode {
  return Boolean(value && typeof value === "object" && (value as { kind?: string }).kind === "Document");
}

describe("Scheduled tasks GraphQL documents", () => {
  it("validate against the current Backend schema", () => {
    const schema = buildSchema(readFileSync(resolve(process.cwd(), "../../server/backend/schema.graphql"), "utf8"));
    const all: Record<string, DocumentNode> = {};
    for (const [name, document] of Object.entries(documents)) if (isDocumentNode(document)) all[name] = document;
    expect(Object.keys(all)).toHaveLength(8);

    const failures: string[] = [];
    for (const [name, document] of Object.entries(all)) {
      for (const error of validate(schema, document, specifiedRules)) failures.push(`${name}: ${error.message}`);
    }
    expect(failures).toEqual([]);
  });

  it("uses every query and mutation the page needs", () => {
    const fields = Object.values(documents)
      .filter(isDocumentNode)
      .flatMap((document) => parse(document.loc!.source.body).definitions)
      .flatMap((definition) => (definition.kind === "OperationDefinition" ? definition.selectionSet.selections : []))
      .map((selection) => (selection.kind === "Field" ? selection.name.value : ""));
    expect(fields.sort()).toEqual([
      "createScheduledTask",
      "deleteScheduledTask",
      "runScheduledTaskNow",
      "scheduledTaskLimits",
      "scheduledTaskRuns",
      "scheduledTasks",
      "setScheduledTaskEnabled",
      "updateScheduledTask",
    ]);
  });
});
