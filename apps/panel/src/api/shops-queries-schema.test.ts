import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildSchema,
  graphql,
  print,
  NoUnusedFragmentsRule,
  parse,
  specifiedRules,
  type DocumentNode,
  validate,
} from "graphql";
import { describe, expect, it } from "vitest";
import * as documents from "./shops-queries.js";
import * as knowledgeDocuments from "./product-knowledge-queries.js";
import * as afterSaleDocuments from "./after-sale-queries.js";
import * as shopSettingDocuments from "./shop-setting-defaults-queries.js";
import * as copilotPlanDocuments from "./copilot-plan-queries.js";
import * as sampleReviewRuleSetDocuments from "./affiliate-sample-review-rule-set-queries.js";
import * as toolCatalogDocuments from "./tool-catalog-queries.js";
import * as accountMemberDocuments from "./account-members-queries.js";
import * as changelogDocuments from "./changelog-queries.js";
import { INIT_ME_QUERY, INIT_SHOPS_QUERY, ME_FIELDS } from "@rivonclaw/core";

function isDocumentNode(value: unknown): value is DocumentNode {
  return Boolean(
    value && typeof value === "object" && (value as { kind?: string }).kind === "Document",
  );
}

describe("Panel shop GraphQL documents", () => {
  it("exposes a keyword-only user search without caller-controlled user/shop scope", () => {
    const schema = buildSchema(
      readFileSync(resolve(process.cwd(), "../../server/backend/schema.graphql"), "utf8"),
    );
    const field = schema.getQueryType()!.getFields().searchProductsForUser;
    expect(field.args.map((arg) => [arg.name, String(arg.type)])).toEqual([
      ["keywordOrId", "String!"],
    ]);
    expect(String(field.type)).toBe("UserProductSearchResult!");
  });
  it("delivers the top-level rejection code to the manual-send retry policy", async () => {
    const schema = buildSchema(
      readFileSync(resolve(process.cwd(), "../../server/backend/schema.graphql"), "utf8"),
    );
    const result = await graphql({
      schema,
      source: print(documents.SEND_AFFILIATE_CREATOR_MESSAGE_MUTATION),
      variableValues: { input: {
        shopId: "shop", creatorRelationshipId: "relationship", idempotencyKey: "human-ui:test",
        parts: [{ kind: "TEXT", text: "Hello" }],
      } },
      rootValue: { sendAffiliateCreatorMessage: () => ({
        delivery: {
          id: "delivery", preferredChannel: "PLATFORM_CHAT", actualChannel: "PLATFORM_CHAT",
          channelSelectionSource: "RELATIONSHIP_DEFAULT", status: "FAILED", parts: [],
          errorCode: "TikTokApiError", errorMessage: "TikTok rejected the message", createdAt: "2026-10-17T00:00:00Z",
        },
        affiliateCollaboration: null,
      }) },
    });
    expect(result.errors).toBeUndefined();
    expect(result.data?.sendAffiliateCreatorMessage).toMatchObject({
      delivery: { status: "FAILED", errorCode: "TikTokApiError" },
    });
  });
  it("validate against the current Backend schema", () => {
    const schema = buildSchema(
      readFileSync(resolve(process.cwd(), "../../server/backend/schema.graphql"), "utf8"),
    );
    const failures: string[] = [];

    for (const [name, document] of Object.entries({ ...documents, ...knowledgeDocuments, ...afterSaleDocuments, ...shopSettingDocuments, ...copilotPlanDocuments, ...sampleReviewRuleSetDocuments, ...toolCatalogDocuments, ...accountMemberDocuments, ...changelogDocuments,
      // The web host's startup shop list, which pages open on instead of reading their own.
      INIT_SHOPS_QUERY: parse(INIT_SHOPS_QUERY),
      // The account the web host takes from the session refresh, and the query it falls back to.
      INIT_ME_QUERY: parse(INIT_ME_QUERY),
      WEB_REFRESH: parse(`mutation WebRefresh { webRefresh { accessToken user {${ME_FIELDS}} } }`) })) {
      if (!isDocumentNode(document)) continue;
      for (const error of validate(
        schema,
        document,
        specifiedRules.filter((rule) => rule !== NoUnusedFragmentsRule),
      )) {
        failures.push(`${name}: ${error.message}`);
      }
    }

    expect(failures).toEqual([]);
  });
});
