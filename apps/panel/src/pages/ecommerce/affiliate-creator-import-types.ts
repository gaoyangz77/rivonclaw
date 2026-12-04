import type { TFunction } from "i18next";
import { GQL } from "@rivonclaw/core";
import type { parseAffiliateCreatorUpdateRow } from "./affiliate-protection-import.js";

export const PROTECTION_PREVIEW_PAGE_SIZE = 50;
export const PROTECTION_IMPORT_BATCH_TIMEOUT_MS = 90_000;

export type ProtectionImportView = "ADD" | "RESOLVE" | "PREVIEW";

export type ProtectionPreviewRow = {
  overwrite?: boolean;
  businessDeveloperOnly?: boolean;
  rowNumber: number;
  platform: GQL.ShopPlatform;
  creatorOpenId: string | null;
  username: string | null;
  sellerProvidedUid: string | null;
  sellerNote: string | null;
  businessDeveloperId: string | null;
  businessDeveloperName: string | null;
  protect: boolean;
  protectionNote: string | null;
  manualTagNames: string[];
  error: string | null;
  excluded?: boolean;
  /** The row's cells as uploaded (aligned with the uploaded header row), kept for the failed-rows export. */
  sourceValues: unknown[];
};

export type ProtectionImportProgress = {
  completed: number;
  total: number;
  batch: number;
  totalBatches: number;
};

export type ProtectionImportPhase =
  | "IDLE"
  | "PARSING"
  | "AWAITING_CONFIRMATION"
  | "PROVISIONING_BDS"
  | "IMPORTING_PROTECTIONS"
  | "COMPLETED"
  | "PARTIAL_FAILED";

export type BusinessDeveloperResolution =
  | "CREATE"
  | "RESTORE"
  | "MAP"
  | "UNASSIGNED"
  | "EXCLUDE"
  | "";

export type BusinessDeveloperResolutionGroup = {
  clientKey: string;
  sourceName: string;
  normalizedSourceName: string;
  proposedName: string;
  rowNumbers: number[];
  archivedDeveloperId: string | null;
  resolution: BusinessDeveloperResolution;
  mappedDeveloperId: string;
  error: string | null;
};

export function creatorUpdateIssueMessage(
  row: ReturnType<typeof parseAffiliateCreatorUpdateRow>,
  t: TFunction,
): string | null {
  switch (row.issue) {
    case "MISSING_CREATOR":
      return t("ecommerce.affiliateTeam.missingCreatorIdentity");
    case "INVALID_PROTECTION_ACTION":
      return t("ecommerce.affiliateTeam.creatorUpdateInvalidProtectionAction");
    case "NOTE_WITHOUT_PROTECTION":
      return t("ecommerce.affiliateTeam.creatorUpdateNoteWithoutProtection");
    case "UID_MUST_BE_TEXT":
      return t("ecommerce.affiliateTeam.creatorUidMustBeText");
    case "UNKNOWN_MANUAL_TAGS":
      return t("ecommerce.affiliateTeam.creatorUpdateUnknownManualTags", {
        names: row.unknownManualTagNames.join(", "),
      });
    default:
      return null;
  }
}
