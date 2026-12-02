import { MESSAGE_TRANSLATION_TRANSLATIONS } from "./message-translation-translations.js";
import { AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS } from "./affiliate-creator-performance-translations.js";
import { AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS } from "./affiliate-campaign-reply-translations.js";
import { AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS } from "./affiliate-campaign-invitation-translations.js";
import { AFFILIATE_MESSAGE_CARD_TRANSLATIONS } from "./affiliate-message-card-translations.js";
import { AFFILIATE_MESSAGE_TARGET_TRANSLATIONS } from "./affiliate-message-target-translations.js";
import { AFFILIATE_MESSAGE_LOOKBACK_TRANSLATIONS } from "./affiliate-message-lookback-translations.js";
import { AFFILIATE_CREATOR_BUSINESS_TRANSLATIONS } from "./affiliate-creator-business-translations.js";
import en from "./en.js";
import zh from "./zh.js";
import de from "./de.js";
import es from "./es.js";
import fr from "./fr.js";
import id from "./id.js";
import it from "./it.js";
import th from "./th.js";
import { LEGACY_I18N_BACKFILL } from "./legacy-backfill.js";
import { RECENT_TRANSLATIONS } from "./recent-translations.js";
import { AFFILIATE_TEAM_TRANSLATIONS } from "./affiliate-team-translations.js";
import { AFFILIATE_STAFF_TRANSLATIONS } from "./affiliate-staff-translations.js";
import { AFFILIATE_CHANNEL_TRANSLATIONS } from "./affiliate-channel-translations.js";
import { AFFILIATE_PROJECTION_TRANSLATIONS } from "./affiliate-projection-translations.js";
import { AFFILIATE_CREATOR_PROFILE_TRANSLATIONS } from "./affiliate-creator-profile-translations.js";
import { AFFILIATE_CAMPAIGN_TRANSLATIONS } from "./affiliate-campaign-translations.js";
import { AFFILIATE_EXPECTED_SALES_TRANSLATIONS } from "./affiliate-expected-sales-translations.js";
import { AFFILIATE_PROPOSAL_TRANSLATIONS } from "./affiliate-proposal-translations.js";
import { AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS } from "./affiliate-workbench-entity-translations.js";
import { AFFILIATE_CREATOR_SCOPE_TRANSLATIONS } from "./affiliate-creator-scope-translations.js";
import { AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS } from "./affiliate-creator-snapshot-translations.js";
import { AFFILIATE_NO_ACTION_GATE_TRANSLATIONS } from "./affiliate-no-action-gate-translations.js";
import { AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS } from "./affiliate-delivered-message-translations.js";
import { AFFILIATE_ACTOR_TRANSLATIONS } from "./affiliate-actor-translations.js";
import { AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS } from "./affiliate-sample-review-result-translations.js";
import { AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS } from "./affiliate-sample-source-translations.js";
import { AFFILIATE_MESSAGE_SEND_ERROR_TRANSLATIONS } from "./affiliate-message-send-error-translations.js";
import { AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS } from "./affiliate-collaboration-operations-translations.js";
import { GOOGLE_AUTH_TRANSLATIONS } from "./google-auth-translations.js";
import { BROWSER_AUTH_TRANSLATIONS } from "./browser-auth-translations.js";
import { PICKUP_REMINDER_TRANSLATIONS } from "./pickup-reminder-translations.js";
import { CUSTOMER_SERVICE_DEVICE_TRANSLATIONS } from "./customer-service-device-translations.js";
import { BACKEND_EXECUTOR_TRANSLATIONS } from "./backend-executor-translations.js";
import { CUSTOMER_SERVICE_ORDER_TRANSLATIONS } from "./customer-service-order-translations.js";
import { CUSTOMER_SERVICE_COUPON_TRANSLATIONS } from "./customer-service-coupon-translations.js";
import { CUSTOMER_SERVICE_MESSAGE_TRANSLATION_TRANSLATIONS } from "./customer-service-message-translation-translations.js";
import { CUSTOMER_SERVICE_CONVERSATION_TAB_TRANSLATIONS } from "./customer-service-conversation-tab-translations.js";
import { AFTER_SALE_TRANSLATIONS } from "./after-sale-translations.js";
import { BAD_REVIEW_TRANSLATIONS } from "./bad-review-translations.js";
import { PRODUCT_KNOWLEDGE_TRANSLATIONS } from "./product-knowledge-translations.js";
import { AFFILIATE_TUTORIAL_TRANSLATIONS } from "./affiliate-tutorial-translations.js";
import { AFFILIATE_ANALYTICS_TRANSLATIONS } from "./affiliate-analytics-translations.js";
import { AFFILIATE_ESCALATION_TRANSLATIONS } from "./affiliate-escalation-translations.js";
import { AFFILIATE_PERFORMANCE_FOLLOW_UP_TRANSLATIONS } from "./affiliate-performance-follow-up-translations.js";
import { SUB_ACCOUNT_TRANSLATIONS } from "./sub-account-translations.js";
import { ACCOUNT_PREFERENCES_TRANSLATIONS } from "./account-preferences-translations.js";
import { BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS } from "./business-developer-access-translations.js";
import { WMS_CREDENTIAL_TRANSLATIONS } from "./wms-credential-translations.js";
import { OFFICE_ACTIVITY_TRANSLATIONS } from "./office-activity-translations.js";
import { MESSAGE_EMOJI_TRANSLATIONS } from "./message-emoji-translations.js";
import { MESSAGE_ATTACHMENT_TRANSLATIONS } from "./message-attachment-translations.js";
import { TUTORIAL_SEPTEMBER_TRANSLATIONS } from "./tutorial-september-translations.js";
import { TUTORIAL_WORKBENCHES_TRANSLATIONS } from "./tutorial-workbenches-translations.js";
import { TUTORIAL_OCTOBER_TRANSLATIONS } from "./tutorial-october-translations.js";
import { novemberTutorialTranslations } from "./tutorial-november-translations.js";
import {
  TUTORIAL_CATCHUP_EN,
  TUTORIAL_CATCHUP_ZH,
  TUTORIAL_NEW_KEYS_EN,
} from "./tutorial-catchup-translations.js";
import { ONBOARDING_ENTRY_TRANSLATIONS } from "./onboarding-entry-translations.js";
import { ONBOARDING_AFFILIATE_TRANSLATIONS } from "./onboarding-affiliate-translations.js";
import { ONBOARDING_CS_TRANSLATIONS } from "./onboarding-cs-translations.js";
import { ONBOARDING_MODULES_TRANSLATIONS } from "./onboarding-modules-translations.js";
import { ONBOARDING_ASSISTANT_TRANSLATIONS } from "./onboarding-assistant-translations.js";

type TranslationResource = object;
export type SupportedLanguageCode = "en" | "zh" | "de" | "es" | "fr" | "id" | "it" | "th";

type TranslationResourceRecord = Record<string, unknown>;

interface LanguageOption {
  code: SupportedLanguageCode;
  label: string;
  resource: TranslationResource;
}

function isRecord(value: unknown): value is TranslationResourceRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function mergeTranslationResource<T extends TranslationResourceRecord>(
  resource: T,
  backfill: TranslationResourceRecord = {},
): T {
  const merged: TranslationResourceRecord = { ...resource };
  for (const [key, value] of Object.entries(backfill)) {
    const existing = merged[key];
    merged[key] =
      isRecord(existing) && isRecord(value) ? mergeTranslationResource(existing, value) : value;
  }
  return merged as T;
}

function mergeTranslationResources<T extends TranslationResourceRecord>(
  resource: T,
  ...backfills: TranslationResourceRecord[]
): T {
  return backfills.reduce<TranslationResourceRecord>(
    (merged, backfill) => mergeTranslationResource(merged, backfill),
    resource,
  ) as T;
}

const AFFILIATE_TIMELINE_EVENT_BACKFILL = {
  AFFILIATE_ONBOARDING_COMPLETED: "Affiliate onboarding completed",
  BD_ACCOUNT_BOUND: "BD channel account connected",
  BD_ACCOUNT_TRANSFERRED: "BD channel account transferred",
  BD_ACCOUNT_UNBOUND: "BD channel account disconnected",
  BUSINESS_DEVELOPER_ARCHIVED: "Business developer archived",
  BUSINESS_DEVELOPER_CREATED: "Business developer created",
  BUSINESS_DEVELOPER_RESTORED: "Business developer restored",
  BUSINESS_DEVELOPER_UPDATED: "Business developer updated",
  CANDIDATE_QUALIFIED: "Creator candidate qualified",
  CHANNEL_CONTACT_CREATED: "Creator channel contact created",
  CHANNEL_CONTACT_UPDATED: "Creator channel contact updated",
  COLLABORATION_FIRST_OBSERVED: "Platform collaboration first observed",
  COLLABORATION_TERMINAL_STATE_FIRST_OBSERVED: "Collaboration terminal state first observed",
  CREATOR_PROTECTION_ADDED: "Creator relationship protection added",
  CREATOR_PROTECTION_MERGED: "Creator relationship protection merged",
  CREATOR_PROTECTION_REMOVED: "Creator relationship protection removed",
  CREATOR_PROTECTION_UPDATED: "Creator relationship protection updated",
  RELATIONSHIP_BD_ASSIGNED: "Creator relationship owner assigned",
  SAMPLE_APPLICATION_FIRST_OBSERVED: "Sample request first observed",
  SAMPLE_APPLICATION_STATE_OBSERVED: "Sample request status updated",
  SAMPLE_APPLICATION_TERMINAL_STATE_FIRST_OBSERVED: "Sample request terminal state first observed",
  SAMPLE_COLLABORATION_LINK_CONFLICT_OBSERVED: "Sample collaboration link conflict observed",
  SAMPLE_COMMISSION_RATE_CONFLICT_OBSERVED: "Sample commission rate conflict observed",
  STAGE_CHANGED: "Creator relationship stage updated",
  WORK_ITEM_REQUEUED: "Agent work requeued",
  WORK_ITEM_RETRY_REQUESTED: "Agent work retry requested",
} as const;

const AFFILIATE_TIMELINE_TRANSLATIONS = {
  de: {
    tools: {
      selector: {
        name: {
          ECOM_GET_CS_UNPAID_ORDER_EVALUATION: "Bewertung unbezahlter Bestellungen abrufen",
          AFFILIATE_LIST_SHOPS: "Affiliate-Shops auflisten",
        },
      },
    },
    ecommerce: {
      affiliateWorkspace: {
        timePassed: "Verstrichene Zeit",
        timePassedDuration: "{{duration}} vergangen",
        timePassedDaysHours: "{{days}} T {{hours}} Std.",
        timePassedDays: "{{days}} T",
        timePassedHours: "{{hours}} Std.",
        timePassedHint:
          "Verstrichene Zeit zwischen Zeitleisteneinträgen; ausgefilterte Ereignisse können dazwischen liegen.",
        messageComposerTitle: "Creator antworten",
        messageComposerAttachmentCount: "{{count}} Anhang/Anhänge hinzugefügt",
        creatorDetail: { profileFacts: "Profilübersicht" },
        lifecycleEvents: AFFILIATE_TIMELINE_EVENT_BACKFILL,
      },
    },
  },
  es: {
    tools: {
      selector: {
        name: {
          ECOM_GET_CS_UNPAID_ORDER_EVALUATION: "Obtener evaluación de pedidos impagados",
          AFFILIATE_LIST_SHOPS: "Listar tiendas de afiliados",
        },
      },
    },
    ecommerce: {
      affiliateWorkspace: {
        timePassed: "Tiempo transcurrido",
        timePassedDuration: "Han pasado {{duration}}",
        timePassedDaysHours: "{{days}} d {{hours}} h",
        timePassedDays: "{{days}} d",
        timePassedHours: "{{hours}} h",
        timePassedHint:
          "Tiempo transcurrido entre elementos de la cronología; puede haber eventos filtrados.",
        messageComposerTitle: "Responder al creador",
        messageComposerAttachmentCount: "{{count}} archivo(s) adjunto(s) añadido(s)",
        creatorDetail: { profileFacts: "Resumen del perfil" },
        lifecycleEvents: AFFILIATE_TIMELINE_EVENT_BACKFILL,
      },
    },
  },
  fr: {
    tools: {
      selector: {
        name: {
          ECOM_GET_CS_UNPAID_ORDER_EVALUATION: "Obtenir l’évaluation des commandes impayées",
          AFFILIATE_LIST_SHOPS: "Lister les boutiques Affiliate",
        },
      },
    },
    ecommerce: {
      affiliateWorkspace: {
        timePassed: "Temps écoulé",
        timePassedDuration: "{{duration}} écoulé",
        timePassedDaysHours: "{{days}} j {{hours}} h",
        timePassedDays: "{{days}} j",
        timePassedHours: "{{hours}} h",
        timePassedHint:
          "Temps écoulé entre les éléments de la chronologie ; des événements filtrés peuvent exister.",
        messageComposerTitle: "Répondre au créateur",
        messageComposerAttachmentCount: "{{count}} pièce(s) jointe(s) ajoutée(s)",
        creatorDetail: { profileFacts: "Aperçu du profil" },
        lifecycleEvents: AFFILIATE_TIMELINE_EVENT_BACKFILL,
      },
    },
  },
  id: {
    tools: {
      selector: {
        name: {
          ECOM_GET_CS_UNPAID_ORDER_EVALUATION: "Dapatkan evaluasi pesanan belum dibayar",
          AFFILIATE_LIST_SHOPS: "Daftar toko Affiliate",
        },
      },
    },
    ecommerce: {
      affiliateWorkspace: {
        timePassed: "Waktu berlalu",
        timePassedDuration: "{{duration}} berlalu",
        timePassedDaysHours: "{{days}} h {{hours}} j",
        timePassedDays: "{{days}} h",
        timePassedHours: "{{hours}} j",
        timePassedHint:
          "Waktu antara item linimasa; peristiwa yang difilter mungkin ada di antaranya.",
        messageComposerTitle: "Balas kreator",
        messageComposerAttachmentCount: "{{count}} lampiran ditambahkan",
        creatorDetail: { profileFacts: "Ringkasan profil" },
        lifecycleEvents: AFFILIATE_TIMELINE_EVENT_BACKFILL,
      },
    },
  },
  it: {
    tools: {
      selector: {
        name: {
          ECOM_GET_CS_UNPAID_ORDER_EVALUATION: "Ottieni valutazione ordini non pagati",
          AFFILIATE_LIST_SHOPS: "Elenca negozi Affiliate",
        },
      },
    },
    ecommerce: {
      affiliateWorkspace: {
        timePassed: "Tempo trascorso",
        timePassedDuration: "Trascorsi {{duration}}",
        timePassedDaysHours: "{{days}} g {{hours}} h",
        timePassedDays: "{{days}} g",
        timePassedHours: "{{hours}} h",
        timePassedHint:
          "Tempo trascorso tra gli elementi della cronologia; potrebbero esserci eventi filtrati.",
        messageComposerTitle: "Rispondi al creator",
        messageComposerAttachmentCount: "{{count}} allegato/i aggiunto/i",
        creatorDetail: { profileFacts: "Panoramica del profilo" },
        lifecycleEvents: AFFILIATE_TIMELINE_EVENT_BACKFILL,
      },
    },
  },
  th: {
    tools: {
      selector: {
        name: {
          ECOM_GET_CS_UNPAID_ORDER_EVALUATION: "ดูการประเมินคำสั่งซื้อที่ยังไม่ชำระ",
          AFFILIATE_LIST_SHOPS: "แสดงร้านค้า Affiliate",
        },
      },
    },
    ecommerce: {
      affiliateWorkspace: {
        timePassed: "เวลาที่ผ่านไป",
        timePassedDuration: "ผ่านไป {{duration}}",
        timePassedDaysHours: "{{days}} วัน {{hours}} ชม.",
        timePassedDays: "{{days}} วัน",
        timePassedHours: "{{hours}} ชม.",
        timePassedHint: "เวลาระหว่างรายการบนไทม์ไลน์ อาจมีเหตุการณ์ที่ถูกกรองออกอยู่ระหว่างนั้น",
        messageComposerTitle: "ตอบกลับครีเอเตอร์",
        messageComposerAttachmentCount: "เพิ่มไฟล์แนบแล้ว {{count}} ไฟล์",
        creatorDetail: { profileFacts: "ภาพรวมโปรไฟล์" },
        lifecycleEvents: AFFILIATE_TIMELINE_EVENT_BACKFILL,
      },
    },
  },
} as const;

const BASE_LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  {
    code: "en",
    label: "English",
    resource: mergeTranslationResources(
      en,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.en,
      BACKEND_EXECUTOR_TRANSLATIONS.en,
      PICKUP_REMINDER_TRANSLATIONS.en,
      GOOGLE_AUTH_TRANSLATIONS.en,
      BROWSER_AUTH_TRANSLATIONS.en,
      AFFILIATE_TEAM_TRANSLATIONS.en,
      AFFILIATE_CHANNEL_TRANSLATIONS.en,
      AFFILIATE_PROJECTION_TRANSLATIONS.en,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.en,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.en,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.en,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.en,
      AFFILIATE_PROPOSAL_TRANSLATIONS.en,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.en,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.en,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.en,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.en,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.en,
      AFFILIATE_ACTOR_TRANSLATIONS.en,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.en,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.en,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.en,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.en,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.en,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.en,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.en,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.en,
      AFFILIATE_ANALYTICS_TRANSLATIONS.en,
      SUB_ACCOUNT_TRANSLATIONS.en,
      ACCOUNT_PREFERENCES_TRANSLATIONS.en,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.en,
      TUTORIAL_CATCHUP_EN,
    ),
  },
  {
    code: "zh",
    label: "中文",
    resource: mergeTranslationResources(
      zh,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.zh,
      BACKEND_EXECUTOR_TRANSLATIONS.zh,
      PICKUP_REMINDER_TRANSLATIONS.zh,
      GOOGLE_AUTH_TRANSLATIONS.zh,
      BROWSER_AUTH_TRANSLATIONS.zh,
      AFFILIATE_TEAM_TRANSLATIONS.zh,
      AFFILIATE_CHANNEL_TRANSLATIONS.zh,
      AFFILIATE_PROJECTION_TRANSLATIONS.zh,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.zh,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.zh,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.zh,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.zh,
      AFFILIATE_PROPOSAL_TRANSLATIONS.zh,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.zh,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.zh,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.zh,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.zh,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.zh,
      AFFILIATE_ACTOR_TRANSLATIONS.zh,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.zh,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.zh,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.zh,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.zh,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.zh,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.zh,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.zh,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.zh,
      AFFILIATE_ANALYTICS_TRANSLATIONS.zh,
      SUB_ACCOUNT_TRANSLATIONS.zh,
      ACCOUNT_PREFERENCES_TRANSLATIONS.zh,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.zh,
      TUTORIAL_CATCHUP_ZH,
    ),
  },
  {
    code: "de",
    label: "Deutsch",
    resource: mergeTranslationResources(
      de,
      LEGACY_I18N_BACKFILL.de,
      RECENT_TRANSLATIONS.de,
      WMS_CREDENTIAL_TRANSLATIONS.de,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.de,
      BACKEND_EXECUTOR_TRANSLATIONS.de,
      PICKUP_REMINDER_TRANSLATIONS.de,
      GOOGLE_AUTH_TRANSLATIONS.de,
      BROWSER_AUTH_TRANSLATIONS.de,
      AFFILIATE_TIMELINE_TRANSLATIONS.de,
      AFFILIATE_TEAM_TRANSLATIONS.de,
      AFFILIATE_CHANNEL_TRANSLATIONS.de,
      AFFILIATE_PROJECTION_TRANSLATIONS.de,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.de,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.de,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.de,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.de,
      AFFILIATE_PROPOSAL_TRANSLATIONS.de,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.de,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.de,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.de,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.de,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.de,
      AFFILIATE_ACTOR_TRANSLATIONS.de,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.de,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.de,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.de,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.de,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.de,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.de,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.de,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.de,
      AFFILIATE_ANALYTICS_TRANSLATIONS.de,
      AFFILIATE_PERFORMANCE_FOLLOW_UP_TRANSLATIONS.de,
      SUB_ACCOUNT_TRANSLATIONS.de,
      ACCOUNT_PREFERENCES_TRANSLATIONS.de,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.de,
      TUTORIAL_NEW_KEYS_EN,
      AFFILIATE_TUTORIAL_TRANSLATIONS.de,
    ),
  },
  {
    code: "es",
    label: "Español",
    resource: mergeTranslationResources(
      es,
      LEGACY_I18N_BACKFILL.es,
      RECENT_TRANSLATIONS.es,
      WMS_CREDENTIAL_TRANSLATIONS.es,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.es,
      BACKEND_EXECUTOR_TRANSLATIONS.es,
      PICKUP_REMINDER_TRANSLATIONS.es,
      GOOGLE_AUTH_TRANSLATIONS.es,
      BROWSER_AUTH_TRANSLATIONS.es,
      AFFILIATE_TIMELINE_TRANSLATIONS.es,
      AFFILIATE_TEAM_TRANSLATIONS.es,
      AFFILIATE_CHANNEL_TRANSLATIONS.es,
      AFFILIATE_PROJECTION_TRANSLATIONS.es,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.es,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.es,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.es,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.es,
      AFFILIATE_PROPOSAL_TRANSLATIONS.es,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.es,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.es,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.es,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.es,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.es,
      AFFILIATE_ACTOR_TRANSLATIONS.es,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.es,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.es,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.es,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.es,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.es,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.es,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.es,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.es,
      AFFILIATE_ANALYTICS_TRANSLATIONS.es,
      AFFILIATE_PERFORMANCE_FOLLOW_UP_TRANSLATIONS.es,
      SUB_ACCOUNT_TRANSLATIONS.es,
      ACCOUNT_PREFERENCES_TRANSLATIONS.es,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.es,
      TUTORIAL_NEW_KEYS_EN,
      AFFILIATE_TUTORIAL_TRANSLATIONS.es,
    ),
  },
  {
    code: "fr",
    label: "Français",
    resource: mergeTranslationResources(
      fr,
      LEGACY_I18N_BACKFILL.fr,
      RECENT_TRANSLATIONS.fr,
      WMS_CREDENTIAL_TRANSLATIONS.fr,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.fr,
      BACKEND_EXECUTOR_TRANSLATIONS.fr,
      PICKUP_REMINDER_TRANSLATIONS.fr,
      GOOGLE_AUTH_TRANSLATIONS.fr,
      BROWSER_AUTH_TRANSLATIONS.fr,
      AFFILIATE_TIMELINE_TRANSLATIONS.fr,
      AFFILIATE_TEAM_TRANSLATIONS.fr,
      AFFILIATE_CHANNEL_TRANSLATIONS.fr,
      AFFILIATE_PROJECTION_TRANSLATIONS.fr,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.fr,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.fr,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.fr,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.fr,
      AFFILIATE_PROPOSAL_TRANSLATIONS.fr,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.fr,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.fr,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.fr,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.fr,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.fr,
      AFFILIATE_ACTOR_TRANSLATIONS.fr,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.fr,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.fr,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.fr,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.fr,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.fr,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.fr,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.fr,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.fr,
      AFFILIATE_ANALYTICS_TRANSLATIONS.fr,
      AFFILIATE_PERFORMANCE_FOLLOW_UP_TRANSLATIONS.fr,
      SUB_ACCOUNT_TRANSLATIONS.fr,
      ACCOUNT_PREFERENCES_TRANSLATIONS.fr,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.fr,
      TUTORIAL_NEW_KEYS_EN,
      AFFILIATE_TUTORIAL_TRANSLATIONS.fr,
    ),
  },
  {
    code: "id",
    label: "Bahasa Indonesia",
    resource: mergeTranslationResources(
      id,
      LEGACY_I18N_BACKFILL.id,
      RECENT_TRANSLATIONS.id,
      WMS_CREDENTIAL_TRANSLATIONS.id,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.id,
      BACKEND_EXECUTOR_TRANSLATIONS.id,
      PICKUP_REMINDER_TRANSLATIONS.id,
      GOOGLE_AUTH_TRANSLATIONS.id,
      BROWSER_AUTH_TRANSLATIONS.id,
      AFFILIATE_TIMELINE_TRANSLATIONS.id,
      AFFILIATE_TEAM_TRANSLATIONS.id,
      AFFILIATE_CHANNEL_TRANSLATIONS.id,
      AFFILIATE_PROJECTION_TRANSLATIONS.id,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.id,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.id,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.id,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.id,
      AFFILIATE_PROPOSAL_TRANSLATIONS.id,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.id,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.id,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.id,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.id,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.id,
      AFFILIATE_ACTOR_TRANSLATIONS.id,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.id,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.id,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.id,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.id,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.id,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.id,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.id,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.id,
      AFFILIATE_ANALYTICS_TRANSLATIONS.id,
      AFFILIATE_PERFORMANCE_FOLLOW_UP_TRANSLATIONS.id,
      SUB_ACCOUNT_TRANSLATIONS.id,
      ACCOUNT_PREFERENCES_TRANSLATIONS.id,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.id,
      TUTORIAL_NEW_KEYS_EN,
      AFFILIATE_TUTORIAL_TRANSLATIONS.id,
    ),
  },
  {
    code: "it",
    label: "Italiano",
    resource: mergeTranslationResources(
      it,
      LEGACY_I18N_BACKFILL.it,
      RECENT_TRANSLATIONS.it,
      WMS_CREDENTIAL_TRANSLATIONS.it,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.it,
      BACKEND_EXECUTOR_TRANSLATIONS.it,
      PICKUP_REMINDER_TRANSLATIONS.it,
      GOOGLE_AUTH_TRANSLATIONS.it,
      BROWSER_AUTH_TRANSLATIONS.it,
      AFFILIATE_TIMELINE_TRANSLATIONS.it,
      AFFILIATE_TEAM_TRANSLATIONS.it,
      AFFILIATE_CHANNEL_TRANSLATIONS.it,
      AFFILIATE_PROJECTION_TRANSLATIONS.it,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.it,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.it,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.it,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.it,
      AFFILIATE_PROPOSAL_TRANSLATIONS.it,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.it,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.it,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.it,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.it,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.it,
      AFFILIATE_ACTOR_TRANSLATIONS.it,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.it,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.it,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.it,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.it,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.it,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.it,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.it,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.it,
      AFFILIATE_ANALYTICS_TRANSLATIONS.it,
      AFFILIATE_PERFORMANCE_FOLLOW_UP_TRANSLATIONS.it,
      SUB_ACCOUNT_TRANSLATIONS.it,
      ACCOUNT_PREFERENCES_TRANSLATIONS.it,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.it,
      TUTORIAL_NEW_KEYS_EN,
      AFFILIATE_TUTORIAL_TRANSLATIONS.it,
    ),
  },
  {
    code: "th",
    label: "ไทย",
    resource: mergeTranslationResources(
      th,
      LEGACY_I18N_BACKFILL.th,
      RECENT_TRANSLATIONS.th,
      WMS_CREDENTIAL_TRANSLATIONS.th,
      CUSTOMER_SERVICE_DEVICE_TRANSLATIONS.th,
      BACKEND_EXECUTOR_TRANSLATIONS.th,
      PICKUP_REMINDER_TRANSLATIONS.th,
      GOOGLE_AUTH_TRANSLATIONS.th,
      BROWSER_AUTH_TRANSLATIONS.th,
      AFFILIATE_TIMELINE_TRANSLATIONS.th,
      AFFILIATE_TEAM_TRANSLATIONS.th,
      AFFILIATE_CHANNEL_TRANSLATIONS.th,
      AFFILIATE_PROJECTION_TRANSLATIONS.th,
      AFFILIATE_CREATOR_PROFILE_TRANSLATIONS.th,
      AFFILIATE_CREATOR_PERFORMANCE_TRANSLATIONS.th,
      AFFILIATE_CAMPAIGN_TRANSLATIONS.th,
      AFFILIATE_EXPECTED_SALES_TRANSLATIONS.th,
      AFFILIATE_PROPOSAL_TRANSLATIONS.th,
      AFFILIATE_WORKBENCH_ENTITY_TRANSLATIONS.th,
      AFFILIATE_CREATOR_SCOPE_TRANSLATIONS.th,
      AFFILIATE_CREATOR_SNAPSHOT_TRANSLATIONS.th,
      AFFILIATE_NO_ACTION_GATE_TRANSLATIONS.th,
      AFFILIATE_DELIVERED_MESSAGE_TRANSLATIONS.th,
      AFFILIATE_ACTOR_TRANSLATIONS.th,
      AFFILIATE_SAMPLE_REVIEW_RESULT_TRANSLATIONS.th,
      AFFILIATE_SAMPLE_SOURCE_TRANSLATIONS.th,
      AFFILIATE_COLLABORATION_OPERATION_TRANSLATIONS.th,
      AFFILIATE_MESSAGE_TARGET_TRANSLATIONS.th,
      AFFILIATE_MESSAGE_CARD_TRANSLATIONS.th,
      AFFILIATE_CAMPAIGN_INVITATION_TRANSLATIONS.th,
      AFFILIATE_CAMPAIGN_REPLY_TRANSLATIONS.th,
      PRODUCT_KNOWLEDGE_TRANSLATIONS.th,
      AFFILIATE_ANALYTICS_TRANSLATIONS.th,
      AFFILIATE_PERFORMANCE_FOLLOW_UP_TRANSLATIONS.th,
      SUB_ACCOUNT_TRANSLATIONS.th,
      ACCOUNT_PREFERENCES_TRANSLATIONS.th,
      BUSINESS_DEVELOPER_ACCESS_TRANSLATIONS.th,
      TUTORIAL_NEW_KEYS_EN,
      AFFILIATE_TUTORIAL_TRANSLATIONS.th,
    ),
  },
] as const;

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = BASE_LANGUAGE_OPTIONS.map(
  (language) => ({
    ...language,
    resource: mergeTranslationResources(
      language.resource as TranslationResourceRecord,
      AFFILIATE_ESCALATION_TRANSLATIONS[language.code],
      AFFILIATE_STAFF_TRANSLATIONS[language.code],
      AFFILIATE_MESSAGE_SEND_ERROR_TRANSLATIONS[language.code],
      AFFILIATE_MESSAGE_LOOKBACK_TRANSLATIONS[language.code],
      AFFILIATE_CREATOR_BUSINESS_TRANSLATIONS[language.code],
      CUSTOMER_SERVICE_ORDER_TRANSLATIONS[language.code],
      CUSTOMER_SERVICE_COUPON_TRANSLATIONS[language.code],
      CUSTOMER_SERVICE_MESSAGE_TRANSLATION_TRANSLATIONS[language.code],
      CUSTOMER_SERVICE_CONVERSATION_TAB_TRANSLATIONS[language.code],
      AFTER_SALE_TRANSLATIONS[language.code],
      BAD_REVIEW_TRANSLATIONS[language.code],
      TUTORIAL_SEPTEMBER_TRANSLATIONS[language.code],
      TUTORIAL_WORKBENCHES_TRANSLATIONS[language.code],
      TUTORIAL_OCTOBER_TRANSLATIONS[language.code],
      novemberTutorialTranslations(language.code),
      ONBOARDING_ENTRY_TRANSLATIONS[language.code],
      ONBOARDING_AFFILIATE_TRANSLATIONS[language.code],
      ONBOARDING_CS_TRANSLATIONS[language.code],
      ONBOARDING_MODULES_TRANSLATIONS[language.code],
      ONBOARDING_ASSISTANT_TRANSLATIONS[language.code],
    ),
  }),
);

export const SUPPORTED_LANGUAGE_CODES: readonly SupportedLanguageCode[] = LANGUAGE_OPTIONS.map(
  (language) => language.code,
);

export function normalizeLanguageCode(locale: string | undefined | null): SupportedLanguageCode {
  const language = locale?.trim().toLowerCase().split(/[-_]/)[0];
  return SUPPORTED_LANGUAGE_CODES.includes(language as SupportedLanguageCode)
    ? (language as SupportedLanguageCode)
    : "en";
}

export const LANGUAGE_RESOURCES = Object.fromEntries(
  LANGUAGE_OPTIONS.map((language) => [
    language.code,
    {
      translation: mergeTranslationResources(
        language.resource as TranslationResourceRecord,
        // Merged here rather than per-locale above because the bundle's own
        // types already force all eight locales to carry every caption; adding
        // it once keeps that guarantee from depending on eight edits.
        OFFICE_ACTIVITY_TRANSLATIONS[language.code],
        MESSAGE_EMOJI_TRANSLATIONS[language.code],
        MESSAGE_ATTACHMENT_TRANSLATIONS[language.code],
        MESSAGE_TRANSLATION_TRANSLATIONS[language.code],
      ),
    },
  ]),
) as Record<SupportedLanguageCode, { translation: TranslationResource }>;
