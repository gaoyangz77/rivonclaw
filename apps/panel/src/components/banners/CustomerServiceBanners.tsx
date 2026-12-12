import { useTranslation } from "react-i18next";
import { TkBadge, TkBanner, TkPrivate } from "../design-system/index.js";

export interface CustomerServiceRoutingProblem {
  shopId: string;
  shopName: string;
  /**
   * Whether `shopName` is the platform-issued name rather than the operator's
   * own alias. Resolved by the caller with `shopDisplayLabel`, because only the
   * caller still holds the shop it came from.
   */
  shopNameSensitive: boolean;
  issue: "invalid_channel" | "missing_context_token";
}

interface CustomerServiceBridgeBannerProps {
  show: boolean;
  state: string;
  reconnectAttempt: number;
}

export function CustomerServiceBridgeBanner({
  show,
  state,
  reconnectAttempt,
}: CustomerServiceBridgeBannerProps) {
  const { t } = useTranslation();
  if (!show) return null;

  return (
    <TkBanner tone="warning">
      {state === "reconnecting" && <span className="tk-v1-spinner" aria-hidden="true" />}
      {state === "reconnecting"
        ? t("ecommerce.shopDrawer.aiCS.bridgeReconnecting", { attempt: reconnectAttempt })
        : t("ecommerce.shopDrawer.aiCS.bridgeDisconnected")}
    </TkBanner>
  );
}

interface CustomerServiceRoutingBannerProps {
  problems: readonly CustomerServiceRoutingProblem[];
}

export function CustomerServiceRoutingBanner({ problems }: CustomerServiceRoutingBannerProps) {
  const { t } = useTranslation();
  if (problems.length === 0) return null;

  return (
    <TkBanner
      tone="warning"
      role="alert"
      className="customer-service-routing-banner"
      title={t("ecommerce.customerServiceRoutingUnavailableTitle")}
    >
      <span className="customer-service-routing-banner-items">
        {problems.map((problem) => (
          <TkBadge tone="warning" key={problem.shopId}>
            <TkPrivate as="strong" sensitive={problem.shopNameSensitive}>
              {problem.shopName}
            </TkPrivate>{" "}
            {t(`ecommerce.customerServiceRoutingIssue_${problem.issue}`)}
          </TkBadge>
        ))}
      </span>
    </TkBanner>
  );
}
