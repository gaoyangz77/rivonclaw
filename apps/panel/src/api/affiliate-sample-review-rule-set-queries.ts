import { gql } from "@apollo/client/core";
import type { GQL } from "@rivonclaw/core";
import { getClient } from "./apollo-client.js";

/**
 * What the rule compiler understood from a shop's sample review text (ADR-143), read-only.
 *
 * A condition is a tree of at most 4 nodes deep (the rule's `when`, then children of children of
 * children), and GraphQL has no recursion, so the selection below spells the 4 levels out; the
 * schema documents the same limit on `AffiliateSampleReviewRuleNodeView`.
 */
const NODE_FIELDS = "kind field operator value currency emptyMatches label count";

export const AFFILIATE_SAMPLE_REVIEW_RULE_SET_QUERY = gql`
  query AffiliateSampleReviewRuleSet($shopId: ID!) {
    affiliateSampleReviewRuleSet(shopId: $shopId) {
      shopId
      status
      version
      upToDate
      compiledAt
      failedAt
      failureCode
      rules {
        id
        outcome
        providerRejectReason
        when {
          ${NODE_FIELDS}
          children {
            ${NODE_FIELDS}
            children {
              ${NODE_FIELDS}
              children {
                ${NODE_FIELDS}
              }
            }
          }
        }
      }
      unsupportedConstraints
      softDirections
      automaticExecution
    }
  }
`;

export type AffiliateSampleReviewRuleSet = GQL.AffiliateSampleReviewRuleSetView;

/**
 * Read the rule set of one shop. Not cached: the answer changes a minute after the text is saved,
 * and it is not an entity of the store.
 */
export async function fetchAffiliateSampleReviewRuleSet(shopId: string): Promise<AffiliateSampleReviewRuleSet> {
  const result = await getClient().query<{ affiliateSampleReviewRuleSet: AffiliateSampleReviewRuleSet }>({
    query: AFFILIATE_SAMPLE_REVIEW_RULE_SET_QUERY,
    variables: { shopId },
    fetchPolicy: "no-cache",
  });
  if (result.error) throw result.error;
  return result.data!.affiliateSampleReviewRuleSet;
}
