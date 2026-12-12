import { observer } from "mobx-react-lite";
import { RotateCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import { TkGlobalBanner } from "../design-system/index.js";

/**
 * Tells an open tab that the backend serves another Panel build than the one it runs. It stays
 * until the person reloads: no close button, no automatic reload (unsaved input would be lost).
 */
export const PanelReleaseBanner = observer(function PanelReleaseBanner() {
  const { t } = useTranslation();
  const runtimeStatus = useRuntimeStatus();
  if (!runtimeStatus.panelReleaseOutdated) return null;
  return (
    <TkGlobalBanner
      icon={<RotateCw size={16} />}
      title={t("update.panelReleaseLead")}
      actionLabel={t("update.panelReleaseReload")}
      onAction={() => window.location.reload()}
    >
      {t("update.panelReleaseBody")}
    </TkGlobalBanner>
  );
});
