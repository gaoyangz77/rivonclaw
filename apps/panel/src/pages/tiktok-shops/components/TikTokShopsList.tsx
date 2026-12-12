import { useTranslation } from "react-i18next";
import type { Shop } from "@rivonclaw/core/models";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import {
  getAuthStatusBadgeTone,
  needsPromotionPriceReauthorization,
} from "../tiktok-shops-utils.js";
import { ShopAiStateBadge } from "../../../components/ecommerce/ShopAiStateBadge.js";
import { entitlementStatusLabel } from "../../../components/billing/billing-labels.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkInteractiveTableRow,
  TkPrivate,
  TkTableFrame,
} from "../../../components/design-system/index.js";

interface TikTokShopsListProps {
  shops: Shop[];
  oauthLoading: boolean;
  oauthWaiting: boolean;
  onConnectClick: () => void;
  onView: (shopId: string) => void;
  onReauthorize: (shopId: string) => void;
  onDelete: (shopId: string) => void;
}

export function TikTokShopsList({
  shops,
  oauthLoading,
  oauthWaiting,
  onConnectClick,
  onView,
  onReauthorize,
  onDelete,
}: TikTokShopsListProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();

  function renderCsAccessBadge(shop: Shop) {
    const aiOn = shop.services?.customerService?.enabled ?? false;
    const entitlement = aiOn
      ? (entityStore.billingOverview?.shops.find((item) => item.shopId === shop.id)
          ?.customerService ?? null)
      : null;
    return (
      <>
        <ShopAiStateBadge kind="customerService" enabled={aiOn} />
        {aiOn && !entitlement && <TkBadge tone="neutral">{t("common.loading")}</TkBadge>}
        {entitlement && (
          <TkBadge tone={entitlement.allowed ? "success" : "warning"}>
            {entitlementStatusLabel(t, entitlement)}
          </TkBadge>
        )}
      </>
    );
  }

  const promotionPriceReauthorizeNeeded = shops.some(needsPromotionPriceReauthorization);

  return (
    <>
      {promotionPriceReauthorizeNeeded && (
        <TkAlert tone="info">{t("tiktokShops.promotionPriceReauthorizeHint")}</TkAlert>
      )}
      <TkPanel as="section" padding="none" clip>
        <TkPanelHeader
          headingLevel={2}
          title={t("tiktokShops.connectedShops")}
          actions={
            <TkButton
              variant="primary"
              onClick={onConnectClick}
              disabled={oauthLoading || oauthWaiting}
            >
              {t("tiktokShops.connectShop")}
            </TkButton>
          }
        />

        {shops.length === 0 ? (
          <TkPanelBody>
            <TkEmptyState headingLevel={3} title={t("tiktokShops.noShops")} />
          </TkPanelBody>
        ) : (
          <TkTableFrame variant="embedded" nowrap>
            <table className="shop-table">
              <thead>
                <tr>
                  <th className="shop-table-col-name">{t("tiktokShops.tableHeaders.name")}</th>
                  <th className="tk-v1-table-cell-shrink">
                    {t("tiktokShops.tableHeaders.region")}
                  </th>
                  <th className="tk-v1-table-cell-shrink">
                    {t("tiktokShops.tableHeaders.authStatus")}
                  </th>
                  <th className="tk-v1-table-cell-shrink">
                    {t("ecommerce.shopAi.customerService")}
                  </th>
                  <th className="tk-v1-table-cell-shrink">{t("ecommerce.shopAi.affiliate")}</th>
                  <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                    {t("tiktokShops.tableHeaders.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {shops.map((shop) => {
                  return (
                    <TkInteractiveTableRow
                      key={shop.id}
                      aria-label={`${t("tiktokShops.view")} ${shop.shopName}`}
                      onActivate={() => onView(shop.id)}
                    >
                      <td>
                        <TkPrivate
                          className="tk-v1-table-record-name shop-table-name"
                          title={shop.shopName}
                        >
                          {shop.shopName}
                        </TkPrivate>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        {formatShopRegionLabel(shop.region, t)}
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
                          {t(`tiktokShops.authStatus_${shop.authStatus}`)}
                        </TkBadge>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkCluster nowrap>{renderCsAccessBadge(shop)}</TkCluster>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <ShopAiStateBadge
                          kind="affiliate"
                          enabled={shop.services?.affiliateService?.enabled ?? false}
                        />
                      </td>
                      <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                        <TkCluster nowrap justify="end">
                          {(shop.authStatus === "TOKEN_EXPIRED" ||
                            needsPromotionPriceReauthorization(shop)) && (
                            <TkButton
                              variant={
                                shop.authStatus === "TOKEN_EXPIRED" ? "primary" : "secondary"
                              }
                              size="sm"
                              onClick={() => onReauthorize(shop.id)}
                              disabled={oauthLoading || oauthWaiting}
                            >
                              {t("tiktokShops.reauthorize")}
                            </TkButton>
                          )}
                          <TkButton variant="danger" size="sm" onClick={() => onDelete(shop.id)}>
                            {t("tiktokShops.disconnect")}
                          </TkButton>
                        </TkCluster>
                      </td>
                    </TkInteractiveTableRow>
                  );
                })}
              </tbody>
            </table>
          </TkTableFrame>
        )}
      </TkPanel>
    </>
  );
}
