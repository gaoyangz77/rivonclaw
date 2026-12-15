// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { installHost, type HostAdapter } from "../../host/index.js";
import i18n from "../../i18n/index.js";
import {
  AFFILIATE_CAMPAIGNS_QUERY,
  AFFILIATE_CAMPAIGN_AI_READINESS_QUERY,
  AFFILIATE_CAMPAIGN_PAGE_QUERY,
  AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY,
  AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY,
  AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY,
  SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
  WRITE_AFFILIATE_CAMPAIGN_MUTATION,
} from "../../api/shops-queries.js";
import {
  dismissModuleGuide,
  getOnboardingStateSnapshot,
  requestOnboardingWizard,
  resetOnboardingStateForTests,
  setAssistantDismissed,
} from "../../lib/onboarding-state.js";
import {
  campaignPageFixture,
  campaignPortfolioFixture,
} from "../../../test/affiliate-campaign-page-fixtures.js";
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
  queryRequests: [] as Array<{ document: unknown; options: any }>,
  shopModels: [] as Array<{ id: string; [key: string]: unknown }>,
  ensureShopsLoaded: vi.fn(async () => {}),
  fetchShops: vi.fn(async () => {}),
  entityStore: {
    shopListLoadedAt: 1 as number | null,
    platformApps: [] as Array<{ id: string; market: string; sellerType: string }>,
    currentUser: { email: "owner@brand.com" } as { email: string; isOwner?: boolean },
    sidebarCounts: { refresh: vi.fn(async () => []), count: () => undefined },
  } as Record<string, unknown>,
}));

// The page reads the shop list from the entity store: the shops under test, with the model actions
// a test attaches by id (`shopModels`).
Object.defineProperties(mockState.entityStore, {
  shops: {
    get: () =>
      mockState.shops.map((shop) => ({
        ...shop,
        ...mockState.shopModels.find((model) => model.id === shop.id),
      })),
  },
  ensureShopsLoaded: { get: () => mockState.ensureShopsLoaded },
  fetchShops: { get: () => mockState.fetchShops },
});

vi.mock("@apollo/client/react", () => ({
  useQuery: (document: unknown, options?: unknown) => {
    mockState.queryRequests.push({ document, options });
    const refetch = vi.fn(async () => ({}));
    if (document === AFFILIATE_CAMPAIGN_PAGE_QUERY) {
      return {
        data: { affiliateCampaignPage: campaignPageFixture(mockState.campaigns) },
        loading: false,
        error: undefined,
        refetch,
      };
    }
    if (document === AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY) {
      return {
        data: { affiliateCampaignPortfolio: campaignPortfolioFixture(mockState.campaigns) },
        loading: false,
        error: undefined,
        refetch,
      };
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
    mockState.shopModels = [];
    mockState.queryRequests = [];
    mockState.ensureShopsLoaded.mockReset().mockResolvedValue(undefined);
    mockState.fetchShops.mockReset().mockResolvedValue(undefined);
    mockState.entityStore.platformApps = [];
    mockState.entityStore.currentUser = { email: "owner@brand.com" };
    installHost(null as unknown as HostAdapter);
    // jsdom has no layout, so no scrollIntoView: a blocked step focuses and scrolls to its field.
    Element.prototype.scrollIntoView = vi.fn();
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
    expect(prereqNotice.textContent).toContain("daily creator outreach limit isn't set");
    expect(prereqNotice.textContent).not.toContain("disabled");
    const aiOffNotice = await screen.findByTestId("affiliate-ai-off-notice");
    expect(aiOffNotice.textContent).toContain("AI Creators is off for this store");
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
    mockState.shopModels = [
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
    // Steps 1-3 stay clean when the shop owner can enable AI Affiliate at launch in Step 4.
    expect(screen.queryByTestId("affiliate-ai-off-notice")).toBeNull();
  });

  it("shows read-only AI Affiliate notice in Step 1 when the viewer cannot enable it", async () => {
    mockState.shops = [makeRealShop({
      services: {
        affiliateService: { enabled: false, campaignDailyCreatorOutreachLimit: 100 },
      } as unknown as GQL.Shop["services"],
    })];
    mockState.shopModels = [{ id: "shop-us-1" }];
    requestOnboardingWizard("affiliate");

    render(<AffiliateCampaignPage />);

    expect(await screen.findByTestId("affiliate-ai-off-notice")).toBeTruthy();
    expect(screen.queryByTestId("affiliate-ai-enable-cta")).toBeNull();
  });

  it("turns AI Affiliate on automatically at launch when default checkbox stays checked (desktop, web, error, and opt-out)", async () => {
    const setupStep4Launch = async ({
      hostKind,
      setAffiliateServiceEnabled,
      enableAffiliateServiceOnBackend,
    }: {
      hostKind: "desktop" | "web";
      setAffiliateServiceEnabled: (enabled: boolean) => Promise<unknown>;
      enableAffiliateServiceOnBackend?: () => Promise<unknown>;
    }) => {
      if (hostKind === "web") {
        installHost({ kind: "web", capabilities: new Set() } as unknown as HostAdapter);
      } else {
        installHost(null as unknown as HostAdapter);
      }
      mockState.writeCampaign.mockResolvedValue({
        data: {
          writeAffiliateCampaign: {
            id: "camp-real-1",
            shopId: "shop-us-1",
            name: "Vitamin C Launch",
            status: GQL.AffiliateCampaignStatus.Active,
          },
        },
      });
      mockState.shops = [makeRealShop({
        services: {
          affiliateService: { enabled: false, campaignDailyCreatorOutreachLimit: 100 },
        } as unknown as GQL.Shop["services"],
      })];
      mockState.shopModels = [
        {
          id: "shop-us-1",
          setAffiliateServiceEnabled,
          ...(enableAffiliateServiceOnBackend ? { enableAffiliateServiceOnBackend } : {}),
        },
      ];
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

      requestOnboardingWizard("affiliate");
      render(<AffiliateCampaignPage />);

      await screen.findByTestId("affiliate-guided-banner");
      fireEvent.change(
        screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.campaignName")),
        { target: { value: "Vitamin C Launch" } },
      );
      fireEvent.change(
        screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.productIdLabel")),
        { target: { value: "1729481029384" } },
      );
      fireEvent.click(
        screen.getByRole("button", { name: i18n.t("ecommerce.affiliateCampaign.fetchProduct") }),
      );
      expect(await screen.findByText("Vitamin C Brightening Serum 30ml")).toBeTruthy();

      fireEvent.click(
        screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
      );
      await waitFor(() => {
        expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("2");
      });
      fireEvent.click(screen.getByTestId("affiliate-apply-starter-defaults"));
      fireEvent.click(
        screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
      );
      await waitFor(() => {
        expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("3");
      });
      const aiBtnLabel = i18n.t(
        campaignAiButtonLabelKey({
          templateText: "",
          collaborationInvitationText: "",
          firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
        }),
      );
      fireEvent.click(screen.getByRole("button", { name: aiBtnLabel }));
      await waitFor(() => {
        expect(mockState.suggestMessage).toHaveBeenCalled();
      });
      fireEvent.click(
        screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
      );
      await waitFor(() => {
        expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("4");
      });
    };

    // 1. Desktop: default checked enables AI Affiliate on submit
    const desktopEnable = vi.fn(async (_enabled: boolean) => ({}));
    await setupStep4Launch({
      hostKind: "desktop",
      setAffiliateServiceEnabled: desktopEnable,
    });
    const desktopCheckbox = screen.getByTestId("affiliate-step4-enable-ai-checkbox") as HTMLInputElement;
    expect(desktopCheckbox.checked).toBe(true);
    expect(desktopEnable).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("ecommerce.affiliateCampaign.createAndActivate"), "i"),
      }),
    );
    await waitFor(() => {
      expect(mockState.writeCampaign).toHaveBeenCalledTimes(1);
      expect(desktopEnable).toHaveBeenCalledWith(true, null);
    });
    cleanup();
    resetOnboardingStateForTests();
    vi.clearAllMocks();

    // 2. Web: uses enableAffiliateServiceOnBackend on submit
    const webDesktopFn = vi.fn(async (_enabled: boolean) => ({}));
    const webBackendFn = vi.fn(async () => ({}));
    await setupStep4Launch({
      hostKind: "web",
      setAffiliateServiceEnabled: webDesktopFn,
      enableAffiliateServiceOnBackend: webBackendFn,
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("ecommerce.affiliateCampaign.createAndActivate"), "i"),
      }),
    );
    await waitFor(() => {
      expect(mockState.writeCampaign).toHaveBeenCalledTimes(1);
      expect(webBackendFn).toHaveBeenCalledTimes(1);
    });
    expect(webDesktopFn).not.toHaveBeenCalled();
    cleanup();
    resetOnboardingStateForTests();
    vi.clearAllMocks();

    // 3. Error enabling AI Affiliate still completes campaign launch & surfaces error toast
    const failingEnable = vi.fn(async (_enabled: boolean) => {
      throw new Error("boom");
    });
    await setupStep4Launch({
      hostKind: "desktop",
      setAffiliateServiceEnabled: failingEnable,
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("ecommerce.affiliateCampaign.createAndActivate"), "i"),
      }),
    );
    await waitFor(() => {
      expect(mockState.writeCampaign).toHaveBeenCalledTimes(1);
      expect(mockState.showToast).toHaveBeenCalledWith(
        "Couldn't turn on AI Creators: boom",
        "error",
      );
    });
    cleanup();
    resetOnboardingStateForTests();
    vi.clearAllMocks();

    // 4. Unchecking skips enabling AI Affiliate
    const optedOutEnable = vi.fn(async (_enabled: boolean) => ({}));
    await setupStep4Launch({
      hostKind: "desktop",
      setAffiliateServiceEnabled: optedOutEnable,
    });
    const optOutCheckbox = screen.getByTestId("affiliate-step4-enable-ai-checkbox") as HTMLInputElement;
    fireEvent.click(optOutCheckbox);
    expect(optOutCheckbox.checked).toBe(false);
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("ecommerce.affiliateCampaign.createAndActivate"), "i"),
      }),
    );
    await waitFor(() => {
      expect(mockState.writeCampaign).toHaveBeenCalledTimes(1);
    });
    expect(optedOutEnable).not.toHaveBeenCalled();
  }, 15_000);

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

    // Click "Apply starter defaults" and verify real inputs update transparently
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

  it("hides NUX banner and skips auto-open for sub-accounts (!isOwner)", async () => {
    mockState.entityStore.currentUser = { email: "staff@brand.com", isOwner: false };

    render(<AffiliateCampaignPage />);

    expect(screen.queryByTestId("affiliate-nux-banner")).toBeNull();
    expect(screen.queryByTestId("affiliate-empty-guided-cta")).toBeNull();
    expect(screen.queryByTestId("affiliate-guided-banner")).toBeNull();
  });

  it("hides NUX banner when assistantDismissed is true", async () => {
    setAssistantDismissed(true);

    render(<AffiliateCampaignPage />);

    expect(screen.queryByTestId("affiliate-nux-banner")).toBeNull();
    expect(screen.queryByTestId("affiliate-guided-banner")).toBeNull();
  });

  it("hides NUX banner and syncs affiliateQuickstartDone when real campaigns already exist", async () => {
    mockState.campaigns = [
      {
        id: "camp-existing-1",
        shopId: "shop-us-1",
        name: "Existing Outreach",
        market: "US",
        status: GQL.AffiliateCampaignStatus.Active,
        dailyOutreachTarget: 30,
        endDays: 30,
        templateVersion: 1,
        updatedAt: "2026-12-01T10:00:00Z",
        createdAt: "2026-12-01T10:00:00Z",
        configRevision: 1,
        products: [{ productId: "1729481029384", commissionRate: 1500, shopAdsCommissionRate: 1500 }],
        selectionPolicy: { strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules },
        searchPlanning: { activePlanId: null },
        searchYield: { needsAttention: false },
        firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
        outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
        productSnapshot: { title: "Vitamin C Serum" },
      } as unknown as GQL.AffiliateCampaign,
    ];

    render(<AffiliateCampaignPage />);

    await waitFor(() => {
      expect(getOnboardingStateSnapshot().milestones.affiliateQuickstartDone).toBe(true);
    });
    expect(screen.queryByTestId("affiliate-nux-banner")).toBeNull();
  });

  it("shows step-specific helper callouts, two-halves AI toggle in Step 4, and clickable post-launch roadmap routes", async () => {
    mockState.shops = [
      makeRealShop({
        services: {
          affiliateService: { enabled: false, campaignDailyCreatorOutreachLimit: 100 },
        } as unknown as GQL.Shop["services"],
      }),
    ];
    const setAffiliateServiceEnabled = vi.fn(async () => ({}));
    mockState.shopModels = [{ id: "shop-us-1", setAffiliateServiceEnabled }];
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

    const openedRoutes: string[] = [];
    const onOpenRoute = (event: Event) => {
      const custom = event as CustomEvent<{ path?: string }>;
      if (custom.detail?.path) openedRoutes.push(custom.detail.path);
    };
    window.addEventListener("rivonclaw:open-route", onOpenRoute);

    try {
      requestOnboardingWizard("affiliate");
      render(<AffiliateCampaignPage />);

      // Guided header split hint + Step 1 Knowledge tip
      expect(await screen.findByTestId("affiliate-guided-split-hint")).toBeTruthy();
      expect(screen.getByTestId("affiliate-guided-step1-knowledge-tip").textContent).toContain(
        "Product knowledge",
      );

      // Step 1 fill and continue to Step 2
      fireEvent.change(
        screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.campaignName")),
        { target: { value: "Vitamin C Guided Launch" } },
      );
      fireEvent.change(
        screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.productIdLabel")),
        { target: { value: "1729481029384" } },
      );
      fireEvent.click(
        screen.getByRole("button", { name: i18n.t("ecommerce.affiliateCampaign.fetchProduct") }),
      );
      expect(await screen.findByText("Vitamin C Brightening Serum 30ml")).toBeTruthy();

      fireEvent.click(
        screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
      );
      await waitFor(() => {
        expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("2");
      });

      // Step 2 Rules tip + non-blocking optional AI guidance highlight (no alert banner)
      expect(screen.getByTestId("affiliate-guided-step2-rules-tip").textContent).toContain(
        "Creator rules",
      );
      fireEvent.click(screen.getByTestId("affiliate-apply-starter-defaults"));
      expect(screen.queryByTestId("affiliate-guided-step2-guidance-note")).toBeNull();
      const guidanceTextarea = screen.getByLabelText(
        i18n.t("ecommerce.affiliateCampaign.searchPlanGuidance"),
      );
      expect(guidanceTextarea.closest('[data-guided-focus="active"]')).toBeTruthy();

      fireEvent.click(
        screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
      );
      await waitFor(() => {
        expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("3");
      });

      // Step 3 Pacing & sending window tip + highlighted DM preview once generated
      expect(screen.getByTestId("affiliate-guided-step3-pacing-tip").textContent).toContain(
        "08:00–22:00",
      );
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
      const invitationPreview = screen.getByTestId("affiliate-invitation-preview");
      expect(invitationPreview.closest('[data-guided-focus="active"]')).toBeTruthy();
      const dmPreview = screen.getByTestId("affiliate-dm-preview");
      expect(dmPreview.closest('[data-guided-focus="active"]')).toBeTruthy();

      fireEvent.click(
        screen.getByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i") }),
      );
      await waitFor(() => {
        expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("4");
      });

      // Step 4 plain-language launch summary + default-checked enable-on-launch checkbox (boundaries & roadmap removed)
      const twoHalves = screen.getByTestId("affiliate-guided-step4-two-halves");
      expect(twoHalves.textContent).toContain("Find creators & send invites");
      expect(twoHalves.textContent).toContain("Reply to creators & review samples");
      expect(twoHalves.textContent).toContain("On at launch");
      expect(document.querySelector(".affiliate-campaign-boundaries")).toBeNull();
      const enableCheckbox = screen.getByTestId("affiliate-step4-enable-ai-checkbox") as HTMLInputElement;
      expect(enableCheckbox.checked).toBe(true);
      expect(setAffiliateServiceEnabled).not.toHaveBeenCalled();
      expect(screen.queryByTestId("affiliate-guided-step4-roadmap")).toBeNull();
      expect(openedRoutes).toEqual([]);
    } finally {
      window.removeEventListener("rivonclaw:open-route", onOpenRoute);
    }
  });

  it("names the empty product row when Continue is blocked on step 1, and stays on step 1", async () => {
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
    dismissModuleGuide("affiliate");
    render(<AffiliateCampaignPage />);
    fireEvent.click(screen.getByTestId("affiliate-empty-guided-cta"));
    await screen.findByTestId("affiliate-guided-banner");

    fireEvent.change(screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.campaignName")), {
      target: { value: "Vitamin C Guided Launch" },
    });
    fireEvent.change(screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.productIdLabel")), {
      target: { value: "1729481029384" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("ecommerce.affiliateCampaign.fetchProduct") }),
    );
    expect(await screen.findByText("Vitamin C Brightening Serum 30ml")).toBeTruthy();
    // The verified card shows the status in seller words, never the raw TikTok value.
    expect(screen.getByText(i18n.t("ecommerce.affiliateCampaign.productStatus.activate"))).toBeTruthy();
    expect(screen.queryByText("ACTIVATE")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("ecommerce.affiliateCampaign.addProduct") }),
    );
    expect(screen.getAllByLabelText(i18n.t("ecommerce.affiliateCampaign.productIdLabel"))).toHaveLength(2);
    // Nothing is shown before the seller tries to continue.
    const message = i18n.t("ecommerce.affiliateCampaign.scopeIssue.productIdRequired");
    expect(screen.queryByText(message)).toBeNull();

    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i"),
      }),
    );

    expect(mockState.showToast).toHaveBeenCalledWith(message, "error");
    // Beside the field, and as the summary of the step in the rail.
    expect(document.querySelector(".tk-v1-field-support-error")?.textContent).toBe(message);
    expect(document.querySelector('[data-state="attention"]')?.textContent).toContain(message);
    const [, emptyRow] = screen.getAllByLabelText(
      i18n.t("ecommerce.affiliateCampaign.productIdLabel"),
    );
    expect(document.activeElement).toBe(emptyRow);
    expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("1");
  });

  it("opens every step at the top of the scrolling body", async () => {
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
    dismissModuleGuide("affiliate");
    render(<AffiliateCampaignPage />);
    fireEvent.click(screen.getByTestId("affiliate-empty-guided-cta"));
    await screen.findByTestId("affiliate-guided-banner");
    fireEvent.change(screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.campaignName")), {
      target: { value: "Vitamin C Guided Launch" },
    });
    fireEvent.change(screen.getByLabelText(i18n.t("ecommerce.affiliateCampaign.productIdLabel")), {
      target: { value: "1729481029384" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("ecommerce.affiliateCampaign.fetchProduct") }),
    );
    await screen.findByText("Vitamin C Brightening Serum 30ml");

    const body = document.querySelector(
      ".tk-v1-modal-pane-work .tk-v1-modal-pane-scroll",
    ) as HTMLElement;
    body.scrollTop = 240;
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp(i18n.t("ecommerce.affiliateCampaign.continue"), "i"),
      }),
    );
    await waitFor(() => {
      expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("2");
    });
    expect(body.scrollTop).toBe(0);

    body.scrollTop = 240;
    fireEvent.click(
      screen.getByRole("button", { name: i18n.t("ecommerce.affiliateCampaign.back") }),
    );
    await waitFor(() => {
      expect(screen.getByTestId("affiliate-guided-banner").getAttribute("data-guided-step")).toBe("1");
    });
    expect(body.scrollTop).toBe(0);
  });

  it("opens directly on requested wizard step via requestOnboardingWizard", async () => {
    requestOnboardingWizard("affiliate", 2);

    render(<AffiliateCampaignPage />);

    const banner = await screen.findByTestId("affiliate-guided-banner");
    expect(banner.getAttribute("data-guided-step")).toBe("2");
    expect(screen.getByTestId("affiliate-guided-step2-rules-tip")).toBeTruthy();

    // Back-to-guide button lives in the top-left modal header eyebrow, not inside the blue banner
    const backBtn = screen.getByTestId("affiliate-guided-back-to-assistant");
    expect(backBtn.closest(".tk-v1-modal-header")).toBeTruthy();
    expect(banner.contains(backBtn)).toBe(false);

    // Subtle dismiss icon button hides the blue banner cleanly
    fireEvent.click(screen.getByTestId("affiliate-guided-dismiss"));
    expect(screen.queryByTestId("affiliate-guided-banner")).toBeNull();
  });

  it("starts a new Campaign's seller contact email from the portfolio's default for that shop", async () => {
    mockState.campaigns = [
      {
        id: "c-existing",
        shopId: "shop-us-1",
        name: "Existing",
        status: GQL.AffiliateCampaignStatus.Active,
        market: "US",
        templateVersion: 1,
        dailyOutreachTarget: 30,
        products: [],
        selectionPolicy: { strategy: GQL.AffiliateCampaignSelectionStrategy.CreatorList },
        searchYield: { needsAttention: false },
        sellerContactEmail: "ops@brand.com",
        updatedAt: "2026-12-04T00:00:00.000Z",
        createdAt: "2026-12-01T00:00:00.000Z",
        createdBy: null,
      } as unknown as GQL.AffiliateCampaign,
    ];
    requestOnboardingWizard("affiliate", 2);

    render(<AffiliateCampaignPage />);

    await screen.findByTestId("affiliate-guided-banner");
    const emailInput = screen.getByLabelText(
      new RegExp(i18n.t("ecommerce.affiliateCampaign.sellerContactEmail"), "i"),
    ) as HTMLInputElement;
    expect(emailInput.value).toBe("ops@brand.com");
  });

  describe("shop list and Campaign list reads", () => {
    it("reads shops from the entity store and asks no Shops query of its own", async () => {
      mockState.shops = [
        makeRealShop(),
        makeRealShop({ id: "shop-pending", authStatus: GQL.ShopAuthStatus.TokenExpired }),
      ];
      requestOnboardingWizard("affiliate");

      render(<AffiliateCampaignPage />);

      expect(await screen.findByTestId("affiliate-guided-banner")).toBeTruthy();
      expect(screen.queryByTestId("affiliate-no-shop-notice")).toBeNull();
      expect(mockState.ensureShopsLoaded).toHaveBeenCalledTimes(1);
      expect(mockState.fetchShops).not.toHaveBeenCalled();
      const requested = mockState.queryRequests.map((request) => String((request.document as { loc?: { source: { body: string } } }).loc?.source.body ?? ""));
      expect(requested.some((body) => /query Shops\b/.test(body))).toBe(false);
    });

    it("reads one page of the Campaign list from the Backend, never the whole portfolio", async () => {
      render(<AffiliateCampaignPage />);
      await waitFor(() => expect(mockState.queryRequests.length).toBeGreaterThan(0));

      const pageRequests = mockState.queryRequests.filter(
        (request) => request.document === AFFILIATE_CAMPAIGN_PAGE_QUERY,
      );
      expect(pageRequests.length).toBeGreaterThan(0);
      for (const request of pageRequests) {
        expect(request.options.variables).toEqual({
          input: {
            statuses: ["ACTIVE", "PAUSED", "DRAFT"],
            sortBy: "UPDATED_AT",
            sortOrder: "DESC",
            offset: 0,
            limit: 20,
          },
        });
      }
      // The portfolio facts are one request of their own, and no list read asks for 500 rows.
      expect(
        mockState.queryRequests.some((request) => request.document === AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY),
      ).toBe(true);
      for (const request of mockState.queryRequests) {
        expect(JSON.stringify(request.options?.variables ?? {})).not.toContain("500");
      }
    });

    it("reports a failed shop read instead of swallowing it", async () => {
      mockState.ensureShopsLoaded.mockRejectedValueOnce(new Error("boom"));
      render(<AffiliateCampaignPage />);
      await waitFor(() => {
        expect(mockState.showToast).toHaveBeenCalledWith(expect.stringContaining("boom"), "error");
      });
    });
  });
});
