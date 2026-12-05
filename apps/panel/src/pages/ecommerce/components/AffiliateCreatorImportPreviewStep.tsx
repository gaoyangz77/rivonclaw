import { useTranslation } from "react-i18next";
import { CloseIcon } from "../../../components/icons.js";
import {
  TkAlert,
  TkBadge,
  type TkBadgeTone,
  TkButton,
  TkFormStack,
  TkIconButton,
  TkMetric,
  TkModalBody,
  TkModalFooter,
  TkPagination,
  TkPanel,
  TkPanelFooter,
  TkPanelHeader,
  TkStatGrid,
  TkTableFrame,
} from "../../../components/design-system/index.js";
import { paginationLabels, paginationSummary } from "../../../lib/pattern-labels.js";
import { PROTECTION_PREVIEW_PAGE_SIZE } from "../affiliate-creator-import-types.js";
import {
  type AffiliateProtectionPreviewDisposition,
  classifyAffiliateProtectionPreviewRow,
} from "../affiliate-protection-import.js";
import type { useAffiliateCreatorImport } from "../hooks/useAffiliateCreatorImport.js";

/** The badge tone of each preview outcome: ready rows in success, rows that need the seller in warning or danger. */
const PREVIEW_OUTCOME_TONE: Record<AffiliateProtectionPreviewDisposition, TkBadgeTone> = {
  ASSIGNED: "success",
  PROTECTION_ONLY: "neutral",
  NEEDS_DEVELOPER_DECISION: "warning",
  ERROR: "danger",
  EXCLUDED: "neutral",
};

/** Step 3 of the Creator import: review the planned changes and send them in batches. */
export function AffiliateCreatorImportPreviewStep({
  importer,
}: {
  importer: ReturnType<typeof useAffiliateCreatorImport>;
}) {
  const { t } = useTranslation();
  const {
    protectionImportBusy,
    setProtectionImportView,
    protectionImportPhase,
    protectionImportProgress,
    protectionImportFileName,
    protectionRows,
    visibleProtectionRows,
    protectionPreviewPage,
    setProtectionPreviewPage,
    protectionPreviewTotalPages,
    protectionPreviewCounts,
    removeProtectionRow,
    exportFailedProtectionRows,
    submitProtectionRows,
    closeProtectionImport,
  } = importer;
  const attentionCount =
    protectionPreviewCounts.ERROR +
    protectionPreviewCounts.EXCLUDED +
    protectionPreviewCounts.NEEDS_DEVELOPER_DECISION;
  return (
    <>
      <TkModalBody scroll>
        <TkFormStack>
          {protectionRows.some((row) => row.overwrite && !row.businessDeveloperOnly) && (
            <TkAlert tone="warning">{t("ecommerce.affiliateTeam.creatorOverrideHint")}</TkAlert>
          )}

          <TkStatGrid minItemWidth="sm">
            <TkMetric
              label={t("ecommerce.affiliateTeam.protectionPreviewTotal")}
              value={String(protectionRows.length)}
            />
            <TkMetric
              label={t("ecommerce.affiliateTeam.protectionPreviewAssigned")}
              value={String(protectionPreviewCounts.ASSIGNED)}
            />
            <TkMetric
              label={t("ecommerce.affiliateTeam.protectionPreviewOnly")}
              value={String(protectionPreviewCounts.PROTECTION_ONLY)}
            />
            <TkMetric
              label={t("ecommerce.affiliateTeam.protectionPreviewAttention")}
              value={String(attentionCount)}
            />
          </TkStatGrid>

          <TkPanel padding="none" clip>
            <TkPanelHeader
              title={t("ecommerce.affiliateTeam.importPreview")}
              description={protectionImportFileName}
              actions={
                <>
                  {protectionPreviewCounts.ERROR > 0 && (
                    <TkButton
                      variant="secondary"
                      size="sm"
                      type="button"
                      onClick={() => void exportFailedProtectionRows()}
                      disabled={protectionImportBusy}
                    >
                      {t("ecommerce.affiliateTeam.exportFailedRows")}
                    </TkButton>
                  )}
                  <TkButton
                    variant="secondary"
                    size="sm"
                    type="button"
                    onClick={() => setProtectionImportView("ADD")}
                    disabled={protectionImportBusy}
                  >
                    {t("ecommerce.affiliateTeam.protectionImportContinueAdding")}
                  </TkButton>
                </>
              }
            />
            <TkTableFrame variant="embedded">
              <table>
                <thead>
                  <tr>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateTeam.protectionPreviewRow")}
                    </th>
                    <th>{t("ecommerce.affiliateTeam.creatorIdentity")}</th>
                    <th>{t("ecommerce.affiliateTeam.assignDeveloper")}</th>
                    <th>{t("ecommerce.affiliateTeam.creatorUpdatePlannedChanges")}</th>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateTeam.protectionPreviewOutcome")}
                    </th>
                    <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                      <span className="sr-only">
                        {t("common.actions", { defaultValue: "Actions" })}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProtectionRows.map((row) => {
                    const disposition = classifyAffiliateProtectionPreviewRow(row);
                    const statusLabel =
                      disposition === "ERROR"
                        ? row.error
                        : disposition === "EXCLUDED"
                          ? t("ecommerce.affiliateTeam.excludedFromImport")
                          : disposition === "NEEDS_DEVELOPER_DECISION"
                            ? t("ecommerce.affiliateTeam.protectionImportNeedsDecision")
                            : disposition === "ASSIGNED"
                              ? t("ecommerce.affiliateTeam.protectionImportAssigned", {
                                  name: row.businessDeveloperName,
                                })
                              : t("ecommerce.affiliateTeam.protectionImportUnassigned");
                    const plannedChanges = row.businessDeveloperOnly
                      ? t("ecommerce.affiliateTeam.creatorUpdateBdOnlyHint")
                      : [
                          row.sellerProvidedUid
                            ? `${t("ecommerce.affiliateWorkspace.sellerProvidedUid")}: ${row.sellerProvidedUid}`
                            : row.overwrite
                              ? t("ecommerce.affiliateTeam.creatorOverrideClearSellerUid")
                              : null,
                          row.sellerNote
                            ? `${t("ecommerce.affiliateWorkspace.sellerNote")}: ${row.sellerNote}`
                            : row.overwrite
                              ? t("ecommerce.affiliateTeam.creatorOverrideClearSellerNote")
                              : null,
                          row.protect
                            ? t("ecommerce.affiliateTeam.creatorUpdateProtectAction")
                            : row.overwrite
                              ? t("ecommerce.affiliateTeam.creatorOverrideUnprotect")
                              : null,
                          row.overwrite ? t("ecommerce.affiliateTeam.creatorOverrideTags") : null,
                          ...row.manualTagNames.map((name) => `#${name}`),
                        ]
                          .filter(Boolean)
                          .join(" · ") || t("ecommerce.affiliateTeam.creatorUpdateBdOnly");
                    return (
                      <tr key={row.rowNumber}>
                        <td className="tk-v1-table-cell-shrink">#{row.rowNumber}</td>
                        <td>
                          <strong>{row.username ? `@${row.username}` : row.creatorOpenId}</strong>
                        </td>
                        <td>
                          {row.businessDeveloperName ||
                            (row.overwrite
                              ? t("ecommerce.affiliateTeam.creatorOverrideClearBd")
                              : "—")}
                        </td>
                        <td>
                          <span className="tk-v1-table-truncate" title={plannedChanges}>
                            {plannedChanges}
                          </span>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          <TkBadge tone={PREVIEW_OUTCOME_TONE[disposition]}>{statusLabel}</TkBadge>
                        </td>
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                          <TkIconButton
                            variant="ghost"
                            size="sm"
                            label={t("ecommerce.affiliateTeam.removePreviewRow")}
                            onClick={() => removeProtectionRow(row.rowNumber)}
                            disabled={protectionImportBusy}
                          >
                            <CloseIcon />
                          </TkIconButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TkTableFrame>
            <TkPanelFooter>
              <TkPagination
                {...paginationLabels(t)}
                summary={paginationSummary(t, {
                  page: protectionPreviewPage + 1,
                  pageSize: PROTECTION_PREVIEW_PAGE_SIZE,
                  shown: visibleProtectionRows.length,
                  total: protectionRows.length,
                })}
                page={protectionPreviewPage + 1}
                pageCount={protectionPreviewTotalPages}
                onPageChange={(page) => setProtectionPreviewPage(page - 1)}
              />
            </TkPanelFooter>
          </TkPanel>

          {protectionImportProgress && (
            <div className="affiliate-protection-import-live-progress" aria-live="polite">
              <div>
                <strong>
                  {t(
                    "ecommerce.affiliateTeam.protectionImportBatchProgress",
                    protectionImportProgress,
                  )}
                </strong>
                <span>
                  {Math.round(
                    (protectionImportProgress.completed / protectionImportProgress.total) * 100,
                  )}
                  %
                </span>
              </div>
              <progress
                max={protectionImportProgress.total}
                value={protectionImportProgress.completed}
                aria-label={t(
                  "ecommerce.affiliateTeam.protectionImportBatchProgress",
                  protectionImportProgress,
                )}
              />
            </div>
          )}
        </TkFormStack>
      </TkModalBody>

      <TkModalFooter
        cancel={
          <TkButton
            variant="secondary"
            type="button"
            onClick={closeProtectionImport}
            disabled={protectionImportBusy}
          >
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            type="button"
            onClick={
              protectionImportPhase === "AWAITING_CONFIRMATION"
                ? () => setProtectionImportView("RESOLVE")
                : submitProtectionRows
            }
            disabled={
              protectionImportBusy || protectionRows.every((row) => row.error || row.excluded)
            }
          >
            {protectionImportProgress
              ? t("ecommerce.affiliateTeam.protectionImportBatchProgress", protectionImportProgress)
              : protectionImportPhase === "AWAITING_CONFIRMATION"
                ? t("ecommerce.affiliateTeam.resolveDevelopers")
                : t("ecommerce.affiliateTeam.importValid", {
                    count: protectionRows.filter((row) => !row.error && !row.excluded).length,
                  })}
          </TkButton>
        }
      />
    </>
  );
}
