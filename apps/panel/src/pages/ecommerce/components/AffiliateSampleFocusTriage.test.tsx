// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { ToastProvider } from "../../../components/Toast.js";
import {
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
} from "../../../api/shops-queries.js";
import { AffiliateSampleFocusTriage } from "./AffiliateSampleFocusTriage.js";
import { AffiliateWorkbenchEntityTabs } from "./AffiliateWorkbenchEntityTabs.js";

vi.mock("../../../components/ecommerce/ProductFilter.js", () => ({
  ProductFilter: () => null,
}));

function makeSampleRow(overrides: {
  id: string;
  creatorRelationshipId: string;
  sampleId: string;
  creatorName: string;
  creatorUsername: string;
  productTitle: string;
  gmvAmount: number;
  postRate: number;
  avgViews: number;
  unitsSold: number;
}): GQL.AffiliateWorkbenchSampleRow {
  return {
    __typename: "AffiliateWorkbenchSampleRow",
    id: overrides.id,
    creatorRelationshipId: overrides.creatorRelationshipId,
    viewerCanPerformDailyOperations: true,
    hasPendingAgentProposal: false,
    creatorName: overrides.creatorName,
    creatorUsername: overrides.creatorUsername,
    creatorAvatarUrl: null,
    shopName: "GlowLab Beauty US",
    productTitle: overrides.productTitle,
    businessDeveloperName: "BD Alex",
    sourceCampaignId: "camp-1",
    sourceCampaignName: "US Q4 Vitamin C Push",
    sourceBusinessDeveloperId: null,
    sourceBusinessDeveloperName: null,
    protected: false,
    humanOnly: false,
    sampleTier: GQL.CreatorSampleTier.SampleShipped,
    systemTags: [],
    manualTags: [{ id: "tag-1", name: "Skincare" }],
    proposal: null,
    creatorGmv: {
      __typename: "AffiliateCreatorPerformanceMoneyMetric",
      amount: overrides.gmvAmount,
      minimumAmount: null,
      maximumAmount: null,
      currency: "USD",
      window: "LAST_30_DAYS",
    },
    creatorPostRate: overrides.postRate,
    creatorAverageVideoViews: overrides.avgViews,
    creatorUnitsSold: overrides.unitsSold,
    creatorPerformanceMarket: "US",
    creatorPerformanceObservedAt: "2026-10-01T00:00:00Z",
    sampleApplication: {
      __typename: "SampleApplicationRecord",
      id: overrides.sampleId,
      userId: "owner-1",
      shopId: "shop-1",
      platformApplicationId: `plat-${overrides.sampleId}`,
      creatorRelationshipId: overrides.creatorRelationshipId,
      creatorId: null,
      creatorOpenId: null,
      productId: null,
      skuId: null,
      skuName: null,
      skuImageUrl: null,
      sampleWorkStatus: GQL.SampleWorkStatus.RequestPendingReview,
      partnerName: null,
      sampleType: null,
      sourceCollaboration: null,
      reviewDisposition: GQL.AffiliateSampleReviewDisposition.Open,
      reviewDispositionRevision: 1,
      merchantReviewDecision: null,
      merchantReviewExecutionMode: null,
      merchantReviewRejectReason: null,
      merchantReviewRejectReasonExplanation: null,
      merchantReviewNote: null,
      merchantReviewDecidedAt: null,
      merchantReviewActorType: null,
      merchantReviewActor: null,
      merchantReviewByShopRules: false,
      platformStatus: "PENDING",
      approveExpirationAt: new Date(Date.now() + 8 * 3_600_000).toISOString(),
      projectionRevision: 2,
      order: null,
      shippedAt: null,
      deliveredAt: null,
      firstObservedAt: "2026-10-01T00:00:00Z",
      appliedAt: "2026-10-01T00:00:00Z",
      appliedAtBasis: "EXACT_SUBMISSION_EVENT",
      lastObservedAt: "2026-10-01T00:00:00Z",
    },
  } as unknown as GQL.AffiliateWorkbenchSampleRow;
}

const row1 = makeSampleRow({
  id: "row-1",
  creatorRelationshipId: "rel-1",
  sampleId: "sample-1",
  creatorName: "Maya Lin",
  creatorUsername: "mayaglowdaily",
  productTitle: "GlowLab Vitamin C Serum",
  gmvAmount: 18500,
  postRate: 0.92,
  avgViews: 42000,
  unitsSold: 540,
});

const row2 = makeSampleRow({
  id: "row-2",
  creatorRelationshipId: "rel-2",
  sampleId: "sample-2",
  creatorName: "Chloe Park",
  creatorUsername: "chloeskincare",
  productTitle: "Barrier Repair Cream",
  gmvAmount: 9200,
  postRate: 0.85,
  avgViews: 19500,
  unitsSold: 230,
});

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});

afterEach(cleanup);

describe("AffiliateSampleFocusTriage", () => {
  it("approves with A and soft-rejects with R using exact GraphQL inputs, then shows completion state", async () => {
    const approveResult = vi.fn(() => ({
      data: { reviewAffiliateSampleApplication: row1 },
    }));
    const rejectResult = vi.fn(() => ({
      data: { reviewAffiliateSampleApplication: row2 },
    }));
    const onOpenDetail = vi.fn();
    const onExitFocus = vi.fn();
    const onReviewed = vi.fn();

    render(
      <MockedProvider
        mocks={[
          {
            request: {
              query: REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
              variables: {
                input: {
                  sampleApplicationRecordId: "sample-1",
                  creatorRelationshipId: "rel-1",
                  projectionRevision: 2,
                  reviewDispositionRevision: 1,
                  decision: GQL.AffiliateSampleReviewDecision.Approve,
                  executionMode: GQL.AffiliateSampleReviewExecutionMode.PlatformAction,
                  rejectReason: null,
                  rejectReasonExplanation: null,
                  reviewNote: null,
                },
              },
            },
            result: approveResult,
          },
          {
            request: {
              query: REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
              variables: {
                input: {
                  sampleApplicationRecordId: "sample-2",
                  creatorRelationshipId: "rel-2",
                  projectionRevision: 2,
                  reviewDispositionRevision: 1,
                  decision: GQL.AffiliateSampleReviewDecision.Reject,
                  executionMode: GQL.AffiliateSampleReviewExecutionMode.AllowPlatformExpiry,
                  rejectReason: GQL.AffiliateSampleRejectReason.NotMatch,
                  rejectReasonExplanation: null,
                  reviewNote: null,
                },
              },
            },
            result: rejectResult,
          },
        ]}
      >
        <ToastProvider>
          <AffiliateSampleFocusTriage
            items={[row1, row2]}
            productSummaries={new Map()}
            canOperate
            nowMs={Date.now()}
            onOpenDetail={onOpenDetail}
            onExitFocus={onExitFocus}
            onReviewed={onReviewed}
          />
        </ToastProvider>
      </MockedProvider>,
    );

    expect(screen.getByText("Maya Lin")).toBeTruthy();
    expect(screen.getByText("@mayaglowdaily")).toBeTruthy();
    expect(screen.getByText("GlowLab Beauty US")).toBeTruthy();

    // Navigate with J / K
    fireEvent.keyDown(document.body, { key: "j" });
    await screen.findByText("Chloe Park");
    fireEvent.keyDown(document.body, { key: "k" });
    await screen.findByText("Maya Lin");

    // Enter opens detail
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onOpenDetail).toHaveBeenCalledWith(row1);

    // Approve first creator with A
    fireEvent.keyDown(document.body, { key: "a" });
    await waitFor(() => expect(approveResult).toHaveBeenCalledOnce());
    await screen.findByText("Chloe Park");
    expect(onReviewed).toHaveBeenCalledTimes(1);

    // Soft-reject second creator with R
    fireEvent.keyDown(document.body, { key: "r" });
    await waitFor(() => expect(rejectResult).toHaveBeenCalledOnce());
    await screen.findByText(i18n.t("uxWorkspace.triageCompleteTitle"));

    // Escape returns to table
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(onExitFocus).toHaveBeenCalledOnce();
  });

  it("defaults AffiliateWorkbenchEntityTabs to table view with J/K/Enter navigation and switches cleanly to focus triage", async () => {
    const onOpen = vi.fn();
    render(
      <MockedProvider
        mocks={[
          {
            request: {
              query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
              variables: () => true,
            },
            result: {
              data: {
                affiliateWorkbenchSamplePage: {
                  items: [row1, row2],
                  hasMore: false,
                  nextCursor: null,
                  openCount: 2,
                  expiringSoonCount: 1,
                },
              },
            },
            maxUsageCount: Infinity,
            delay: 0,
          },
        ]}
      >
        <ToastProvider>
          <AffiliateWorkbenchEntityTabs
            tab="SAMPLES"
            selectedShopIds={null}
            shops={[]}
            onSelectShops={vi.fn()}
            businessDeveloperOptions={[]}
            selectedBusinessDeveloperId=""
            onSelectBusinessDeveloper={vi.fn()}
            refreshRevision={0}
            onOpen={onOpen}
          />
        </ToastProvider>
      </MockedProvider>,
    );

    await screen.findByText("Maya Lin");
    expect(screen.queryByTestId("affiliate-sample-focus-triage")).toBeNull();

    // J highlights first row, J again moves to second row, Enter opens second row
    fireEvent.keyDown(document.body, { key: "j" });
    fireEvent.keyDown(document.body, { key: "j" });
    const rows = document.querySelectorAll("tbody tr");
    expect(rows[1]?.className).toContain("tk-v1-row-keyboard-focus");

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onOpen).toHaveBeenCalledWith(
      expect.objectContaining({ creatorRelationshipId: "rel-2", initialTab: "samples" }),
    );

    // Switch to focus triage mode via TkSegmented
    fireEvent.click(screen.getByRole("radio", { name: i18n.t("uxWorkspace.sampleViewFocus") }));
    expect(await screen.findByTestId("affiliate-sample-focus-triage")).toBeTruthy();

    // Pressing Esc exits back to table view
    fireEvent.keyDown(document.body, { key: "Escape" });
    await waitFor(() => expect(screen.queryByTestId("affiliate-sample-focus-triage")).toBeNull());
  });
});
