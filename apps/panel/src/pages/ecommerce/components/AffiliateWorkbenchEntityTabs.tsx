import { LoadedListBackToTop } from "../../../components/navigation/LoadedListBackToTop.js";
import { AffiliateSampleShipmentWarning } from "./AffiliateSampleShipment.js";
import { useMemo, useState } from "react";
import { AffiliateWorkbenchCreatorMetrics } from "./AffiliateWorkbenchCreatorMetrics.js";
import { useMutation, useQuery } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  AFFILIATE_WORKBENCH_PENDING_CONVERSATION_PAGE_QUERY,
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  AFFILIATE_PRODUCT_SUMMARIES_QUERY,
  REOPEN_SOFT_REJECTED_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
} from "../../../api/shops-queries.js";
import { LoadingSpinner } from "../../../components/LoadingSpinner.js";
import { CompactProductField } from "../../../components/ecommerce/CompactProductField.js";
import {
  TkAlert,
  TkButton,
  TkEmptyState,
  TkInfoTip,
  TkChoiceSelect,
  TkPanelBody,
  TkInteractiveTableRow,
  TkPrivate,
  TkSegmented,
  TkTableFrame,
  TkToolbar,
} from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";
import { formatAffiliateActor } from "../../../lib/affiliate-actor.js";
import {
  formatLocalizedMonthDay,
  formatLocalizedRelativeTime,
  formatLocalizedTime,
  formatShortDateTime,
} from "../../../lib/format-datetime.js";
import panelI18n from "../../../i18n/index.js";
import {
  ProductFilter,
  type ProductFilterValue,
} from "../../../components/ecommerce/ProductFilter.js";
import { MerchantPidFilter, type MerchantPidSelection } from "./MerchantPidFilter.js";
import { WorkbenchCreatorSearch } from "./WorkbenchCreatorSearch.js";
import { AffiliateWorkbenchTimeFilter } from "./AffiliateWorkbenchTimeFilter.js";
import {
  ALL_TIME_WORKBENCH_FILTER,
  affiliateWorkbenchTimeBounds,
  affiliateWorkbenchTimeFilterKey,
  affiliateWorkbenchTimeSelection,
  type AffiliateWorkbenchTimeFilter as AffiliateWorkbenchTimeFilterValue,
} from "../affiliate-workbench-time-filter.js";
import { creatorSampleTierLabel } from "../affiliate-creator-tiers.js";
import { creatorSystemTagLabel } from "../affiliate-creator-system-tags.js";
import "./AffiliateWorkbenchEntityTabs.css";
import { AffiliateShopScopeControl } from "./AffiliateShopScopeControl.js";
import { AffiliateSampleOrderCopyButton } from "./AffiliateSampleOrderCopyButton.js";
import {
  AffiliateSampleOriginBadge,
  affiliateSampleStatusLabel,
  isSampleRejectedByPlatform,
} from "./AffiliateSampleReview.js";
import {
  affiliateWorkbenchBdInput,
  affiliateWorkbenchSourceBdInput,
  affiliateWorkbenchSourceBdOptions,
} from "../affiliate-workbench-bd-filter.js";
import {
  sampleAppliedAtMarker,
  type SampleAppliedAtMarker,
} from "../affiliate-workbench-sample-applied-at.js";
import { useAffiliateAccess } from "../../../hooks/useAffiliateAccess.js";
import { useWorkbenchPagination } from "../useWorkbenchPagination.js";
import type { AffiliateAnalyticsShop } from "../affiliate-analytics-scope.js";

import {
  AffiliateProtectionFilter,
  workbenchProtectionValue,
} from "./AffiliateProtectionFilter.js";

const PAGE_SIZE = 25;
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

function workbenchGraphqlCode(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const value = error as {
    graphQLErrors?: Array<{ extensions?: { code?: unknown } }>;
    errors?: Array<{ extensions?: { code?: unknown } }>;
  };
  const code = value.graphQLErrors?.[0]?.extensions?.code ?? value.errors?.[0]?.extensions?.code;
  return typeof code === "string" ? code : null;
}

/*
 * The same chip budget the Creators page spends, so one Creator reads the same
 * on both surfaces. Anything past the budget collapses into a `+N` chip whose
 * title carries the full set.
 */
const WORKBENCH_SYSTEM_TAG_CHIP_LIMIT = 2;
const WORKBENCH_MANUAL_TAG_CHIP_LIMIT = 3;

export type AffiliateWorkbenchEntityTab = "SAMPLES" | "MESSAGES";

export interface AffiliateWorkbenchEntityOpenTarget {
  creatorRelationshipId: string;
  selectedShopId?: string;
  initialTab: "samples" | "conversation";
  replyToLifecycleEventId?: string;
  hasPendingProposal?: boolean;
}

interface FilterOption {
  value: string;
  label: string;
  searchTerms?: readonly string[];
  /**
   * Forwarded to `Select` so a shop-name option masks under privacy mode. It is
   * declared here rather than left to survive as an undeclared extra property:
   * these options are passed straight through, and a future `.map` that rebuilt
   * them field by field would silently drop the marking.
   */
  sensitive?: boolean;
}

interface MessageShopScope {
  channel: GQL.AffiliateMessageChannel | "";
  shopIds: string[] | null;
}

interface Props {
  tab: AffiliateWorkbenchEntityTab;
  selectedShopIds: string[] | null;
  shops: AffiliateAnalyticsShop[];
  onSelectShops: (shopIds: string[] | null) => void;
  businessDeveloperOptions: FilterOption[];
  selectedBusinessDeveloperId: string;
  onSelectBusinessDeveloper: (businessDeveloperId: string) => void;
  /**
   * A BD-only login sees only its own work, so the Sample queue offers it no
   * source-BD filter. Defaults to false: supervisors and staff get the filter.
   */
  businessDeveloperOnly?: boolean;
  refreshRevision: number;
  onOpen: (target: AffiliateWorkbenchEntityOpenTarget) => void;
}

function workbenchFilterKey(parts: Array<string | null | undefined>): string {
  return JSON.stringify(parts.map((part) => part ?? ""));
}

interface SamplePageData {
  affiliateWorkbenchSamplePage: GQL.AffiliateWorkbenchSamplePage;
}

interface ConversationPageData {
  affiliateWorkbenchPendingConversationPage: GQL.AffiliateWorkbenchPendingConversationPage;
}

export function AffiliateWorkbenchEntityTabs({
  tab,
  selectedShopIds,
  shops,
  onSelectShops,
  businessDeveloperOptions,
  selectedBusinessDeveloperId,
  onSelectBusinessDeveloper,
  businessDeveloperOnly,
  refreshRevision,
  onOpen,
}: Props) {
  const [messageScope, setMessageScope] = useState<MessageShopScope>({
    channel: "",
    shopIds: null,
  });
  return tab === "SAMPLES" ? (
    <AffiliateWorkbenchSampleList
      selectedShopIds={selectedShopIds}
      shops={shops}
      onSelectShops={onSelectShops}
      businessDeveloperOptions={businessDeveloperOptions}
      selectedBusinessDeveloperId={selectedBusinessDeveloperId}
      onSelectBusinessDeveloper={onSelectBusinessDeveloper}
      businessDeveloperOnly={businessDeveloperOnly}
      refreshRevision={refreshRevision}
      onOpen={onOpen}
    />
  ) : (
    <AffiliateWorkbenchMessageList
      scope={messageScope}
      onSelectScope={setMessageScope}
      shops={shops}
      businessDeveloperOptions={businessDeveloperOptions}
      selectedBusinessDeveloperId={selectedBusinessDeveloperId}
      onSelectBusinessDeveloper={onSelectBusinessDeveloper}
      refreshRevision={refreshRevision}
      onOpen={onOpen}
    />
  );
}

type SampleSortChoice = "SOONEST_DEADLINE" | "OLDEST_APPLICATION" | "NEWEST_APPLICATION";

/** What each sort choice asks the backend for. Soonest deadline is ascending by definition. */
const SAMPLE_SORT_INPUT: Record<
  SampleSortChoice,
  { sortBy: GQL.AffiliateWorkbenchSampleSortKey; sortOrder: GQL.EcomSortOrder }
> = {
  SOONEST_DEADLINE: {
    sortBy: GQL.AffiliateWorkbenchSampleSortKey.ReviewDeadline,
    sortOrder: GQL.EcomSortOrder.Asc,
  },
  OLDEST_APPLICATION: {
    sortBy: GQL.AffiliateWorkbenchSampleSortKey.ApplicationTime,
    sortOrder: GQL.EcomSortOrder.Asc,
  },
  NEWEST_APPLICATION: {
    sortBy: GQL.AffiliateWorkbenchSampleSortKey.ApplicationTime,
    sortOrder: GQL.EcomSortOrder.Desc,
  },
};

function AffiliateWorkbenchSampleList({
  selectedShopIds,
  shops,
  onSelectShops,
  businessDeveloperOptions,
  selectedBusinessDeveloperId,
  onSelectBusinessDeveloper,
  businessDeveloperOnly = false,
  onOpen,
  refreshRevision,
}: Omit<Props, "tab">) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  // Reopening a sample is daily work: staff do it only with OPERATE, and each row's
  // `viewerCanPerformDailyOperations` still decides its own button (ADR-113).
  const canOperate = useAffiliateAccess().canOperate;
  const [statusFilter, setStatusFilter] = useState<GQL.AffiliateWorkbenchSampleStatusFilter>(
    GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview,
  );
  const [protection, setProtection] = useState("ALL");
  const [creatorSearch, setCreatorSearch] = useState("");
  /** The BD who created the source Campaign. Independent of the Creator-owner BD filter. */
  const [sourceBusinessDeveloperId, setSourceBusinessDeveloperId] = useState("");
  const sourceBusinessDeveloperOptions = affiliateWorkbenchSourceBdOptions(businessDeveloperOptions);
  const pendingReviewView = statusFilter === GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview;
  /**
   * The seller's sort choice. Soonest deadline is the default, but the backend
   * supports it only for the pending-review view, so the other views derive
   * "oldest application first" from it during render and the choice comes back
   * when the seller returns to pending review. A backend cursor is bound to the
   * sort that minted it, so the effective sort belongs in `filterKey` — changing
   * it must start a fresh page 1, never replay the in-flight cursor.
   */
  const [sortChoice, setSortChoice] = useState<SampleSortChoice>("SOONEST_DEADLINE");
  const effectiveSortChoice: SampleSortChoice =
    sortChoice === "SOONEST_DEADLINE" && !pendingReviewView ? "OLDEST_APPLICATION" : sortChoice;
  const { sortBy, sortOrder } = SAMPLE_SORT_INPUT[effectiveSortChoice];
  /** Application time, so this queue filters `appliedAt`. */
  const [timeFilter, setTimeFilter] =
    useState<AffiliateWorkbenchTimeFilterValue>(ALL_TIME_WORKBENCH_FILTER);
  const timeSelection = affiliateWorkbenchTimeSelection(timeFilter);
  const timeBounds = affiliateWorkbenchTimeBounds(timeSelection);
  const appliedAtGe = timeBounds?.geIso ?? null;
  const appliedAtLt = timeBounds?.ltIso ?? null;
  const timeArgs = appliedAtGe && appliedAtLt ? { appliedAtGe, appliedAtLt } : {};
  const shopIds = selectedShopIds?.filter((id) => shops.some((shop) => shop.id === id)) ?? null;
  const shopScope = JSON.stringify(shopIds ? [...shopIds].sort() : null);
  const shopFilter = { shopId: null, ...(shopIds !== null ? { shopIds } : {}) };
  const [productSelection, setProductSelection] = useState<{
    scope: string;
    values: ProductFilterValue[];
  }>({ scope: shopScope, values: [] });
  const [productFilterMode, setProductFilterMode] = useState<"catalog" | "knowledge">("catalog");
  const [knowledgeSelection, setKnowledgeSelection] = useState<MerchantPidSelection | null>(null);
  const products =
    productFilterMode === "catalog" && productSelection.scope === shopScope
      ? productSelection.values
      : [];
  const productKnowledgeId = productFilterMode === "knowledge" ? knowledgeSelection?.id : null;
  const filterKey = workbenchFilterKey([
    creatorSearch,
    JSON.stringify(products),
    productFilterMode,
    productKnowledgeId,
    protection,
    statusFilter,
    sortBy,
    sortOrder,
    affiliateWorkbenchTimeFilterKey(timeSelection),
    shopScope,
    selectedBusinessDeveloperId,
    sourceBusinessDeveloperId,
  ]);
  const [reopeningRowId, setReopeningRowId] = useState<string | null>(null);
  const sampleFilterInput: GQL.AffiliateWorkbenchSamplePageInput = {
    ...shopFilter,
    ...affiliateWorkbenchBdInput(selectedBusinessDeveloperId),
    ...affiliateWorkbenchSourceBdInput(businessDeveloperOnly ? "" : sourceBusinessDeveloperId),
    protected: workbenchProtectionValue(protection),
    statusFilter,
    sortBy,
    sortOrder,
    ...(creatorSearch ? { creatorSearch } : {}),
    ...(productKnowledgeId ? { productKnowledgeId } : {}),
    ...(products.length ? { products } : {}),
    ...timeArgs,
    limit: PAGE_SIZE,
  };
  const {
    data,
    loading: queryLoading,
    error,
    fetchMore,
  } = useQuery<SamplePageData, { input: GQL.AffiliateWorkbenchSamplePageInput }>(
    AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
    {
      variables: { input: { ...sampleFilterInput, cursor: null } },
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );
  const [reopenSampleApplication] = useMutation<
    { reopenSoftRejectedAffiliateSampleApplication: GQL.AffiliateWorkbenchSampleRow },
    { input: GQL.ReopenSoftRejectedAffiliateSampleApplicationInput }
  >(REOPEN_SOFT_REJECTED_AFFILIATE_SAMPLE_APPLICATION_MUTATION);
  const pagination = useWorkbenchPagination<
    GQL.AffiliateWorkbenchSampleRow,
    GQL.AffiliateWorkbenchSamplePage
  >({
    filterKey,
    firstPage: data?.affiliateWorkbenchSamplePage,
    refreshRevision,
    fetchPage: async (cursor) => {
      const result = await fetchMore({
        variables: { input: { ...sampleFilterInput, cursor } },
        updateQuery: (current) => current,
      });
      return result.data?.affiliateWorkbenchSamplePage;
    },
    onError: (loadError) => {
      if (workbenchGraphqlCode(loadError) === "SAMPLE_FILTER_CURSOR_STALE") {
        showToast(t("ecommerce.affiliateWorkspace.workbench.merchantPidCursorReset"), "warning");
        return "refresh";
      }
      showToast(loadError instanceof Error ? loadError.message : String(loadError), "error");
    },
  });
  const { items, firstPage: page, hasMore, loadMore, refresh: refetch } = pagination;
  const loading = queryLoading || pagination.loading;
  const ignoredView = statusFilter === GQL.AffiliateWorkbenchSampleStatusFilter.Ignored;
  const productRefs = useMemo(
    () => [
      ...new Map(
        items.flatMap((row) => {
          const productId = row.sampleApplication.productId;
          return productId
            ? [
                [
                  `${row.sampleApplication.shopId}:${productId}`,
                  {
                    shopId: row.sampleApplication.shopId,
                    productId,
                  },
                ] as const,
              ]
            : [];
        }),
      ).values(),
    ],
    [items],
  );
  const { data: productData } = useQuery<
    { affiliateProductSummaries: GQL.AffiliateRelationshipProductSummary[] },
    { input: GQL.AffiliateProductSummaryBatchInput }
  >(AFFILIATE_PRODUCT_SUMMARIES_QUERY, {
    variables: { input: { refs: productRefs } },
    skip: productRefs.length === 0,
    fetchPolicy: "cache-first",
  });
  const productSummaries = new Map(
    (productData?.affiliateProductSummaries ?? []).map((entry) => [
      `${entry.shopId}:${entry.product.productId}`,
      entry.product,
    ]),
  );

  async function reopenRow(row: GQL.AffiliateWorkbenchSampleRow): Promise<void> {
    if (row.viewerCanPerformDailyOperations !== true) return;
    setReopeningRowId(row.id);
    try {
      await reopenSampleApplication({
        variables: {
          input: {
            sampleApplicationRecordId: row.sampleApplication.id,
            creatorRelationshipId: row.creatorRelationshipId,
            projectionRevision: row.sampleApplication.projectionRevision,
            reviewDispositionRevision: row.sampleApplication.reviewDispositionRevision,
          },
        },
      });
      showToast(t("ecommerce.affiliateWorkspace.workbench.reopenSuccess"), "success");
      await refetch();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("ecommerce.updateFailed"), "error");
    } finally {
      setReopeningRowId(null);
    }
  }

  function openRow(row: GQL.AffiliateWorkbenchSampleRow): void {
    onOpen({
      creatorRelationshipId: row.creatorRelationshipId,
      selectedShopId: row.sampleApplication.shopId,
      initialTab: "samples",
    });
  }

  const nowMs = Date.now();
  const viewState =
    productKnowledgeId && error
      ? "error"
      : workbenchListViewState({
          loading,
          hasError: Boolean(error),
          rowCount: items.length,
          completedRowCount: pagination.loaded ? items.length : null,
        });
  const tableVariant = ignoredView
    ? "affiliate-workbench-table-samples-rejected"
    : "affiliate-workbench-table-samples-open";

  return (
    <section
      className="affiliate-workbench-entity-section"
      data-tutorial-id="affiliate-workbench-samples"
    >
      <div
        className="affiliate-workbench-entity-toolbar"
        data-tutorial-id="affiliate-workbench-sample-controls"
      >
        <TkToolbar variant="open" className="affiliate-workbench-entity-filters">
          <AffiliateShopScopeControl
            label={t("ecommerce.affiliateWorkspace.workbench.colShop")}
            shops={shops}
            selected={shopIds ?? shops.map((shop) => shop.id)}
            onChange={(next) => {
              setProductSelection({ scope: JSON.stringify([...next].sort()), values: [] });
              onSelectShops(next.length === shops.length ? null : next);
            }}
          />
          <TkChoiceSelect
            label={t("ecommerce.affiliateWorkspace.workbench.colStatus")}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as GQL.AffiliateWorkbenchSampleStatusFilter)}
            options={[
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.All,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusAll"),
              },
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusPendingReview"),
              },
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.Ignored,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusIgnored"),
              },
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.Approved,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusApproved"),
              },
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.Rejected,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusRejected"),
              },
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.Cancelled,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusCancelled"),
              },
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.Expired,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusExpired"),
              },
              {
                value: GQL.AffiliateWorkbenchSampleStatusFilter.SyncIssue,
                label: t("ecommerce.affiliateWorkspace.workbench.sampleStatusSyncIssue"),
              },
            ]}
            className="affiliate-workbench-filter-select"
          />
          <AffiliateProtectionFilter value={protection} onChange={setProtection} />
          <TkChoiceSelect
            value={selectedBusinessDeveloperId}
            onChange={onSelectBusinessDeveloper}
            options={businessDeveloperOptions}
            className="affiliate-workbench-filter-select"
            label={t("ecommerce.affiliateWorkspace.businessDeveloperFilter")}
            searchable
            searchPlaceholder={t("ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder")}
          />
          {businessDeveloperOnly ? null : (
            <TkChoiceSelect
              value={sourceBusinessDeveloperId}
              onChange={setSourceBusinessDeveloperId}
              options={sourceBusinessDeveloperOptions}
              className="affiliate-workbench-filter-select"
              label={t("ecommerce.affiliateWorkspace.workbench.sourceBusinessDeveloperFilter")}
              searchable
              searchPlaceholder={t(
                "ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder",
              )}
            />
          )}
          <div className="affiliate-workbench-filter-group">
            <span className="tk-v1-label">
              {t("ecommerce.affiliateWorkspace.workbench.colProduct")}
            </span>
            <div className="affiliate-workbench-product-controls">
              <TkSegmented
                size="sm"
                className="affiliate-workbench-product-mode"
                label={t("ecommerce.affiliateWorkspace.workbench.colProduct")}
                value={productFilterMode}
                items={[
                  {
                    id: "catalog",
                    label: t("ecommerce.affiliateWorkspace.workbench.catalogProducts"),
                  },
                  {
                    id: "knowledge",
                    label: t("ecommerce.affiliateWorkspace.workbench.merchantPidMode"),
                  },
                ]}
                onChange={(mode) => {
                  if (mode === productFilterMode) return;
                  if (mode === "catalog") {
                    setProductFilterMode("catalog");
                    setKnowledgeSelection(null);
                  } else {
                    setProductFilterMode("knowledge");
                    setProductSelection({ scope: shopScope, values: [] });
                  }
                }}
              />
              {productFilterMode === "catalog" ? (
                <ProductFilter
                  key={shopScope}
                  shopIds={shopIds ?? undefined}
                  value={products}
                  onChange={(values) => setProductSelection({ scope: shopScope, values })}
                />
              ) : (
                <MerchantPidFilter
                  value={knowledgeSelection}
                  onChange={setKnowledgeSelection}
                  shopScoped={shopIds !== null}
                />
              )}
            </div>
          </div>
          <AffiliateWorkbenchTimeFilter
            value={timeFilter}
            onChange={setTimeFilter}
            selection={timeSelection}
          />
        </TkToolbar>
        <TkToolbar variant="open" className="affiliate-workbench-filter-actions-row">
          <div className="affiliate-workbench-filter-search-actions">
            <WorkbenchCreatorSearch value={creatorSearch} onChange={setCreatorSearch} />
            <TkButton className="affiliate-workbench-filter-refresh" onClick={() => void refetch()}>
              {t("common.refresh")}
            </TkButton>
          </div>
          {/* Ordering is not a filter, so it sits apart from them at the row's end. */}
          <div className="affiliate-workbench-filter-order">
            <TkChoiceSelect
              label={t("ecommerce.affiliateWorkspace.workbench.sampleSortLabel")}
              value={effectiveSortChoice}
              onChange={(value) => setSortChoice(value as SampleSortChoice)}
              options={[
                ...(pendingReviewView
                  ? [
                      {
                        value: "SOONEST_DEADLINE",
                        label: t("ecommerce.affiliateWorkspace.workbench.sampleSortSoonestDeadlineFirst"),
                      },
                    ]
                  : []),
                {
                  value: "OLDEST_APPLICATION",
                  label: t("ecommerce.affiliateWorkspace.workbench.sampleSortOldestFirst"),
                },
                {
                  value: "NEWEST_APPLICATION",
                  label: t("ecommerce.affiliateWorkspace.workbench.sampleSortNewestFirst"),
                },
              ]}
              className="affiliate-workbench-filter-select"
            />
          </div>
        </TkToolbar>
        {ignoredView ? (
          <p className="affiliate-workbench-entity-summary">
            {t("ecommerce.affiliateWorkspace.workbench.softRejectedHint")}
          </p>
        ) : pendingReviewView && page ? (
          <p className="affiliate-workbench-entity-summary">
            {t("ecommerce.affiliateWorkspace.workbench.summaryOpenCount", {
              count: page.openCount,
            })}
            {page.expiringSoonCount > 0 ? (
              <>
                <span className="affiliate-workbench-summary-divider" aria-hidden="true">
                  ·
                </span>
                <span className="affiliate-workbench-summary-warning">
                  {t("ecommerce.affiliateWorkspace.workbench.summaryExpiringSoon", {
                    count: page.expiringSoonCount,
                  })}
                </span>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
      {viewState === "loading" ? (
        <LoadingSpinner variant="page" />
      ) : viewState === "error" ? (
        <WorkbenchError
          message={
            workbenchGraphqlCode(error) === "PRODUCT_KNOWLEDGE_ARCHIVED"
              ? t("ecommerce.affiliateWorkspace.workbench.merchantPidArchived")
              : workbenchGraphqlCode(error) === "PRODUCT_KNOWLEDGE_NOT_FOUND"
                ? t("ecommerce.affiliateWorkspace.workbench.merchantPidNotFound")
                : workbenchGraphqlCode(error) === "PRODUCT_KNOWLEDGE_BINDING_SHOP_UNAVAILABLE"
                  ? t("ecommerce.affiliateWorkspace.workbench.merchantPidStaleShop")
                  : workbenchGraphqlCode(error) === "SAMPLE_PRODUCT_FILTER_TOO_LARGE"
                    ? t("ecommerce.affiliateWorkspace.workbench.merchantPidTooMany")
                    : (error?.message ?? "")
          }
          onRetry={() => void refetch()}
          onClear={productKnowledgeId ? () => setKnowledgeSelection(null) : undefined}
        />
      ) : viewState === "empty" ? (
        <WorkbenchEmpty>
          {t(
            ignoredView
              ? "ecommerce.affiliateWorkspace.workbench.noSoftRejectedSamples"
              : pendingReviewView
                ? "ecommerce.affiliateWorkspace.workbench.noSamples"
                : "ecommerce.affiliateWorkspace.workbench.noSamplesForStatus",
          )}
        </WorkbenchEmpty>
      ) : (
        <TkTableFrame variant="embedded" className="affiliate-workbench-entity-table-frame">
          <table className={`affiliate-workbench-entity-table ${tableVariant}`}>
            <colgroup>
              <col className="affiliate-workbench-col-time" />
              <col className="affiliate-workbench-col-creator" />
              <col className="affiliate-workbench-col-tags" />
              <col className="affiliate-workbench-col-shop" />
              <col className="affiliate-workbench-col-product" />
              <col className="affiliate-workbench-col-source" />
              <col className="affiliate-workbench-col-metrics" />
              <col className="affiliate-workbench-col-support" />
              <col className="affiliate-workbench-col-status" />
              <col className="affiliate-workbench-col-action" />
            </colgroup>
            <thead>
              <tr>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colAppliedAt")} <TkInfoTip label={t("ecommerce.affiliateWorkspace.workbench.appliedAtHint")} /></th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colCreator")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colTags")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colShop")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colProduct")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colSource")} <TkInfoTip label={t("ecommerce.affiliateWorkspace.workbench.colSourceHint")} /></th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colCreatorMetrics")} <TkInfoTip label={t("ecommerce.affiliateWorkspace.workbench.creatorMetricsHint")} /></th>
                {ignoredView ? (
                  <>
                    <th>{t("ecommerce.affiliateWorkspace.workbench.colHandler")}</th>
                    <th>{t("ecommerce.affiliateWorkspace.workbench.colPlatformExpiry")}</th>
                  </>
                ) : (
                  <>
                    <th>{t("ecommerce.affiliateWorkspace.workbench.colExpiry")}</th>
                    <th>{t("ecommerce.affiliateWorkspace.workbench.colStatus")}</th>
                  </>
                )}
                <th>
                  <span className="sr-only">
                    {t("common.actions", { defaultValue: "Actions" })}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <TkInteractiveTableRow
                  key={row.id}
                  className="affiliate-workbench-entity-table-row"
                  onActivate={() => openRow(row)}
                >
                  <td>
                    <TimeCell
                      value={row.sampleApplication.appliedAt}
                      marker={sampleAppliedAtMarker(row.sampleApplication.appliedAtBasis)}
                    />
                  </td>
                  <td>
                    <EntityIdentity
                      name={row.creatorName}
                      username={row.creatorUsername}
                      avatarUrl={row.creatorAvatarUrl}
                    />
                  </td>
                  <td>
                    <CreatorTagsCell
                      sampleTier={row.sampleTier}
                      systemTags={row.systemTags}
                      manualTags={row.manualTags}
                    />
                  </td>
                  <td>
                    <TkPrivate
                      as="div"
                      className="affiliate-workbench-cell-shop"
                      sensitive={Boolean(row.shopName)}
                    >
                      {row.shopName || t("common.unknown")}
                    </TkPrivate>
                  </td>
                  <td>
                    <SampleProductCell
                      row={row}
                      summary={productSummaries.get(
                        `${row.sampleApplication.shopId}:${row.sampleApplication.productId}`,
                      )}
                    />
                  </td>
                  <td>
                    <SampleSourceCell row={row} />
                  </td>
                  <td><AffiliateWorkbenchCreatorMetrics row={row} /></td>
                  {ignoredView ? (
                    <>
                      <td>
                        <SoftRejectHandlerCell sampleApplication={row.sampleApplication} />
                      </td>
                      <td>
                        <div className="affiliate-workbench-cell-expiry">
                          {awaitingPlatformExpiry(row.sampleApplication, nowMs)
                            ? t("ecommerce.affiliateWorkspace.workbench.awaitingPlatformExpiry")
                            : row.sampleApplication.approveExpirationAt
                            ? t("ecommerce.affiliateWorkspace.workbench.expiresAt", {
                                value: formatLocalizedRelativeTime(
                                  new Date(row.sampleApplication.approveExpirationAt).getTime(),
                                  nowMs,
                                  panelI18n.language,
                                ),
                              })
                            : "—"}
                        </div>
                      </td>
                      <td>
                        <div className="affiliate-workbench-cell-actions">
                          {row.sampleApplication.sampleWorkStatus ===
                            GQL.SampleWorkStatus.RequestPendingReview && canOperate ? (
                            <button
                              className="btn btn-secondary"
                              type="button"
                              disabled={row.viewerCanPerformDailyOperations !== true || reopeningRowId === row.id}
                              onClick={() => void reopenRow(row)}
                            >
                              {reopeningRowId === row.id
                                ? t("common.loading")
                                : t("ecommerce.affiliateWorkspace.workbench.reopen")}
                            </button>
                          ) : (
                            <span className="affiliate-workbench-cell-chevron" aria-hidden="true">
                              ›
                            </span>
                          )}
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>
                        <ExpiryCell
                          approveExpirationAt={row.sampleApplication.approveExpirationAt}
                          awaitingPlatform={awaitingPlatformExpiry(row.sampleApplication, nowMs)}
                          nowMs={nowMs}
                        />
                      </td>
                      <td>
                        <div className="affiliate-workbench-cell-badges">
                          <SampleStateBadge sampleApplication={row.sampleApplication} />
                          <AffiliateSampleShipmentWarning sample={row.sampleApplication} nowMs={nowMs} />
                          <StatusBadges
                            protectedCreator={row.protected}
                            humanOnly={row.humanOnly}
                            proposal={row.proposal}
                            hasPendingAgentProposal={row.hasPendingAgentProposal}
                          />
                          {row.businessDeveloperName ? (
                            <span className="affiliate-workbench-badge">
                              {row.businessDeveloperName}
                            </span>
                          ) : null}
                          <SampleReviewerLine
                            className="affiliate-workbench-cell-reviewer"
                            sampleApplication={row.sampleApplication}
                          />
                        </div>
                      </td>
                      <td>
                        <div className="affiliate-workbench-sample-actions">
                          <AffiliateSampleOrderCopyButton
                            orderId={row.sampleApplication.order?.platformOrderId}
                          />
                          <span className="affiliate-workbench-cell-chevron" aria-hidden="true">
                            ›
                          </span>
                        </div>
                      </td>
                    </>
                  )}
                </TkInteractiveTableRow>
              ))}
            </tbody>
            {!hasMore && items.length > 0 ? (
              <tfoot>
                <tr>
                  <td className="affiliate-workbench-table-footer" colSpan={10}>
                    {t(
                      ignoredView
                        ? "ecommerce.affiliateWorkspace.workbench.allSamplesLoadedSoftRejected"
                        : pendingReviewView
                          ? "ecommerce.affiliateWorkspace.workbench.allSamplesLoadedOpen"
                          : "ecommerce.affiliateWorkspace.workbench.allSamplesLoaded",
                      { count: items.length },
                    )}
                  </td>
                </tr>
              </tfoot>
            ) : null}
          </table>
        </TkTableFrame>
      )}
      <LoadedListBackToTop enabled={pagination.pageCount > 1} />
      {hasMore ? (
        <button
          className="btn btn-secondary affiliate-workbench-load-more"
          type="button"
          disabled={loading}
          onClick={() => void loadMore()}
        >
          {loading ? t("common.loading") : t("ecommerce.affiliateWorkspace.workbench.loadMore")}
        </button>
      ) : null}
    </section>
  );
}

function SampleProductCell({
  row,
  summary,
}: {
  row: GQL.AffiliateWorkbenchSampleRow;
  summary?: GQL.EcomProductSummary;
}) {
  const { t } = useTranslation();
  const selectedSku = summary?.skus?.find((sku) => sku.skuId === row.sampleApplication.skuId);
  return (
    <CompactProductField
      title={row.productTitle || summary?.title}
      imageUrl={summary?.coverImage || row.sampleApplication.skuImageUrl}
      skus={selectedSku ? [selectedSku.sellerSku] : summary?.skus?.map((sku) => sku.sellerSku)}
      skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
      productId={row.sampleApplication.productId}
      productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
      emptyTitle={t("common.unknown")}
    />
  );
}

/**
 * Which of the seller's Campaigns brought this Creator in, and which BD wrote it.
 * A Campaign made by the seller or an admin has no BD; a Sample from before
 * source attribution has neither.
 */
function SampleSourceCell({ row }: { row: GQL.AffiliateWorkbenchSampleRow }) {
  if (!row.sourceCampaignName) {
    return <span className="affiliate-workbench-cell-source-empty">—</span>;
  }
  return (
    <div className="affiliate-workbench-cell-source">
      <span className="affiliate-workbench-cell-source-campaign" title={row.sourceCampaignName}>
        {row.sourceCampaignName}
      </span>
      {row.sourceBusinessDeveloperName ? (
        <span className="affiliate-workbench-badge">{row.sourceBusinessDeveloperName}</span>
      ) : null}
    </div>
  );
}

function AffiliateWorkbenchMessageList({
  scope,
  onSelectScope,
  shops,
  businessDeveloperOptions,
  selectedBusinessDeveloperId,
  onSelectBusinessDeveloper,
  onOpen,
  refreshRevision,
}: Pick<
  Props,
  | "shops"
  | "businessDeveloperOptions"
  | "selectedBusinessDeveloperId"
  | "onSelectBusinessDeveloper"
  | "refreshRevision"
  | "onOpen"
> & { scope: MessageShopScope; onSelectScope: (scope: MessageShopScope) => void }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<GQL.AffiliateWorkbenchConversationStatusFilter>(
    GQL.AffiliateWorkbenchConversationStatusFilter.Pending,
  );
  const pendingView = statusFilter === GQL.AffiliateWorkbenchConversationStatusFilter.Pending;
  // Omitted keeps the same default contract for older clients and pending requests.
  const statusArgs = pendingView ? {} : { statusFilter };
  const { channel, shopIds: messageShopIds } = scope;
  const platformChannelActive = channel === GQL.AffiliateMessageChannel.PlatformChat;
  const queryShopIds = platformChannelActive
    ? (messageShopIds?.filter((id) => shops.some((shop) => shop.id === id)) ?? null)
    : null;
  const queryShopScope = JSON.stringify(queryShopIds ? [...queryShopIds].sort() : null);
  const shopFilter = { shopId: null, ...(queryShopIds !== null ? { shopIds: queryShopIds } : {}) };
  const [protection, setProtection] = useState("ALL");
  const [creatorSearch, setCreatorSearch] = useState("");
  /**
   * Waiting-time order. A backend cursor is bound to the order that minted it,
   * so this belongs in `filterKey` — changing it must start a fresh page 1,
   * never replay the in-flight cursor.
   */
  const [sortOrder, setSortOrder] = useState<GQL.EcomSortOrder>(GQL.EcomSortOrder.Asc);
  /** Pending uses waiting time; history uses the latest observed message time. */
  const [timeFilter, setTimeFilter] =
    useState<AffiliateWorkbenchTimeFilterValue>(ALL_TIME_WORKBENCH_FILTER);
  const timeSelection = affiliateWorkbenchTimeSelection(timeFilter);
  const timeBounds = affiliateWorkbenchTimeBounds(timeSelection);
  const lastPendingAtGe = timeBounds?.geIso ?? null;
  const lastPendingAtLt = timeBounds?.ltIso ?? null;
  const timeArgs = lastPendingAtGe && lastPendingAtLt ? { lastPendingAtGe, lastPendingAtLt } : {};
  const filterKey = workbenchFilterKey([
    statusFilter,
    creatorSearch,
    protection,
    channel,
    sortOrder,
    affiliateWorkbenchTimeFilterKey(timeSelection),
    queryShopScope,
    selectedBusinessDeveloperId,
  ]);
  const {
    data,
    loading: queryLoading,
    error,
    fetchMore,
  } = useQuery<ConversationPageData, { input: GQL.AffiliateWorkbenchPendingConversationPageInput }>(
    AFFILIATE_WORKBENCH_PENDING_CONVERSATION_PAGE_QUERY,
    {
      variables: {
        input: {
          ...statusArgs,
          channel: channel || null,
          ...(creatorSearch ? { creatorSearch } : {}),
          ...shopFilter,
          ...affiliateWorkbenchBdInput(selectedBusinessDeveloperId),
          protected: workbenchProtectionValue(protection),
          sortOrder,
          ...timeArgs,
          limit: PAGE_SIZE,
          cursor: null,
        },
      },
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );
  const pagination = useWorkbenchPagination<
    GQL.AffiliateWorkbenchPendingConversationRow,
    GQL.AffiliateWorkbenchPendingConversationPage
  >({
    filterKey,
    firstPage: data?.affiliateWorkbenchPendingConversationPage,
    refreshRevision,
    fetchPage: async (cursor) => {
      const result = await fetchMore({
        variables: {
          input: {
            ...statusArgs,
            channel: channel || null,
            ...(creatorSearch ? { creatorSearch } : {}),
            ...shopFilter,
            ...affiliateWorkbenchBdInput(selectedBusinessDeveloperId),
            protected: workbenchProtectionValue(protection),
            sortOrder,
            ...timeArgs,
            limit: PAGE_SIZE,
            cursor,
          },
        },
        updateQuery: (current) => current,
      });
      return result.data?.affiliateWorkbenchPendingConversationPage;
    },
    onError: (loadError) => {
      showToast(loadError instanceof Error ? loadError.message : String(loadError), "error");
    },
  });
  const { items, firstPage: page, hasMore, loadMore, refresh: refetch } = pagination;
  const loading = queryLoading || pagination.loading;

  function selectMessageShops(next: string[], region?: string): void {
    const allSelected =
      next.length === shops.length && shops.every((shop) => next.includes(shop.id));
    onSelectScope({
      channel: !allSelected || region ? GQL.AffiliateMessageChannel.PlatformChat : channel,
      shopIds: allSelected ? null : next,
    });
  }

  function selectChannel(next: GQL.AffiliateMessageChannel | ""): void {
    onSelectScope({
      channel: next,
      shopIds: next === GQL.AffiliateMessageChannel.PlatformChat ? messageShopIds : null,
    });
  }

  const nowMs = Date.now();
  const viewState = workbenchListViewState({
    loading,
    hasError: Boolean(error),
    rowCount: items.length,
    completedRowCount: pagination.loaded ? items.length : null,
  });
  const channelChips: Array<{
    value: GQL.AffiliateMessageChannel | "";
    label: string;
    count?: number;
  }> = [
    {
      value: "",
      label: t("ecommerce.affiliateWorkspace.workbench.chipAll"),
      count: page?.totalCount,
    },
    {
      value: GQL.AffiliateMessageChannel.PlatformChat,
      label: "TikTok Shop",
      count: page?.platformCount,
    },
    {
      value: GQL.AffiliateMessageChannel.Whatsapp,
      label: "WhatsApp",
      count: page?.whatsappCount,
    },
    {
      value: GQL.AffiliateMessageChannel.Email,
      label: t("ecommerce.affiliateWorkspace.workbench.channelEmail"),
      count: page?.emailCount,
    },
  ];

  return (
    <section
      className="affiliate-workbench-entity-section"
      data-tutorial-id="affiliate-workbench-messages"
    >
      <div
        className="affiliate-workbench-entity-toolbar"
        data-tutorial-id="affiliate-workbench-message-controls"
      >
        <div className="affiliate-workbench-filter-channel-row">
          <div className="affiliate-workbench-filter-channel-head">
            <span className="tk-v1-label">
              {t("ecommerce.affiliateWorkspace.workbench.colChannelSource")}
            </span>
            <div
              className="affiliate-workbench-channel-chips affiliate-workbench-filter-channels"
              role="group"
              aria-label={t("ecommerce.affiliateWorkspace.workbench.colChannelSource")}
            >
              {channelChips.map((chip) => (
                <button
                  key={chip.value || "ALL"}
                  type="button"
                  className={`affiliate-workbench-channel-chip${channel === chip.value ? " affiliate-workbench-channel-chip-active" : ""}`}
                  aria-pressed={channel === chip.value}
                  onClick={() => selectChannel(chip.value)}
                >
                  {chip.label}
                  {chip.count != null ? <span>{chip.count}</span> : null}
                </button>
              ))}
            </div>
          </div>
          {/*
           * The chip counts follow the selected status and ownership scope,
           * but remain across channels and outside the time range. Said plainly here so
           * a filtered list beside a much larger count does not read as a bug.
           * The shop note sits beside it because it is also about channels: only
           * TikTok Shop messages carry a shop. Both stay under the channel chips
           * rather than under a field, so they never stagger the filter row.
           */}
          <div className="affiliate-workbench-filter-notes">
            <span className="affiliate-workbench-filter-note">
              {t("ecommerce.affiliateWorkspace.workbench.messageStatusCountsHint")}
            </span>
            <span className="affiliate-workbench-filter-note">
              {t("ecommerce.affiliateWorkspace.workbench.messageShopScopeHint")}
            </span>
          </div>
        </div>
        <TkToolbar variant="open" className="affiliate-workbench-entity-filters">
          <AffiliateShopScopeControl
            label={t("ecommerce.affiliateWorkspace.workbench.colShop")}
            shops={shops}
            selected={queryShopIds ?? shops.map((shop) => shop.id)}
            onChange={selectMessageShops}
          />
          <TkChoiceSelect
            label={t("ecommerce.affiliateWorkspace.workbench.colStatus")}
            value={statusFilter}
            onChange={(value) =>
              setStatusFilter(value as GQL.AffiliateWorkbenchConversationStatusFilter)
            }
            className="affiliate-workbench-filter-select"
            options={[
              {
                value: GQL.AffiliateWorkbenchConversationStatusFilter.Pending,
                label: t("ecommerce.affiliateWorkspace.workbench.messageStatusPending"),
              },
              {
                value: GQL.AffiliateWorkbenchConversationStatusFilter.Resolved,
                label: t("ecommerce.affiliateWorkspace.workbench.messageStatusResolved"),
              },
              {
                value: GQL.AffiliateWorkbenchConversationStatusFilter.All,
                label: t("ecommerce.affiliateWorkspace.workbench.chipAll"),
              },
            ]}
          />
          <AffiliateProtectionFilter value={protection} onChange={setProtection} />
          <TkChoiceSelect
            value={selectedBusinessDeveloperId}
            onChange={onSelectBusinessDeveloper}
            options={businessDeveloperOptions}
            className="affiliate-workbench-filter-select"
            label={t("ecommerce.affiliateWorkspace.businessDeveloperFilter")}
            searchable
            searchPlaceholder={t("ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder")}
          />
          <AffiliateWorkbenchTimeFilter
            value={timeFilter}
            onChange={setTimeFilter}
            selection={timeSelection}
          />
        </TkToolbar>
        <TkToolbar variant="open" className="affiliate-workbench-filter-actions-row">
          <div className="affiliate-workbench-filter-search-actions">
            <WorkbenchCreatorSearch value={creatorSearch} onChange={setCreatorSearch} />
            <TkButton className="affiliate-workbench-filter-refresh" onClick={() => void refetch()}>
              {t("common.refresh")}
            </TkButton>
          </div>
          {/* Ordering is not a filter, so it sits apart from them at the row's end. */}
          <div className="affiliate-workbench-filter-order">
            <TkChoiceSelect
              label={t(
                pendingView
                  ? "ecommerce.affiliateWorkspace.workbench.messageSortLabel"
                  : "ecommerce.affiliateWorkspace.workbench.messageTimeSortLabel",
              )}
              value={sortOrder}
              onChange={(value) => setSortOrder(value as GQL.EcomSortOrder)}
              options={[
                {
                  value: GQL.EcomSortOrder.Asc,
                  label: t(
                    pendingView
                      ? "ecommerce.affiliateWorkspace.workbench.messageSortLongestWaitingFirst"
                      : "ecommerce.affiliateWorkspace.workbench.messageSortOldestFirst",
                  ),
                },
                {
                  value: GQL.EcomSortOrder.Desc,
                  label: t("ecommerce.affiliateWorkspace.workbench.messageSortNewestFirst"),
                },
              ]}
              className="affiliate-workbench-filter-select"
            />
          </div>
        </TkToolbar>
        {page && page.waitingOver24hCount > 0 ? (
          <p className="affiliate-workbench-entity-summary">
            <span className="affiliate-workbench-summary-warning">
              {t("ecommerce.affiliateWorkspace.workbench.summaryWaitingOver24h", {
                count: page.waitingOver24hCount,
              })}
            </span>
          </p>
        ) : null}
      </div>
      {viewState === "loading" ? (
        <LoadingSpinner variant="page" />
      ) : viewState === "error" ? (
        <WorkbenchError message={error?.message ?? ""} onRetry={() => void refetch()} />
      ) : viewState === "empty" ? (
        <WorkbenchEmpty>
          {t(
            pendingView
              ? "ecommerce.affiliateWorkspace.workbench.noMessages"
              : "ecommerce.affiliateWorkspace.workbench.noMessagesForStatus",
          )}
        </WorkbenchEmpty>
      ) : (
        <TkTableFrame variant="embedded" className="affiliate-workbench-entity-table-frame">
          <table className="affiliate-workbench-entity-table affiliate-workbench-table-messages">
            <colgroup>
              <col className="affiliate-workbench-col-time" />
              <col className="affiliate-workbench-col-creator" />
              <col className="affiliate-workbench-col-tags" />
              <col className="affiliate-workbench-col-product" />
              <col className="affiliate-workbench-col-support" />
              <col className="affiliate-workbench-col-status" />
              <col className="affiliate-workbench-col-action" />
            </colgroup>
            <thead>
              <tr>
                <th>
                  {t(
                    pendingView
                      ? "ecommerce.affiliateWorkspace.workbench.colWaiting"
                      : "ecommerce.affiliateWorkspace.workbench.colMessageTime",
                  )}
                </th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colCreator")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colTags")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colChannelSource")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colBd")}</th>
                <th>{t("ecommerce.affiliateWorkspace.workbench.colStatus")}</th>
                <th>
                  <span className="sr-only">
                    {t("common.actions", { defaultValue: "Actions" })}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => {
                const openMessage = () =>
                  onOpen({
                    creatorRelationshipId: row.creatorRelationshipId,
                    selectedShopId: row.sourceShopId ?? undefined,
                    initialTab: "conversation",
                    replyToLifecycleEventId:
                      row.conversationStatus === GQL.AffiliateChannelConversationStatus.Pending
                        ? row.replyToLifecycleEventId ?? undefined
                        : undefined,
                    hasPendingProposal:
                      row.conversationStatus === GQL.AffiliateChannelConversationStatus.Pending &&
                      (row.hasPendingAgentProposal ?? Boolean(row.proposal)),
                  });
                return (
                  <TkInteractiveTableRow
                    key={row.id}
                    className="affiliate-workbench-entity-table-row"
                    onActivate={openMessage}
                  >
                    <td>
                      {pendingView ? (
                        <WaitingCell lastPendingAt={row.conversationAt} nowMs={nowMs} />
                      ) : (
                        <TimeCell value={row.conversationAt} />
                      )}
                    </td>
                    <td>
                      <EntityIdentity
                        name={row.creatorName}
                        username={row.creatorUsername}
                        avatarUrl={row.creatorAvatarUrl}
                      />
                    </td>
                    <td>
                      <CreatorTagsCell
                        sampleTier={row.sampleTier}
                        systemTags={row.systemTags}
                        manualTags={row.manualTags}
                      />
                    </td>
                    <td>
                      <ChannelSourceCell channel={row.channel} sourceLabel={row.sourceLabel} />
                    </td>
                    <td>
                      <div className="affiliate-workbench-cell-badges">
                        {row.businessDeveloperName ? (
                          <span className="affiliate-workbench-badge">
                            {row.businessDeveloperName}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <div className="affiliate-workbench-cell-badges">
                        <span className="affiliate-workbench-badge">
                          {t(
                            row.conversationStatus ===
                              GQL.AffiliateChannelConversationStatus.Resolved
                              ? "ecommerce.affiliateWorkspace.workbench.messageStatusResolved"
                              : row.conversationStatus ===
                                  GQL.AffiliateChannelConversationStatus.Unactionable
                                ? "ecommerce.affiliateWorkspace.workbench.messageStatusUnactionable"
                                : "ecommerce.affiliateWorkspace.workbench.messageStatusPending",
                          )}
                        </span>
                        <StatusBadges
                          protectedCreator={row.protected}
                          humanOnly={row.humanOnly}
                          proposal={row.proposal}
                          hasPendingAgentProposal={row.hasPendingAgentProposal}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="affiliate-workbench-cell-chevron" aria-hidden="true">
                        ›
                      </div>
                    </td>
                  </TkInteractiveTableRow>
                );
              })}
            </tbody>
            {!hasMore && items.length > 0 ? (
              <tfoot>
                <tr>
                  <td className="affiliate-workbench-table-footer" colSpan={7}>
                    {channel
                      ? t(
                          pendingView
                            ? "ecommerce.affiliateWorkspace.workbench.allMessagesLoadedChannel"
                            : "ecommerce.affiliateWorkspace.workbench.allMatchingMessagesLoadedChannel",
                          {
                            count: items.length,
                            channel: channelDisplayName(channel, t),
                          },
                        )
                      : t(
                          pendingView
                            ? "ecommerce.affiliateWorkspace.workbench.allMessagesLoaded"
                            : "ecommerce.affiliateWorkspace.workbench.allMatchingMessagesLoaded",
                          {
                            count: items.length,
                          },
                        )}
                  </td>
                </tr>
              </tfoot>
            ) : null}
          </table>
        </TkTableFrame>
      )}
      <LoadedListBackToTop enabled={pagination.pageCount > 1} />
      {hasMore ? (
        <button
          className="btn btn-secondary affiliate-workbench-load-more"
          type="button"
          disabled={loading}
          onClick={() => void loadMore()}
        >
          {loading ? t("common.loading") : t("ecommerce.affiliateWorkspace.workbench.loadMore")}
        </button>
      ) : null}
    </section>
  );
}

function TimeCell({ value, marker }: { value: string; marker?: SampleAppliedAtMarker | null }) {
  const { t } = useTranslation();
  return (
    <div className="affiliate-workbench-cell-time">
      <strong>{formatLocalizedTime(value, panelI18n.language)}</strong>
      <span>
        {formatLocalizedMonthDay(value, panelI18n.language)}
        {marker ? (
          <span
            className="affiliate-workbench-cell-time-basis"
            title={t(marker.hintKey)}
            aria-label={t(marker.hintKey)}
            tabIndex={0}
          >
            {t(marker.labelKey)}
          </span>
        ) : null}
      </span>
    </div>
  );
}

/**
 * Past TikTok's stated deadline but not yet cancelled by TikTok (ADR-111):
 * TikTok expires applications in scheduled batches, so the application is
 * still reviewable until its cancellation arrives.
 */
function awaitingPlatformExpiry(
  sampleApplication: Pick<GQL.SampleApplicationRecord, "approveExpirationAt" | "sampleWorkStatus">,
  nowMs: number,
): boolean {
  return (
    (sampleApplication.sampleWorkStatus === GQL.SampleWorkStatus.RequestPendingReview
      || sampleApplication.sampleWorkStatus === GQL.SampleWorkStatus.RequestPendingPartnerReview)
    && sampleApplication.approveExpirationAt != null
    && new Date(sampleApplication.approveExpirationAt).getTime() <= nowMs
  );
}

function ExpiryCell({
  approveExpirationAt,
  awaitingPlatform,
  nowMs,
}: {
  approveExpirationAt?: string | null;
  awaitingPlatform: boolean;
  nowMs: number;
}) {
  const { t } = useTranslation();
  if (awaitingPlatform) {
    return (
      <div className="affiliate-workbench-cell-expiry affiliate-workbench-cell-expiry-danger">
        {t("ecommerce.affiliateWorkspace.workbench.awaitingPlatformExpiry")}
      </div>
    );
  }
  if (!approveExpirationAt) {
    return (
      <div className="affiliate-workbench-cell-expiry affiliate-workbench-cell-expiry-muted">—</div>
    );
  }
  const expiryMs = new Date(approveExpirationAt).getTime();
  const remaining = expiryMs - nowMs;
  const tone =
    remaining < 12 * HOUR_MS
      ? " affiliate-workbench-cell-expiry-danger"
      : remaining < DAY_MS
        ? " affiliate-workbench-cell-expiry-warning"
        : "";
  return (
    <div className={`affiliate-workbench-cell-expiry${tone}`}>
      {formatLocalizedRelativeTime(expiryMs, nowMs, panelI18n.language)}
    </div>
  );
}

function WaitingCell({ lastPendingAt, nowMs }: { lastPendingAt: string; nowMs: number }) {
  const pendingMs = new Date(lastPendingAt).getTime();
  const overdue = nowMs - pendingMs > DAY_MS;
  return (
    <div
      className={`affiliate-workbench-cell-waiting${overdue ? " affiliate-workbench-cell-waiting-warning" : ""}`}
    >
      <strong>{formatWaitingDuration(nowMs - pendingMs)}</strong>
      <small>{formatShortDateTime(lastPendingAt, panelI18n.language)}</small>
    </div>
  );
}

function formatWaitingDuration(elapsedMs: number): string {
  const clamped = Math.max(elapsedMs, 0);
  const [unit, divisor]: [Intl.NumberFormatOptions["unit"], number] =
    clamped >= DAY_MS
      ? ["day", DAY_MS]
      : clamped >= HOUR_MS
        ? ["hour", HOUR_MS]
        : ["minute", 60_000];
  const value = Math.max(Math.round(clamped / divisor), 1);
  try {
    return new Intl.NumberFormat(panelI18n.language, {
      style: "unit",
      unit,
      unitDisplay: "long",
    }).format(value);
  } catch {
    return String(value);
  }
}

/**
 * The Creator's three kinds of tag in one cell: the sample rung first, then
 * system tags, then manual tags. Each kind keeps its own chip styling and
 * names itself through `title`, so the column needs one header rather than
 * three stacked sub-labels.
 *
 * `sampleTier` is the highest rung across every shop of this Creator, not this
 * row's shop. Absent means no rung was reached anywhere, which is not the
 * lowest rung, so it renders as nothing rather than as SAMPLE_SHIPPED.
 */
function CreatorTagsCell({
  sampleTier,
  systemTags,
  manualTags,
}: {
  sampleTier?: GQL.CreatorSampleTier | null;
  systemTags: ReadonlyArray<GQL.AffiliateCreatorSystemTag>;
  manualTags: ReadonlyArray<GQL.CreatorManualTag>;
}) {
  const { t } = useTranslation();
  if (!sampleTier && systemTags.length === 0 && manualTags.length === 0) {
    return <div className="affiliate-workbench-cell-tags">—</div>;
  }
  const visibleSystemTags = systemTags.slice(0, WORKBENCH_SYSTEM_TAG_CHIP_LIMIT);
  const hiddenSystemTagCount = systemTags.length - visibleSystemTags.length;
  const visibleManualTags = manualTags.slice(0, WORKBENCH_MANUAL_TAG_CHIP_LIMIT);
  const hiddenManualTagCount = manualTags.length - visibleManualTags.length;
  return (
    <div className="affiliate-workbench-cell-tags">
      {sampleTier ? (
        <span
          className="affiliate-workbench-tag affiliate-workbench-tag-tier"
          title={t("ecommerce.affiliateWorkspace.sampleTierColumnLabel")}
        >
          {creatorSampleTierLabel(t, sampleTier)}
        </span>
      ) : null}
      {visibleSystemTags.map((tag) => (
        <span
          className="affiliate-workbench-tag affiliate-workbench-tag-system"
          key={tag}
          title={t("ecommerce.affiliateWorkspace.systemTagFilterLabel")}
        >
          {creatorSystemTagLabel(t, tag)}
        </span>
      ))}
      {hiddenSystemTagCount > 0 ? (
        <span
          className="affiliate-workbench-tag affiliate-workbench-tag-system affiliate-workbench-tag-overflow"
          title={systemTags.map((tag) => creatorSystemTagLabel(t, tag)).join(", ")}
        >
          +{hiddenSystemTagCount}
        </span>
      ) : null}
      {visibleManualTags.map((tag) => (
        <span
          className="affiliate-workbench-tag affiliate-workbench-tag-manual"
          key={tag.id}
          title={t("ecommerce.affiliateWorkspace.manualTagFilterLabel")}
        >
          {tag.name}
        </span>
      ))}
      {hiddenManualTagCount > 0 ? (
        <span
          className="affiliate-workbench-tag affiliate-workbench-tag-manual affiliate-workbench-tag-overflow"
          title={manualTags.map((tag) => tag.name).join(", ")}
        >
          +{hiddenManualTagCount}
        </span>
      ) : null}
    </div>
  );
}

function SoftRejectHandlerCell({
  sampleApplication,
}: {
  sampleApplication: GQL.SampleApplicationRecord;
}) {
  const { t } = useTranslation();
  const agentActor =
    sampleApplication.merchantReviewActorType === GQL.AffiliateLifecycleActorType.Agent;
  const reasonLabel = sampleApplication.merchantReviewRejectReason
    ? t(
        `ecommerce.affiliateWorkspace.rejectReasons.${sampleApplication.merchantReviewRejectReason}`,
        { defaultValue: sampleApplication.merchantReviewRejectReason },
      )
    : null;
  return (
    <div className="affiliate-workbench-cell-handler">
      <span
        className={`affiliate-workbench-badge${agentActor ? " affiliate-workbench-badge-proposal" : ""}`}
      >
        {t(
          agentActor
            ? "ecommerce.affiliateWorkspace.workbench.softRejectedByAgent"
            : "ecommerce.affiliateWorkspace.workbench.softRejectedByStaff",
        )}
      </span>
      <small>
        {sampleApplication.merchantReviewDecidedAt
          ? formatShortDateTime(sampleApplication.merchantReviewDecidedAt, panelI18n.language)
          : "—"}
        {reasonLabel ? ` · ${reasonLabel}` : ""}
      </small>
      <SampleReviewerLine sampleApplication={sampleApplication} />
    </div>
  );
}

/** Who made the merchant decision; renders nothing while the application has not been reviewed. */
function SampleReviewerLine({
  sampleApplication,
  className,
}: {
  sampleApplication: Pick<GQL.SampleApplicationRecord, "merchantReviewActor">;
  className?: string;
}) {
  const { t } = useTranslation();
  const actor = sampleApplication.merchantReviewActor;
  if (!actor) return null;
  const text = t("ecommerce.affiliateWorkspace.actor.reviewer", {
    actor: formatAffiliateActor(actor, t),
  });
  return (
    <small className={className} title={text}>
      {text}
    </small>
  );
}

function ChannelSourceCell({
  channel,
  sourceLabel,
}: {
  channel: GQL.AffiliateMessageChannel;
  sourceLabel: string;
}) {
  const { t } = useTranslation();
  const tileVariant =
    channel === GQL.AffiliateMessageChannel.Whatsapp
      ? " affiliate-workbench-channel-tile-whatsapp"
      : channel === GQL.AffiliateMessageChannel.Email
        ? " affiliate-workbench-channel-tile-email"
        : "";
  return (
    <div className="affiliate-workbench-cell-channel">
      <span className={`affiliate-workbench-channel-tile${tileVariant}`} aria-hidden="true">
        <ChannelIcon channel={channel} />
      </span>
      <span className="affiliate-workbench-cell-channel-copy">
        <strong>{channelDisplayName(channel, t)}</strong>
        <span>{sourceLabel}</span>
      </span>
    </div>
  );
}

function ChannelIcon({ channel }: { channel: GQL.AffiliateMessageChannel }) {
  if (channel === GQL.AffiliateMessageChannel.Whatsapp) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M8 2.5C4.96 2.5 2.5 4.96 2.5 8C2.5 9.02 2.78 9.98 3.27 10.8L2.6 13.4L5.28 12.76C6.08 13.23 7 13.5 8 13.5C11.04 13.5 13.5 11.04 13.5 8C13.5 4.96 11.04 2.5 8 2.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (channel === GQL.AffiliateMessageChannel.Email) {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M2.5 4.5H13.5V11.5C13.5 11.78 13.28 12 13 12H3C2.72 12 2.5 11.78 2.5 11.5V4.5ZM2.5 4.5L8 8.5L13.5 4.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M2.5 6.5L3.2 3.5H12.8L13.5 6.5M2.5 6.5V13C2.5 13.28 2.72 13.5 3 13.5H13C13.28 13.5 13.5 13.28 13.5 13V6.5M2.5 6.5H13.5M6.5 9.5H9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EntityIdentity(props: {
  name?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
}) {
  const { t } = useTranslation();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const name = props.name || props.username || t("ecommerce.affiliateWorkspace.unknownCreator");
  return (
    <div className="affiliate-workbench-entity-identity">
      {props.avatarUrl && !avatarFailed ? (
        <img
          src={props.avatarUrl}
          alt=""
          className="affiliate-workbench-entity-avatar"
          onError={() => setAvatarFailed(true)}
        />
      ) : (
        <span className="affiliate-workbench-entity-avatar affiliate-workbench-entity-avatar-fallback">
          {(Array.from(name)[0] ?? "?").toUpperCase()}
        </span>
      )}
      <span>
        <strong>{name}</strong>
        {props.username ? <small>@{props.username.replace(/^@/u, "")}</small> : null}
      </span>
    </div>
  );
}

function SampleStateBadge({
  sampleApplication,
}: {
  sampleApplication: GQL.SampleApplicationRecord;
}) {
  const { t } = useTranslation();
  // A sync issue is only the fallback for a Sample no seller decision or TikTok
  // rejection explains; those win so the label agrees with every other surface.
  const isSyncIssue =
    sampleApplication.sampleWorkStatus === GQL.SampleWorkStatus.PlatformStatusUnknown &&
    sampleApplication.reviewDisposition !== GQL.AffiliateSampleReviewDisposition.SoftRejected &&
    !isSampleRejectedByPlatform(sampleApplication);
  return (
    <>
      <AffiliateSampleOriginBadge sampleApplication={sampleApplication} />
      <span
        className={
          isSyncIssue
            ? "affiliate-workbench-badge affiliate-workbench-badge-sync"
            : "affiliate-workbench-badge"
        }
      >
        {isSyncIssue
          ? t("ecommerce.affiliateWorkspace.workbench.sampleSyncIssue")
          : affiliateSampleStatusLabel(sampleApplication, t)}
      </span>
    </>
  );
}

function StatusBadges(props: {
  protectedCreator: boolean;
  humanOnly: boolean;
  proposal?: GQL.ActionProposal | null;
  hasPendingAgentProposal?: boolean | null;
}) {
  const { t } = useTranslation();
  return (
    <>
      {props.proposal || props.hasPendingAgentProposal ? (
        <span className="affiliate-workbench-badge affiliate-workbench-badge-proposal">
          {t("ecommerce.affiliateWorkspace.workbench.agentProposal")}
        </span>
      ) : null}
      {props.protectedCreator ? (
        <span className="affiliate-workbench-badge affiliate-workbench-badge-protected">
          {t("ecommerce.affiliateWorkspace.workbench.protected")}
        </span>
      ) : null}
      {props.humanOnly ? (
        <span className="affiliate-workbench-badge affiliate-workbench-badge-human">
          {t("ecommerce.affiliateWorkspace.workbench.humanOnly")}
        </span>
      ) : null}
    </>
  );
}

type WorkbenchListViewState = "loading" | "error" | "empty" | "ready";

/**
 * Branch order is load-bearing:
 * - rows already on screen stay visible while a refetch is in flight;
 * - an in-flight (or never-completed) request with no rows always shows the
 *   spinner, so a pending request never reads as "no data";
 * - the empty state renders only once a request actually completed with zero rows.
 */
function workbenchListViewState(input: {
  loading: boolean;
  hasError: boolean;
  rowCount: number;
  /** Row count of the latest completed request, or `null` when none completed yet. */
  completedRowCount: number | null;
}): WorkbenchListViewState {
  if (input.rowCount > 0) return "ready";
  if (input.loading) return "loading";
  if (input.hasError) return "error";
  if (input.completedRowCount === 0) return "empty";
  return "loading";
}

function WorkbenchEmpty({ children }: { children: string }) {
  return (
    <TkPanelBody>
      <TkEmptyState title={children} />
    </TkPanelBody>
  );
}

function WorkbenchError({
  message,
  onRetry,
  onClear,
}: {
  message: string;
  onRetry: () => void;
  onClear?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <TkPanelBody>
      <TkAlert
        tone="danger"
        actions={
          <>
            <TkButton onClick={onRetry}>{t("common.refresh")}</TkButton>
            {onClear ? (
              <TkButton onClick={onClear}>
                {t("ecommerce.affiliateWorkspace.workbench.clearProducts")}
              </TkButton>
            ) : null}
          </>
        }
      >
        {message}
      </TkAlert>
    </TkPanelBody>
  );
}

function channelDisplayName(
  channel: GQL.AffiliateMessageChannel,
  t: (key: string) => string,
): string {
  if (channel === GQL.AffiliateMessageChannel.Whatsapp) return "WhatsApp";
  if (channel === GQL.AffiliateMessageChannel.Email) {
    return t("ecommerce.affiliateWorkspace.workbench.channelEmail");
  }
  return "TikTok Shop";
}
