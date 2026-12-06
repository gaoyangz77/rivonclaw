import { useTranslation } from "react-i18next";
import {
  TkModal as Modal,
  TkModalHeader,
  TkModalSteps,
} from "../../../components/design-system/index.js";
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
      <TkModalSteps
        label={t("ecommerce.affiliateTeam.protectionImportSteps")}
        steps={[
          { id: "ADD", label: t("ecommerce.affiliateTeam.protectionImportStepAdd") },
          { id: "RESOLVE", label: t("ecommerce.affiliateTeam.protectionImportStepResolve") },
          { id: "PREVIEW", label: t("ecommerce.affiliateTeam.protectionImportStepReview") },
        ]}
        current={protectionImportView}
      />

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
