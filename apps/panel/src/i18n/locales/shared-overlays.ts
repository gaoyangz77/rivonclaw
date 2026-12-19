import type { SupportedLanguageCode } from "../meta.js";
import { mergeTranslationResources, type TranslationResourceRecord } from "../merge-resource.js";
import { CUSTOMER_SERVICE_DEVICE_TRANSLATIONS } from "../customer-service-device-translations.js";
import { BACKEND_EXECUTOR_TRANSLATIONS } from "../backend-executor-translations.js";
import { PICKUP_REMINDER_TRANSLATIONS } from "../pickup-reminder-translations.js";
import { GOOGLE_AUTH_TRANSLATIONS } from "../google-auth-translations.js";
import { BROWSER_AUTH_TRANSLATIONS } from "../browser-auth-translations.js";
import { AFFILIATE_TEAM_TRANSLATIONS } from "../affiliate-team-translations.js";
import { AFFILIATE_CHANNEL_TRANSLATIONS } from "../affiliate-channel-translations.js";
import { AFFILIATE_PROJECTION_TRANSLATIONS } from "../affiliate-projection-translations.js";
import { AFFILIATE_CREATOR_PROFILE_TRANSLATIONS } from "../affiliate-creator-profile-translations.js";
import { AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS } from "../affiliate-creator-performance-translations.js";
import { AFFILIATE_CAMPAIGN_TRANSLATIONS } from "../affiliate-campaign-translations.js";
import { AFFILIATE_EXPECTED_SALES_TRANSLATIONS } from "../affiliate-expected-sales-translations.js";
import { AFFILIATE_PROPOSAL_TRANSLATIONS } from "../affiliate-proposal-translations.js";
import { AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS } from "../affiliate-workbench-entity-translations.js";
import { AFFILIATE_CREATOR_SCOPE_TRANSLATIONS } from "../affiliate-creator-scope-translations.js";
import { AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS } from "../affiliate-creator-snapshot-translations.js";
import { AFFILIATE_NO_ACTION_GATE_TRANSLATIONS } from "../affiliate-no-action-gate-translations.js";
import { AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS } from "../affiliate-delivered-message-translations.js";
import { AFFILIATE_ACTOR_TRANSLATIONS } from "../affiliate-actor-translations.js";
import { AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS } from "../affiliate-sample-review-result-translations.js";
import { AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS } from "../affiliate-sample-source-translations.js";
import { AFFILIATE_SAMPLE_CONTENT_TRANSLATIONS } from "../affiliate-sample-content-translations.js";
import { AFFILIATE_CREATOR_TIKTOK_LINK_TRANSLATIONS } from "../affiliate-creator-tiktok-link-translations.js";
import { AFFILIATE_TIMELINE_DETAIL_TRANSLATIONS } from "../affiliate-timeline-detail-translations.js";
import { AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS } from "../affiliate-collaboration-operations-translations.js";
import { AFFILIATE_MESSAGE_TARGET_TRANSLATIONS } from "../affiliate-message-target-translations.js";
import { AFFILIATE_MESSAGE_CARD_TRANSLATIONS } from "../affiliate-message-card-translations.js";
import { AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS } from "../affiliate-campaign-invitation-translations.js";
import { AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS } from "../affiliate-campaign-reply-translations.js";
import { PRODUCT_KNOWLEDGE_TRANSLATIONS } from "../product-knowledge-translations.js";
import { SHOP_SETTING_TRANSLATIONS } from "../shop-setting-translations.js";
import { AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS_TRANSLATIONS } from "../affiliate-sample-review-instructions-translations.js";
import { AFFILIATE_SETTING_GROUP_TRANSLATIONS } from "../affiliate-setting-group-translations.js";
import { DATA_PAGE_TRANSLATIONS } from "../data-page-translations.js";
import { COPILOT_PLAN_TRANSLATIONS } from "../copilot-plan-translations.js";
import { AFFILIATE_ANALYTICS_TRANSLATIONS } from "../affiliate-analytics-translations.js";
import { SUB_ACCOUNT_TRANSLATIONS } from "../sub-account-translations.js";
import { ACCOUNT_PREFERENCES_TRANSLATIONS } from "../account-preferences-translations.js";
import { BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS } from "../business-developer-access-translations.js";
import { AFFILIATE_ESCALATION_TRANSLATIONS } from "../affiliate-escalation-translations.js";
import { AFFILIATE_STRUCTURE_TRANSLATIONS } from "../affiliate-structure-translations.js";
import { AFFILIATE_STAFF_TRANSLATIONS } from "../affiliate-staff-translations.js";
import { AFFILIATE_MESSAGE_SEND_ERROR_TRANSLATIONS } from "../affiliate-message-send-error-translations.js";
import { AI_SIGNAL_TRANSLATIONS } from "../ai-signal-translations.js";
import { AFFILIATE_MESSAGE_LOOKBACK_TRANSLATIONS } from "../affiliate-message-lookback-translations.js";
import { AFFILIATE_CREATOR_BUSINESS_TRANSLATIONS } from "../affiliate-creator-business-translations.js";
import { CUSTOMER_SERVICE_ORDER_TRANSLATIONS } from "../customer-service-order-translations.js";
import { CUSTOMER_SERVICE_COUPON_TRANSLATIONS } from "../customer-service-coupon-translations.js";
import { CUSTOMER_SERVICE_MESSAGE_TRANSLATION_TRANSLATIONS } from "../customer-service-message-translation-translations.js";
import { CUSTOMER_SERVICE_CONVERSATION_TAB_TRANSLATIONS } from "../customer-service-conversation-tab-translations.js";
import { CUSTOMER_SERVICE_UNPAID_REACHOUT_TRANSLATIONS } from "../customer-service-unpaid-reachout-translations.js";
import { AFTER_SALE_TRANSLATIONS } from "../after-sale-translations.js";
import { CUSTOMER_SERVICE_AFTER_SALE_LINK_TRANSLATIONS } from "../customer-service-after-sale-link-translations.js";
import { CUSTOMER_SERVICE_MESSAGE_PREVIEW_TRANSLATIONS } from "../customer-service-message-preview-translations.js";
import { BAD_REVIEW_TRANSLATIONS } from "../bad-review-translations.js";
import { ONBOARDING_ENTRY_TRANSLATIONS } from "../onboarding-entry-translations.js";
import { ONBOARDING_AFFILIATE_TRANSLATIONS } from "../onboarding-affiliate-translations.js";
import { ONBOARDING_CS_TRANSLATIONS } from "../onboarding-cs-translations.js";
import { ONBOARDING_MODULES_TRANSLATIONS } from "../onboarding-modules-translations.js";
import { ONBOARDING_ASSISTANT_TRANSLATIONS } from "../onboarding-assistant-translations.js";
import { ONBOARDING_HUB_TRANSLATIONS } from "../onboarding-hub-translations.js";
import { OFFICE_ACTIVITY_TRANSLATIONS } from "../office-activity-translations.js";
import { MESSAGE_EMOJI_TRANSLATIONS } from "../message-emoji-translations.js";
import { MESSAGE_ATTACHMENT_TRANSLATIONS } from "../message-attachment-translations.js";
import { MEDIA_VIEWER_TRANSLATIONS } from "../media-viewer-translations.js";
import { MESSAGE_TRANSLATION_TRANSLATIONS } from "../message-translation-translations.js";
import { SETTINGS_SETUP_GUIDE_TRANSLATIONS } from "../settings-setup-guide-translations.js";
import { SIDEBAR_COUNT_TRANSLATIONS } from "../sidebar-count-translations.js";
import { PATTERN_PARTS_TRANSLATIONS } from "../pattern-parts-translations.js";
import { COMMON_GAP_TRANSLATIONS } from "../common-gap-translations.js";
import { USED_KEY_GAP_TRANSLATIONS } from "../used-key-gap-translations.js";
import { ACCOUNT_MEMBERS_TRANSLATIONS } from "../account-members-translations.js";
import { PARTNER_TRANSLATIONS } from "../partner-translations.js";
import { CHANGELOG_TRANSLATIONS } from "../changelog-translations.js";
import { SHOP_LEVEL_RULES_TRANSLATIONS } from "../shop-level-rules-translations.js";
import { COMMAND_PALETTE_TRANSLATIONS } from "../command-palette-translations.js";
import { SHOP_SUPPLEMENTARY_AUTHORIZATION_TRANSLATIONS } from "../shop-supplementary-authorization-translations.js";

export function applyPreTimelineOverlays(
  code: SupportedLanguageCode,
  resource: TranslationResourceRecord,
): TranslationResourceRecord {
  return mergeTranslationResources(
    resource,
    CUSTOMER_SERVICE_DEVICE_TRANSLATIONS[code],
    BACKEND_EXECUTOR_TRANSLATIONS[code],
    PICKUP_REMINDER_TRANSLATIONS[code],
    GOOGLE_AUTH_TRANSLATIONS[code],
    BROWSER_AUTH_TRANSLATIONS[code],
  );
}

export function applyMidAffiliateOverlays(
  code: SupportedLanguageCode,
  resource: TranslationResourceRecord,
): TranslationResourceRecord {
  return mergeTranslationResources(
    resource,
    AFFILIATE_TEAM_TRANSLATIONS[code],
    AFFILIATE_CHANNEL_TRANSLATIONS[code],
    AFFILIATE_PROJECTION_TRANSLATIONS[code],
    AFFILIATE_CREATOR_PROFILE_TRANSLATIONS[code],
    AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS[code],
    AFFILIATE_CAMPAIGN_TRANSLATIONS[code],
    AFFILIATE_EXPECTED_SALES_TRANSLATIONS[code],
    AFFILIATE_PROPOSAL_TRANSLATIONS[code],
    AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS[code],
    AFFILIATE_CREATOR_SCOPE_TRANSLATIONS[code],
    AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS[code],
    AFFILIATE_NO_ACTION_GATE_TRANSLATIONS[code],
    AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS[code],
    AFFILIATE_ACTOR_TRANSLATIONS[code],
    AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS[code],
    AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS[code],
    AFFILIATE_SAMPLE_CONTENT_TRANSLATIONS[code],
    AFFILIATE_CREATOR_TIKTOK_LINK_TRANSLATIONS[code],
    AFFILIATE_TIMELINE_DETAIL_TRANSLATIONS[code],
    AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS[code],
    AFFILIATE_MESSAGE_TARGET_TRANSLATIONS[code],
    AFFILIATE_MESSAGE_CARD_TRANSLATIONS[code],
    AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS[code],
    AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS[code],
    PRODUCT_KNOWLEDGE_TRANSLATIONS[code],
    AFFILIATE_ANALYTICS_TRANSLATIONS[code],
  );
}

export function applyAccountOverlays(
  code: SupportedLanguageCode,
  resource: TranslationResourceRecord,
): TranslationResourceRecord {
  return mergeTranslationResources(
    resource,
    SUB_ACCOUNT_TRANSLATIONS[code],
    ACCOUNT_PREFERENCES_TRANSLATIONS[code],
    BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS[code],
  );
}

export function applyPostBaseOptionOverlays(
  code: SupportedLanguageCode,
  resource: TranslationResourceRecord,
): TranslationResourceRecord {
  return mergeTranslationResources(
    resource,
    AFFILIATE_ESCALATION_TRANSLATIONS[code],
    AFFILIATE_STAFF_TRANSLATIONS[code],
    AFFILIATE_MESSAGE_SEND_ERROR_TRANSLATIONS[code],
    AI_SIGNAL_TRANSLATIONS[code],
    AFFILIATE_MESSAGE_LOOKBACK_TRANSLATIONS[code],
    AFFILIATE_CREATOR_BUSINESS_TRANSLATIONS[code],
    CUSTOMER_SERVICE_ORDER_TRANSLATIONS[code],
    CUSTOMER_SERVICE_COUPON_TRANSLATIONS[code],
    CUSTOMER_SERVICE_MESSAGE_TRANSLATION_TRANSLATIONS[code],
    CUSTOMER_SERVICE_CONVERSATION_TAB_TRANSLATIONS[code],
    CUSTOMER_SERVICE_UNPAID_REACHOUT_TRANSLATIONS[code],
    AFTER_SALE_TRANSLATIONS[code],
    CUSTOMER_SERVICE_AFTER_SALE_LINK_TRANSLATIONS[code],
    CUSTOMER_SERVICE_MESSAGE_PREVIEW_TRANSLATIONS[code],
    BAD_REVIEW_TRANSLATIONS[code],
    SHOP_SETTING_TRANSLATIONS[code],
    AFFILIATE_SETTING_GROUP_TRANSLATIONS[code],
    AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS_TRANSLATIONS[code],
    DATA_PAGE_TRANSLATIONS[code],
    COPILOT_PLAN_TRANSLATIONS[code],
    ONBOARDING_ENTRY_TRANSLATIONS[code],
    ONBOARDING_AFFILIATE_TRANSLATIONS[code],
    ONBOARDING_CS_TRANSLATIONS[code],
    ONBOARDING_MODULES_TRANSLATIONS[code],
    ONBOARDING_ASSISTANT_TRANSLATIONS[code],
    ONBOARDING_HUB_TRANSLATIONS[code],
    // Last: it replaces the copy written for the five-tab Team page.
    AFFILIATE_STRUCTURE_TRANSLATIONS[code],
  );
}

export function applyResourceOverlays(
  code: SupportedLanguageCode,
  optionResource: TranslationResourceRecord,
): TranslationResourceRecord {
  return mergeTranslationResources(
    optionResource,
    // Merged here rather than per-locale above because the bundle's own
    // types already force all eight locales to carry every caption; adding
    // it once keeps that guarantee from depending on eight edits.
    OFFICE_ACTIVITY_TRANSLATIONS[code],
    MESSAGE_EMOJI_TRANSLATIONS[code],
    MESSAGE_ATTACHMENT_TRANSLATIONS[code],
    MEDIA_VIEWER_TRANSLATIONS[code],
    MESSAGE_TRANSLATION_TRANSLATIONS[code],
    SIDEBAR_COUNT_TRANSLATIONS[code],
    PATTERN_PARTS_TRANSLATIONS[code],
    SETTINGS_SETUP_GUIDE_TRANSLATIONS[code],
    COMMON_GAP_TRANSLATIONS[code],
    USED_KEY_GAP_TRANSLATIONS[code],
    ACCOUNT_MEMBERS_TRANSLATIONS[code],
    PARTNER_TRANSLATIONS[code],
    CHANGELOG_TRANSLATIONS[code],
    SHOP_LEVEL_RULES_TRANSLATIONS[code],
    COMMAND_PALETTE_TRANSLATIONS[code],
    SHOP_SUPPLEMENTARY_AUTHORIZATION_TRANSLATIONS[code],
  );
}
