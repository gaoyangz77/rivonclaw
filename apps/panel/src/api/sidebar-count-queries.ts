import { gql } from "@apollo/client/core";

/**
 * The sidebar's to-do counts, read once per page load in one request. Each count is a nullable
 * field the Backend computes, authorizes and fails on its own (`sidebarCounts`), and each is
 * selected only when its variable (named like the count key) is true, so the viewer is asked only
 * for the counts of the routes their sidebar shows. Variables are built in
 * `store/models/SidebarCountsModel.ts`.
 */
export const SIDEBAR_COUNTS_QUERY = gql`
  query SidebarCounts(
    $csConversations: Boolean!
    $afterSales: Boolean!
    $badReviews: Boolean!
    $affiliateWorkbenchSamples: Boolean!
    $affiliateWorkbenchMessages: Boolean!
    $affiliateWorkbenchEscalations: Boolean!
    $affiliateCampaignAttention: Boolean!
  ) {
    sidebarCounts {
      csConversations @include(if: $csConversations)
      afterSales @include(if: $afterSales)
      badReviews @include(if: $badReviews)
      affiliateWorkbenchSamples @include(if: $affiliateWorkbenchSamples)
      affiliateWorkbenchMessages @include(if: $affiliateWorkbenchMessages)
      affiliateWorkbenchEscalations @include(if: $affiliateWorkbenchEscalations)
      affiliateCampaignAttention @include(if: $affiliateCampaignAttention)
    }
  }
`;
