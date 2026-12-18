import { gql } from "@apollo/client/core";
import { SHOP_FIELDS_FRAGMENT } from "./shops-queries.js";

/**
 * Account setting defaults (ADR-139). One fragment per answer shape: every operation that
 * returns the defaults selects the same fields, so the ingestion routes them alike.
 * A group joins the page together with its field here.
 */
export const SHOP_SETTING_DEFAULTS_FIELDS_FRAGMENT = gql`
  fragment ShopSettingDefaultsFields on ShopSettingDefaults {
    affiliateAiEnabled {
      revision
      updatedAt
      value
      disabledScopes
      contentFollowUpDirectSend
    }
    csAiEnabled {
      revision
      updatedAt
      value {
        enabled
        releaseChatAssignment
      }
    }
    affiliateBusinessPrompt {
      revision
      updatedAt
      value
    }
    affiliateSampleReviewInstructions {
      revision
      updatedAt
      value
    }
    affiliateDecisionThresholds {
      revision
      updatedAt
      value {
        minExpectedSalesUnits
      }
    }
    affiliateDailyOutreachLimit {
      revision
      updatedAt
      value
    }
    affiliateSamplePerformanceFollowUp {
      revision
      updatedAt
      value {
        enabled
        lowOrderThreshold
        stages {
          id
          delayDays
        }
      }
    }
    csAfterSale {
      revision
      updatedAt
      value {
        rules
        modes {
          cancellation
          returnOrReplacement
          refundOnly
        }
      }
    }
    csBusinessPrompt {
      revision
      updatedAt
      value
    }
    csLogisticsReminders {
      revision
      updatedAt
      value {
        pickupReminderEnabled
        deliveryFailureReminderEnabled
      }
    }
    csCloseOutReviewRequest {
      revision
      updatedAt
      value {
        enabled
      }
    }
    csUnpaidOrderReachout {
      revision
      updatedAt
      value {
        enabled
        stages {
          delayMinutes
          messageTemplate
        }
      }
    }
    csMessageAutoTranslation {
      revision
      updatedAt
      value
    }
    csEscalationRoute {
      revision
      updatedAt
      value {
        escalationChannelId
        escalationRecipientId
      }
    }
    csBadReviewFollowUp {
      revision
      updatedAt
      value {
        enabled
        badReviewReachout {
          enabled
          mode
          stars
          recentDays
          maxAttempts
        }
      }
    }
  }
`;

export const SHOP_SETTING_DEFAULTS_QUERY = gql`
  ${SHOP_SETTING_DEFAULTS_FIELDS_FRAGMENT}
  query ShopSettingDefaults {
    shopSettingDefaults {
      ...ShopSettingDefaultsFields
    }
  }
`;

export const SET_SHOP_SETTING_DEFAULT_MUTATION = gql`
  ${SHOP_SETTING_DEFAULTS_FIELDS_FRAGMENT}
  mutation SetShopSettingDefault($input: SetShopSettingDefaultInput!) {
    setShopSettingDefault(input: $input) {
      ...ShopSettingDefaultsFields
    }
  }
`;

export const ALIGN_SHOP_SETTING_SOURCES_MUTATION = gql`
  ${SHOP_SETTING_DEFAULTS_FIELDS_FRAGMENT}
  mutation AlignShopSettingSources($group: ShopSettingGroup!) {
    alignShopSettingSources(group: $group) {
      ...ShopSettingDefaultsFields
    }
  }
`;

export const FOLLOW_SHOP_SETTING_DEFAULT_MUTATION = gql`
  ${SHOP_SETTING_DEFAULTS_FIELDS_FRAGMENT}
  mutation FollowShopSettingDefault($group: ShopSettingGroup!, $shopIds: [ID!]) {
    followShopSettingDefault(group: $group, shopIds: $shopIds) {
      ...ShopSettingDefaultsFields
    }
  }
`;

export const SET_SHOP_SETTING_SOURCE_MUTATION = gql`
  ${SHOP_FIELDS_FRAGMENT}
  mutation SetShopSettingSource(
    $shopId: ID!
    $group: ShopSettingGroup!
    $mode: ShopSettingSourceMode!
    $addition: String
  ) {
    setShopSettingSource(shopId: $shopId, group: $group, mode: $mode, addition: $addition) {
      ...ShopFields
    }
  }
`;
