import { useState, type Dispatch, type SetStateAction } from "react";
import { useLazyQuery, useQuery } from "@apollo/client/react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
} from "../../../api/shops-queries.js";
import { useToast } from "../../../components/Toast.js";
import { AFFILIATE_CAMPAIGN_NAME_MAX_LENGTH } from "../affiliate-campaign-name.js";
import {
  type CampaignForm,
  type CampaignProductForm,
  type CampaignProductPreview,
} from "../affiliate-campaign-form.js";
import { campaignErrorMessage } from "../affiliate-campaign-view.js";

export interface ShopProductOption {
  productId: string;
  title: string;
  coverImage?: string | null;
  status?: string | null;
  priceMin?: string | null;
  priceMax?: string | null;
}

/**
 * The offer on the wizard's first step: product rows (the first one is the product discovery
 * searches on and the message names), what TikTok returned for each id, the shop's own products to
 * pick from, and the "this product changed" decision for the lead product.
 */
export function useCampaignWizardProducts({
  form,
  setForm,
  wizardOpen,
  nameEdited,
}: {
  form: CampaignForm;
  setForm: Dispatch<SetStateAction<CampaignForm>>;
  wizardOpen: boolean;
  nameEdited: boolean;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  // Keyed by product id so each row can show what it resolved to. The lead product's entry is also
  // what the backend freezes as the Campaign snapshot.
  const [productPreviews, setProductPreviews] = useState<Record<string, CampaignProductPreview>>(
    {},
  );
  const [fetchingProductId, setFetchingProductId] = useState("");
  const [pendingProductResolution, setPendingProductResolution] =
    useState<CampaignProductPreview | null>(null);
  const [resolveProduct, resolveProductState] = useLazyQuery<
    { affiliateCampaignProductPreview: GQL.AffiliateCampaignProductPreview },
    { input: GQL.ResolveAffiliateCampaignProductInput }
  >(AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY);
  const shopProductsQuery = useQuery<
    { ecommerceSearchProducts: ShopProductOption[] },
    { shopId: string; limit: number }
  >(ECOMMERCE_SEARCH_PRODUCTS_QUERY, {
    variables: { shopId: form.shopId, limit: 12 },
    skip: !wizardOpen || !form.shopId,
    fetchPolicy: "cache-first",
  });
  const shopProducts = shopProductsQuery.data?.ecommerceSearchProducts ?? [];

  const leadProductId = form.products[0]?.productId.trim() ?? "";
  const productPreview = leadProductId ? (productPreviews[leadProductId] ?? null) : null;

  const updateProduct = (index: number, patch: Partial<CampaignProductForm>) => {
    setForm((current) => ({
      ...current,
      products: current.products.map((product, position) =>
        position === index ? { ...product, ...patch } : product,
      ),
    }));
  };

  const addProduct = () => {
    setForm((current) => ({
      ...current,
      products: [
        ...current.products,
        { productId: "", commissionRate: "10", shopAdsCommissionRate: "5" },
      ],
    }));
  };

  const removeProduct = (index: number) => {
    setForm((current) => ({
      ...current,
      // The first row drives discovery and the message, so dropping it promotes the next one
      // rather than leaving the Campaign without a lead product.
      products:
        current.products.length > 1
          ? current.products.filter((_product, position) => position !== index)
          : current.products,
    }));
  };

  const applyProductResolution = (preview: CampaignProductPreview, index = 0) => {
    setForm((current) => ({
      ...current,
      products: current.products.map((product, position) =>
        position === index ? { ...product, productId: preview.productId } : product,
      ),
      ...(index === 0 ? { refreshProductSnapshot: true, messageProductName: "" } : {}),
    }));
    setProductPreviews((current) => ({ ...current, [preview.productId]: preview }));
    setPendingProductResolution(null);
  };

  const fetchProduct = async (index: number) => {
    const productId = form.products[index]?.productId.trim() ?? "";
    if (!form.shopId || !productId) {
      showToast(t("ecommerce.affiliateCampaign.completeShopProduct"), "error");
      return;
    }
    setFetchingProductId(productId);
    try {
      const result = await resolveProduct({
        variables: { input: { shopId: form.shopId, productId } },
      });
      const preview = result.data?.affiliateCampaignProductPreview;
      if (!preview) throw new Error(t("ecommerce.affiliateCampaign.productFetchFailed"));
      // Only the lead product is frozen onto the Campaign, so only it can present the seller with
      // a "this product changed" decision.
      if (index === 0 && productPreview && productPreview.snapshotHash !== preview.snapshotHash) {
        setPendingProductResolution(preview);
        return;
      }
      applyProductResolution(preview, index);
      showToast(t("ecommerce.affiliateCampaign.productFetched"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setFetchingProductId("");
    }
  };

  const selectShopProduct = async (item: { productId: string; title: string }) => {
    updateProduct(0, { productId: item.productId });
    if (!nameEdited && !form.name.trim()) {
      setForm((current) => ({
        ...current,
        name: item.title.slice(0, AFFILIATE_CAMPAIGN_NAME_MAX_LENGTH).trim(),
      }));
    }
    setPendingProductResolution(null);
    if (!form.shopId) return;
    setFetchingProductId(item.productId);
    try {
      const result = await resolveProduct({
        variables: { input: { shopId: form.shopId, productId: item.productId } },
      });
      const preview = result.data?.affiliateCampaignProductPreview;
      if (preview) applyProductResolution(preview, 0);
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setFetchingProductId("");
    }
  };

  /** A new shop makes every fetched product and any pending "changed" decision stale. */
  const clearResolutions = () => {
    setProductPreviews({});
    setPendingProductResolution(null);
  };

  return {
    leadProductId,
    productPreview,
    productPreviews,
    setProductPreviews,
    pendingProductResolution,
    setPendingProductResolution,
    fetchingProductId,
    fetching: resolveProductState.loading,
    shopProducts,
    updateProduct,
    addProduct,
    removeProduct,
    fetchProduct,
    applyProductResolution,
    selectShopProduct,
    clearResolutions,
  };
}
