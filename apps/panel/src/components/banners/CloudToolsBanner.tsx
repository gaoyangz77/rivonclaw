import { useTranslation } from "react-i18next";
import { TkBanner } from "../design-system/index.js";

interface CloudToolsBannerProps {
  state: string;
}

export function CloudToolsBanner({ state }: CloudToolsBannerProps) {
  const { t } = useTranslation();
  if (state !== "unavailable") return null;

  return (
    <TkBanner
      tone="warning"
      role="alert"
      className="customer-service-routing-banner"
      title={t("common.cloudToolsUnavailableTitle")}
    >
      <span>{t("common.cloudToolsUnavailableBody")}</span>
    </TkBanner>
  );
}
