import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApolloClient } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { READ_AFTER_SALE_REQUESTS_QUERY } from "../api/after-sale-queries.js";
import { READ_BAD_REVIEWS_QUERY } from "../api/bad-review-queries.js";
import {
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  CS_CONVERSATION_INBOX_COUNTS_QUERY,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
} from "../api/shops-queries.js";
import { DEMO_STORE_FIXTURE, useOnboardingState } from "../lib/onboarding-state.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";

const URGENT_AFTER_SALE_WINDOW_MS = 12 * 60 * 60 * 1000;

export interface ShopDiagnosticProductPreview {
  productId: string;
  title: string;
  coverImage: string | null;
  priceMin: string | null;
  priceMax: string | null;
}

export interface ShopDiagnosticSamplePreview {
  id: string;
  creatorName: string;
  creatorUsername: string;
  creatorAvatarUrl: string | null;
  productTitle: string;
  followerCount: number | null;
  avgVideoViews: number | null;
  gmv30dUsd: number | null;
  fulfillmentRatePercent: number | null;
}

export interface ShopDiagnosticSnapshot {
  shopId: string;
  shopName: string;
  region: string;
  syncedProductCount: number;
  products: ShopDiagnosticProductPreview[];
  unreadInquiryCount: number;
  escalatedInquiryCount: number;
  pendingSampleCount: number;
  expiringSoonSampleCount: number;
  sampleApplications: ShopDiagnosticSamplePreview[];
  pendingAfterSaleCount: number;
  urgentAfterSaleCount: number;
  badReviewTotalCount: number;
  partialErrors: string[];
}

export interface UseShopDiagnosticSnapshotOptions {
  shopId?: string | null;
  /**
   * Read the snapshot on mount and when the shop changes. Off while the surface that shows it is
   * closed (the first-run dialog is mounted on every page), so a closed dialog asks nothing.
   * `refresh` still reads on demand. Default true.
   */
  enabled?: boolean;
}

function buildDemoSnapshot(): ShopDiagnosticSnapshot {
  return {
    shopId: DEMO_STORE_FIXTURE.shopId,
    shopName: DEMO_STORE_FIXTURE.shopName,
    region: DEMO_STORE_FIXTURE.region,
    syncedProductCount: DEMO_STORE_FIXTURE.syncedProductCount,
    products: DEMO_STORE_FIXTURE.products.map((product) => ({
      productId: product.productId,
      title: product.title,
      coverImage: product.coverImage,
      priceMin: product.priceUsd,
      priceMax: product.priceUsd,
    })),
    unreadInquiryCount: DEMO_STORE_FIXTURE.unreadInquiryCount,
    escalatedInquiryCount: 1,
    pendingSampleCount: DEMO_STORE_FIXTURE.pendingSampleCount,
    expiringSoonSampleCount: 2,
    sampleApplications: DEMO_STORE_FIXTURE.sampleApplications.map((sample) => ({
      id: sample.id,
      creatorName: sample.creatorName,
      creatorUsername: sample.creatorUsername,
      creatorAvatarUrl: null,
      productTitle: sample.productTitle,
      followerCount: sample.followerCount,
      avgVideoViews: sample.avgVideoViews,
      gmv30dUsd: sample.gmv30dUsd,
      fulfillmentRatePercent: sample.fulfillmentRatePercent,
    })),
    pendingAfterSaleCount: DEMO_STORE_FIXTURE.pendingAfterSaleCount,
    urgentAfterSaleCount: DEMO_STORE_FIXTURE.afterSaleRequests.filter(
      (req) => req.deadlineHoursLeft <= 12,
    ).length,
    badReviewTotalCount: DEMO_STORE_FIXTURE.badReviewTotalCount,
    partialErrors: [],
  };
}

function isWithinHours(isoDeadline: string | null | undefined, hoursMs: number): boolean {
  if (!isoDeadline) return false;
  const ts = Date.parse(isoDeadline);
  if (Number.isNaN(ts)) return false;
  const remaining = ts - Date.now();
  return remaining >= 0 && remaining <= hoursMs;
}

function errorMessage(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason);
}

export function useShopDiagnosticSnapshot(options: UseShopDiagnosticSnapshotOptions = {}) {
  const apolloClient = useApolloClient();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();

  const shops = entityStore.shops;
  const requestedShopId = options.shopId ?? null;
  const enabled = options.enabled ?? true;
  const targetShop = requestedShopId
    ? (shops.find((shop) => shop.id === requestedShopId) ?? null)
    : (shops.find((shop) => shop.authStatus === "AUTHORIZED") ?? shops[0] ?? null);

  const targetShopId = targetShop?.id ?? null;
  const targetShopName = targetShop?.alias?.trim() || targetShop?.shopName || "";
  const targetShopRegion = targetShop?.region ?? "US";

  const isDemo = onboarding.demoModeActive && shops.length === 0;
  const demoSnapshot = useMemo(() => (isDemo ? buildDemoSnapshot() : null), [isDemo]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<ShopDiagnosticSnapshot | null>(null);

  const requestSeqRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(async (): Promise<ShopDiagnosticSnapshot | null> => {
    if (isDemo) {
      setLoading(false);
      setError(null);
      return demoSnapshot;
    }

    if (!targetShopId) {
      setLoading(false);
      setError(null);
      setLiveSnapshot(null);
      return null;
    }

    const requestSeq = ++requestSeqRef.current;
    setLoading(true);
    setError(null);

    const results = await Promise.allSettled([
      apolloClient.query<{ ecommerceSearchProducts: GQL.EcomProductSummary[] }>({
        query: ECOMMERCE_SEARCH_PRODUCTS_QUERY,
        variables: {
          shopId: targetShopId,
          status: GQL.EcomProductStatus.Activate,
          limit: 100,
        },
        fetchPolicy: "network-only",
      }),
      apolloClient.query<{
        ecommerceGetCustomerServiceInboxCounts: GQL.CustomerServiceConversationInboxCounts;
      }>({
        query: CS_CONVERSATION_INBOX_COUNTS_QUERY,
        variables: { shopIds: [targetShopId] },
        fetchPolicy: "network-only",
      }),
      apolloClient.query<{ affiliateWorkbenchSamplePage: GQL.AffiliateWorkbenchSamplePage }>({
        query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
        variables: {
          input: {
            shopIds: [targetShopId],
            statusFilter: GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview,
            limit: 10,
          } satisfies GQL.AffiliateWorkbenchSamplePageInput,
        },
        fetchPolicy: "network-only",
      }),
      apolloClient.query<{ page: GQL.EcomAfterSaleRequestPage }>({
        query: READ_AFTER_SALE_REQUESTS_QUERY,
        variables: {
          input: {
            view: GQL.EcomAfterSaleRequestView.ToReview,
            shopIds: [targetShopId],
            limit: 20,
          } satisfies GQL.EcomAfterSaleRequestsInput,
        },
        fetchPolicy: "network-only",
      }),
      apolloClient.query<{ page: GQL.EcomBadReviewPage }>({
        query: READ_BAD_REVIEWS_QUERY,
        variables: {
          input: {
            shopIds: [targetShopId],
            limit: 20,
            offset: 0,
          } satisfies GQL.EcomBadReviewsInput,
        },
        fetchPolicy: "network-only",
      }),
    ]);

    if (!mountedRef.current || requestSeq !== requestSeqRef.current) {
      return null;
    }

    const [productsRes, csCountsRes, samplePageRes, afterSaleRes, badReviewsRes] = results;
    const partialErrors: string[] = [];

    if (productsRes.status === "rejected") {
      partialErrors.push(`products: ${errorMessage(productsRes.reason)}`);
    }
    if (csCountsRes.status === "rejected") {
      partialErrors.push(`customerService: ${errorMessage(csCountsRes.reason)}`);
    }
    if (samplePageRes.status === "rejected") {
      partialErrors.push(`samples: ${errorMessage(samplePageRes.reason)}`);
    }
    if (afterSaleRes.status === "rejected") {
      partialErrors.push(`afterSale: ${errorMessage(afterSaleRes.reason)}`);
    }
    if (badReviewsRes.status === "rejected") {
      partialErrors.push(`badReviews: ${errorMessage(badReviewsRes.reason)}`);
    }

    const allFailed = results.every((res) => res.status === "rejected");
    if (allFailed) {
      const msg = partialErrors.join("; ");
      setError(msg);
      setLoading(false);
      return null;
    }

    const rawProducts =
      productsRes.status === "fulfilled"
        ? (productsRes.value.data?.ecommerceSearchProducts ?? [])
        : [];
    const csCounts =
      csCountsRes.status === "fulfilled"
        ? csCountsRes.value.data?.ecommerceGetCustomerServiceInboxCounts
        : null;
    const samplePage =
      samplePageRes.status === "fulfilled"
        ? samplePageRes.value.data?.affiliateWorkbenchSamplePage
        : null;
    const afterSalePage =
      afterSaleRes.status === "fulfilled" ? afterSaleRes.value.data?.page : null;
    const badReviewPage =
      badReviewsRes.status === "fulfilled" ? badReviewsRes.value.data?.page : null;

    const productItems = Array.isArray(rawProducts) ? rawProducts : [];
    const sampleItems = Array.isArray(samplePage?.items) ? samplePage.items : [];
    const afterSaleItems = Array.isArray(afterSalePage?.items) ? afterSalePage.items : [];
    const badReviewItems = Array.isArray(badReviewPage?.items) ? badReviewPage.items : [];
    const urgentAfterSaleCount = afterSaleItems.filter((item) =>
      isWithinHours(item.sellerActionDeadline, URGENT_AFTER_SALE_WINDOW_MS),
    ).length;

    const nextSnapshot: ShopDiagnosticSnapshot = {
      shopId: targetShopId,
      shopName: targetShopName,
      region: targetShopRegion,
      syncedProductCount: productItems.length,
      products: productItems.map((product) => ({
        productId: product.productId,
        title: product.title ?? product.productId,
        coverImage: product.coverImage ?? null,
        priceMin: product.priceMin ?? null,
        priceMax: product.priceMax ?? null,
      })),
      unreadInquiryCount: csCounts?.pending ?? 0,
      escalatedInquiryCount: csCounts?.escalated ?? 0,
      pendingSampleCount: samplePage?.openCount ?? sampleItems.length,
      expiringSoonSampleCount: samplePage?.expiringSoonCount ?? 0,
      sampleApplications: sampleItems.map((row) => ({
        id: row.id,
        creatorName: row.creatorName ?? row.creatorUsername ?? row.creatorRelationshipId,
        creatorUsername: row.creatorUsername ?? "",
        creatorAvatarUrl: row.creatorAvatarUrl ?? null,
        productTitle:
          row.productTitle ??
          row.sampleApplication?.skuName ??
          row.sampleApplication?.productId ??
          "",
        followerCount: null,
        avgVideoViews: row.creatorAverageVideoViews ?? null,
        gmv30dUsd: row.creatorGmv?.amount ?? null,
        fulfillmentRatePercent:
          row.creatorPostRate != null ? Math.round(row.creatorPostRate * 100) : null,
      })),
      pendingAfterSaleCount: afterSalePage?.totalCount ?? afterSaleItems.length,
      urgentAfterSaleCount,
      badReviewTotalCount: badReviewPage?.totalCount ?? badReviewItems.length,
      partialErrors,
    };

    setLiveSnapshot(nextSnapshot);
    setLoading(false);
    return nextSnapshot;
  }, [apolloClient, demoSnapshot, isDemo, targetShopId, targetShopName, targetShopRegion]);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
  }, [enabled, refresh]);

  return {
    loading: isDemo ? false : loading,
    error: isDemo ? null : error,
    snapshot: isDemo ? demoSnapshot : liveSnapshot,
    refresh,
    isDemo,
  };
}
