import { gql } from "@apollo/client/core";

/**
 * The agent portal's reads and its one write (ADR-153). All of them are agent-only on the backend.
 * `AgentCustomerRow` carries no `id`, so Apollo keeps it embedded rather than normalized: a page of
 * customers is replaced as a whole when it is read again.
 */

export const AGENT_CUSTOMER_ROW_FIELDS_FRAGMENT = gql`
  fragment AgentCustomerRowFields on AgentCustomerRow {
    customerUserId
    alias
    accountName
    maskedContact
    referredAt
    shopNames
    aiCustomerServiceOn
    aiAffiliateOn
    planId
    billingInterval
    planActive
    currentPeriodEnd
    lastPaidAmountMinor
    lastListAmountMinor
    lastPaymentCurrency
    commissionNet {
      currency
      amountMinor
    }
    progress
  }
`;

export const AGENT_COMMISSION_ENTRY_FIELDS_FRAGMENT = gql`
  fragment AgentCommissionEntryFields on AgentCommissionEntry {
    id
    customerUserId
    customerAlias
    customerAccountName
    paymentId
    kind
    currency
    baseAmountMinor
    listAmountMinor
    planId
    interval
    paidAt
    rateBps
    amountMinor
    createdAt
  }
`;

export const AGENT_CUSTOMERS_QUERY = gql`
  ${AGENT_CUSTOMER_ROW_FIELDS_FRAGMENT}
  query AgentCustomers($filter: AgentCustomersFilterInput, $page: AgentPageInput) {
    agentCustomers(filter: $filter, page: $page) {
      total
      items {
        ...AgentCustomerRowFields
      }
    }
  }
`;

export const AGENT_CUSTOMER_QUERY = gql`
  ${AGENT_CUSTOMER_ROW_FIELDS_FRAGMENT}
  ${AGENT_COMMISSION_ENTRY_FIELDS_FRAGMENT}
  query AgentCustomer($customerUserId: ID!) {
    agentCustomer(customerUserId: $customerUserId) {
      customer {
        ...AgentCustomerRowFields
      }
      currentRate {
        rateBps
      }
      payments {
        paymentId
        paidAt
        planId
        billingInterval
        listAmountMinor
        paidAmountMinor
        currency
        status
        commissions {
          ...AgentCommissionEntryFields
        }
      }
    }
  }
`;

export const AGENT_COMMISSIONS_QUERY = gql`
  ${AGENT_COMMISSION_ENTRY_FIELDS_FRAGMENT}
  query AgentCommissions($filter: AgentCommissionsFilterInput, $page: AgentPageInput) {
    agentCommissions(filter: $filter, page: $page) {
      total
      totals {
        currency
        earnedMinor
        reversedMinor
        netMinor
      }
      items {
        ...AgentCommissionEntryFields
      }
    }
  }
`;

export const AGENT_COMMISSION_SUMMARY_QUERY = gql`
  query AgentCommissionSummary {
    agentCommissionSummary {
      byCurrency {
        currency
        earnedMinor
        reversedMinor
        netMinor
      }
      counts {
        signedUp
        shopConnected
        aiOn
        paid
        endingWithin30Days
      }
    }
  }
`;

export const SET_AGENT_CUSTOMER_ALIAS_MUTATION = gql`
  ${AGENT_CUSTOMER_ROW_FIELDS_FRAGMENT}
  mutation SetAgentCustomerAlias($customerUserId: ID!, $alias: String!) {
    setAgentCustomerAlias(customerUserId: $customerUserId, alias: $alias) {
      ...AgentCustomerRowFields
    }
  }
`;
