// @vitest-environment jsdom
import { useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import {
  DEMO_STORE_FIXTURE,
  consumeOnboardingWizard,
  dismissModuleGuide,
  getOnboardingStateSnapshot,
  requestOnboardingWizard,
  resetOnboardingStateForTests,
  setDemoModeActive,
  setFirstRunModalDismissed,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import {
  AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY,
  AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
  COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
  ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION,
  REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
  SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
  WRITE_AFFILIATE_CAMPAIGN_MUTATION,
} from "../../api/shops-queries.js";
import {
  CREATE_PRODUCT_KNOWLEDGE_MUTATION,
  LINK_PRODUCTS_TO_KNOWLEDGE_MUTATION,
} from "../../api/product-knowledge-queries.js";
import { TkAlert, TkButton, TkModal } from "../design-system/index.js";
import {
  AffiliateQuickstartWizard,
  type AffiliateQuickstartShopModelLike,
} from "./AffiliateQuickstartWizard.js";

function buildMockCampaignResponse(id: string, name: string, shopId: string) {
  return {
    __typename: "AffiliateCampaign",
    id,
    userId: "user-1",
    shopId,
    name,
    status: GQL.AffiliateCampaignStatus.Active,
    productSnapshotId: "snap-1",
    productSnapshotHash: "hash-1",
    productSnapshot: {
      __typename: "AffiliateCampaignProductSnapshot",
      id: "snap-1",
      productId: "prod-th-1",
      title: "Thai Glow Sunscreen 50ml",
      sellerSkus: ["SKU-TH-01"],
      description: "Lightweight SPF50",
      status: "ACTIVATE",
      coverImage: null,
      originalCurrency: "THB",
      minimumPriceUsdAmount: "14.90",
      maximumPriceUsdAmount: "14.90",
      categoryPathIds: ["cat-1"],
      categoryPathNames: ["Beauty"],
      brandId: null,
      brandName: null,
      observedAt: "2026-12-01T10:00:00.000Z",
      snapshotHash: "hash-1",
    },
    searchPlanGuidance: "1K-30K followers",
    searchPlanExplanationLocale: GQL.AffiliateCampaignSearchPlanExplanationLocale.Zh,
    searchPlanning: {
      __typename: "AffiliateCampaignSearchPlanning",
      state: "PENDING",
      generationSequence: 1,
      activePlanId: null,
      lastPlanCompletedAt: null,
      generationRequest: null,
    },
    market: "TH",
    resolvedTimeZone: "Asia/Bangkok",
    dailyOutreachTarget: 30,
    products: [
      {
        __typename: "AffiliateCampaignProduct",
        productId: "prod-th-1",
        commissionRatePercent: 18,
        shopAdsCommissionRatePercent: 5,
      },
    ],
    endDays: 30,
    isSampleApprovalExempt: false,
    sellerContactEmail: "seller@example.com",
    selectionPolicy: {
      __typename: "AffiliateCampaignSelectionPolicy",
      strategy: GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
    },
    firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
    reachProtectedCreators: false,
    outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
    messageTemplateText: "สวัสดี {{creator_name}}! ชอบคอนเทนต์ของคุณมาก",
    collaborationInvitationText: "Free sample + 18% commission",
    messageTemplateSource: GQL.AffiliateCampaignMessageTemplateSource.AiGenerated,
    messageProductName: "Thai Glow Sunscreen 50ml",
    templateVersion: 1,
    templateTextHash: "tpl-hash",
    configRevision: 1,
    needsReconfiguration: false,
    nextTickAt: null,
    activatedAt: "2026-12-01T10:00:00.000Z",
    pausedAt: null,
    completedAt: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    createdByBusinessDeveloperId: null,
    createdBy: {
      __typename: "AffiliateActorDisplay",
      kind: "OWNER",
      displayName: null,
      businessDeveloperId: null,
    },
  };
}

function buildMockSampleRow(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    __typename: "AffiliateWorkbenchSampleRow",
    id: "sample-row-1",
    creatorRelationshipId: "rel-1",
    creatorName: "Nicha Beauty",
    creatorUsername: "nichabeautyth",
    creatorAvatarUrl: null,
    shopName: "Bangkok Glow TH",
    productTitle: "Thai Glow Sunscreen 50ml",
    businessDeveloperName: "Shop Outreach BD",
    protected: false,
    humanOnly: false,
    sampleTier: null,
    systemTags: [],
    manualTags: [],
    creatorGmv: {
      __typename: "AffiliateCreatorGmvMetric",
      amount: 2450,
      minimumAmount: null,
      maximumAmount: null,
      currency: "USD",
      window: "30D",
      precision: "EXACT",
    },
    creatorPostRate: 0.91,
    creatorAverageVideoViews: 14200,
    creatorUnitsSold: 120,
    creatorPerformanceMarket: "TH",
    creatorPerformanceObservedAt: "2026-12-01T08:00:00.000Z",
    viewerCanPerformDailyOperations: true,
    hasPendingAgentProposal: false,
    proposal: null,
    sampleApplication: {
      __typename: "SampleApplicationRecord",
      id: "sample-app-1",
      userId: "user-1",
      shopId: "shop-th-1",
      platformApplicationId: "plat-app-1",
      creatorRelationshipId: "rel-1",
      creatorId: "creator-1",
      creatorOpenId: "open-1",
      productId: "prod-th-1",
      skuId: "sku-1",
      skuName: "50ml Bottle",
      skuImageUrl: null,
      sampleWorkStatus: "PENDING_REVIEW",
      partnerName: null,
      sampleType: "FREE",
      sourceCollaboration: null,
      reviewDisposition: "OPEN",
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
      approveExpirationAt: "2026-12-05T00:00:00.000Z",
      firstObservedAt: "2026-12-01T09:00:00.000Z",
      lastObservedAt: "2026-12-01T09:00:00.000Z",
      projectionRevision: 3,
      shippedAt: null,
      deliveredAt: null,
      order: null,
    },
    ...overrides,
  };
}

describe("AffiliateQuickstartWizard", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await i18n.changeLanguage("zh");
  });

  afterEach(() => {
    cleanup();
    resetOnboardingStateForTests();
  });

  it("lets a seller without shops activate Read-Only Demo Mode directly", () => {
    render(
      <MockedProvider mocks={[]}>
        <AffiliateQuickstartWizard shops={[]} />
      </MockedProvider>,
    );

    const demoBtn = screen.getByRole("button", {
      name: new RegExp(DEMO_STORE_FIXTURE.shopName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    });
    fireEvent.click(demoBtn);

    expect(getOnboardingStateSnapshot().demoModeActive).toBe(true);
    expect(screen.getByText(DEMO_STORE_FIXTURE.products[0]!.title)).toBeTruthy();
  });

  it("collapses 4-field brief by default, records demoCampaign in Read-Only Demo Mode, switches tabs, and offers real-shop connect CTA", async () => {
    setDemoModeActive(true);
    setFirstRunModalDismissed(true);
    const onClose = vi.fn();

    const { container } = render(
      <MockedProvider mocks={[]}>
        <AffiliateQuickstartWizard shops={[]} onClose={onClose} />
      </MockedProvider>,
    );

    expect(screen.getByText("只读体验模式 · 未连真实店铺，以下为演示预览")).toBeTruthy();
    expect(screen.getByText("Vitamin C Brightening Serum 30ml")).toBeTruthy();
    // 4-field brief is collapsed by default (0 textareas on Step 1 initially)
    expect(container.querySelectorAll("textarea").length).toBe(0);

    // Expanding shows the 4 editable brief textareas
    fireEvent.click(screen.getByRole("button", { name: "展开微调卖点" }));
    expect(container.querySelectorAll("textarea").length).toBe(4);
    fireEvent.click(screen.getByRole("button", { name: "收起微调" }));
    expect(container.querySelectorAll("textarea").length).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: "下一步" }));

    // Step 2: 3 presets + region-locked US English DM & Chinese meaning summary
    expect(screen.getByText(/平播带货型/)).toBeTruthy();
    expect(screen.getByText(/冲量放大型/)).toBeTruthy();
    expect(screen.getByText(/精准垂类评测型/)).toBeTruthy();
    expect(screen.getByText("已按 US 站点自动锁定母语私信：English (US)")).toBeTruthy();
    expect(screen.getByText("中文语义对照（确认对方收到什么）")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "创建并启动这个推广计划" }));

    // Step 3: milestone & demoCampaign recorded; tabs switch between 10 creators and 2 samples
    await waitFor(() => {
      const snap = getOnboardingStateSnapshot();
      expect(snap.milestones.affiliateQuickstartDone).toBe(true);
      expect(snap.demoCampaigns.length).toBe(1);
      expect(snap.demoCampaigns[0]?.productName).toBe("Vitamin C Brightening Serum 30ml");
    });

    expect(screen.getByText("演示预览数据")).toBeTruthy();
    expect(screen.getByText("@mayaglowdaily")).toBeTruthy();
    expect(screen.getByText("@freehaulclub")).toBeTruthy();

    // Switch to Samples tab
    fireEvent.click(screen.getByRole("tab", { name: /2 条待审申样演练/ }));
    const approveButtons = screen.getAllByRole("button", { name: "批准寄样" });
    expect(approveButtons.length).toBe(2);
    fireEvent.click(approveButtons[0]!);
    expect(screen.getByText("已批准寄样")).toBeTruthy();

    // Primary connect real shop CTA disables demo mode and resets firstRunModalDismissed
    fireEvent.click(screen.getByRole("button", { name: "去连接真实店铺，正式创建推广计划" }));
    expect(getOnboardingStateSnapshot().demoModeActive).toBe(false);
    expect(getOnboardingStateSnapshot().firstRunModalDismissed).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("runs real-shop production creation with NO fake creators, shows confirmation card, and reviews real sample", async () => {
    const onCampaignCreated = vi.fn();
    const setAffiliateServiceEnabled = vi.fn().mockResolvedValue({});
    const shopUpdate = vi.fn().mockResolvedValue({});

    const shopModel: AffiliateQuickstartShopModelLike = {
      id: "shop-th-1",
      shopName: "Bangkok Glow TH",
      region: "TH",
      timezone: "Asia/Bangkok",
      services: { affiliateService: { enabled: false, deviceId: null } },
      setAffiliateServiceEnabled,
      update: shopUpdate,
    };

    let knowledgeCreated = false;
    let knowledgeLinked = false;
    let bdEnsured = false;
    let onboardingCompleted = false;
    let campaignWritten = false;
    let sampleReviewed = false;

    const mocks = [
      {
        request: {
          query: ECOMMERCE_SEARCH_PRODUCTS_QUERY,
          variables: {
            shopId: "shop-th-1",
            status: GQL.EcomProductStatus.Activate,
            limit: 24,
          },
        },
        result: {
          data: {
            ecommerceSearchProducts: [
              {
                __typename: "EcomProductSummary",
                productId: "prod-th-1",
                title: "Thai Glow Sunscreen 50ml",
                coverImage: null,
                status: "ACTIVATE",
                priceMin: "14.90",
                priceMax: "14.90",
              },
            ],
          },
        },
      },
      {
        request: {
          query: CREATE_PRODUCT_KNOWLEDGE_MUTATION,
          variables: () => true,
        },
        result: () => {
          knowledgeCreated = true;
          return {
            data: {
              createProductKnowledge: {
                __typename: "ProductKnowledge",
                id: "pk-1",
                name: "Thai Glow Sunscreen 50ml",
                merchantPid: null,
                status: "ACTIVE",
                revision: 1,
                bindingCount: 0,
                usageInstructionsMarkdown: "",
                qaMarkdown: "",
                creativeCasesMarkdown: "",
                archivedAt: null,
                createdAt: "2026-12-01T10:00:00.000Z",
                updatedAt: "2026-12-01T10:00:00.000Z",
              },
            },
          };
        },
      },
      {
        request: {
          query: LINK_PRODUCTS_TO_KNOWLEDGE_MUTATION,
          variables: () => true,
        },
        result: () => {
          knowledgeLinked = true;
          return {
            data: {
              linkProductsToKnowledge: {
                __typename: "LinkProductsToKnowledgePayload",
                linked: [],
                failures: [],
              },
            },
          };
        },
      },
      {
        request: {
          query: SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
          variables: () => true,
        },
        result: {
          data: {
            suggestAffiliateCampaignMessageTemplate: {
              __typename: "AffiliateCampaignMessageTemplateSuggestion",
              text: "สวัสดี {{creator_name}}! สนใจรับ {{product_name}} ไปรีวิวไหมคะ",
              source: GQL.AffiliateCampaignMessageTemplateSource.AiGenerated,
              productShortName: "Thai Glow Sunscreen",
              collaborationInvitationText: "Free sample + 15% commission",
            },
          },
        },
      },
      {
        request: {
          query: ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION,
          variables: () => true,
        },
        result: () => {
          bdEnsured = true;
          return {
            data: {
              ensureAffiliateBusinessDevelopers: {
                __typename: "EnsureAffiliateBusinessDevelopersPayload",
                idempotencyKey: "quickstart-bd-shop-th-1",
                completed: true,
                results: [],
              },
            },
          };
        },
      },
      {
        request: {
          query: COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
        },
        result: () => {
          onboardingCompleted = true;
          return {
            data: {
              completeAffiliateOperationalOnboarding: {
                __typename: "AffiliateOperationalSettings",
                id: "ops-1",
                userId: "user-1",
                unrepliedMessageLookbackDays: 7,
                autoClaimOnSampleApproval: true,
                autoReleaseOnSampleRejection: true,
                releaseBeforeSampleExpiryHours: 12,
                enabledCreatorAssignmentTriggers: [],
                creatorAssignmentTriggersCustomized: false,
                bdCampaignSampleAssignmentDays: 14,
                effectiveBdCampaignSampleAssignmentDays: 14,
                campaignNameTemplate: null,
                bdDailyOutreachLimit: 30,
                creatorListDailyOutreachLimit: 50,
                onboardingCompletedAt: "2026-12-01T10:00:00.000Z",
              },
            },
          };
        },
      },
      {
        request: {
          query: WRITE_AFFILIATE_CAMPAIGN_MUTATION,
          variables: () => true,
        },
        result: () => {
          campaignWritten = true;
          return {
            data: {
              writeAffiliateCampaign: buildMockCampaignResponse(
                "camp-th-1",
                "Thai Glow Sunscreen 50ml · Quickstart",
                "shop-th-1",
              ),
            },
          };
        },
      },
      {
        request: {
          query: AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY,
          variables: { input: { campaignId: "camp-th-1", limit: 10 } },
        },
        result: {
          data: {
            affiliateCampaignCreatorStates: {
              __typename: "AffiliateCampaignCreatorStatePage",
              nextCursor: null,
              items: [],
            },
          },
        },
      },
      {
        request: {
          query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
          variables: {
            input: {
              shopIds: ["shop-th-1"],
              statusFilter: GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview,
              limit: 2,
            },
          },
        },
        result: {
          data: {
            affiliateWorkbenchSamplePage: {
              __typename: "AffiliateWorkbenchSamplePage",
              items: [buildMockSampleRow()],
              hasMore: false,
              nextCursor: null,
              openCount: 1,
              expiringSoonCount: 0,
            },
          },
        },
      },
      {
        request: {
          query: REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION,
          variables: () => true,
        },
        result: () => {
          sampleReviewed = true;
          return {
            data: {
              reviewAffiliateSampleApplication: buildMockSampleRow(),
            },
          };
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AffiliateQuickstartWizard
          shops={[shopModel]}
          shopModels={[shopModel]}
          myDeviceId="device-1"
          defaultContactEmail="seller@example.com"
          onCampaignCreated={onCampaignCreated}
        />
      </MockedProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Thai Glow Sunscreen 50ml")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "下一步" }));

    await waitFor(() => {
      expect(knowledgeCreated).toBe(true);
      expect(knowledgeLinked).toBe(true);
    });

    // TH shop locks outreach to Thai
    expect(screen.getByText("已按 TH 站点自动锁定母语私信：ภาษาไทย (Thai)")).toBeTruthy();
    await waitFor(() => {
      const textarea = screen.getByLabelText(/ภาษาไทย \(Thai\)/) as HTMLTextAreaElement;
      expect(textarea.value).toContain("สวัสดี");
    });

    fireEvent.click(screen.getByRole("button", { name: "创建并启动这个推广计划" }));

    await waitFor(() => {
      expect(setAffiliateServiceEnabled).toHaveBeenCalledWith(true, "device-1");
      expect(bdEnsured).toBe(true);
      expect(onboardingCompleted).toBe(true);
      expect(campaignWritten).toBe(true);
      expect(onCampaignCreated).toHaveBeenCalledWith("camp-th-1");
    });

    // Production Confirmation Card rendered with ZERO fake demo creators
    expect(screen.getByText("真实推广计划已正式创建并生效")).toBeTruthy();
    expect(screen.getByText(/TH · Asia\/Bangkok \(08:00–22:00\)/)).toBeTruthy();
    expect(screen.queryByText("@mayaglowdaily")).toBeNull();
    expect(screen.queryByText("@freehaulclub")).toBeNull();

    // Live pending sample review card loaded & interactive
    await waitFor(() => {
      expect(screen.getByText("Nicha Beauty")).toBeTruthy();
    });
    fireEvent.click(screen.getByRole("button", { name: "批准寄样" }));
    await waitFor(() => {
      expect(sampleReviewed).toBe(true);
      expect(screen.getByText("已批准寄样")).toBeTruthy();
    });
  });

  it("shows non-blocking notice and production status card when prerequisite/device fails", async () => {
    const failingShop: AffiliateQuickstartShopModelLike = {
      id: "shop-us-offline",
      shopName: "Offline Shop US",
      region: "US",
      services: { affiliateService: { enabled: false, deviceId: null } },
      setAffiliateServiceEnabled: vi
        .fn()
        .mockRejectedValue(new Error("Device offline: Seller Center auth required")),
    };

    const mocks = [
      {
        request: {
          query: ECOMMERCE_SEARCH_PRODUCTS_QUERY,
          variables: {
            shopId: "shop-us-offline",
            status: GQL.EcomProductStatus.Activate,
            limit: 24,
          },
        },
        result: {
          data: {
            ecommerceSearchProducts: [
              {
                __typename: "EcomProductSummary",
                productId: "prod-1",
                title: "Hydrating Lip Oil",
                coverImage: null,
                status: "ACTIVATE",
                priceMin: "18.00",
                priceMax: "18.00",
              },
            ],
          },
        },
      },
      {
        request: {
          query: CREATE_PRODUCT_KNOWLEDGE_MUTATION,
          variables: () => true,
        },
        error: new Error("Offline"),
      },
      {
        request: {
          query: SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
          variables: () => true,
        },
        error: new Error("Offline"),
      },
      {
        request: {
          query: ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION,
          variables: () => true,
        },
        error: new Error("BD offline"),
      },
      {
        request: {
          query: COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION,
        },
        error: new Error("Ops offline"),
      },
      {
        request: {
          query: WRITE_AFFILIATE_CAMPAIGN_MUTATION,
          variables: () => true,
        },
        error: new Error("Seller Center auth expired"),
      },
      {
        request: {
          query: AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY,
          variables: {
            input: {
              shopIds: ["shop-us-offline"],
              statusFilter: GQL.AffiliateWorkbenchSampleStatusFilter.PendingReview,
              limit: 2,
            },
          },
        },
        result: {
          data: {
            affiliateWorkbenchSamplePage: {
              __typename: "AffiliateWorkbenchSamplePage",
              items: [],
              hasMore: false,
              nextCursor: null,
              openCount: 0,
              expiringSoonCount: 0,
            },
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <AffiliateQuickstartWizard shops={[failingShop]} shopModels={[failingShop]} />
      </MockedProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Hydrating Lip Oil")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "下一步" }));
    await waitFor(() => {
      expect(screen.getByText(/选择达人建联策略模板/)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "创建并启动这个推广计划" }));

    await waitFor(() => {
      expect(screen.getByText("后台自动配置提示")).toBeTruthy();
      expect(screen.getByText(/Seller Center auth expired/)).toBeTruthy();
      expect(screen.getByText("真实推广计划已正式创建并生效")).toBeTruthy();
    });
  });

  it("supports TkModal entry, pendingWizard consumption, and banner guide dismissal", async () => {
    setDemoModeActive(true);
    requestOnboardingWizard("affiliate");

    function ModalHarness() {
      const onboardingState = useOnboardingState();
      const [open, setOpen] = useState(false);

      useEffect(() => {
        if (onboardingState.pendingWizard === "affiliate") {
          consumeOnboardingWizard("affiliate");
          setOpen(true);
        }
      }, [onboardingState.pendingWizard]);

      return (
        <div>
          {!onboardingState.milestones.affiliateQuickstartDone &&
            !onboardingState.dismissedModuleGuides.affiliate && (
              <TkAlert
                tone="info"
                title="Banner"
                actions={
                  <TkButton variant="ghost" onClick={() => dismissModuleGuide("affiliate")}>
                    暂不提示
                  </TkButton>
                }
              />
            )}
          <TkModal
            isOpen={open}
            onClose={() => setOpen(false)}
            title="3 步创建你的第 1 个达人建联计划"
            portal
          >
            <MockedProvider mocks={[]}>
              <AffiliateQuickstartWizard shops={[]} onClose={() => setOpen(false)} />
            </MockedProvider>
          </TkModal>
        </div>
      );
    }

    render(<ModalHarness />);

    await waitFor(() => {
      expect(getOnboardingStateSnapshot().pendingWizard).toBeNull();
      expect(screen.getByRole("dialog", { name: "3 步创建你的第 1 个达人建联计划" })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "暂不提示" }));
    expect(getOnboardingStateSnapshot().dismissedModuleGuides.affiliate).toBe(true);
  });
});
