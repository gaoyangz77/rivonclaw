// @vitest-environment jsdom
import type { DocumentNode } from "graphql";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";
import { AffiliateCreatorsPage } from "./AffiliateManagementPage.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";

/**
 * A business developer (BD) only member works a reduced Affiliate workspace
 * (ADR 085). The backend refuses supervision operations for them, so the pages
 * they can open must not offer the controls that would call those operations.
 */

const BD_ONLY = {
  id: "bd-user",
  isOwner: false,
  permissionScopes: ["AFFILIATE_BUSINESS_DEVELOPER"],
};
const TEAM_LEAD = {
  id: "lead-user",
  isOwner: false,
  permissionScopes: ["AFFILIATE_TEAM_LEAD"],
};
const REGION_ADMIN = {
  id: "region-user",
  isOwner: false,
  permissionScopes: ["AFFILIATE_REGION_ADMIN"],
};
const OWNER = { id: "owner-user", isOwner: true, permissionScopes: [] };
const SUPERVISOR = {
  id: "supervisor-user",
  isOwner: false,
  permissionScopes: ["AFFILIATE", "AFFILIATE_BUSINESS_DEVELOPER"],
};

const COLLABORATION = {
  id: "collab-1",
  userId: "seller",
  shopId: "shop-1",
  creatorIds: [],
  creatorOpenIds: [],
  productIds: [],
  products: [],
  type: "OPEN",
  status: "ACTIVE",
  platformCollaborationId: "platform-collab-1",
  campaignId: null,
  name: "Summer open plan",
  message: null,
  commissionRate: 0.1,
  openSampleRule: null,
  freeSampleRule: null,
  sellerContactInfo: null,
  lastObservedAt: "2026-09-27T10:00:00.000Z",
};

const CREATOR_ITEM = {
  creatorId: "creator-1",
  creatorProfile: {
    id: "creator-1",
    displayName: "Test Creator",
    nickname: "Test Creator",
    username: "tester",
    performances: [],
  },
  creatorRelation: {
    id: "relationship-1",
    businessDeveloperId: "bd-alice",
    manualTags: [],
    systemTags: [],
    shopStates: [],
  },
  latestAffiliateCollaboration: null,
  lastInteractionAt: null,
};

const state = vi.hoisted(() => ({
  operations: [] as string[],
  creatorInputs: [] as Record<string, unknown>[],
  entityStore: {} as Record<string, unknown>,
  openedDeveloperDetails: [] as string[],
}));

// The roster detail reads the supervision-only `affiliateBusinessDeveloperPage`. A stub records
// that it was mounted, and for whom.
vi.mock("../../components/affiliate-team/AffiliateDeveloperDetailHost.js", () => ({
  AffiliateDeveloperDetailHost: ({ developer }: { developer: { id: string } }) => {
    state.openedDeveloperDetails.push(developer.id);
    return null;
  },
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => state.entityStore }));
vi.mock("@apollo/client/react", () => ({
  useMutation: () => [vi.fn(), { loading: false }],
  useLazyQuery: () => [vi.fn(), { loading: false }],
  useApolloClient: () => ({ query: vi.fn() }),
  useQuery: (document: DocumentNode, options?: { skip?: boolean; variables?: { input?: Record<string, unknown> } }) => {
    const definition = document.definitions.find((d) => d.kind === "OperationDefinition");
    const operation = definition?.kind === "OperationDefinition" ? definition.name!.value : "";
    if (!options?.skip) state.operations.push(operation);
    if (!options?.skip && operation === "AffiliateCreators") state.creatorInputs.push(options?.variables?.input ?? {});
    return {
      data: {
        affiliateCollaborations: [COLLABORATION],
        affiliateCollaborationDetail: {
          collaboration: COLLABORATION,
          creators: [],
          sampleApplications: [],
          productSummaries: [],
        },
        affiliateProductSummaries: [],
        affiliateCreators: { items: [CREATOR_ITEM], hasMore: false },
        affiliateBusinessDevelopers: [{ id: "bd-alice", displayName: "Alice" }],
        creatorManualTags: [],
        affiliateCreatorSystemTagDefinitions: [],
      },
      loading: false,
      refetch: vi.fn(),
      fetchMore: vi.fn(),
    };
  },
}));

function signIn(user: { id: string; isOwner: boolean; permissionScopes: string[] }) {
  state.entityStore = {
    currentUser: user,
    shops: [
      {
        id: "shop-1",
        alias: "Shop One",
        shopName: "Shop One",
        platform: "TIKTOK_SHOP",
        authStatus: "AUTHORIZED",
        services: { affiliateService: { enabled: true } },
      },
    ],
    fetchShops: vi.fn().mockResolvedValue(undefined),
    ensureShopsLoaded: vi.fn().mockResolvedValue(undefined),
    affiliateWorkspace: { businessDevelopers: [], replaceAffiliateBusinessDevelopers: vi.fn() },
  };
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  state.operations.length = 0;
  state.creatorInputs.length = 0;
  state.openedDeveloperDetails.length = 0;
  Element.prototype.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);

const collaborationKey = (key: string) =>
  i18n.t(`ecommerce.affiliateWorkspace.collaborationOperations.${key}`);

function renderHistory() {
  render(
    <ToastProvider>
      <TestWorkspaceTab>
        <AffiliateCreatorsPage defaultTab="platform" />
      </TestWorkspaceTab>
    </ToastProvider>,
  );
}

function openCollaboration() {
  fireEvent.click(screen.getByText("Summer open plan"));
}

describe("Collaboration history for a business developer", () => {
  it("lists and opens collaborations without offering to create, configure, edit or remove", () => {
    signIn(BD_ONLY);
    renderHistory();

    expect(screen.queryByRole("button", { name: collaborationKey("newCollaboration") })).toBeNull();
    expect(screen.queryByRole("button", { name: collaborationKey("openSettings") })).toBeNull();

    openCollaboration();
    expect(screen.getByRole("heading", { name: "Summer open plan" })).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: collaborationKey("editConfiguration") }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: collaborationKey("removeFromPlatform") }),
    ).toBeNull();
  });

  it("keeps every collaboration control for a supervisor", () => {
    signIn(SUPERVISOR);
    renderHistory();

    expect(screen.getByRole("button", { name: collaborationKey("newCollaboration") })).toBeTruthy();
    expect(screen.getByRole("button", { name: collaborationKey("openSettings") })).toBeTruthy();

    openCollaboration();
    expect(
      screen.getByRole("button", { name: collaborationKey("editConfiguration") }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: collaborationKey("removeFromPlatform") }),
    ).toBeTruthy();
  });
});

describe("Creators list shop picker", () => {
  function signInWithShops() {
    signIn(SUPERVISOR);
    const shop = (id: string, name: string, region: string) => ({
      id,
      alias: name,
      shopName: name,
      region,
      platform: "TIKTOK_SHOP",
      authStatus: "AUTHORIZED",
      services: { affiliateService: { enabled: true } },
    });
    state.entityStore.shops = [
      shop("shop-us-1", "USTK-01", "US"),
      shop("shop-mx-1", "MXTK-05", "MX"),
      shop("shop-us-3", "USTK-03", "US"),
    ];
  }

  // The creators list's pickers sit in the shared filter bar; each is found by its field label.
  const shopPickerLabel = () => i18n.t("ecommerce.affiliateWorkspace.workbench.colShop");
  const regionPickerLabel = () => i18n.t("ecommerce.affiliateAnalytics.region");

  function pickerField(label: string) {
    return (
      [...document.querySelectorAll<HTMLElement>(".tk-v1-field")].find(
        (field) => field.querySelector(".tk-v1-label")?.textContent === label,
      ) ?? null
    );
  }

  function openPicker(label: string) {
    const trigger = pickerField(label)?.querySelector<HTMLButtonElement>(".custom-select-trigger");
    expect(trigger).toBeTruthy();
    fireEvent.click(trigger!);
  }

  function optionLabels() {
    return [...document.querySelectorAll(".custom-select-option-label")].map((node) => node.textContent);
  }

  function pickOption(label: string) {
    const option = [...document.querySelectorAll<HTMLButtonElement>(".custom-select-option")].find(
      (button) => button.textContent?.includes(label),
    );
    expect(option).toBeTruthy();
    fireEvent.click(option!);
  }

  it("picks a region's shops, then lets single shops be left out", () => {
    signInWithShops();
    render(
      <ToastProvider>
        <TestWorkspaceTab>
          <AffiliateCreatorsPage />
        </TestWorkspaceTab>
      </ToastProvider>,
    );
    // Every shop: the list is not narrowed.
    expect(state.creatorInputs.at(-1)).not.toHaveProperty("shopIds");
    expect(state.creatorInputs.at(-1)).not.toHaveProperty("shopId");

    fireEvent.click(screen.getByRole("button", { name: regionPickerLabel() }));
    pickOption("US");
    expect(state.creatorInputs.at(-1)).toMatchObject({ shopIds: ["shop-us-1", "shop-us-3"] });

    // The shop list holds only the region's shops; unticking one leaves it out.
    fireEvent.click(screen.getByRole("button", { name: shopPickerLabel() }));
    expect(screen.queryByRole("checkbox", { name: /MXTK-05/ })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: /USTK-01/ }));
    expect(state.creatorInputs.at(-1)).toMatchObject({ shopIds: ["shop-us-3"] });

    // Back to all regions selects every shop again, which is no shop filter at all.
    fireEvent.click(screen.getByRole("button", { name: regionPickerLabel() }));
    pickOption(i18n.t("ecommerce.affiliateAnalytics.allRegions"));
    expect(state.creatorInputs.at(-1)).not.toHaveProperty("shopIds");
  });

  it("hides the region picker when every shop is in one region", () => {
    signIn(SUPERVISOR);
    render(
      <ToastProvider>
        <TestWorkspaceTab>
          <AffiliateCreatorsPage />
        </TestWorkspaceTab>
      </ToastProvider>,
    );
    expect(pickerField(regionPickerLabel())).toBeNull();
  });
});

describe("The creators page's tabs", () => {
  function renderCreators(defaultTab?: "creators" | "platform") {
    render(
      <ToastProvider>
        <TestWorkspaceTab>
          <AffiliateCreatorsPage defaultTab={defaultTab} />
        </TestWorkspaceTab>
      </ToastProvider>,
    );
  }
  const tabNames = () => screen.getAllByRole("tab").map((tab) => tab.textContent);
  const addCreator = () =>
    screen.queryByRole("button", { name: new RegExp(i18n.t("ecommerce.affiliateTeam.creatorAddButton")) });

  it("gives a supervisor creators, the protected list and platform collaborations", () => {
    signIn(SUPERVISOR);
    renderCreators();
    expect(tabNames()).toEqual(["Creators", "Protected list", "Platform collaborations"]);
    expect(addCreator()).not.toBeNull();
  });

  it("gives a business developer creators and platform collaborations, without the protected list", () => {
    signIn(BD_ONLY);
    renderCreators();
    expect(tabNames()).toEqual(["Creators", "Platform collaborations"]);
  });

  it("shows the creator actions on the creator tabs only, and the collaboration controls on the platform tab", () => {
    signIn(SUPERVISOR);
    renderCreators();
    expect(addCreator()).not.toBeNull();
    expect(screen.queryByText("Summer open plan")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: "Platform collaborations" }));
    expect(addCreator()).toBeNull();
    expect(screen.getByText("Summer open plan")).toBeTruthy();
    expect(screen.getByRole("button", { name: collaborationKey("newCollaboration") })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Protected list" }));
    expect(addCreator()).not.toBeNull();
    expect(screen.queryByRole("button", { name: collaborationKey("newCollaboration") })).toBeNull();
  });

  it("opens on platform collaborations when the route says so, and the address can still switch away", () => {
    signIn(SUPERVISOR);
    renderCreators("platform");
    expect(screen.getByRole("tab", { name: "Platform collaborations" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    fireEvent.click(screen.getByRole("tab", { name: "Creators" }));
    expect(screen.getByRole("tab", { name: "Creators" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByText("Summer open plan")).toBeNull();
  });
});

describe("Creators list for a business developer", () => {
  function renderCreators() {
    render(
      <ToastProvider>
        <TestWorkspaceTab>
          <AffiliateCreatorsPage />
        </TestWorkspaceTab>
      </ToastProvider>,
    );
  }

  it("shows the owning BD as text and never loads the BD roster detail", () => {
    signIn(BD_ONLY);
    renderCreators();

    expect(screen.queryByRole("button", { name: "Alice" })).toBeNull();
    expect(screen.getByText("Alice")).toBeTruthy();
    expect(state.openedDeveloperDetails).toEqual([]);
  });

  it("offers every BD owner and the AI team, the same filter a supervisor gets", () => {
    signIn(BD_ONLY);
    renderCreators();
    const own = i18n.t("ecommerce.affiliateWorkspace.myCreatorsFilter");
    const publicCreators = i18n.t("ecommerce.affiliateWorkspace.publicCreatorsFilter");
    const all = i18n.t("ecommerce.affiliateWorkspace.allBusinessDevelopers");
    const filter = screen.getByRole("button", { name: i18n.t("ecommerce.affiliateWorkspace.businessDeveloperFilter") });
    expect(filter.textContent).toContain(all);
    expect(state.creatorInputs.at(-1)).toMatchObject({ businessDeveloperId: null });
    expect(state.creatorInputs.at(-1)).not.toHaveProperty("unassignedBusinessDeveloperOnly");
    fireEvent.click(filter);
    expect(screen.queryByRole("option", { name: own })).toBeNull();
    expect(screen.queryByRole("option", { name: publicCreators })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: new RegExp(i18n.t("ecommerce.affiliateTeam.aiTeam")) }));
    expect(state.creatorInputs.at(-1)).toMatchObject({ businessDeveloperId: null, unassignedBusinessDeveloperOnly: true });
    fireEvent.click(filter);
    const aliceOption = screen
      .getAllByRole("option", { name: "Alice" })
      .find((option) => option.classList.contains("custom-select-option"));
    expect(aliceOption).toBeTruthy();
    fireEvent.click(aliceOption!);
    expect(state.creatorInputs.at(-1)).toMatchObject({ businessDeveloperId: "bd-alice" });
    expect(state.creatorInputs.at(-1)).not.toHaveProperty("unassignedBusinessDeveloperOnly");
  });

  it("retains All, single-BD and Public filters for a supervisor", () => {
    signIn(SUPERVISOR);
    renderCreators();
    const filter = screen.getByRole("button", { name: i18n.t("ecommerce.affiliateWorkspace.businessDeveloperFilter") });
    expect(filter.textContent).toContain(i18n.t("ecommerce.affiliateWorkspace.allBusinessDevelopers"));
    fireEvent.click(filter);
    expect(screen.getAllByRole("option", { name: "Alice" }).some((option) => option.classList.contains("custom-select-option"))).toBe(true);
    expect(screen.getByRole("option", { name: new RegExp(i18n.t("ecommerce.affiliateTeam.aiTeam")) })).toBeTruthy();
  });

  it("lets a supervisor open the BD roster detail from a Creator row", () => {
    signIn(SUPERVISOR);
    renderCreators();

    fireEvent.click(screen.getByRole("button", { name: "Alice" }));
    expect(state.openedDeveloperDetails).toEqual(["bd-alice"]);
  });
});

describe("Creator ownership work on the Creators list (ADR-140)", () => {
  const importLabel = () => i18n.t("ecommerce.affiliateTeam.importCreatorUpdates");
  const addLabel = () => i18n.t("ecommerce.affiliateTeam.creatorAddButton");
  const tagsLabel = () => i18n.t("ecommerce.affiliateTeam.manageTags");
  const protectionsTab = () => i18n.t("ecommerce.affiliateWorkspace.creatorsTabs.protections");

  function renderCreators(initialView: Record<string, string> = {}) {
    render(
      <ToastProvider>
        <TestWorkspaceTab initialView={initialView}>
          <AffiliateCreatorsPage />
        </TestWorkspaceTab>
      </ToastProvider>,
    );
  }

  it.each([
    ["an Affiliate Supervisor", SUPERVISOR],
    ["the owner", OWNER],
  ])("gives %s add, import / bulk update and manage tags beside the export, and the protected list tab", (_name, user) => {
    signIn(user);
    renderCreators();

    expect(screen.getByRole("button", { name: addLabel() })).toBeTruthy();
    expect(screen.getByRole("button", { name: importLabel() })).toBeTruthy();
    expect(screen.getByRole("button", { name: tagsLabel() })).toBeTruthy();
    expect(screen.getByRole("tab", { name: protectionsTab() })).toBeTruthy();
    expect(
      screen.getByRole("tab", { name: i18n.t("ecommerce.affiliateWorkspace.creatorsTabs.creators") })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });

  it.each([
    ["a business developer", BD_ONLY],
    ["a team lead", TEAM_LEAD],
    ["a region admin", REGION_ADMIN],
  ])("shows %s none of it, even when a link asks for the protected list", (_name, user) => {
    signIn(user);
    renderCreators({ view: "protections" });

    expect(screen.queryByRole("button", { name: addLabel() })).toBeNull();
    expect(screen.queryByRole("button", { name: importLabel() })).toBeNull();
    expect(screen.queryByRole("button", { name: tagsLabel() })).toBeNull();
    expect(screen.queryByRole("tab", { name: protectionsTab() })).toBeNull();
    // The list itself is still what they see.
    expect(screen.getByText("Test Creator")).toBeTruthy();
  });

  it("opens the protected list for a supervisor from the saved view and keeps the actions", () => {
    signIn(SUPERVISOR);
    renderCreators({ view: "protections" });

    expect(
      screen.getByRole("tab", { name: protectionsTab() }).getAttribute("aria-selected"),
    ).toBe("true");
    expect(screen.queryByText("Test Creator")).toBeNull();
    expect(screen.getByRole("button", { name: importLabel() })).toBeTruthy();
    // The creator-list-only controls are not offered over the protected list.
    expect(screen.queryByPlaceholderText(i18n.t("ecommerce.affiliateWorkspace.creatorSearchPlaceholder"))).toBeNull();
  });

  it("keeps CreatorRelationshipCompactCard article non-interactive to avoid nested buttons", () => {
    signIn(SUPERVISOR);
    renderCreators();
    const card = document.querySelector("article.affiliate-creator-compact-card");
    expect(card).toBeTruthy();
    expect(card?.getAttribute("role")).toBeNull();
    expect(card?.getAttribute("tabindex")).toBeNull();
  });
});
