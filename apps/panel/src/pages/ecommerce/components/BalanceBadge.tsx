import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import type { Shop } from "@rivonclaw/core/models";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useRuntimeStatus } from "../../../store/RuntimeStatusProvider.js";
import { entitlementStatusLabel } from "../../../components/billing/billing-labels.js";
import { ShopAiStateBadge } from "../../../components/ecommerce/ShopAiStateBadge.js";
import { TkBadge } from "../../../components/design-system/index.js";
import { hostSupports } from "../../../host/index.js";

const ASSIGNMENT_BADGE = {
  unassigned: {
    tone: "warning",
    labelKey: "ecommerce.customerServiceDeviceStatus.notRunning",
  },
  current_device: {
    tone: "success",
    labelKey: "ecommerce.customerServiceDeviceStatus.currentDevice",
  },
  other_device: {
    tone: "info",
    labelKey: "ecommerce.customerServiceDeviceStatus.otherDevice",
  },
} as const;

const CLOUD_BADGE = {
  tone: "success",
  labelKey: "ecommerce.customerServiceDeviceStatus.cloud",
} as const;

export const BalanceBadge = observer(function BalanceBadge({
  shop,
}: {
  shop: Shop;
}): JSX.Element | null {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const runtimeStatus = useRuntimeStatus();
  if (!shop.services?.customerService?.enabled) {
    return <ShopAiStateBadge kind="customerService" enabled={false} />;
  }
  const entitlement =
    entityStore.billingOverview?.shops.find((item) => item.shopId === shop.id)?.customerService ??
    null;
  // The plan state is not loaded yet (or the host has none): the AI state is still known.
  if (!entitlement) return <ShopAiStateBadge kind="customerService" enabled />;

  // A browser has no device: the backend runner is the only place a service runs.
  const servedByCloud =
    !hostSupports("csBridge") && shop.services.customerService.executor === "BACKEND";
  const assignmentBadge = servedByCloud
    ? CLOUD_BADGE
    : ASSIGNMENT_BADGE[shop.customerServiceDeviceAssignment(runtimeStatus.deviceId)];

  return (
    <div className="shop-service-badges">
      <ShopAiStateBadge kind="customerService" enabled />
      <TkBadge tone={entitlement.allowed ? "success" : "warning"}>
        {entitlementStatusLabel(t, entitlement)}
      </TkBadge>
      {entitlement.allowed ? (
        <TkBadge tone={assignmentBadge.tone}>{t(assignmentBadge.labelKey)}</TkBadge>
      ) : null}
    </div>
  );
});
