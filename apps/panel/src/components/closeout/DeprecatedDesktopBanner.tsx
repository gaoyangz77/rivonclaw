import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { EXTERNAL_LINKS } from "../../lib/external-links.js";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import "./Closeout.css";

/** Deprecated mode (ADR-134): once this device has migrated, every page says Desktop is retired. */
export const DeprecatedDesktopBanner = observer(function DeprecatedDesktopBanner() {
  const { t } = useTranslation();
  const runtimeStatus = useRuntimeStatus();
  if (!runtimeStatus.closeout.deprecated) return null;

  const address = EXTERNAL_LINKS.webApp;
  return (
    <div className="closeout-deprecated-banner" role="alert">
      <span className="closeout-deprecated-banner-title">{t("closeout.bannerTitle")}</span>
      <span>{t("closeout.bannerBody")}</span>
      <a
        className="closeout-deprecated-banner-link"
        href={address}
        target="_blank"
        rel="noreferrer"
      >
        {address}
      </a>
    </div>
  );
});
