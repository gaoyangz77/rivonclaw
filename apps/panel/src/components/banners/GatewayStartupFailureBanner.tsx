import { useTranslation } from "react-i18next";
import { TkBanner } from "../design-system/index.js";

interface GatewayStartupFailureBannerProps {
  /** The gateway's own startup failure reason; empty while there is none. */
  reason: string;
}

export function GatewayStartupFailureBanner({ reason }: GatewayStartupFailureBannerProps) {
  const { t } = useTranslation();
  if (!reason) return null;

  return (
    <TkBanner
      tone="warning"
      role="alert"
      className="customer-service-routing-banner"
      title={t("common.gatewayStartupFailedTitle")}
    >
      <span>{t("common.gatewayStartupFailedBody")}</span>
      <span className="gateway-startup-failure-reason">{reason}</span>
    </TkBanner>
  );
}
