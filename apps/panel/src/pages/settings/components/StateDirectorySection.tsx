import { useTranslation } from "react-i18next";
import type { OpenClawStateDirInfo } from "../../../api/index.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkFormStack,
  TkInset,
  TkSection,
  TkStack,
  TkText,
} from "../../../components/design-system/index.js";

interface StateDirectorySectionProps {
  dataDirInfo: OpenClawStateDirInfo;
  dataDirRestartNeeded: boolean;
  saving: boolean;
  isLoggedIn: boolean;
  uploading: boolean;
  handleChangeDataDir: () => void;
  handleResetDataDir: () => void;
  handleUpload: () => void;
}

export function StateDirectorySection({
  dataDirInfo,
  dataDirRestartNeeded,
  saving,
  isLoggedIn,
  uploading,
  handleChangeDataDir,
  handleResetDataDir,
  handleUpload,
}: StateDirectorySectionProps) {
  const { t } = useTranslation();

  return (
    <TkSection
      className="settings-section-data-dir"
      data-tutorial-id="settings-data"
      headingLevel={2}
      title={t("settings.dataDir.title")}
      variant="framed"
    >
      <TkStack divided>
        <TkFormStack>
          <div className="settings-field">
            <span className="tk-v1-label">{t("settings.dataDir.label")}</span>
            <TkCluster>
              <TkInset padding="sm" className="settings-data-dir-path">
                <TkText mono breakAnywhere size="supporting">
                  {dataDirInfo.override ?? dataDirInfo.effective}
                </TkText>
              </TkInset>
              <TkBadge tone={dataDirInfo.override ? "accent" : "neutral"}>
                {dataDirInfo.override
                  ? t("settings.dataDir.custom")
                  : t("settings.dataDir.default")}
              </TkBadge>
            </TkCluster>
            <div className="tk-v1-field-support">{t("settings.dataDir.hint")}</div>
          </div>

          <TkCluster>
            <TkButton variant="secondary" onClick={handleChangeDataDir} disabled={saving}>
              {t("settings.dataDir.change")}
            </TkButton>
            {dataDirInfo.override && (
              <TkButton variant="secondary" onClick={handleResetDataDir} disabled={saving}>
                {t("settings.dataDir.reset")}
              </TkButton>
            )}
          </TkCluster>

          {dataDirRestartNeeded && (
            <TkAlert tone="warning">{t("settings.dataDir.restartNotice")}</TkAlert>
          )}
        </TkFormStack>

        {isLoggedIn && (
          <TkFormStack gap="sm">
            <TkCluster justify="between">
              <TkText strong>{t("settings.logUpload.title")}</TkText>
              <TkButton variant="secondary" size="sm" onClick={handleUpload} loading={uploading}>
                {uploading ? t("settings.logUpload.uploading") : t("settings.logUpload.button")}
              </TkButton>
            </TkCluster>
            <div className="tk-v1-field-support">{t("settings.logUpload.description")}</div>
          </TkFormStack>
        )}
      </TkStack>
    </TkSection>
  );
}
