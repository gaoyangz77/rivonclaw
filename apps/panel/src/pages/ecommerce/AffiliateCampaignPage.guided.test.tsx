// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { installHost, type HostAdapter } from "../../host/index.js";
import i18n from "../../i18n/index.js";
import {
  AFFILIATE_CAMPAIGNS_QUERY,
  AFFILIATE_CAMPAIGN_AI_READINESS_QUERY,
  AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY,
  AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY,
  SHOPS_QUERY,
  SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
  WRITE_AFFILIATE_CAMPAIGN_MUTATION,
} from "../../api/shops-queries.js";
import {
  dismissModuleGuide,
  getOnboardingStateSnapshot,
  requestOnboardingWizard,
  resetOnboardingStateForTests,
} from "../../lib/onboarding-state.js";
import { AffiliateCampaignPage } from "./AffiliateCampaignPage.js";
import { campaignAiButtonLabelKey } from "./affiliate-campaign-invitation-text.js";

const mockState = vi.hoisted(() => ({
  shops: [] as GQL.Shop[],
  campaigns: [] as GQL.AffiliateCampaign[],
  aiReady: true,
  offeredStrategies: [
    "MARKETPLACE_RULES",
    "AI_PRE_APPROVAL",
    "CREATOR_LIST",
  ] as string[],
  resolveProduct: vi.fn(),
  suggestMessage: vi.fn(),
  writeCampaign: vi.fn(),
  showToast: vi.fn(),
    entityStore: {
    shops: [] as Array<{
      id: string;
      setAffiliateServiceEnabled?: (enabled: boolean) => Promise<unknown>;
      enableAffiliateServiceOnBackend?: () => Promise<unknown>;
      update?: (input: unknown) => Promise<unknown>;
    }>,
    currentUser: { email: "owner@brand.com" },
  },
}));

vi.mock("@apollo/client/react", () => ({
  useQuery: (document: unknown) => {
    const refetch = vi.fn(async () => ({}));
    if (document === SHOPS_QUERY) {
      return { data: { shops: mockState.shops }, loading: false, error: undefined, refetch };
    }
    if (document === AFFILIATE_CAMPAIGNS_QUERY) {
      return {
        data: { affiliateCampaigns: mockState.campaigns },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    if (document === AFFILIATE_CAMPAIGN_AI_READINESS_QUERY) {
      return {
        data: {
          affiliateCampaignAiReadiness: {
            ready: mockState.aiReady,
            status: mockState.aiReady ? "READY" : "NOT_READY",
            reasonCode: null,
          },
        },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    if (document === AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY) {
      return {
        data: {
          affiliateMarketplaceCreatorRuleCapabilities: {
            market: "US",
            categories: [],
            languages: [],
          },
        },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    return {
      data: undefined,
      loading: false,
      error: undefined,
      refetch,
      fetchMore: vi.fn(async () => ({})),
    };
  },
  useLazyQuery: (document: unknown) => {
    if (document === AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY) {
      return [mockState.resolveProduct, { loading: false }];
    }
    return [vi.fn(async () => ({ data: undefined })), { loading: false }];
  },
  useMutation: (document: unknown) => {
    if (document === WRITE_AFFILIATE_CAMPAIGN_MUTATION) {
      return [mockState.writeCampaign, { loading: false }];
    }
    if (document === SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION) {
      return [mockState.suggestMessage, { loading: false }];
    }
    return [vi.fn(async () => ({ data: undefined })), { loading: false }];
  },
}));

vi.mock("../../hooks/useAffiliateAccess.js", () => ({
  useAffiliateAccess: () => ({
    role: "ADMIN",
    campaignStrategies: mockState.offeredStrategies,
    canManageCampaigns: true,
  }),
}));

vi.mock("../../lib/workspace-tab-context.js", () => ({
  useWorkspaceTab: () => ({ active: true }),
  useWorkspaceViewId: () => [null, vi.fn()],
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mockState.entityStore,
}));

vi.mock("../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mockState.showToast }),
}));

vi.mock("./hooks/useCampaignDefaultName.js", () => ({
  defaultCampaignName: () => "Guided Campaign",
  useCampaignNamingContext: () => ({}),
  useFollowedCampaignDefaultName: () => {},
}));

function makeRealShop(overrides: Partial<GQL.Shop> = {}): GQL.Shop {
  return {
    id: "shop-us-1",
    platform: GQL.ShopPlatform.TiktokShop,
    authStatus: GQL.ShopAuthStatus.Authorized,
    shopName: "Glow Beauty US",
    alias: "Glow US",
    region: "US",
    timezone: "America/Los_Angeles",
    services: {
      affiliateService: {
        enabled: true,
        campaignDailyCreatorOutreachLimit: 100,
      },
    },
    ...overrides,
  } as unknown as GQL.Shop;
}

describe("AffiliateCampaignPage guided mode", () => {
  beforeEach(async () => {
    resetOnboardingStateForTests();
    await i18n.changeLanguage("en");
    mockState.shops = [makeRealShop()];
    mockState.campaigns = [];
    mockState.aiReady = true;
    mockState.offeredStrategies = [
      GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
      GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
      GQL.AffiliateCampaignSelectionStrategy.CreatorList,
    ];
    mockState.resolveProduct.mockReset();
    mockState.suggestMessage.mockReset();
    mockState.writeCampaign.mockReset();
    mockState.showToast.mockReset();
    mockState.entityStore.shops = [];
    mockState.entityStore.currentUser = { email: "owner@brand.com" };
    installHost(null as unknown as HostAdapter);
  });

  afterEach(() => {
    cleanup();
  });

  it("opens the real 4-step modal in guided mode when pendingWizard is affiliate", async () => {
    dismissModuleGuide("affiliate");
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    const banner = await screen.findByTestId("affiliate-guided-banner");
    expect(banner.getAttribute("data-guided-step")).toBe("1");
    expect(getOnboardingStateSnapshot().pendingWizard).toBeNull();
    expect(
      screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.productIdLabel")),
    ).toBeTruthy();
  });

  it("shows a connect-real-shop notice instead of fake product cards when no real shop is connected", async () => {
    mockState.shops = [];
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    expect(await screen.findByTestId("affiliate-guided-banner")).toBeTruthy();
    const notice = await screen.findByTestId("affiliate-no-shop-notice");
    expect(notice.textContent).toContain("Connect a real TikTok Shop first");
  });

  it("surfaces the missing daily limit as the only blocker and explains AI Affiliate being off, without hiding the real form", async () => {
    const shopWithoutPrereqs = makeRealShop({
      services: {
        affiliateService: {
          enabled: false,
          campaignDailyCreatorOutreachLimit: null,
        },
      } as unknown as GQL.Shop["services"],
    });
    mockState.shops = [shopWithoutPrereqs];
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    const prereqNotice = await screen.findByTestId("affiliate-prereq-notice");
    expect(prereqNotice.textContent).toContain("Daily creator outreach limit is not set");
    expect(prereqNotice.textContent).not.toContain("disabled");
    const aiOffNotice = await screen.findByTestId("affiliate-ai-off-notice");
    expect(aiOffNotice.textContent).toContain("AI Affiliate is off for this shop");
    // No shop model is available, so there is nothing the button could call.
    expect(screen.queryByTestId("affiliate-ai-enable-cta")).toBeNull();
    // Real product ID field remains visible and usable
    expect(
      screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.productIdLabel")),
    ).toBeTruthy();
  });

  it("sets only the missing daily limit automatically and never turns AI Affiliate on", async () => {
    const shopWithoutPrereqs = makeRealShop({
      services: {
        affiliateService: {
          enabled: false,
          campaignDailyCreatorOutreachLimit: null,
        },
      } as unknown as GQL.Shop["services"],
    });
    const setAffiliateServiceEnabled = vi.fn(async () => ({}));
    const enableAffiliateServiceOnBackend = vi.fn(async () => ({}));
    const update = vi.fn(async () => ({}));
    mockState.shops = [shopWithoutPrereqs];
    mockState.entityStore.shops = [
      {
        id: "shop-us-1",
        setAffiliateServiceEnabled,
        enableAffiliateServiceOnBackend,
        update,
      },
    ];
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        services: {
          affiliateService: {
            campaignDailyCreatorOutreachLimit: 30,
          },
        },
      });
    });
    expect(setAffiliateServiceEnabled).not.toHaveBeenCalled();
    expect(enableAffiliateServiceOnBackend).not.toHaveBeenCalled();
    expect(screen.queryByTestId("affiliate-prereq-notice")).toBeNull();
    expect(await screen.findByTestId("affiliate-ai-off-notice")).toBeTruthy();
  });

  it("turns AI Affiliate on only when the person clicks the button (desktop)", async () => {
    mockState.shops = [makeRealShop({
      services: {
        affiliateService: { enabled: false, campaignDailyCreatorOutreachLimit: 100 },
      } as unknown as GQL.Shop["services"],
    })];
    const setAffiliateServiceEnabled = vi.fn(async () => ({}));
    mockState.entityStore.shops = [{ id: "shop-us-1", setAffiliateServiceEnabled }];
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    const button = await screen.findByTestId("affiliate-ai-enable-cta");
    expect(setAffiliateServiceEnabled).not.toHaveBeenCalled();
    fireEvent.click(button);
    await waitFor(() => {
      expect(setAffiliateServiceEnabled).toHaveBeenCalledWith(true, null);
    });
    await waitFor(() => {
      expect(mockState.showToast).toHaveBeenCalledWith(
        "AI Affiliate is now on for this shop.",
        "success",
      );
    });
  });

  it("uses enableAffiliateServiceOnBackend on web host when the person clicks the button", async () => {
    installHost({
      kind: "web",
      capabilities: new Set(),
    } as unknown as HostAdapter);
    mockState.shops = [makeRealShop({
      services: {
        affiliateService: { enabled: false, campaignDailyCreatorOutreachLimit: 100 },
      } as unknown as GQL.Shop["services"],
    })];
    const setAffiliateServiceEnabled = vi.fn(async () => ({}));
    const enableAffiliateServiceOnBackend = vi.fn(async () => ({}));
    mockState.entityStore.shops = [
      { id: "shop-us-1", setAffiliateServiceEnabled, enableAffiliateServiceOnBackend },
    ];
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    fireEvent.click(await screen.findByTestId("affiliate-ai-enable-cta"));
    await waitFor(() => {
      expect(enableAffiliateServiceOnBackend).toHaveBeenCalledTimes(1);
    });
    expect(setAffiliateServiceEnabled).not.toHaveBeenCalled();
  });

  it("shows an error toast when turning AI Affiliate on fails", async () => {
    mockState.shops = [makeRealShop({
      services: {
        affiliateService: { enabled: false, campaignDailyCreatorOutreachLimit: 100 },
      } as unknown as GQL.Shop["services"],
    })];
    const setAffiliateServiceEnabled = vi.fn(async () => {
      throw new Error("boom");
    });
    mockState.entityStore.shops = [{ id: "shop-us-1", setAffiliateServiceEnabled }];
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    fireEvent.click(await screen.findByTestId("affiliate-ai-enable-cta"));
    await waitFor(() => {
      expect(mockState.showToast).toHaveBeenCalledWith(
        "Could not turn on AI Affiliate: boom",
        "error",
      );
    });
  });

  it("shows no AI Affiliate notice when the switch is already on", async () => {
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    await screen.findByTestId("affiliate-guided-banner");
    expect(screen.queryByTestId("affiliate-ai-off-notice")).toBeNull();
    expect(screen.queryByTestId("affiliate-prereq-notice")).toBeNull();
  });

  it("walks through all 4 real steps, applies starter defaults on step 2, and marks milestone done on submit", async () => {
    mockState.resolveProduct.mockResolvedValue({
      data: {
        affiliateCampaignProductPreview: {
          productId: "1729481029384",
          title: "Vitamin C Brightening Serum 30ml",
          categoryPathNames: ["Beauty", "Skincare"],
          minimumPriceUsdAmount: 24.99,
          maximumPriceUsdAmount: 24.99,
          brandName: "GlowLab",
          observedAt: "2026-12-01T10:00:00Z",
          status: "ACTIVATE",
          snapshotHash: "hash-1",
          coverImage: null,
        },
      },
    });
    mockState.suggestMessage.mockResolvedValue({
      data: {
        suggestAffiliateCampaignMessageTemplate: {
          text: "Hi {{creator_name}}, would love to send you {{product_name}} from {{shop_name}}!",
          collaborationInvitationText: "Free sample + 15% commission on our Vitamin C Serum.",
          productShortName: "Vitamin C Brightening Serum",
          source: GQL.AffiliateCampaignMessageTemplateSource.AiGenerated,
        },
      },
    });
    mockState.writeCampaign.mockResolvedValue({
      data: {
        writeAffiliateCampaign: {
          id: "camp-real-1",
          name: "Vitamin C Guided Launch",
          status: GQL.AffiliateCampaignStatus.Active,
        },
      },
    });

    // Dismiss auto-open so we can verify the empty-state guided CTA directly
    dismissModuleGuide("affiliate");
    render(<AffiliateCampaignPage />);

    fireEvent.click(screen.getByTestId("affiliate-empty-guided-cta"));
    expect((await screen.findByTestId("affiliate-guided-banner")).getAttribute("data-guided-step")).toBe("1");

    // Step 1: Enter campaign name, TikTok Product ID, click Fetch
    const nameInput = screen.getByLabelText(
      i18n.t("ecommerce.affiliateCampaign.campaignName"),
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Vitamin C Guided Launch" } });

    const productIdInput = screen.getByLabelText(
      i18n.t("ecommerce.affiliateCampaign.productIdLabel"),
    ) as HTMLInputElement;
    fireEvent.change(productIdInput, { target: { value: "1729481029384" } });

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("ecommerce.affiliateCampaign.fetchProduct") }),
    );
    await waitFor(() => {
      expect(mockState.resolveProduct).toHaveBeenCalledWith({
        variables: { input: { shopId: "shop-us-1", productId: "1729481029384" } },
      });
    });
    expect(await screen.findByText("Vitamin C Brightening Serum 30ml")).toBeTruthy();

    // Advance to Step 2
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
    );
    await waitFor(() => {
      expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("2");
    });

    // Click "Apply Starter Defaults" and verify real inputs update transparently
    fireEvent.click(screen.getByTestId("affiliate-apply-starter-defaults"));
    const dailyTargetInput = screen.getByLabelText(
      i18n.t("ecommerce.affiliateCampaign.dailyTarget"),
    ) as HTMLInputElement;
    expect(dailyTargetInput.value).toBe("30");
    const emailInput = screen.getByLabelText(
      new RegExp(i18n.t("ecommerce.affiliateCampaign.sellerContactEmail"), "i"),
    ) as HTMLInputElement;
    expect(emailInput.value).toBe("owner@brand.com");

    // Advance to Step 3
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
    );
    await waitFor(() => {
      expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("3");
    });

    // Click real AI suggestion button
    const aiButtonLabel = i18n.t(
      campaignAiButtonLabelKey({
        templateText: "",
        collaborationInvitationText: "",
        firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: aiButtonLabel }));
    await waitFor(() => {
      expect(mockState.suggestMessage).toHaveBeenCalled();
    });

    // Advance to Step 4
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
    );
    await waitFor(() => {
      expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("4");
    });

    // Submit real campaign
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("ecommerce.affiliateCampaign.createAndActivate"), "i"),
      }),
    );
    await waitFor(() => {
      expect(mockState.writeCampaign).toHaveBeenCalledTimes(1);
    });
    expect(getOnboardingStateSnapshot().milestones.affiliateQuickstartDone).toBe(true);
    expect(getOnboardingStateSnapshot().lastCreatedCampaignId).toBe("camp-real-1");
  });
});
