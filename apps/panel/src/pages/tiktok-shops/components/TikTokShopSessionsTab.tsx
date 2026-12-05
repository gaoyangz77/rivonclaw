import { useTranslation } from "react-i18next";
import type { Shop } from "@rivonclaw/core/models";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { entitlementStatusLabel } from "../../../components/billing/billing-labels.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import {
  TkBadge,
  TkEmptyState,
  TkKeyValueList,
  type TkKeyValueItem,
} from "../../../components/design-system/index.js";

interface TikTokShopSessionsTabProps {
  shop: Shop;
}

export function TikTokShopSessionsTab({ shop }: TikTokShopSessionsTabProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const entitlement =
    entityStore.billingOverview?.shops.find((item) => item.shopId === shop.id)?.customerService ??
    null;

  if (!entitlement) {
    return <TkEmptyState title={t("tiktokShops.modal.sessions.noData")} />;
  }

  const items: TkKeyValueItem[] = [
    {
      id: "balance",
      label: t("tiktokShops.modal.sessions.balance"),
      value: (
        <TkBadge tone={entitlement.allowed ? "success" : "warning"}>
          {entitlementStatusLabel(t, entitlement)}
        </TkBadge>
      ),
    },
  ];
  if (entitlement.validUntil) {
    items.push({
      id: "validUntil",
      label: t("tiktokShops.detail.balanceExpiry"),
      value: formatLocalizedDate(entitlement.validUntil, i18n.language),
    });
  }

  return <TkKeyValueList items={items} />;
}
