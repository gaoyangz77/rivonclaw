import { gql } from "@apollo/client/core";

/**
 * The sidebar's to-do counts. Each document asks for one number and nothing else (the pages ask
 * for whole rows), and each is scoped by the Backend to what the viewer may see: the owner's shops,
 * or the staff member's own Affiliate work. Variables are `SIDEBAR_COUNT_INPUTS` in
 * `store/models/SidebarCountsModel.ts`.
 */

/** Conversations waiting for a person across every shop, whatever filters the inbox page has set. */
export const SIDEBAR_CS_ESCALATED_COUNT_QUERY = gql`
  query SidebarCustomerServiceEscalatedCount {
    ecommerceGetCustomerServiceInboxCounts {
      escalated
    }
  }
`;

export const SIDEBAR_AFTER_SALE_TO_REVIEW_COUNT_QUERY = gql`
  query SidebarAfterSaleToReviewCount($input: EcomAfterSaleRequestsInput!) {
    page: ecommerceAfterSaleRequests(input: $input) {
      totalCount
    }
  }
`;

export const SIDEBAR_BAD_REVIEW_PENDING_COUNT_QUERY = gql`
  query SidebarBadReviewPendingCount($input: EcomBadReviewsInput!) {
    page: ecommerceBadReviews(input: $input) {
      totalCount
    }
  }
`;

export const SIDEBAR_WORKBENCH_PENDING_CONVERSATION_COUNT_QUERY = gql`
  query SidebarWorkbenchPendingConversationCount(
    $input: AffiliateWorkbenchPendingConversationPageInput!
  ) {
    page: affiliateWorkbenchPendingConversationPage(input: $input) {
      totalCount
    }
  }
`;

export const SIDEBAR_WORKBENCH_OPEN_SAMPLE_COUNT_QUERY = gql`
  query SidebarWorkbenchOpenSampleCount($input: AffiliateWorkbenchSamplePageInput!) {
    page: affiliateWorkbenchSamplePage(input: $input) {
      openCount
    }
  }
`;

export const SIDEBAR_AGENT_WORKBENCH_OPEN_ESCALATION_COUNT_QUERY = gql`
  query SidebarAgentWorkbenchOpenEscalationCount($input: AffiliateEscalationPageInput!) {
    page: affiliateEscalationPage(input: $input) {
      totalCount
    }
  }
`;

/** Search Campaigns whose conditions look too strict, scoped like the Campaign list. */
export const SIDEBAR_AFFILIATE_CAMPAIGN_ATTENTION_COUNT_QUERY = gql`
  query SidebarAffiliateCampaignAttentionCount {
    affiliateCampaignAttentionCount
  }
`;
