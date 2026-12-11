import { useTranslation } from "react-i18next";
import { DownloadIcon } from "../../../components/icons.js";
import {
  TkAlert,
  TkButton,
  TkDropZone,
  TkFormStack,
  TkModalBody,
  TkSegmented,
} from "../../../components/design-system/index.js";
import type { useAffiliateCreatorImport } from "../hooks/useAffiliateCreatorImport.js";

/** Step 1 of the Creator import: choose the update mode, get the template, add the file. */
export function AffiliateCreatorImportAddStep({
  importer,
}: {
  importer: ReturnType<typeof useAffiliateCreatorImport>;
}) {
  const { t } = useTranslation();
  const {
    protectionImportBusy,
    protectionImportPhase,
    creatorUpdateMode,
    setCreatorUpdateMode,
    fileInputRef,
    handleProtectionFile,
    handleProtectionDrop,
    protectionDragActive,
    setProtectionDragActive,
    downloadTemplate,
  } = importer;
  return (
    <TkModalBody scroll>
      <TkFormStack>
        <TkSegmented
          items={[
            {
              id: "BD_ONLY",
              label: t("ecommerce.affiliateTeam.creatorUpdateBdOnlyMode"),
              disabled: protectionImportBusy,
            },
            {
              id: "FULL",
              label: t("ecommerce.affiliateTeam.creatorUpdateFull"),
              disabled: protectionImportBusy,
            },
          ]}
          value={creatorUpdateMode}
          onChange={(value) => setCreatorUpdateMode(value as "FULL" | "BD_ONLY")}
          label={t("ecommerce.affiliateTeam.creatorUpdateMode")}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          hidden
          onChange={handleProtectionFile}
        />
        <TkAlert
          tone="info"
          title={t("ecommerce.affiliateTeam.protectionTemplateTitle")}
          actions={
            <TkButton
              variant="secondary"
              leadingIcon={<DownloadIcon />}
              type="button"
              onClick={() => void downloadTemplate()}
              disabled={protectionImportBusy}
            >
              {t("ecommerce.affiliateTeam.downloadTemplate")}
            </TkButton>
          }
        >
          <div>
            {t(
              creatorUpdateMode === "BD_ONLY"
                ? "ecommerce.affiliateTeam.creatorUpdateBdOnlyHint"
                : "ecommerce.affiliateTeam.protectionTemplateHint",
            )}
          </div>
          <div>
            {t("ecommerce.affiliateTeam.templateInstructionsSheetHint", {
              sheet: t("ecommerce.affiliateTeam.templateInstructionsSheetName"),
            })}
          </div>
        </TkAlert>
        <TkDropZone
          dragging={protectionDragActive}
          busy={protectionImportPhase === "PARSING"}
          icon={<DownloadIcon />}
          title={
            protectionImportPhase === "PARSING"
              ? t("ecommerce.affiliateTeam.protectionImportParsing")
              : t("ecommerce.affiliateTeam.protectionImportDropTitle")
          }
          description={t("ecommerce.affiliateTeam.protectionImportDropHint")}
          action={
            <TkButton
              variant="secondary"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={protectionImportBusy}
            >
              {t("ecommerce.affiliateTeam.protectionImportChooseFile")}
            </TkButton>
          }
          hint=".xlsx · .xls · .csv"
          onDragEnter={(event) => {
            event.preventDefault();
            if (!protectionImportBusy) setProtectionDragActive(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setProtectionDragActive(false);
            }
          }}
          onDrop={handleProtectionDrop}
        />
      </TkFormStack>
    </TkModalBody>
  );
}
