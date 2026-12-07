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

export type DiagnosticSectionKey =
  | "products"
  | "inquiries"
  | "samples"
  | "afterSale"
  | "badReviews";

export type DiagnosticSectionStatus = "pending" | "ready" | "error";

export interface DiagnosticProgress {
  sections: Record<DiagnosticSectionKey, DiagnosticSectionStatus>;
  completedCount: number;
  totalCount: number;
  allSettled: boolean;
}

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
  /** Override demo stagger timing (defaults to instant in Vitest / reduced motion). */
  instantDemo?: boolean;
}

const SECTION_KEYS: readonly DiagnosticSectionKey[] = [
  "products",
  "inquiries",
  "samples",
  "afterSale",
  "badReviews",
];

const DEMO_REVEAL_SCHEDULE: ReadonlyArray<readonly [DiagnosticSectionKey, number]> = [
  ["products", 180],
  ["inquiries", 420],
  ["samples", 680],
  ["afterSale", 940],
  ["badReviews", 1180],
];

function shouldResolveDemoInstantly(instantDemo?: boolean): boolean {
  if (instantDemo !== undefined) return instantDemo;
  if (typeof import.meta !== "undefined" && import.meta.env?.MODE === "test") return true;
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return true;
  }
  return false;
}

function createSectionMap(status: DiagnosticSectionStatus): Record<DiagnosticSectionKey, DiagnosticSectionStatus> {
  return {
    products: status,
    inquiries: status,
    samples: status,
    afterSale: status,
    badReviews: status,
  };
}

function summarizeProgress(
  sections: Record<DiagnosticSectionKey, DiagnosticSectionStatus>,
): DiagnosticProgress {
  const completedCount = SECTION_KEYS.filter((key) => sections[key] !== "pending").length;
  return {
    sections,
    completedCount,
    totalCount: SECTION_KEYS.length,
    allSettled: completedCount === SECTION_KEYS.length,
  };
}

function createEmptySnapshot(
  shopId: string,
  shopName: string,
  region: string,
): ShopDiagnosticSnapshot {
  return {
    shopId,
    shopName,
    region,
    syncedProductCount: 0,
    products: [],
    unreadInquiryCount: 0,
    escalatedInquiryCount: 0,
    pendingSampleCount: 0,
    expiringSoonSampleCount: 0,
    sampleApplications: [],
    pendingAfterSaleCount: 0,
    urgentAfterSaleCount: 0,
    badReviewTotalCount: 0,
    partialErrors: [],
  };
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
  const targetShop = requestedShopId
    ? (shops.find((shop) => shop.id === requestedShopId) ?? null)
    : (shops.find((shop) => shop.authStatus === "AUTHORIZED") ?? shops[0] ?? null);

  const targetShopId = targetShop?.id ?? null;
  const targetShopName = targetShop?.alias?.trim() || targetShop?.shopName || "";
  const targetShopRegion = targetShop?.region ?? "US";

  const isDemo = onboarding.demoModeActive && shops.length === 0;
  const demoInstant = shouldResolveDemoInstantly(options.instantDemo);
  const demoSnapshot = useMemo(() => (isDemo ? buildDemoSnapshot() : null), [isDemo]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<ShopDiagnosticSnapshot | null>(null);
  const [sections, setSections] = useState<Record<DiagnosticSectionKey, DiagnosticSectionStatus>>(
    () => createSectionMap("pending"),
  );
  const [demoLoading, setDemoLoading] = useState(() => !demoInstant);
  const [demoSections, setDemoSections] = useState<
    Record<DiagnosticSectionKey, DiagnosticSectionStatus>
  >(() => createSectionMap(demoInstant ? "ready" : "pending"));

  const requestSeqRef = useRef(0);
  const mountedRef = useRef(true);
  const demoTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const demoPendingResolveRef = useRef<((value: ShopDiagnosticSnapshot | null) => void) | null>(
    null,
  );

  const clearDemoTimers = useCallback(() => {
    for (const timer of demoTimersRef.current) {
      clearTimeout(timer);
    }
    demoTimersRef.current = [];
    if (demoPendingResolveRef.current) {
      const resolvePending = demoPendingResolveRef.current;
      demoPendingResolveRef.current = null;
      resolvePending(null);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearDemoTimers();
    };
  }, [clearDemoTimers]);

  useEffect(() => {
    if (!isDemo) {
      clearDemoTimers();
      setDemoLoading(!demoInstant);
      setDemoSections(createSectionMap(demoInstant ? "ready" : "pending"));
    }
  }, [clearDemoTimers, demoInstant, isDemo]);

  const refresh = useCallback(async (): Promise<ShopDiagnosticSnapshot | null> => {
    if (isDemo) {
      const requestSeq = ++requestSeqRef.current;
      clearDemoTimers();
      setLoading(false);
      setError(null);

      if (demoInstant) {
        setDemoLoading(false);
        setDemoSections(createSectionMap("ready"));
        return demoSnapshot;
      }

      setDemoLoading(true);
      setDemoSections(createSectionMap("pending"));

      return new Promise<ShopDiagnosticSnapshot | null>((resolve) => {
        demoPendingResolveRef.current = resolve;
        const isStale = () => !mountedRef.current || requestSeq !== requestSeqRef.current;
        const lastKey = DEMO_REVEAL_SCHEDULE[DEMO_REVEAL_SCHEDULE.length - 1]![0];
        for (const [sectionKey, delayMs] of DEMO_REVEAL_SCHEDULE) {
          const timer = setTimeout(() => {
            if (isStale()) return;
            setDemoSections((prev) => ({ ...prev, [sectionKey]: "ready" }));
            if (sectionKey === lastKey) {
              setDemoLoading(false);
              if (demoPendingResolveRef.current === resolve) {
                demoPendingResolveRef.current = null;
              }
              resolve(demoSnapshot);
            }
          }, delayMs);
          demoTimersRef.current.push(timer);
        }
      });
    }

    if (!targetShopId) {
      setLoading(false);
      setError(null);
      setLiveSnapshot(null);
      setSections(createSectionMap("pending"));
      return null;
    }

    const requestSeq = ++requestSeqRef.current;
    setLoading(true);
    setError(null);
    setSections(createSectionMap("pending"));

    // Mutable accumulator for this request sequence; each query streams into UI state immediately
    // as it settles instead of blocking all five metrics behind the slowest endpoint.
    let current = createEmptySnapshot(targetShopId, targetShopName, targetShopRegion);
    let anyFulfilled = false;
    const errors: string[] = [];

    const isStale = () => !mountedRef.current || requestSeq !== requestSeqRef.current;

    const commitPartial = (
      key: DiagnosticSectionKey,
      status: DiagnosticSectionStatus,
      patch?: Partial<ShopDiagnosticSnapshot>,
    ) => {
      if (isStale()) return;
      if (status === "ready") anyFulfilled = true;
      if (patch) {
        current = { ...current, ...patch, partialErrors: [...errors] };
      } else {
        current = { ...current, partialErrors: [...errors] };
      }
      setSections((prev) => ({ ...prev, [key]: status }));
      if (anyFulfilled) {
        setLiveSnapshot(current);
      }
    };

    const tasks: Promise<void>[] = [
      apolloClient
        .query<{ ecommerceSearchProducts: GQL.EcomProductSummary[] }>({
          query: ECOMMERCE_SEARCH_PRODUCTS_QUERY,
          variables: {
            shopId: targetShopId,
            status: GQL.EcomProductStatus.Activate,
            limit: 100,
          },
          fetchPolicy: "network-only",
        })
        .then((res) => {
          const rawProducts = res.data?.ecommerceSearchProducts ?? [];
          const productItems = Array.isArray(rawProducts) ? rawProducts : [];
          commitPartial("products", "ready", {
            syncedProductCount: productItems.length,
            products: productItems.map((product) => ({
              productId: product.productId,
              title: product.title ?? product.productId,
              coverImage: product.coverImage ?? null,
              priceMin: product.priceMin ?? null,
              priceMax: product.priceMax ?? null,
            })),
          });
        })
        .catch((reason: unknown) => {
          errors.push(`products: ${errorMessage(reason)}`);
          commitPartial("products", "error");
        }),

      apolloClient
        .query<{
          ecommerceGetCustomerServiceInboxCounts: GQL.CustomerServiceConversationInboxCounts;
        }>({
          query: CS_CONVERSATION_INBOX_COUNTS_QUERY,
          variables: { shopIds: [targetShopId] },
          fetchPolicy: "network-only",
        })
        .then((res) => {
          const csCounts = res.data?.ecommerceGetCustomerServiceInboxCounts ?? null;
          commitPartial("inquiries", "ready", {
            unreadInquiryCount: csCounts?.pending ?? 0,
            escalatedInquiryCount: csCounts?.escalated ?? 0,
          });
        })
        .catch((reason: unknown) => {
          errors.push(`customerService: ${errorMessage(reason)}`);
          commitPartial("inquiries", "error");
        }),

      apolloClient
        .query<{ affiliateWorkbenchSamplePage: GQL.AffiliateWorkbenchSamplePage }>({
          query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
          variables: {
            input: {
              shopIds: [targetShopId],
              statusFilter: GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview,
              limit: 10,
            } satisfies GQL.AffiliateWorkbenchSamplePageInput,
          },
          fetchPolicy: "network-only",
        })
        .then((res) => {
          const samplePage = res.data?.affiliateWorkbenchSamplePage ?? null;
          const sampleItems = Array.isArray(samplePage?.items) ? samplePage.items : [];
          commitPartial("samples", "ready", {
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
          });
        })
        .catch((reason: unknown) => {
          errors.push(`samples: ${errorMessage(reason)}`);
          commitPartial("samples", "error");
        }),

      apolloClient
        .query<{ page: GQL.EcomAfterSaleRequestPage }>({
          query: READ_AFTER_SALE_REQUESTS_QUERY,
          variables: {
            input: {
              view: GQL.EcomAfterSaleRequestView.ToReview,
              shopIds: [targetShopId],
              limit: 20,
            } satisfies GQL.EcomAfterSaleRequestsInput,
          },
          fetchPolicy: "network-only",
        })
        .then((res) => {
          const afterSalePage = res.data?.page ?? null;
          const afterSaleItems = Array.isArray(afterSalePage?.items) ? afterSalePage.items : [];
          const urgentAfterSaleCount = afterSaleItems.filter((item) =>
            isWithinHours(item.sellerActionDeadline, URGENT_AFTER_SALE_WINDOW_MS),
          ).length;
          commitPartial("afterSale", "ready", {
            pendingAfterSaleCount: afterSalePage?.totalCount ?? afterSaleItems.length,
            urgentAfterSaleCount,
          });
        })
        .catch((reason: unknown) => {
          errors.push(`afterSale: ${errorMessage(reason)}`);
          commitPartial("afterSale", "error");
        }),

      apolloClient
        .query<{ page: GQL.EcomBadReviewPage }>({
          query: READ_BAD_REVIEWS_QUERY,
          variables: {
            input: {
              shopIds: [targetShopId],
              limit: 20,
              offset: 0,
            } satisfies GQL.EcomBadReviewsInput,
          },
          fetchPolicy: "network-only",
        })
        .then((res) => {
          const badReviewPage = res.data?.page ?? null;
          const badReviewItems = Array.isArray(badReviewPage?.items) ? badReviewPage.items : [];
          commitPartial("badReviews", "ready", {
            badReviewTotalCount: badReviewPage?.totalCount ?? badReviewItems.length,
          });
        })
        .catch((reason: unknown) => {
          errors.push(`badReviews: ${errorMessage(reason)}`);
          commitPartial("badReviews", "error");
        }),
    ];

    await Promise.all(tasks);
    if (isStale()) return null;

    setLoading(false);
    if (!anyFulfilled) {
      setError(errors.join("; "));
      return null;
    }

    current = { ...current, partialErrors: [...errors] };
    setLiveSnapshot(current);
    return current;
  }, [
    apolloClient,
    clearDemoTimers,
    demoInstant,
    demoSnapshot,
    isDemo,
    targetShopId,
    targetShopName,
    targetShopRegion,
  ]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const progress = useMemo(
    () => summarizeProgress(isDemo ? demoSections : sections),
    [demoSections, isDemo, sections],
  );

  return {
    loading: isDemo ? demoLoading : loading,
    error: isDemo ? null : error,
    snapshot: isDemo ? demoSnapshot : liveSnapshot,
    progress,
    refresh,
    isDemo,
  };
}
