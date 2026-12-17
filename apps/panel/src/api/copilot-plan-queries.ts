import { gql } from "@apollo/client/core";

/**
 * Copilot credit plans (ADR-136). Plain operations answered for the signed-in account; the Panel
 * store writes every result itself (`CopilotPlanModel`), so neither host's ingestion is involved.
 */

const COPILOT_PLAN_STATUS_FIELDS = gql`
  fragment CopilotPlanStatusFields on CopilotPlanStatus {
    enabled
    plan {
      planId
      featureGroup
      features
      monthlyCredits
      subAccountLimit
      billingInterval
      validUntil
      provider
    }
    credits {
      periodStart
      periodEnd
      allowanceCredits
      usedCredits
      remainingCredits
      usageByCategory {
        category
        credits
        count
      }
    }
    subAccounts {
      active
      limit
    }
    coupon {
      percentOfList
      validUntil
      planIds
    }
    pausedFeatures
    lapsedPlanId
  }
`;

export const COPILOT_PLAN_STATUS_QUERY = gql`
  ${COPILOT_PLAN_STATUS_FIELDS}
  query CopilotPlanStatus {
    copilotPlanStatus {
      ...CopilotPlanStatusFields
    }
  }
`;

export const COPILOT_PLAN_CATALOG_QUERY = gql`
  query CopilotPlanCatalog {
    copilotPlanCatalog {
      planId
      featureGroup
      features
      monthlyCredits
      subAccountLimit
      prices {
        currency
        monthlyPriceMinor
        annualPriceMinor
      }
    }
  }
`;

export const COPILOT_PLAN_QUOTE_QUERY = gql`
  query CopilotPlanQuote(
    $planId: BillingPlanId!
    $interval: BillingInterval!
    $currency: Currency!
    $couponCode: String
  ) {
    copilotPlanQuote(
      planId: $planId
      interval: $interval
      currency: $currency
      couponCode: $couponCode
    ) {
      kind
      planId
      interval
      currency
      listAmountMinor
      amountMinor
      discount
      couponPercentOfList
      couponId
      periodStart
      periodEnd
    }
  }
`;

export const START_COPILOT_PLAN_CHECKOUT_MUTATION = gql`
  mutation StartCopilotPlanCheckout(
    $planId: BillingPlanId!
    $interval: BillingInterval!
    $currency: Currency!
    $couponCode: String
    $successUrl: String
    $cancelUrl: String
  ) {
    startCopilotPlanCheckout(
      planId: $planId
      interval: $interval
      currency: $currency
      couponCode: $couponCode
      successUrl: $successUrl
      cancelUrl: $cancelUrl
    ) {
      __typename
      id
      userId
      provider
      method
      status
      currency
      amountMinor
      billingActivatedAt
      billingPlanId
      billingProduct
      billingScopeId
      billingScopeType
      subject
      description
      merchantOrderId
      providerPaymentId
      providerOrderId
      providerSubscriptionId
      checkoutUrl
      qrCode
      lastError
      createdAt
      updatedAt
      paidAt
      expiresAt
      lastProviderEventAt
    }
  }
`;
