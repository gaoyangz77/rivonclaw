import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildSchema,
  NoUnusedFragmentsRule,
  parse,
  specifiedRules,
  type DocumentNode,
  validate,
} from "graphql";
import { describe, expect, it } from "vitest";
import * as documents from "./agent-chat-queries.js";
import { AGENT_CHAT_EVENTS_SUBSCRIPTION } from "../host/web/web-subscriptions.js";
import { VIEWER_AGENT_FEATURES_QUERY } from "../host/web/web-agent-features.js";

function isDocumentNode(value: unknown): value is DocumentNode {
  return Boolean(value && typeof value === "object" && (value as { kind?: string }).kind === "Document");
}

describe("Backend chat GraphQL documents", () => {
  it("validate against the current Backend schema", () => {
    const schema = buildSchema(
      readFileSync(resolve(process.cwd(), "../../server/backend/schema.graphql"), "utf8"),
    );
    const all: Record<string, DocumentNode> = {
      AGENT_CHAT_EVENTS_SUBSCRIPTION: parse(AGENT_CHAT_EVENTS_SUBSCRIPTION),
      VIEWER_AGENT_FEATURES_QUERY: parse(VIEWER_AGENT_FEATURES_QUERY),
    };
    for (const [name, document] of Object.entries(documents)) if (isDocumentNode(document)) all[name] = document;
    expect(Object.keys(all).length).toBeGreaterThan(10);

    const failures: string[] = [];
    for (const [name, document] of Object.entries(all)) {
      for (const error of validate(schema, document, specifiedRules.filter((rule) => rule !== NoUnusedFragmentsRule))) {
        failures.push(`${name}: ${error.message}`);
      }
    }
    expect(failures).toEqual([]);
  });
});
