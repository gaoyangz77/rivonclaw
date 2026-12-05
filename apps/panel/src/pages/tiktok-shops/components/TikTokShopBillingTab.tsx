import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import type { Shop } from "@rivonclaw/core/models";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { CustomerServiceBillingCta } from "../../../components/billing/CustomerServiceBillingCta.js";
import { billingEnumLabel, usagePercentLabel } from "../../../components/billing/billing-labels.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import {
  TkBadge,
  TkCluster,
  TkFormGroup,
  TkFormStack,
  TkItemList,
  TkItemListRow,
} from "../../../components/design-system/index.js";

interface TikTokShopBillingTabProps {
  shop: Shop;
}

export function TikTokShopBillingTab({ shop }: TikTokShopBillingTabProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const entitlement =
    entityStore.billingOverview?.shops.find((item) => item.shopId === shop.id)?.customerService ??
    null;
  const shopLabel = shopDisplayLabel(shop);

  useEffect(() => {
    entityStore.refreshPlanDefinitions().catch(() => {});
    entityStore.refreshBilling().catch(() => {});
  }, [entityStore]);

  return (
    <TkFormStack>
      <CustomerServiceBillingCta
        shopId={shop.id}
        shopName={shopLabel.text}
        shopNameSensitive={shopLabel.sensitive}
        entitlement={entitlement}
      />

      {entitlement?.usage.length ? (
        <TkFormGroup title={t("tiktokShops.modal.billing.credits")} headingLevel={4}>
          <TkItemList divided>
            {entitlement.usage.map((usage) => (
              <TkItemListRow
                key={`${usage.metric}:${usage.window}`}
                title={billingEnumLabel(t, "usageMetric", usage.metric)}
                badges={
                  <TkBadge tone="neutral">
                    {billingEnumLabel(t, "usageWindow", usage.window)}
                  </TkBadge>
                }
                description={
                  <TkCluster>
                    <span>
                      {t("billing.usageUsedPercent", {
                        percent: usagePercentLabel(usage.usedPercent),
                      })}
                    </span>
                    <span>{formatLocalizedDateTime(usage.refreshAt, i18n.language)}</span>
                  </TkCluster>
                }
              />
            ))}
          </TkItemList>
        </TkFormGroup>
      ) : null}
    </TkFormStack>
  );
}
