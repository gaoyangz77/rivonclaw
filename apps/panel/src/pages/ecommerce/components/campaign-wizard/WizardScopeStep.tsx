import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkGuidedFocus as GuidedFocus,
  TkPrivate,
  TkProductCard,
  TkProductChip,
  usePrivacyMode,
  TkProductChipGrid,
  TkStepIntro,
  TkText,
} from "../../../../components/design-system/index.js";
import type { SelectOption } from "../../../../components/inputs/Select.js";
import { setPendingReturnWizard } from "../../../../lib/onboarding-state.js";
import {
  campaignProductStatusLabelKey,
  scopeFieldKey,
  type CampaignProductPreview,
} from "../../affiliate-campaign-form.js";
import { formatDateTime } from "../../affiliate-campaign-view.js";
import type { AffiliateCampaignWizard } from "../../hooks/useAffiliateCampaignWizard.js";

function productMeta(
  preview: CampaignProductPreview,
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  const price =
    `$${preview.minimumPriceUsdAmount.toFixed(2)}` +
    (preview.maximumPriceUsdAmount !== preview.minimumPriceUsdAmount
      ? ` – $${preview.maximumPriceUsdAmount.toFixed(2)}`
      : "");
  return [
    preview.categoryPathNames.join(" / "),
    `${price} · ${preview.brandName || t("ecommerce.affiliateCampaign.noBrand")} · ${t("ecommerce.affiliateCampaign.snapshotObservedAt", { time: formatDateTime(preview.observedAt) })}`,
    t("ecommerce.affiliateCampaign.productVerified"),
  ];
}

/** Step 1: which shop and which products the campaign promotes, and what it is called. */
export const WizardScopeStep = observer(function WizardScopeStep({
  wizard,
  shopOptions,
}: {
  wizard: AffiliateCampaignWizard;
  shopOptions: readonly SelectOption[];
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const { form, editing, isGuidedActive, products, shop, refs } = wizard;
  const facts = shop.shopFacts;
  const productsBusy = products.fetching;
  const statusBadge = (preview: CampaignProductPreview) => {
    const key = campaignProductStatusLabelKey(preview.status);
    if (!key) return undefined;
    return <TkBadge tone={preview.status === "ACTIVATE" ? "success" : "neutral"}>{t(key)}</TkBadge>;
  };

  return (
    <TkFormStack data-testid="affiliate-wizard-step-1">
      <TkStepIntro title={t("ecommerce.affiliateCampaign.stepShopTitle")}>
        {t("ecommerce.affiliateCampaign.stepShopDescription")}
      </TkStepIntro>

      <TkFormGroup title={t("ecommerce.affiliateCampaign.shop")}>
        <TkChoiceSelect
          label={t("ecommerce.affiliateCampaign.shop")}
          hideLabel
          width="md"
          value={form.shopId}
          error={wizard.scopeFieldError("shop")}
          onChange={wizard.changeShop}
          options={shopOptions as SelectOption[]}
          searchable
          disabled={editing}
          searchPlaceholder={t("ecommerce.affiliateCampaign.searchShop")}
          placeholder={t("ecommerce.affiliateCampaign.selectShop")}
        />
        {facts && (
          <TkText as="p" size="supporting" tone="secondary">
            {t("ecommerce.affiliateCampaign.wizardUi.marketLabel")} {facts.region ?? "—"} ·{" "}
            {t("ecommerce.affiliateCampaign.wizardUi.timezoneLabel")} {facts.timezone ?? "—"} ·{" "}
            {t("ecommerce.affiliateCampaign.systemDerived")}
          </TkText>
        )}
      </TkFormGroup>

      {/* The name comes after the products: a new Campaign's default name is rendered from the
          shop and lead product, and a name typed before them stops it. */}
      <TkFormGroup title={t("ecommerce.affiliateCampaign.offerTitle")}>
        {!editing && form.shopId && products.shopProducts.length > 0 && (
          <GuidedFocus
            active={isGuidedActive && !wizard.step1ProductReady}
            label={t("onboardingAssistant.coachStep1PickProduct")}
            placement="bottom"
            className="affiliate-wizard-guided-below"
          >
            <div data-testid="affiliate-shop-product-picker">
              <TkText as="p" size="supporting" tone="secondary">
                {t("onboardingAssistant.shopProductsPickerTitle", {
                  shopName: facts?.alias || facts?.shopName || "",
                })}
              </TkText>
              <TkProductChipGrid
                label={t("onboardingAssistant.shopProductsPickerTitle", {
                  shopName: facts?.alias || facts?.shopName || "",
                })}
              >
                {products.shopProducts.map((item) => (
                  <TkProductChip
                    key={item.productId}
                    cover={privacyMode ? null : item.coverImage}
                    title={item.title}
                    meta={[`${item.priceMin ? `$${item.priceMin} · ` : ""}ID ${item.productId}`]}
                    pressed={products.leadProductId === item.productId}
                    disabled={productsBusy}
                    onClick={() => void products.selectShopProduct(item)}
                  />
                ))}
              </TkProductChipGrid>
            </div>
          </GuidedFocus>
        )}
        {form.products.map((product, index) => {
          const rowProductId = product.productId.trim();
          const rowPreview = rowProductId ? (products.productPreviews[rowProductId] ?? null) : null;
          const rowFetching = products.fetchingProductId === rowProductId && productsBusy;
          return (
            // Each product owns its own id, rate, fetch and snapshot, so a resolved product sits
            // under the id it belongs to instead of in a pile below the list.
            <GuidedFocus
              key={`offer-${index}`}
              active={
                isGuidedActive &&
                index === 0 &&
                !wizard.step1ProductReady &&
                products.shopProducts.length === 0
              }
              label={t("onboardingAssistant.coachStep1PickProduct")}
              placement="bottom"
              className="affiliate-wizard-guided-below"
            >
              <TkFormStack gap="sm">
                <div className="tk-v1-form-action-row">
                  <TkField
                    ref={(node) => {
                      refs.scopeFieldRefs.current[scopeFieldKey("productId", index)] = node;
                    }}
                    width="md"
                    label={t("ecommerce.affiliateCampaign.productIdLabel")}
                    error={wizard.scopeFieldError("productId", index)}
                    value={product.productId}
                    disabled={!form.shopId}
                    onChange={(event) => {
                      products.updateProduct(index, { productId: event.target.value.trim() });
                      if (index === 0) {
                        wizard.updateForm("refreshProductSnapshot", false);
                        wizard.updateForm("messageProductName", "");
                      }
                      products.setPendingProductResolution(null);
                    }}
                    placeholder={t("ecommerce.affiliateCampaign.productIdPlaceholder")}
                  />
                  <TkField
                    width="xs"
                    ref={(node) => {
                      refs.scopeFieldRefs.current[scopeFieldKey("ordinaryCommission", index)] = node;
                    }}
                    label={t("ecommerce.affiliateCampaign.ordinaryCommissionColumn")}
                    error={wizard.scopeFieldError("ordinaryCommission", index)}
                    type="number"
                    min={1}
                    max={80}
                    step="0.1"
                    value={product.commissionRate}
                    onChange={(event) =>
                      products.updateProduct(index, { commissionRate: event.target.value })
                    }
                  />
                  <TkField
                    width="xs"
                    ref={(node) => {
                      refs.scopeFieldRefs.current[scopeFieldKey("shopAdsCommission", index)] = node;
                    }}
                    label={t("ecommerce.affiliateCampaign.shopAdsCommissionColumn")}
                    error={wizard.scopeFieldError("shopAdsCommission", index)}
                    type="number"
                    min={1}
                    max={80}
                    step="0.1"
                    value={product.shopAdsCommissionRate}
                    onChange={(event) =>
                      products.updateProduct(index, { shopAdsCommissionRate: event.target.value })
                    }
                  />
                  <TkButton
                    variant="secondary"
                    loading={rowFetching}
                    disabled={!form.shopId || !rowProductId || productsBusy}
                    onClick={() => void products.fetchProduct(index)}
                  >
                    {rowFetching
                      ? t("ecommerce.affiliateCampaign.fetchingProduct")
                      : t("ecommerce.affiliateCampaign.fetchProduct")}
                  </TkButton>
                  <TkButton
                    variant="ghost"
                    disabled={form.products.length < 2}
                    onClick={() => products.removeProduct(index)}
                  >
                    {t("ecommerce.affiliateCampaign.removeProduct")}
                  </TkButton>
                </div>
                {rowPreview && (
                  <TkProductCard
                    cover={privacyMode ? null : rowPreview.coverImage}
                    title={rowPreview.title}
                    status={statusBadge(rowPreview)}
                    meta={productMeta(rowPreview, t)}
                  />
                )}
              </TkFormStack>
            </GuidedFocus>
          );
        })}
        {products.pendingProductResolution && products.productPreview && (
          <TkAlert
            tone="warning"
            title={t("ecommerce.affiliateCampaign.productChanged")}
            actions={
              <>
                <TkButton
                  variant="secondary"
                  size="sm"
                  onClick={() => products.setPendingProductResolution(null)}
                >
                  {t("common.cancel")}
                </TkButton>
                <TkButton
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    products.pendingProductResolution &&
                    products.applyProductResolution(products.pendingProductResolution)
                  }
                >
                  {t("ecommerce.affiliateCampaign.useLatestProduct")}
                </TkButton>
              </>
            }
          >
            <TkPrivate>{products.productPreview.title}</TkPrivate> →{" "}
            <TkPrivate>{products.pendingProductResolution.title}</TkPrivate>
            {" · "}${products.productPreview.minimumPriceUsdAmount.toFixed(2)} → $
            {products.pendingProductResolution.minimumPriceUsdAmount.toFixed(2)}
          </TkAlert>
        )}
        {/* Not gated on the shop: adding a row is just making space to type an id. Only
            resolving one needs a shop. */}
        <div>
          <TkButton variant="secondary" size="sm" onClick={products.addProduct}>
            {t("ecommerce.affiliateCampaign.addProduct")}
          </TkButton>
        </div>
        <TkText as="p" size="supporting" tone="muted">
          {t("ecommerce.affiliateCampaign.offerHint")}
        </TkText>
      </TkFormGroup>

      <TkFormGroup title={t("ecommerce.affiliateCampaign.campaignName")}>
        <TkField
          ref={(node) => {
            refs.scopeFieldRefs.current[scopeFieldKey("name")] = node;
          }}
          width="lg"
          label={t("ecommerce.affiliateCampaign.campaignName")}
          hideLabel
          error={wizard.scopeFieldError("name")}
          value={form.name}
          onChange={(event) => wizard.changeName(event.target.value)}
          placeholder={
            !editing && !products.leadProductId
              ? t("ecommerce.affiliateCampaign.campaignNameAutoPlaceholder")
              : t("ecommerce.affiliateCampaign.campaignNamePlaceholder")
          }
          maxLength={wizard.nameMaxLength}
          hint={editing ? undefined : t("ecommerce.affiliateCampaign.campaignNameDefaultHint")}
          suffix={
            editing ? undefined : (
              <TkButton
                variant="link"
                loading={wizard.restoringDefaultName}
                disabled={!form.shopId || !products.leadProductId || wizard.restoringDefaultName}
                onClick={() => void wizard.restoreDefaultName()}
              >
                {t("ecommerce.affiliateCampaign.useDefaultCampaignName")}
              </TkButton>
            )
          }
        />
      </TkFormGroup>

      {isGuidedActive && (
        <TkAlert
          tone="info"
          data-testid="affiliate-guided-step1-knowledge-tip"
          title={t("onboardingAffiliate.step1KnowledgeTitle")}
          actions={
            <TkButton
              type="button"
              variant="secondary"
              size="sm"
              data-testid="affiliate-guided-open-knowledge"
              onClick={() => {
                setPendingReturnWizard({
                  target: "affiliate",
                  returnPath: "/commerce/affiliate/campaigns",
                });
                wizard.navigateFromGuide("/commerce/product-knowledge");
              }}
            >
              {t("onboardingAffiliate.step1KnowledgeCta")}
            </TkButton>
          }
        >
          {t("onboardingAffiliate.step1KnowledgeBody")}
        </TkAlert>
      )}
    </TkFormStack>
  );
});
