import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import i18n from "../../../i18n/index.js";
import { ToastProvider } from "../../../components/Toast.js";
import { AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY } from "../../../api/shops-queries.js";
import { AffiliateWorkbenchEntityTabs } from "./AffiliateWorkbenchEntityTabs.js";
import { tooltipTextOf } from "../../../../test/tooltip-text.js";

vi.mock("../../../components/ecommerce/ProductFilter.js", () => ({
  ProductFilter: () => null,
}));

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});
afterEach(cleanup);

describe("Affiliate workbench Sample status filter", () => {
  it.each([false, true])(
    "enforces row-level daily-operation permission for inline reopen (%s)",
    async (canOperate) => {
      const row = {
        __typename: "AffiliateWorkbenchSampleRow",
        creatorGmv: null,
        creatorPostRate: null,
        creatorAverageVideoViews: null,
        creatorUnitsSold: null,
        creatorPerformanceMarket: null,
        creatorPerformanceObservedAt: null,
        id: "sample-row",
        creatorRelationshipId: "creator",
        viewerCanPerformDailyOperations: canOperate,
        hasPendingAgentProposal: false,
        creatorName: "Creator",
        creatorUsername: "creator",
        creatorAvatarUrl: null,
        shopName: "Shop",
        productTitle: null,
        businessDeveloperName: "BD",
        sourceCampaignId: null,
        sourceCampaignName: null,
        sourceBusinessDeveloperId: null,
        sourceBusinessDeveloperName: null,
        protected: false,
        humanOnly: false,
        sampleTier: null,
        systemTags: [],
        manualTags: [],
        proposal: null,
        sampleApplication: {
          __typename: "SampleApplicationRecord",
          id: "sample",
          userId: "owner",
          shopId: "shop",
          platformApplicationId: "application",
          creatorRelationshipId: "creator",
          creatorId: null,
          creatorOpenId: null,
          productId: null,
          skuId: null,
          skuName: null,
          skuImageUrl: null,
          sampleWorkStatus: "REQUEST_PENDING_REVIEW",
          reviewDisposition: "SOFT_REJECTED",
          reviewDispositionRevision: 1,
          merchantReviewDecision: "REJECT",
          merchantReviewExecutionMode: "ALLOW_PLATFORM_EXPIRY",
          merchantReviewRejectReason: null,
          merchantReviewRejectReasonExplanation: null,
          merchantReviewNote: null,
          merchantReviewDecidedAt: null,
          merchantReviewActorType: null,
          merchantReviewActor: null,
          platformStatus: "PENDING",
          approveExpirationAt: null,
          projectionRevision: 1,
          order: null,
          shippedAt: null,
          deliveredAt: null,
          firstObservedAt: "2026-10-01T00:00:00Z",
          appliedAt: "2026-10-01T00:00:00Z",
          appliedAtBasis: "EXACT_SUBMISSION_EVENT",
          lastObservedAt: "2026-10-01T00:00:00Z",
        },
      };
      render(
        <MockedProvider
          mocks={[
            {
              request: { query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY, variables: () => true },
              result: {
                data: {
                  affiliateWorkbenchSamplePage: {
                    items: [row],
                    hasMore: false,
                    nextCursor: null,
                    openCount: 0,
                    expiringSoonCount: 0,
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
              onOpen={vi.fn()}
            />
          </ToastProvider>
        </MockedProvider>,
      );
      await screen.findByText("Creator");
      fireEvent.click(
        screen.getByRole("button", {
          name: i18n.t("ecommerce.affiliateWorkspace.workbench.colStatus"),
        }),
      );
      const popup = document.querySelector(".custom-select-dropdown")!;
      fireEvent.click(
        Array.from(popup.querySelectorAll(".custom-select-option")).find(
          (node) => node.textContent?.trim() === "已忽略",
        )!,
      );
      await waitFor(() =>
        expect(
          (
            screen.getByRole("button", {
              name: i18n.t("ecommerce.affiliateWorkspace.workbench.reopen"),
            }) as HTMLButtonElement
          ).disabled,
        ).toBe(!canOperate),
      );
    },
  );

  it("shows the service provider badge immediately before the status of a partner-managed Sample", async () => {
    const row = {
      __typename: "AffiliateWorkbenchSampleRow",
      creatorGmv: null,
      creatorPostRate: null,
      creatorAverageVideoViews: null,
      creatorUnitsSold: null,
      creatorPerformanceMarket: null,
      creatorPerformanceObservedAt: null,
      id: "sample-row",
      creatorRelationshipId: "creator",
      viewerCanPerformDailyOperations: true,
      hasPendingAgentProposal: false,
      creatorName: "Creator",
      creatorUsername: "creator",
      creatorAvatarUrl: null,
      shopName: "Shop",
      productTitle: null,
      businessDeveloperName: "BD",
      sourceCampaignId: null,
      sourceCampaignName: null,
      sourceBusinessDeveloperId: null,
      sourceBusinessDeveloperName: null,
      protected: false,
      humanOnly: false,
      sampleTier: null,
      systemTags: [],
      manualTags: [],
      proposal: null,
      sampleApplication: {
        __typename: "SampleApplicationRecord",
        id: "sample",
        userId: "owner",
        shopId: "shop",
        platformApplicationId: "application",
        creatorRelationshipId: "creator",
        creatorId: null,
        creatorOpenId: null,
        productId: null,
        skuId: null,
        skuName: null,
        skuImageUrl: null,
        sampleWorkStatus: "REQUEST_PENDING_PARTNER_REVIEW",
        partnerName: "VIPStreamers GS",
        reviewDisposition: null,
        reviewDispositionRevision: 1,
        merchantReviewDecision: null,
        merchantReviewExecutionMode: null,
        merchantReviewRejectReason: null,
        merchantReviewRejectReasonExplanation: null,
        merchantReviewNote: null,
        merchantReviewDecidedAt: null,
        merchantReviewActorType: null,
        merchantReviewActor: null,
        platformStatus: "PENDING",
        approveExpirationAt: null,
        projectionRevision: 1,
        order: null,
        shippedAt: null,
        deliveredAt: null,
        firstObservedAt: "2026-10-01T00:00:00Z",
        appliedAt: "2026-10-01T00:00:00Z",
        appliedAtBasis: "EXACT_SUBMISSION_EVENT",
        lastObservedAt: "2026-10-01T00:00:00Z",
      },
    };
    render(
      <MockedProvider
        mocks={[
          {
            request: { query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY, variables: () => true },
            result: {
              data: {
                affiliateWorkbenchSamplePage: {
                  items: [row],
                  hasMore: false,
                  nextCursor: null,
                  openCount: 0,
                  expiringSoonCount: 0,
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
            onOpen={vi.fn()}
          />
        </ToastProvider>
      </MockedProvider>,
    );
    await screen.findByText("Creator");
    const badge = screen.getByText("服务商");
    expect(badge.textContent).toBe("服务商");
    expect(tooltipTextOf(badge as HTMLElement)).toBe("由 VIPStreamers GS 管理");
    const status = badge.nextElementSibling!;
    expect(status.textContent).toBe("审核中");
    expect(document.querySelector(".form-hint")).toBeNull();
  });

  it("offers every history view and sends ALL as an unfiltered status view", async () => {
    const baseInput = {
      shopId: null,
      businessDeveloperId: null,
      protected: null,
      sortOrder: "ASC",
      limit: 25,
      cursor: null,
    };
    const pendingResult = vi.fn(() => ({
      data: {
        affiliateWorkbenchSamplePage: {
          items: [],
          hasMore: false,
          nextCursor: null,
          openCount: 0,
          expiringSoonCount: 0,
        },
      },
    }));
    const allResult = vi.fn(() => ({
      data: {
        affiliateWorkbenchSamplePage: {
          items: [],
          hasMore: false,
          nextCursor: null,
          openCount: 0,
          expiringSoonCount: 0,
        },
      },
    }));

    render(
      <MockedProvider
        mocks={[
          {
            request: {
              query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
              variables: {
                input: { ...baseInput, statusFilter: "PENDING_REVIEW", sortBy: "REVIEW_DEADLINE" },
              },
            },
            result: pendingResult,
          },
          {
            request: {
              query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
              variables: {
                input: { ...baseInput, statusFilter: "ALL", sortBy: "APPLICATION_TIME" },
              },
            },
            result: allResult,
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
            onOpen={vi.fn()}
          />
        </ToastProvider>
      </MockedProvider>,
    );

    await waitFor(() => expect(pendingResult).toHaveBeenCalledOnce());
    fireEvent.click(
      screen.getByRole("button", {
        name: i18n.t("ecommerce.affiliateWorkspace.workbench.colStatus"),
      }),
    );
    const popup = document.querySelector(".custom-select-dropdown")!;
    const labels = Array.from(popup.querySelectorAll(".custom-select-option")).map((node) =>
      node.textContent?.trim(),
    );
    expect(labels).toEqual([
      "全部",
      "待审核",
      "已忽略",
      "已同意",
      "已拒绝",
      "已取消",
      "已过期",
      "同步异常",
    ]);
    fireEvent.click(
      Array.from(popup.querySelectorAll(".custom-select-option")).find(
        (node) => node.textContent?.trim() === "全部",
      )!,
    );
    await waitFor(() => expect(allResult).toHaveBeenCalledOnce());
  });
});
