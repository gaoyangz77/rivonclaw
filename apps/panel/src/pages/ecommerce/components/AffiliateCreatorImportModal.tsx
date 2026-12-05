import { useTranslation } from "react-i18next";
import { CheckIcon } from "../../../components/icons.js";
import { TkModal as Modal, TkModalHeader } from "../../../components/design-system/index.js";
import type { useAffiliateCreatorImport } from "../hooks/useAffiliateCreatorImport.js";
import { AffiliateCreatorImportAddStep } from "./AffiliateCreatorImportAddStep.js";
import { AffiliateCreatorImportPreviewStep } from "./AffiliateCreatorImportPreviewStep.js";
import { AffiliateCreatorImportResolveStep } from "./AffiliateCreatorImportResolveStep.js";

/** The dialog of the Creator spreadsheet import: its step rail and the step in view (add the file, settle unknown BD names, review and import). */
export function AffiliateCreatorImportModal({
  importer,
}: {
  importer: ReturnType<typeof useAffiliateCreatorImport>;
}) {
  const { t } = useTranslation();
  const {
    protectionImportOpen,
    closeProtectionImport,
    protectionImportBusy,
    protectionImportView,
  } = importer;
  return (
    <Modal
      isOpen={protectionImportOpen}
      onClose={closeProtectionImport}
      title={t("ecommerce.affiliateTeam.protectionImportModalTitle")}
      size="xl"
      className="affiliate-team-tokens"
      padding="none"
      hideHeader
      closeLabel={t("common.close")}
      preventBackdropClose={protectionImportBusy}
      portal
    >
      <TkModalHeader title={t("ecommerce.affiliateTeam.protectionImportModalTitle")} />
      <div
        className="affiliate-protection-import-steps"
        aria-label={t("ecommerce.affiliateTeam.protectionImportSteps")}
      >
        {(
          [
            ["ADD", t("ecommerce.affiliateTeam.protectionImportStepAdd")],
            ["RESOLVE", t("ecommerce.affiliateTeam.protectionImportStepResolve")],
            ["PREVIEW", t("ecommerce.affiliateTeam.protectionImportStepReview")],
          ] as const
        ).map(([view, label], index) => {
          const currentIndex =
            protectionImportView === "ADD" ? 0 : protectionImportView === "RESOLVE" ? 1 : 2;
          const completed = index < currentIndex;
          return (
            <div
              className={`affiliate-protection-import-step ${view === protectionImportView ? "is-active" : ""} ${completed ? "is-complete" : ""}`}
              key={view}
            >
              <span>{completed ? <CheckIcon /> : index + 1}</span>
              <strong>{label}</strong>
            </div>
          );
        })}
      </div>

      {protectionImportView === "ADD" && <AffiliateCreatorImportAddStep importer={importer} />}

      {protectionImportView === "RESOLVE" && (
        <AffiliateCreatorImportResolveStep importer={importer} />
      )}

      {protectionImportView === "PREVIEW" && (
        <AffiliateCreatorImportPreviewStep importer={importer} />
      )}
    </Modal>
  );
}
