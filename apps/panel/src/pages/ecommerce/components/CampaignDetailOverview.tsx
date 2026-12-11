import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import { campaignCreatorLabel } from "../affiliate-campaign-access.js";

import { CopyIcon } from "../../../components/icons.js";

import { ProductTableCell } from "../../../components/ecommerce/ProductTableCell.js";

import {
  TkButton,
  TkCluster,
  TkFormStack,
  TkKeyValueList,
  TkBadge,
  TkPanel,
  TkPanelBody,
  TkPrivate,
  TkTableFrame,
  TkText,
} from "../../../components/design-system/index.js";

import {
  affiliateCampaignCommissionRange,
  campaignSkipsDirectMessage,
} from "../affiliate-campaign-form.js";
import {
  campaignLeadProductId,
  campaignReadinessMessage,
  campaignStrategyLabel,
} from "../affiliate-campaign-view.js";

import { campaignShopDisplayName } from "../affiliate-campaign-view.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { CampaignDetail } from "../hooks/useCampaignDetail.js";

type PanelShop = ReturnType<typeof useEntityStore>["shops"][number];

export function CampaignDetailOverview({
  selectedCampaign,
  detail,
  shops,
}: {
  selectedCampaign: GQL.AffiliateCampaign;
  detail: CampaignDetail;
  shops: readonly PanelShop[];
}) {
  const { t } = useTranslation();
  const { selectionReadiness, selectedCampaignProductSummaries, copyCampaignProductId } = detail;
  const selectedCampaignShop = shops.find((shop) => shop.id === selectedCampaign.shopId);
  const selectedCampaignShopLabel = campaignShopDisplayName(
    selectedCampaignShop,
    selectedCampaign.shopId,
  );
  return (
    <>
      <TkPanel as="section" padding="none" data-tutorial-id="affiliate-campaign-detail-overview">
        <TkPanelBody>
          <TkFormStack>
            <TkKeyValueList
              items={[
                {
                  id: "shop",
                  label: t("ecommerce.affiliateCampaign.shop"),
                  value: (
                    <>
                      <TkPrivate as="strong" sensitive={selectedCampaignShopLabel.sensitive}>
                        {selectedCampaignShopLabel.text}
                      </TkPrivate>
                      {selectedCampaignShop?.alias?.trim() &&
                        selectedCampaignShop.shopName?.trim() &&
                        selectedCampaignShop.alias.trim() !==
                          selectedCampaignShop.shopName.trim() && (
                          <>
                            {" "}
                            <TkText tone="muted" size="supporting">
                              <TkPrivate>{selectedCampaignShop.shopName.trim()}</TkPrivate>
                            </TkText>
                          </>
                        )}
                    </>
                  ),
                },
                {
                  id: "market",
                  label: t("ecommerce.affiliateCampaign.marketAndTimeZone"),
                  value: `${selectedCampaign.market} · ${selectedCampaign.resolvedTimeZone}`,
                },
                {
                  id: "product",
                  label: t("ecommerce.affiliateCampaign.product"),
                  value: (
                    <ProductTableCell
                      title={selectedCampaign.productSnapshot?.title}
                      imageUrl={selectedCampaign.productSnapshot?.coverImage}
                      skus={selectedCampaign.productSnapshot?.sellerSkus}
                      skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                      productId={campaignLeadProductId(selectedCampaign)}
                      productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                    />
                  ),
                },
              ]}
            />
            <TkCluster>
              <TkBadge
                tone="info"
                title={t(
                  `ecommerce.affiliateCampaign.pacing.${selectedCampaign.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast ? "fastHint" : "uniformHint"}`,
                )}
              >
                {t(
                  `ecommerce.affiliateCampaign.pacing.${selectedCampaign.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast ? "fast" : "uniform"}`,
                )}
              </TkBadge>
              <TkBadge tone="info">
                {campaignStrategyLabel(selectedCampaign.selectionPolicy.strategy, t)}
              </TkBadge>
              <TkBadge tone="info">
                {t("ecommerce.affiliateCampaign.createdByValue", {
                  creator: campaignCreatorLabel(selectedCampaign, t),
                })}
              </TkBadge>
              <TkBadge
                tone={
                  selectionReadiness == null
                    ? "neutral"
                    : selectionReadiness.ready
                      ? "success"
                      : "warning"
                }
                title={
                  selectionReadiness == null
                    ? t("ecommerce.affiliateCampaign.checkingReadiness")
                    : selectionReadiness.ready
                      ? t("ecommerce.affiliateCampaign.ready")
                      : campaignReadinessMessage(selectionReadiness.reasonCode, t)
                }
              >
                {selectionReadiness == null
                  ? t("ecommerce.affiliateCampaign.checkingReadiness")
                  : selectionReadiness.ready
                    ? t("ecommerce.affiliateCampaign.ready")
                    : campaignReadinessMessage(selectionReadiness.reasonCode, t)}
              </TkBadge>
              <TkBadge>
                {t("ecommerce.affiliateCampaign.ordinaryCommissionRate")} ·{" "}
                {affiliateCampaignCommissionRange(
                  selectedCampaign.products.map((product) => product.commissionRatePercent),
                )}
              </TkBadge>
              <TkBadge>
                {t("ecommerce.affiliateCampaign.shopAdsCommissionRate")} ·{" "}
                {affiliateCampaignCommissionRange(
                  selectedCampaign.products.map(
                    (product) =>
                      product.shopAdsCommissionRatePercent ?? product.commissionRatePercent,
                  ),
                )}
              </TkBadge>
              {selectedCampaign.reachProtectedCreators && (
                <TkBadge>{t("ecommerce.affiliateCampaign.reachProtectedCreators")}</TkBadge>
              )}
              {selectedCampaign.excludeOtherBusinessDevelopersCreators && (
                <TkBadge>{t("ecommerce.affiliateCampaign.excludeOtherBdCreators")}</TkBadge>
              )}
              {selectedCampaign.selectionPolicy.strategy !==
                GQL.AffiliateCampaignSelectionStrategy.CreatorList && (
                <TkBadge>
                  {t("ecommerce.affiliateCampaign.verticalCreatorsOnly")}:{" "}
                  {t(
                    selectedCampaign.verticalCreatorsOnly
                      ? "ecommerce.affiliateCampaign.verticalCreatorsOnlyYes"
                      : "ecommerce.affiliateCampaign.verticalCreatorsOnlyNo",
                  )}
                </TkBadge>
              )}
              {campaignSkipsDirectMessage(selectedCampaign.firstTouchMode) && (
                <TkBadge>{t("ecommerce.affiliateCampaign.noDirectMessage")}</TkBadge>
              )}
            </TkCluster>
          </TkFormStack>
        </TkPanelBody>
        {selectedCampaign.products.length > 1 ? (
          <TkTableFrame variant="embedded">
            <table>
              <thead>
                <tr>
                  <th>{t("ecommerce.affiliateCampaign.product")}</th>
                  <th className="tk-v1-table-cell-numeric">
                    {t("ecommerce.affiliateCampaign.ordinaryCommissionRate")}
                  </th>
                  <th className="tk-v1-table-cell-numeric">
                    {t("ecommerce.affiliateCampaign.shopAdsCommissionRate")}
                  </th>
                  <th className="tk-v1-table-cell-end">
                    <span className="tk-v1-label-hidden">
                      {t("ecommerce.affiliateWorkspace.copyProductPlatformId")}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {selectedCampaign.products.map((product, index) => {
                  const productSummary = selectedCampaignProductSummaries.find(
                    (entry) =>
                      entry.shopId === selectedCampaign.shopId &&
                      entry.product.productId === product.productId,
                  )?.product;
                  return (
                    <tr key={product.productId}>
                      <td>
                        <ProductTableCell
                          title={productSummary?.title || `Product ${index + 1}`}
                          imageUrl={productSummary?.coverImage}
                          skus={
                            productSummary?.skus?.[0]?.sellerSku
                              ? [productSummary.skus[0].sellerSku]
                              : undefined
                          }
                          skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                          productId={product.productId}
                          productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                        />
                      </td>
                      <td className="tk-v1-table-cell-numeric">
                        {affiliateCampaignCommissionRange([product.commissionRatePercent])}
                      </td>
                      <td className="tk-v1-table-cell-numeric">
                        {affiliateCampaignCommissionRange([
                          product.shopAdsCommissionRatePercent ?? product.commissionRatePercent,
                        ])}
                      </td>
                      <td className="tk-v1-table-cell-end">
                        <TkButton
                          type="button"
                          size="sm"
                          variant="ghost"
                          leadingIcon={<CopyIcon />}
                          title={product.productId}
                          onClick={() => void copyCampaignProductId(product.productId)}
                        >
                          {t("ecommerce.affiliateWorkspace.copyProductPlatformId")}
                        </TkButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TkTableFrame>
        ) : null}
      </TkPanel>
    </>
  );
}
