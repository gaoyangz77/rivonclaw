import { useTranslation } from "react-i18next";
import { CloseIcon } from "../../../components/icons.js";
import { TkButton, TkTableFrame } from "../../../components/design-system/index.js";
import { PROTECTION_PREVIEW_PAGE_SIZE } from "../affiliate-creator-import-types.js";
import { classifyAffiliateProtectionPreviewRow } from "../affiliate-protection-import.js";
import type { useAffiliateCreatorImport } from "../hooks/useAffiliateCreatorImport.js";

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
  return (
    <div className="affiliate-protection-import-body is-preview">
      {protectionRows.some((row) => row.overwrite && !row.businessDeveloperOnly) && (
        <p className="form-hint">{t("ecommerce.affiliateTeam.creatorOverrideHint")}</p>
      )}
      <div className="affiliate-protection-preview-toolbar">
        <div>
          <strong>{t("ecommerce.affiliateTeam.importPreview")}</strong>
          <span>{protectionImportFileName}</span>
        </div>
        <div className="affiliate-team-detail-actions">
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
        </div>
      </div>

      <div className="affiliate-protection-preview-summary">
        <div>
          <span>{t("ecommerce.affiliateTeam.protectionPreviewTotal")}</span>
          <strong>{protectionRows.length}</strong>
        </div>
        <div>
          <span>{t("ecommerce.affiliateTeam.protectionPreviewAssigned")}</span>
          <strong>{protectionPreviewCounts.ASSIGNED}</strong>
        </div>
        <div>
          <span>{t("ecommerce.affiliateTeam.protectionPreviewOnly")}</span>
          <strong>{protectionPreviewCounts.PROTECTION_ONLY}</strong>
        </div>
        <div
          className={
            protectionPreviewCounts.ERROR +
              protectionPreviewCounts.EXCLUDED +
              protectionPreviewCounts.NEEDS_DEVELOPER_DECISION >
            0
              ? "has-attention"
              : ""
          }
        >
          <span>{t("ecommerce.affiliateTeam.protectionPreviewAttention")}</span>
          <strong>
            {protectionPreviewCounts.ERROR +
              protectionPreviewCounts.EXCLUDED +
              protectionPreviewCounts.NEEDS_DEVELOPER_DECISION}
          </strong>
        </div>
      </div>

      <TkTableFrame className="affiliate-protection-preview-table">
        <table className="affiliate-protection-preview-grid">
          <colgroup>
            <col className="affiliate-protection-preview-col-row" />
            <col className="affiliate-protection-preview-col-creator" />
            <col className="affiliate-protection-preview-col-owner" />
            <col className="affiliate-protection-preview-col-changes" />
            <col className="affiliate-protection-preview-col-outcome" />
            <col className="affiliate-protection-preview-col-action" />
          </colgroup>
          <thead>
            <tr>
              <th>{t("ecommerce.affiliateTeam.protectionPreviewRow")}</th>
              <th>{t("ecommerce.affiliateTeam.creatorIdentity")}</th>
              <th>{t("ecommerce.affiliateTeam.assignDeveloper")}</th>
              <th>{t("ecommerce.affiliateTeam.creatorUpdatePlannedChanges")}</th>
              <th>{t("ecommerce.affiliateTeam.protectionPreviewOutcome")}</th>
              <th>
                <span className="sr-only">{t("common.actions", { defaultValue: "Actions" })}</span>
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
              return (
                <tr className="affiliate-protection-preview-table-row" key={row.rowNumber}>
                  <td>#{row.rowNumber}</td>
                  <td>
                    <strong>{row.username ? `@${row.username}` : row.creatorOpenId}</strong>
                  </td>
                  <td>
                    {row.businessDeveloperName ||
                      (row.overwrite ? t("ecommerce.affiliateTeam.creatorOverrideClearBd") : "—")}
                  </td>
                  <td className="affiliate-creator-update-actions">
                    {row.businessDeveloperOnly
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
                          .join(" · ") || t("ecommerce.affiliateTeam.creatorUpdateBdOnly")}
                  </td>
                  <td>
                    <em className={`is-${disposition.toLowerCase().replaceAll("_", "-")}`}>
                      {statusLabel}
                    </em>
                  </td>
                  <td>
                    <button
                      className="affiliate-protection-remove"
                      type="button"
                      onClick={() => removeProtectionRow(row.rowNumber)}
                      title={t("ecommerce.affiliateTeam.removePreviewRow")}
                      aria-label={t("ecommerce.affiliateTeam.removePreviewRow")}
                      disabled={protectionImportBusy}
                    >
                      <CloseIcon />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TkTableFrame>

      <div className="affiliate-protection-preview-footer">
        <span>
          {t("ecommerce.affiliateTeam.protectionPreviewRange", {
            from:
              protectionRows.length === 0
                ? 0
                : protectionPreviewPage * PROTECTION_PREVIEW_PAGE_SIZE + 1,
            to: Math.min(
              (protectionPreviewPage + 1) * PROTECTION_PREVIEW_PAGE_SIZE,
              protectionRows.length,
            ),
            total: protectionRows.length,
          })}
        </span>
        <div className="affiliate-pagination">
          <TkButton
            variant="secondary"
            size="sm"
            type="button"
            disabled={protectionPreviewPage === 0}
            onClick={() => setProtectionPreviewPage((page) => Math.max(0, page - 1))}
          >
            ‹
          </TkButton>
          <span>
            {protectionPreviewPage + 1} / {protectionPreviewTotalPages}
          </span>
          <TkButton
            variant="secondary"
            size="sm"
            type="button"
            disabled={protectionPreviewPage + 1 >= protectionPreviewTotalPages}
            onClick={() => setProtectionPreviewPage((page) => page + 1)}
          >
            ›
          </TkButton>
        </div>
      </div>

      {protectionImportProgress && (
        <div className="affiliate-protection-import-live-progress" aria-live="polite">
          <div>
            <strong>
              {t("ecommerce.affiliateTeam.protectionImportBatchProgress", protectionImportProgress)}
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

      <div className="affiliate-protection-import-footer">
        <TkButton
          variant="secondary"
          type="button"
          onClick={closeProtectionImport}
          disabled={protectionImportBusy}
        >
          {t("common.cancel")}
        </TkButton>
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
      </div>
    </div>
  );
}
