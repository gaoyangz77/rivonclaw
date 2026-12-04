// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { applySnapshot, types } from "mobx-state-tree";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdsManagementPage } from "./AdsManagementPage.js";
import { ShopDrawer } from "./components/ShopDrawer.js";
import { featureRefusal, plainPlanStore, plainUser } from "../../../test/plan-notice-fixtures.js";

const {
  mockShowToast,
  mockEvents,
  mockState,
  disconnectSpies,
} = vi.hoisted(() => ({
  mockShowToast: vi.fn(),
  mockEvents: {
    listeners: new Map<string, Set<(payload: unknown) => void>>(),
    subscribe(event: string, cb: (payload: unknown) => void) {
      let set = this.listeners.get(event);
      if (!set) {
        set = new Set();
        this.listeners.set(event, set);
      }
      set.add(cb);
      return () => {
        set!.delete(cb);
      };
    },
    emit(event: string, payload: unknown) {
      for (const cb of this.listeners.get(event) ?? []) {
        cb(payload);
      }
    },
  },
  mockState: {
    store: null as any,
    plan: null as any,
    user: null as any,
  },
  disconnectSpies: new Map<string, () => Promise<void>>(),
}));

const TestAdvertiserModel = types
  .model("TestAdsAdvertiser", {
    id: types.identifier,
    advertiserId: types.string,
    advertiserName: types.maybeNull(types.string),
    advertiserRole: types.maybeNull(types.string),
    currency: types.maybeNull(types.string),
    platform: types.optional(types.string, "TIKTOK_ADS"),
    syncHealthStatus: types.optional(types.string, "HEALTHY"),
    syncIssueCode: types.maybeNull(types.string),
    syncIssueMessage: types.maybeNull(types.string),
    lastBiSyncError: types.maybeNull(types.string),
    auth: types.model({
      status: types.string,
      accessTokenExpiresAt: types.maybeNull(types.string),
    }),
  })
  .actions((self) => ({
    async disconnect() {
      const spy = disconnectSpies.get(self.id);
      if (spy) return spy();
    },
  }));

const TestBindingModel = types.model("TestAdsStoreBinding", {
  id: types.identifier,
  advertiserId: types.string,
  adsAdvertiserId: types.maybeNull(types.string),
  storeId: types.string,
  exclusiveAuthorizedAdvertiserId: types.maybeNull(types.string),
  isGmvMaxAvailable: types.maybeNull(types.boolean),
});

const TestShopModel = types.model("TestShop", {
  id: types.identifier,
  platformShopId: types.string,
  shopName: types.string,
  alias: types.maybeNull(types.string),
  collectionKey: types.maybeNull(types.string),
  region: types.string,
  platform: types.optional(types.string, "TIKTOK_SHOP"),
  authStatus: types.optional(types.string, "AUTHORIZED"),
  accessTokenExpiresAt: types.maybeNull(types.string),
  refreshTokenExpiresAt: types.maybeNull(types.string),
  services: types.optional(
    types.model({
      customerService: types.optional(types.model({ enabled: types.boolean }), { enabled: false }),
      wms: types.optional(types.model({ enabled: types.boolean }), { enabled: false }),
      affiliateService: types.optional(types.model({ enabled: types.boolean }), { enabled: false }),
    }),
    {},
  ),
});

const TestStoreModel = types
  .model("TestAdsStore", {
    shops: types.optional(types.array(TestShopModel), []),
    adsAdvertisers: types.optional(types.array(TestAdvertiserModel), []),
    adsStoreBindings: types.optional(types.array(TestBindingModel), []),
    shopLifecycle: types.optional(
      types.model({
        status: types.optional(types.string, "idle"),
      }),
      {},
    ),
    billingOverview: types.maybeNull(
      types.model({
        shops: types.optional(types.array(types.frozen()), []),
      }),
    ),
  })
  .volatile(() => ({
    ensureAdsLoaded: vi.fn<(opts?: { force?: boolean; maxAgeMs?: number }) => Promise<void>>(
      async () => {},
    ),
    fetchShops: vi.fn<() => Promise<void>>(async () => {}),
    initiateTikTokAdsOAuth: vi.fn(async () => ({
      authUrl: "https://ads.example.com/oauth",
      state: "state-1",
    })),
    availableTools: [],
    providerKeys: [],
    planDefinitions: [],
  }))
  // The plan store and the signed-in user are replaced per test (ADR-136 plan notices).
  .views(() => ({
    get copilotPlan() {
      return mockState.plan;
    },
    get currentUser() {
      return mockState.user;
    },
  }));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mockState.store,
}));

vi.mock("../../components/Toast.js", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));

vi.mock("../../host/index.js", () => ({
  getHost: () => ({
    events: mockEvents,
    stateFeed: "local",
  }),
  hostSupports: () => true,
}));

vi.mock("../../components/onboarding/ModuleNuxBanner.js", () => ({
  ModuleNuxBanner: ({ moduleKey }: { moduleKey: string }) => (
    <div data-testid={`module-nux-banner-${moduleKey}`} />
  ),
}));

vi.mock("../../components/ecommerce/ShopAiStateBadge.js", () => ({
  ShopAiStateBadge: () => null,
}));
vi.mock("../../components/billing/CustomerServiceBillingCta.js", () => ({
  CustomerServiceBillingCta: () => null,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string; count?: number }) => {
      if (opts?.defaultValue) return opts.defaultValue;
      return key;
    },
    i18n: { language: "en" },
  }),
}));

function makeAdvertiser(
  id: string,
  overrides: Partial<{
    advertiserId: string;
    advertiserName: string | null;
    status: string;
    syncHealthStatus: string;
  }> = {},
) {
  return {
    id,
    advertiserId: overrides.advertiserId ?? id,
    advertiserName: overrides.advertiserName ?? `Ad ${id}`,
    advertiserRole: "STANDARD",
    currency: "USD",
    platform: "TIKTOK_ADS",
    syncHealthStatus: overrides.syncHealthStatus ?? "HEALTHY",
    syncIssueCode: null,
    syncIssueMessage: null,
    lastBiSyncError: null,
    auth: {
      status: overrides.status ?? "AUTHORIZED",
      accessTokenExpiresAt: null,
    },
  };
}

function makeShop(
  id: string,
  overrides: Partial<{
    platformShopId: string;
    shopName: string;
    collectionKey: string | null;
    region: string;
  }> = {},
) {
  return {
    id,
    platformShopId: overrides.platformShopId ?? `store-${id}`,
    shopName: overrides.shopName ?? `Shop ${id}`,
    alias: null,
    collectionKey: overrides.collectionKey ?? null,
    region: overrides.region ?? "US",
    platform: "TIKTOK_SHOP",
    authStatus: "AUTHORIZED",
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
  };
}

beforeEach(() => {
  mockState.plan = plainPlanStore({ enabled: false });
  mockState.user = plainUser();
  mockShowToast.mockReset();
  mockEvents.listeners.clear();
  disconnectSpies.clear();
  mockState.store = TestStoreModel.create({
    shops: [
      makeShop("s1", { collectionKey: "col:alpha", shopName: "Alpha US", region: "US" }),
      makeShop("s2", { collectionKey: "col:alpha", shopName: "Alpha GB", region: "GB" }),
      makeShop("s3", { collectionKey: "col:beta", shopName: "Beta US", region: "US" }),
    ],
    adsAdvertisers: [
      makeAdvertiser("a1", { advertiserName: "Alpha Account", status: "AUTHORIZED" }),
      makeAdvertiser("a2", {
        advertiserName: "Broken Account",
        status: "TOKEN_EXPIRED",
        syncHealthStatus: "FAILED",
      }),
    ],
    adsStoreBindings: [
      {
        id: "b1",
        advertiserId: "a1",
        adsAdvertiserId: "a1",
        storeId: "store-s1",
        exclusiveAuthorizedAdvertiserId: "a1",
        isGmvMaxAvailable: true,
      },
    ],
    shopLifecycle: { status: "ready" },
    billingOverview: null,
  });
});

afterEach(() => {
  cleanup();
});

describe("AdsManagementPage", () => {
  it("preserves all tutorial IDs, health strip, and ModuleNuxBanner", async () => {
    const { container } = render(<AdsManagementPage />);

    await waitFor(() => {
      expect(mockState.store.ensureAdsLoaded).toHaveBeenCalledTimes(1);
    });

    for (const tutorialId of [
      "ads-header",
      "ads-actions",
      "ads-summary",
      "ads-accounts",
      "ads-account-filters",
      "ads-coverage",
      "ads-coverage-filters",
    ]) {
      expect(
        container.querySelector(`[data-tutorial-id="${tutorialId}"]`),
        `missing data-tutorial-id=${tutorialId}`,
      ).toBeTruthy();
    }

    expect(screen.getByTestId("ads-7d-health-strip")).toBeTruthy();
    expect(screen.getByTestId("module-nux-banner-ads")).toBeTruthy();
  });

  it("skips fetchShops on mount when shops are already loaded or ready, and refreshes on manual click", async () => {
    const { unmount } = render(<AdsManagementPage />);

    await waitFor(() => {
      expect(mockState.store.ensureAdsLoaded).toHaveBeenCalledWith();
    });
    expect(mockState.store.fetchShops).not.toHaveBeenCalled();

    // Unmount and remount (tab switch): ensureAdsLoaded is called (TTL handles dedup), fetchShops still not called
    unmount();
    render(<AdsManagementPage />);
    await waitFor(() => {
      expect(mockState.store.ensureAdsLoaded).toHaveBeenCalledTimes(2);
    });
    expect(mockState.store.fetchShops).not.toHaveBeenCalled();

    // Manual Refresh forces both ensureAdsLoaded({ force: true }) and fetchShops()
    const refreshBtn = (await screen.findByText("common.refresh")).closest("button")!;
    await waitFor(() => {
      expect(refreshBtn.disabled).toBe(false);
    });
    await act(async () => {
      fireEvent.click(refreshBtn);
    });
    expect(mockState.store.ensureAdsLoaded).toHaveBeenLastCalledWith({ force: true });
    expect(mockState.store.fetchShops).toHaveBeenCalledTimes(1);
  });

  it("fetches shops on mount when shops are empty and lifecycle is not ready", async () => {
    mockState.store = TestStoreModel.create({
      shops: [],
      adsAdvertisers: [],
      adsStoreBindings: [],
      shopLifecycle: { status: "idle" },
      billingOverview: null,
    });

    render(<AdsManagementPage />);

    await waitFor(() => {
      expect(mockState.store.ensureAdsLoaded).toHaveBeenCalledTimes(1);
      expect(mockState.store.fetchShops).toHaveBeenCalledTimes(1);
    });
  });

  it("filters, searches, expands/collapses groups, and updates reactively on MST applySnapshot", async () => {
    render(<AdsManagementPage />);
    const accountsPanel = within(
      document.querySelector('[data-tutorial-id="ads-accounts"]')! as HTMLElement,
    );

    // Attention group is expanded by default, authorized is collapsed
    expect(accountsPanel.getByText("Broken Account")).toBeTruthy();
    expect(accountsPanel.queryByText("Alpha Account")).toBeNull();

    // Expand authorized group
    const authorizedGroupBtn = Array.from(document.querySelectorAll("button.ads-group-toggle")).find(
      (btn) => btn.textContent?.includes("adsManagement.authorizedAdvertisers"),
    );
    expect(authorizedGroupBtn).toBeTruthy();
    fireEvent.click(authorizedGroupBtn!);
    expect(accountsPanel.getByText("Alpha Account")).toBeTruthy();

    // Search advertisers
    const searchInput = screen.getByPlaceholderText("Search ad accounts");
    fireEvent.change(searchInput, { target: { value: "Alpha" } });
    await waitFor(() => {
      expect(accountsPanel.queryByText("Broken Account")).toBeNull();
      expect(accountsPanel.getByText("Alpha Account")).toBeTruthy();
    });
    fireEvent.change(searchInput, { target: { value: "" } });
    await waitFor(() => {
      expect(accountsPanel.getByText("Broken Account")).toBeTruthy();
    });

    // Coverage filter & group expand/collapse
    const coverageFilterSection = document.querySelector(
      '[data-tutorial-id="ads-coverage-filters"]',
    )!;
    const partialFilterBtn = Array.from(coverageFilterSection.querySelectorAll("button")).find(
      (btn) => btn.textContent?.includes("Partially covered"),
    )!;
    fireEvent.click(partialFilterBtn);
    expect(screen.queryByText("Shop s3")).toBeNull();
    expect(screen.getByText("Alpha GB + 1")).toBeTruthy();

    // Expand the coverage group
    const coverageToggle = document.querySelector(".ads-coverage-toggle")!;
    fireEvent.click(coverageToggle);
    expect(screen.getByText("Alpha US")).toBeTruthy();

    // In-place MST applySnapshot keeps same array references; ShopCoveragePanel & summary must still update!
    const adsRefBefore = mockState.store.adsAdvertisers;
    const bindingsRefBefore = mockState.store.adsStoreBindings;
    act(() => {
      applySnapshot(mockState.store.adsStoreBindings, [
        {
          id: "b1",
          advertiserId: "a1",
          adsAdvertiserId: "a1",
          storeId: "store-s1",
          exclusiveAuthorizedAdvertiserId: "a1",
          isGmvMaxAvailable: true,
        },
        {
          id: "b2",
          advertiserId: "a1",
          adsAdvertiserId: "a1",
          storeId: "store-s2",
          exclusiveAuthorizedAdvertiserId: "a1",
          isGmvMaxAvailable: true,
        },
      ]);
    });
    expect(mockState.store.adsAdvertisers).toBe(adsRefBefore);
    expect(mockState.store.adsStoreBindings).toBe(bindingsRefBefore);

    // Since col:alpha is now fully connected, filtering by "Partially covered" shows empty state
    await waitFor(() => {
      expect(screen.getByText("No matching results.")).toBeTruthy();
    });
  });

  it("paginates expanded groups at 50 rows and loads more on click", async () => {
    const manyShops = Array.from({ length: 65 }, (_, i) =>
      makeShop(`bulk-${i}`, {
        collectionKey: "col:bulk",
        shopName: `Bulk Shop ${i}`,
      }),
    );
    const manyAdvertisers = Array.from({ length: 60 }, (_, i) =>
      makeAdvertiser(`adv-${i}`, {
        advertiserName: `Attention Adv ${i}`,
        status: "TOKEN_EXPIRED",
      }),
    );

    mockState.store = TestStoreModel.create({
      shops: manyShops,
      adsAdvertisers: manyAdvertisers,
      adsStoreBindings: [],
      shopLifecycle: { status: "ready" },
      billingOverview: null,
    });

    render(<AdsManagementPage />);

    // Attention advertiser group is expanded by default and capped at 50
    const advLoadMoreBtn = screen.getByText("Load more (50/60)");
    expect(advLoadMoreBtn).toBeTruthy();
    expect(screen.queryByText("Attention Adv 55")).toBeNull();

    fireEvent.click(advLoadMoreBtn);
    expect(screen.getByText("Attention Adv 55")).toBeTruthy();
    expect(screen.queryByText("Load more (50/60)")).toBeNull();

    // Expand coverage group with 65 shops -> shows 50 then Load more (50/65)
    const coverageToggle = document.querySelector(".ads-coverage-toggle")!;
    fireEvent.click(coverageToggle);
    const covLoadMoreBtn = screen.getByText("Load more (50/65)");
    expect(covLoadMoreBtn).toBeTruthy();
    fireEvent.click(covLoadMoreBtn);
    expect(screen.queryByText("Load more (50/65)")).toBeNull();
  }, 15_000);

  it("completes OAuth reactively via MobX reaction when MST mutates in-place", async () => {
    render(<AdsManagementPage />);

    const connectBtn = screen.getByText("adsManagement.connectBusiness").closest("button")!;
    await act(async () => {
      fireEvent.click(connectBtn);
    });

    expect(screen.getByText("adsManagement.oauthModalTitle")).toBeTruthy();

    // Mutate MST in-place (preserving adsAdvertisers JS array reference)
    const refBefore = mockState.store.adsAdvertisers;
    act(() => {
      applySnapshot(mockState.store.adsAdvertisers, [
        makeAdvertiser("a1", { advertiserName: "Alpha Account", status: "AUTHORIZED" }),
        makeAdvertiser("a2", {
          advertiserName: "Broken Account",
          status: "TOKEN_EXPIRED",
          syncHealthStatus: "FAILED",
        }),
        makeAdvertiser("a3", { advertiserName: "Newly Connected", status: "AUTHORIZED" }),
      ]);
    });
    expect(mockState.store.adsAdvertisers).toBe(refBefore);

    await waitFor(() => {
      expect(mockShowToast).toHaveBeenCalledWith("adsManagement.oauthSuccess", "success");
      expect(screen.queryByText("adsManagement.oauthModalTitle")).toBeNull();
    });
  });

  it("disconnects an advertiser and calls ensureAdsLoaded({ force: true })", async () => {
    const spy = vi.fn(async () => {});
    disconnectSpies.set("a2", spy);

    render(<AdsManagementPage />);

    const disconnectBtn = screen.getByText("adsManagement.disconnect").closest("button")!;
    fireEvent.click(disconnectBtn);

    // Confirm dialog opens; click confirm button
    const confirmBtns = screen
      .getAllByText("adsManagement.disconnect")
      .map((el) => el.closest("button"))
      .filter((btn): btn is HTMLButtonElement => Boolean(btn));
    await act(async () => {
      fireEvent.click(confirmBtns[confirmBtns.length - 1]!);
    });

    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
      expect(mockState.store.ensureAdsLoaded).toHaveBeenLastCalledWith({ force: true });
      expect(mockShowToast).toHaveBeenCalledWith("adsManagement.disconnectSuccess", "success");
    });
  });

  it("triggers ensureAdsLoaded when ShopDrawer opens for a shop", async () => {
    render(
      <ShopDrawer
        shopId="s1"
        isOpen
        onClose={vi.fn()}
        activeTab="overview"
        onTabChange={vi.fn()}
        upgradePrompt={false}
        warehouseMappingAvailable={false}
        editBusinessPrompt=""
        onEditBusinessPrompt={vi.fn()}
        savingSettings={false}
        onSaveBusinessPrompt={vi.fn()}
        selectedRunProfileId=""
        runProfileOptions={[]}
        selectedRunProfile={null}
        savingRunProfile={false}
        onRunProfileChange={vi.fn()}
        draftUnpaidReachoutEnabled={false}
        draftUnpaidReachoutStages={[]}
        draftUnpaidExperimentEnabled={false}
        draftUnpaidHoldoutPercent="5"
        onToggleUnpaidReachoutEnabled={vi.fn()}
        onDraftUnpaidReachoutStagesChange={vi.fn()}
        onDraftUnpaidExperimentEnabledChange={vi.fn()}
        onDraftUnpaidHoldoutPercentChange={vi.fn()}
        draftReviewOptimizationEnabled={false}
        draftBadReviewReachoutEnabled={false}
        draftBadReviewReachoutMode={"AI" as any}
        draftBadReviewReachoutStars="1"
        draftBadReviewReachoutRecentDays="7"
        draftBadReviewReachoutMaxAttempts="1"
        savingReviewOptimizationSettings={false}
        onToggleReviewOptimizationEnabled={vi.fn()}
        onToggleBadReviewReachoutEnabled={vi.fn()}
        onDraftBadReviewReachoutModeChange={vi.fn()}
        onDraftBadReviewReachoutStarsChange={vi.fn()}
        onDraftBadReviewReachoutRecentDaysChange={vi.fn()}
        onDraftBadReviewReachoutMaxAttemptsChange={vi.fn()}
        onSaveReviewOptimizationSettings={vi.fn()}
        savingEscalation={false}
        draftEscalationChannel=""
        draftEscalationRecipient=""
        escalationChannelSelectOptions={[]}
        escalationRecipientOptions={[]}
        onDraftEscalationChannelChange={vi.fn()}
        onEscalationRecipientChange={vi.fn()}
        myDeviceId={null}
        togglingBindShopId={null}
        onBindDevice={vi.fn()}
        onUnbindDevice={vi.fn()}
        selectedAffiliateRunProfileId=""
        selectedAffiliateRunProfile={null}
        savingAffiliateRunProfile={false}
        onAffiliateRunProfileChange={vi.fn()}
        editAffiliateBusinessPrompt=""
        onEditAffiliateBusinessPrompt={vi.fn()}
        editAffiliateMinExpectedSalesUnits=""
        onEditAffiliateMinExpectedSalesUnits={vi.fn()}
        onCommitAffiliateMinExpectedSalesUnits={vi.fn()}
        savingAffiliateSettings={false}
        onSaveAffiliateBusinessPrompt={vi.fn()}
        onSaveAffiliateDailyCreatorOutreachLimit={vi.fn().mockResolvedValue(undefined)}
        onSaveAffiliateSamplePerformanceFollowUp={vi.fn().mockResolvedValue(undefined)}
        togglingAffiliateBindShopId={null}
        onBindAffiliateDevice={vi.fn()}
        onUnbindAffiliateDevice={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(mockState.store.ensureAdsLoaded).toHaveBeenCalledTimes(1);
    });
    expect(screen.getAllByText("Alpha Account").length).toBeGreaterThanOrEqual(1);
  });

  describe("plan notices (ADR-136)", () => {
    const connectButton = () =>
      screen.getAllByText("adsManagement.connectBusiness").map((node) => node.closest("button")!)[0];

    it("changes nothing while credit plans are off", async () => {
      render(<AdsManagementPage />);
      expect(screen.queryByText("copilotPlan.gate.featureTitle")).toBeNull();
      expect(screen.queryByText("copilotPlan.notice.subjectTitle")).toBeNull();
      expect(connectButton().disabled).toBe(false);
    });

    it("tells a plan without the ads feature, and offers no connect", async () => {
      mockState.plan = plainPlanStore({ enabled: true, group: "GROWTH" });
      render(<AdsManagementPage />);
      expect(screen.getByText("copilotPlan.notice.subjectTitle")).toBeTruthy();
      expect(screen.getByText("copilotPlan.gate.feature")).toBeTruthy();
      expect(screen.getByText("copilotPlan.gate.viewPlans")).toBeTruthy();
      expect(connectButton().disabled).toBe(true);
      // What the backend still serves keeps showing.
      expect(screen.getByText("Alpha Account")).toBeTruthy();
    });

    it("shows a connect refused by the plan as the plan notice, not a toast", async () => {
      mockState.plan = plainPlanStore({ enabled: true, group: "BUSINESS" });
      mockState.store.initiateTikTokAdsOAuth.mockRejectedValueOnce(featureRefusal("GMV_MAX_ADS", "BUSINESS", "BUSINESS"));
      render(<AdsManagementPage />);
      await act(async () => {
        fireEvent.click(connectButton());
      });
      expect(await screen.findByText("copilotPlan.gate.feature")).toBeTruthy();
      expect(mockShowToast).not.toHaveBeenCalled();
    });

    it("still toasts a failure that is not the plan's", async () => {
      mockState.plan = plainPlanStore({ enabled: true, group: "BUSINESS" });
      mockState.store.initiateTikTokAdsOAuth.mockRejectedValueOnce(new Error("network down"));
      render(<AdsManagementPage />);
      await act(async () => {
        fireEvent.click(connectButton());
      });
      expect(mockShowToast).toHaveBeenCalledWith("network down", "error");
    });
  });
});
