import { useTranslation } from "react-i18next";
import { TkBanner } from "../design-system/index.js";

interface LlmUnavailableBannerProps {
  show: boolean;
}

export function LlmUnavailableBanner({ show }: LlmUnavailableBannerProps) {
  const { t } = useTranslation();
  if (!show) return null;

  return (
    <TkBanner
      tone="warning"
      role="alert"
      className="customer-service-routing-banner"
      title={t("ecommerce.llmUnavailableTitle")}
    >
      <span>{t("ecommerce.llmUnavailableBody")}</span>
    </TkBanner>
  );
}
