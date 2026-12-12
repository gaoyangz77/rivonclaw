// @vitest-environment jsdom
import type { DocumentNode } from "graphql";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";
import { mockObjectUrls } from "../../../test/mock-object-urls.js";
import { AffiliateAccessContext } from "../../hooks/useAffiliateAccess.js";
import { resolveAffiliateStaffAccess } from "../../lib/affiliate-access.js";
import { CreatorRelationshipDetailModal } from "./AffiliateManagementPage.js";
import {
  AffiliateCreatorsRoute,
  AffiliatePlatformCollaborationsRoute,
  AffiliateWorkbenchRoute,
} from "./AffiliateStaffRoutes.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";

/**
 * What a team lead and a region admin see of the Affiliate workspace (ADR-112).
 * The Backend refuses every operation these logins may not call, so each page
 * they can open must neither issue such an operation nor show the control that
 * would.
 */

vi.mock("../../components/inputs/MessageEmojiPicker.js", () => ({ default: () => null }));
vi.mock("./AffiliateTeamPage.js", () => ({ AffiliateTeamPage: () => null }));

const LEAD = { id: "lead", isOwner: false, permissionScopes: ["AFFILIATE_TEAM_LEAD"] };
const ADMIN = { id: "admin", isOwner: false, permissionScopes: ["AFFILIATE_REGION_ADMIN"] };
const BD = { id: "bd", isOwner: false, permissionScopes: ["AFFILIATE_BUSINESS_DEVELOPER"] };
const BOTH = {
  id: "both",
  isOwner: false,
  permissionScopes: ["AFFILIATE_TEAM_LEAD", "AFFILIATE_REGION_ADMIN"],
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

const creatorItem = (id: string, shopId: string, owner: string | null) => ({
  creatorId: id,
  creatorProfile: {
    id,
    displayName: `Creator ${id}`,
    nickname: `Creator ${id}`,
    username: id,
    performances: [],
  },
  creatorRelation: {
    id: `rel-${id}`,
    businessDeveloperId: owner,
    manualTags: [],
    systemTags: [],
    shopStates: [{ shopId }],
  },
  latestAffiliateCollaboration: null,
  lastInteractionAt: null,
});

const state = vi.hoisted(() => ({
  operations: [] as string[],
  creatorInputs: [] as Record<string, unknown>[],
  entityStore: {} as Record<string, unknown>,
  sidebarCounts: {} as Record<string, number>,
  capabilities: {
    kind: "STAFF",
    isTeamLead: true,
    isRegionAdmin: false,
    teamLeadPermissions: ["VIEW"] as string[],
    regionAdminPermissions: [] as string[],
  },
  detail: {} as Record<string, unknown>,
  // One object per test: a query result that changes identity every render would loop the loaded-query hooks.
  data: {} as Record<string, unknown>,
  refetch: vi.fn(),
  fetchMore: vi.fn(),
}));

vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => state.entityStore }));
vi.mock("@apollo/client/react", () => ({
  useMutation: () => [vi.fn(), { loading: false }],
  useLazyQuery: () => [vi.fn(), { loading: false }],
  useApolloClient: () => ({ query: vi.fn() }),
  useQuery: (
    document: DocumentNode,
    options?: { skip?: boolean; variables?: { input?: Record<string, unknown> } },
  ) => {
    const definition = document.definitions.find((d) => d.kind === "OperationDefinition");
    const operation = definition?.kind === "OperationDefinition" ? definition.name!.value : "";
    if (!options?.skip) state.operations.push(operation);
    if (!options?.skip && operation === "AffiliateCreators")
      state.creatorInputs.push(options?.variables?.input ?? {});
    return {
      data: options?.skip ? undefined : state.data,
      loading: false,
      refetch: state.refetch,
      fetchMore: state.fetchMore,
    };
  },
}));

function buildData() {
  const page = { items: [], productSummaries: [], hasMore: false, nextCursor: null };
  return {
    affiliateViewerCapabilities: state.capabilities,
    affiliateTeamLeadSubtree: {
      self: { id: "lead-self", displayName: "Mei", parentLeadId: null },
      descendantLeads: [],
      businessDevelopers: [{ id: "bd-alice", displayName: "Alice", parentLeadId: "lead-self" }],
    },
    affiliateRegionBusinessDeveloperOptions: [{ id: "bd-alice", displayName: "Alice" }],
    affiliateCollaborations: [COLLABORATION],
    affiliateCollaborationDetail: {
      collaboration: COLLABORATION,
      creators: [],
      sampleApplications: [],
      productSummaries: [],
    },
    affiliateProductSummaries: [],
    affiliateCreators: {
      items: [
        creatorItem("in-scope", "shop-1", "bd-alice"),
        creatorItem("public", "shop-1", null),
        creatorItem("outside", "shop-9", "bd-alice"),
      ],
      hasMore: false,
    },
    creatorManualTags: [],
    affiliateCreatorSystemTagDefinitions: [],
    affiliateActionProposalPage: page,
    affiliateEscalationPage: { items: [], totalCount: 0 },
    affiliateWorkbenchSamplePage: { items: [], hasMore: false, nextCursor: null },
    affiliateWorkbenchPendingConversationPage: { items: [], hasMore: false, nextCursor: null },
    affiliateCreatorRelationshipDetail: state.detail,
    affiliateRelationshipSampleApplications: page,
    affiliateRelationshipPlatformCollaborations: page,
    affiliateRelationshipTimeline: { items: [], hasOlder: false },
    affiliateCreatorMessageHistory: { items: [], hasMore: false },
    affiliateCreatorContactState: { channelContacts: [], whatsAppAccounts: [], emailAccounts: [] },
  };
}

function signIn(
  user: typeof LEAD | typeof ADMIN | typeof BOTH | typeof BD,
  capabilities: typeof state.capabilities,
) {
  state.capabilities = capabilities;
  state.data = buildData();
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
    sidebarCounts: { count: (key: string) => state.sidebarCounts[key] },
    messageTranslation: { translate: vi.fn() },
    ensureCategories: vi.fn().mockResolvedValue(undefined),
    productCategoryName: () => null,
    affiliateWorkspace: {
      businessDevelopers: [],
      replaceAffiliateBusinessDevelopers: vi.fn(),
      getBusinessDeveloper: vi.fn(),
      proposalProjection: () => null,
      upsertAffiliateActionProposal: vi.fn(),
      upsertAffiliateCreatorRelationship: vi.fn(),
    },
  };
}
// The role defaults of ADR-113: a team lead may VIEW, a region admin may ALLOCATE.
const caps = (lead: string[] | null, admin: string[] | null) => ({
  kind: "STAFF",
  isTeamLead: lead !== null,
  isRegionAdmin: admin !== null,
  teamLeadPermissions: lead ?? [],
  regionAdminPermissions: admin ?? [],
});
const accessFacts = (lead: string[] | null, admin: string[] | null) =>
  caps(lead, admin) as unknown as Parameters<typeof resolveAffiliateStaffAccess>[0];
const asLead = () => signIn(LEAD, caps(["VIEW"], null));
const asRegionAdmin = () => signIn(ADMIN, caps(null, ["ALLOCATE"]));
const asRegionAdminViewing = () => signIn(ADMIN, caps(null, ["VIEW", "ALLOCATE"]));
const asBoth = () => signIn(BOTH, caps(["VIEW"], ["ALLOCATE"]));

// Operations the Backend refuses a team lead / a region admin (ADR-112).
const REFUSED_TO_STAFF = [
  "AffiliateBusinessDevelopers",
  "AffiliateSampleReviewerOptions",
  "AffiliateChatCampaignTemplates",
  "AffiliateCreatorUpdateExportPage",
];
const REFUSED_TO_REGION_ADMIN = [
  "AffiliateCreatorContactState",
  "AffiliateCreatorMessageHistory",
  "AffiliateActionProposals",
  "AffiliateRelationshipPlatformCollaborations",
  "AffiliateOperationalProjectionHealth",
];

beforeEach(async () => {
  mockObjectUrls();
  await i18n.changeLanguage("en");
  state.operations.length = 0;
  state.creatorInputs.length = 0;
  state.sidebarCounts = {};
  state.detail = {
    viewerCanPerformDailyOperations: false,
    viewerCanEditCreatorConfiguration: false,
    creator: {
      id: "creator-profile",
      displayName: "Test Creator",
      nickname: "Test Creator",
      username: "tester",
      performances: [],
    },
    creatorRelationship: {
      id: "rel-in-scope",
      businessDeveloperId: "bd-alice",
      shopStates: [{ shopId: "shop-1", sampleTier: "SAMPLE_DELIVERED" }],
      agendaItems: [],
      manualTags: [],
      systemTags: [],
      workSummary: { agentRequiredCount: 0, staffRequiredCount: 0, externalWaitingCount: 0 },
    },
    includedShopIds: ["shop-1"],
    counts: {
      sampleApplicationCount: 0,
      platformCollaborationCount: 0,
      pendingProposalCount: 0,
      lifecycleEventCount: 0,
    },
    shopActivitySummaries: [],
  };
  Element.prototype.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const toast = (node: React.ReactNode) => (
  <ToastProvider>
    <TestWorkspaceTab>{node}</TestWorkspaceTab>
  </ToastProvider>
);
const text = (key: string, options?: Record<string, unknown>) => i18n.t(key, options) as string;

/**
 * The BD filter. The staff queues keep it under "More filters", so the panel is opened first when the
 * filter is not already on screen; the Agent's tabs show it in the filter bar itself.
 */
function businessDeveloperFilter(): HTMLElement {
  const name = text("ecommerce.affiliateWorkspace.businessDeveloperFilter");
  const shown = screen.queryByRole("button", { name });
  if (shown) return shown;
  fireEvent.click(screen.getByRole("button", { name: new RegExp(text("patternParts.filters.more")) }));
  return screen.getByRole("button", { name });
}

describe("Creator list for a team lead", () => {
  it("reads BDs from the subtree, never the roster, and offers the team as the default filter", () => {
    asLead();
    render(toast(<AffiliateCreatorsRoute />));

    expect(state.operations).toContain("AffiliateTeamLeadSubtree");
    expect(state.operations).not.toContain("AffiliateRegionBusinessDeveloperOptions");
    for (const refused of REFUSED_TO_STAFF) expect(state.operations).not.toContain(refused);
    const filter = businessDeveloperFilter();
    expect(filter.textContent).toContain(text("ecommerce.affiliateStaff.allMyTeam"));
    // The default sends no BD filter: the Backend answers with the whole subtree.
    expect(state.creatorInputs.at(-1)).toMatchObject({ businessDeveloperId: null });
  });

  it("names owners from the subtree, offers no export and no allocation", () => {
    asLead();
    render(toast(<AffiliateCreatorsRoute />));

    expect(screen.getAllByText("Alice").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Alice" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: text("ecommerce.creatorExport.button") }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Change Creator Manager" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Assign Creator Manager" })).toBeNull();
    expect(screen.getByText(text("ecommerce.affiliateStaff.noticeView"))).toBeTruthy();
  });
});

describe("Creator list for a region admin", () => {
  it("reads BD options for the region, and none of what the Backend refuses a region admin", () => {
    asRegionAdmin();
    render(toast(<AffiliateCreatorsRoute />));

    expect(state.operations).toContain("AffiliateRegionBusinessDeveloperOptions");
    expect(state.operations).not.toContain("AffiliateTeamLeadSubtree");
    for (const refused of [...REFUSED_TO_STAFF, ...REFUSED_TO_REGION_ADMIN]) {
      expect(state.operations).not.toContain(refused);
    }
    const filter = businessDeveloperFilter();
    expect(filter.textContent).toContain(
      text("ecommerce.affiliateWorkspace.allBusinessDevelopers"),
    );
  });

  it("offers allocation on every listed Creator and leaves the reach to the list and the Backend", () => {
    asRegionAdmin();
    render(toast(<AffiliateCreatorsRoute />));

    // Two owned Creators (change + release), one public-pool Creator (assign). The Panel no
    // longer guesses the shop reach: the Creator list is already limited to it (ADR-113).
    expect(screen.getAllByRole("button", { name: "Change Creator Manager" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Assign Creator Manager" })).toHaveLength(1);
    expect(
      screen.getAllByRole("button", { name: text("ecommerce.affiliateWorkspace.releaseCreator") }),
    ).toHaveLength(2);
    expect(screen.getByText(text("ecommerce.affiliateStaff.noticeAllocate"))).toBeTruthy();
  });

  it("opens no BD roster detail from an owner name and offers no export", () => {
    asRegionAdmin();
    render(toast(<AffiliateCreatorsRoute />));
    expect(screen.queryByRole("button", { name: "Alice" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: text("ecommerce.creatorExport.button") }),
    ).toBeNull();
  });

  it("opening a Creator's allocation does not open its detail", () => {
    asRegionAdmin();
    render(toast(<AffiliateCreatorsRoute />));
    fireEvent.click(screen.getAllByRole("button", { name: "Assign Creator Manager" })[0]!);
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(document.querySelector(".affiliate-relationship-work-modal")).toBeNull();
  });
});

describe("a login holding both facets", () => {
  it("reads the subtree and the region options, and allocates", () => {
    asBoth();
    render(toast(<AffiliateCreatorsRoute />));
    expect(state.operations).toContain("AffiliateTeamLeadSubtree");
    expect(state.operations).toContain("AffiliateRegionBusinessDeveloperOptions");
    expect(screen.getAllByRole("button", { name: "Change Creator Manager" })).toHaveLength(2);
    expect(screen.getByText(text("ecommerce.affiliateStaff.noticeViewAllocate"))).toBeTruthy();
  });
});

describe("pages closed to the wrong kind of staff", () => {
  it.each([
    ["the workbench (agent tab)", () => <AffiliateWorkbenchRoute defaultTab="PENDING_AGENT" />],
    ["the workbench (sample tab)", () => <AffiliateWorkbenchRoute defaultTab="SAMPLES" />],
    [
      "the platform collaborations tab",
      () => <AffiliatePlatformCollaborationsRoute defaultTab="platform" />,
    ],
  ])(
    "shows a region admin without VIEW that %s needs that permission, and loads none of it",
    (_name, renderRoute) => {
      asRegionAdmin();
      render(toast(renderRoute()));
      expect(screen.getByText(text("ecommerce.affiliateStaff.unavailableTitle"))).toBeTruthy();
      expect(state.operations).toEqual(["AffiliateViewerCapabilities"]);
    },
  );

  it("says a staff login without a profile is not set up, and loads no Affiliate data", () => {
    signIn(LEAD, caps(null, null));
    render(toast(<AffiliateCreatorsRoute />));
    expect(screen.getByText(text("ecommerce.affiliateStaff.notSetUpTitle"))).toBeTruthy();
    expect(state.operations).toEqual(["AffiliateViewerCapabilities"]);
  });
});

describe("Workbenches for a region admin holding VIEW", () => {
  it("opens the Agent Workbench and filters by the BDs the admin may name", () => {
    asRegionAdminViewing();
    render(toast(<AffiliateWorkbenchRoute defaultTab="PENDING_AGENT" />));
    expect(state.operations).toContain("AffiliateRegionBusinessDeveloperOptions");
    expect(screen.queryByText(text("ecommerce.affiliateStaff.unavailableTitle"))).toBeNull();
    expect(screen.getByText(text("ecommerce.affiliateStaff.noticeViewAllocate"))).toBeTruthy();
  });
});

describe("Workbenches for a team lead", () => {
  it.each([
    ["Agent tab", "PENDING_AGENT" as const],
    ["Manual tab", "SAMPLES" as const],
  ])("the %s filters by the team and never reads the BD roster", (_name, defaultTab) => {
    asLead();
    render(toast(<AffiliateWorkbenchRoute defaultTab={defaultTab} />));

    expect(state.operations).toContain("AffiliateTeamLeadSubtree");
    for (const refused of REFUSED_TO_STAFF) expect(state.operations).not.toContain(refused);
    const filter = businessDeveloperFilter();
    expect(filter.textContent).toContain(text("ecommerce.affiliateStaff.allMyTeam"));
    expect(screen.getByText(text("ecommerce.affiliateStaff.noticeView"))).toBeTruthy();
  });
});

describe("The workbench's tabs", () => {
  const renderWorkbench = (defaultTab: "SAMPLES" | "PENDING_AGENT", view: Record<string, string> = {}) =>
    render(
      <ToastProvider>
        <TestWorkspaceTab initialView={view}>
          <AffiliateWorkbenchRoute defaultTab={defaultTab} />
        </TestWorkspaceTab>
      </ToastProvider>,
    );
  const tabs = () => screen.getAllByRole("tab");
  const selectedTab = () => tabs().find((tab) => tab.getAttribute("aria-selected") === "true")!;

  it("lists the five tabs of the one workbench, with a number on samples, messages and escalations", () => {
    asLead();
    state.sidebarCounts = {
      affiliateWorkbenchSamples: 6,
      affiliateWorkbenchMessages: 4,
      affiliateWorkbenchEscalations: 2,
    };
    renderWorkbench("SAMPLES");

    expect(tabs().map((tab) => tab.textContent)).toEqual([
      "Sample requests6",
      "Creator messages4",
      "AI actions to review",
      "AI escalations2",
      "All AI actions",
    ]);
    expect(screen.getAllByRole("heading", { name: "Workbench" }).length).toBeGreaterThan(0);
  });

  it("shows no number for a count that could not be read, rather than a zero", () => {
    asLead();
    state.sidebarCounts = { affiliateWorkbenchSamples: 6 };
    renderWorkbench("SAMPLES");

    expect(tabs().map((tab) => tab.textContent)).toEqual([
      "Sample requests6",
      "Creator messages",
      "AI actions to review",
      "AI escalations",
      "All AI actions",
    ]);
  });

  it("opens the tab the route states when the address names none, and the address wins otherwise", () => {
    asLead();
    renderWorkbench("SAMPLES");
    expect(selectedTab().textContent).toBe("Sample requests");
    cleanup();

    renderWorkbench("PENDING_AGENT");
    expect(selectedTab().textContent).toBe("AI actions to review");
    cleanup();

    renderWorkbench("SAMPLES", { view: "ALL_AGENT" });
    expect(selectedTab().textContent).toBe("All AI actions");
    cleanup();

    // A tab the workbench does not have reads as the route's default.
    renderWorkbench("PENDING_AGENT", { view: "NOT_A_TAB" });
    expect(selectedTab().textContent).toBe("AI actions to review");
  });

  it("narrows a business developer to their own creators on the Agent's tabs only", () => {
    signIn(BD, caps(null, null));
    renderWorkbench("SAMPLES");
    const filter = () =>
      businessDeveloperFilter();
    // The staff queues stay open to every creator a business developer may read.
    expect(filter().textContent).toContain(text("ecommerce.affiliateWorkspace.allBusinessDevelopers"));
    fireEvent.click(screen.getByRole("tab", { name: /AI actions to review/ }));
    expect(filter().textContent).toContain(text("ecommerce.affiliateWorkspace.myCreatorsFilter"));
    fireEvent.click(screen.getByRole("tab", { name: /Sample requests/ }));
    expect(filter().textContent).toContain(text("ecommerce.affiliateWorkspace.allBusinessDevelopers"));
  });

  it("points the header's tutorial target at the kind of tab that is open", () => {
    asLead();
    renderWorkbench("SAMPLES");
    expect(document.querySelector('[data-tutorial-id="affiliate-manual-workbench-header"]')).not.toBeNull();
    expect(document.querySelector('[data-tutorial-id="affiliate-attention-header"]')).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: /AI actions to review/ }));
    expect(document.querySelector('[data-tutorial-id="affiliate-attention-header"]')).not.toBeNull();
    expect(document.querySelector('[data-tutorial-id="affiliate-manual-workbench-header"]')).toBeNull();
  });

  it("filters by the team on the staff queues and on the Agent's tabs alike", () => {
    asLead();
    renderWorkbench("SAMPLES");
    const filter = () =>
      businessDeveloperFilter();
    expect(filter().textContent).toContain(text("ecommerce.affiliateStaff.allMyTeam"));
    fireEvent.click(screen.getByRole("tab", { name: /AI actions to review/ }));
    expect(selectedTab().textContent).toBe("AI actions to review");
    expect(filter().textContent).toContain(text("ecommerce.affiliateStaff.allMyTeam"));
  });
});

describe("The creators page's tabs", () => {
  const tabNames = () => screen.queryAllByRole("tab").map((tab) => tab.textContent);

  it("gives a team lead holding VIEW the creators and the platform collaborations", () => {
    asLead();
    render(toast(<AffiliateCreatorsRoute />));
    expect(tabNames()).toEqual(["Creators", "Platform collaborations"]);
  });

  it("draws no tab bar for a region admin without VIEW, who sees only the creators", () => {
    asRegionAdmin();
    render(toast(<AffiliateCreatorsRoute />));
    expect(tabNames()).toEqual([]);
    expect(screen.queryByText("Summer open plan")).toBeNull();
  });

  it("opens the platform collaborations tab from the former address", () => {
    asLead();
    render(toast(<AffiliatePlatformCollaborationsRoute defaultTab="platform" />));
    expect(
      screen.getByRole("tab", { name: "Platform collaborations" }).getAttribute("aria-selected"),
    ).toBe("true");
    expect(screen.getByText("Summer open plan")).toBeTruthy();
  });

  it("reads a link to the platform tab from someone who may not see it as the creators tab", () => {
    asRegionAdmin();
    render(
      <ToastProvider>
        <TestWorkspaceTab initialView={{ view: "platform" }}>
          <AffiliateCreatorsRoute />
        </TestWorkspaceTab>
      </ToastProvider>,
    );
    expect(screen.queryByText("Summer open plan")).toBeNull();
  });
});

describe("Platform collaborations for a team lead", () => {
  it("lists and opens collaborations without offering to create, configure, edit or remove", () => {
    asLead();
    render(toast(<AffiliatePlatformCollaborationsRoute defaultTab="platform" />));
    const operation = (key: string) =>
      text(`ecommerce.affiliateWorkspace.collaborationOperations.${key}`);

    expect(screen.queryByRole("button", { name: operation("newCollaboration") })).toBeNull();
    expect(screen.queryByRole("button", { name: operation("openSettings") })).toBeNull();
    for (const refused of REFUSED_TO_STAFF) expect(state.operations).not.toContain(refused);

    fireEvent.click(screen.getByText("Summer open plan"));
    expect(screen.getByRole("heading", { name: "Summer open plan" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: operation("editConfiguration") })).toBeNull();
    expect(screen.queryByRole("button", { name: operation("removeFromPlatform") })).toBeNull();
  });
});

describe("Creator detail", () => {
  const renderDetail = (access: ReturnType<typeof resolveAffiliateStaffAccess>) =>
    render(
      toast(
        <AffiliateAccessContext.Provider value={access!}>
          <CreatorRelationshipDetailModal
            relationshipId="rel-in-scope"
            selectedShopId=""
            businessDeveloperOnly={false}
            initialTab="overview"
            onClose={() => {}}
          />
        </AffiliateAccessContext.Provider>,
      ),
    );
  const tabNames = () => screen.getAllByRole("tab").map((tab) => tab.textContent ?? "");
  const label = (key: string) => text(`ecommerce.affiliateWorkspace.${key}`);

  it("gives a region admin the profile, samples and activity tabs and opens on the profile", () => {
    asRegionAdmin();
    renderDetail(resolveAffiliateStaffAccess(accessFacts(null, ["ALLOCATE"])));

    const names = tabNames().join("|");
    expect(names).toContain(label("relationshipPanelProfile"));
    expect(names).toContain(label("relationshipPanelSamples"));
    expect(names).toContain(label("relationshipPanelActivity"));
    expect(names).not.toContain(label("relationshipPanelCurrentWork"));
    expect(names).not.toContain(label("relationshipPanelCommunication"));
    expect(names).not.toContain(label("relationshipPanelPlatformCollaborations"));
    expect(
      screen
        .getByRole("tab", { name: new RegExp(label("relationshipPanelProfile")) })
        .getAttribute("aria-selected"),
    ).toBe("true");
    for (const refused of [...REFUSED_TO_STAFF, ...REFUSED_TO_REGION_ADMIN]) {
      expect(state.operations).not.toContain(refused);
    }
  });

  it("hides the contact routes from a region admin and shows allocation in management", () => {
    asRegionAdmin();
    renderDetail(resolveAffiliateStaffAccess(accessFacts(null, ["ALLOCATE"])));

    expect(screen.queryByRole("tab", { name: label("relationshipInspectorContacts") })).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: label("relationshipInspectorManagement") }));
    expect(state.operations).not.toContain("AffiliateBusinessDevelopers");
    expect(screen.getByRole("button", { name: "Change Creator Manager" })).toBeTruthy();
    expect(screen.getByText(text("ecommerce.affiliateStaff.creatorViewOnly"))).toBeTruthy();
  });

  it("gives a team lead every tab, names the owner from the subtree and offers no write", () => {
    asLead();
    renderDetail(resolveAffiliateStaffAccess(accessFacts(["VIEW"], null)));

    const names = tabNames().join("|");
    expect(names).toContain(label("relationshipPanelCurrentWork"));
    expect(names).toContain(label("relationshipPanelCommunication"));
    expect(names).toContain(label("relationshipPanelPlatformCollaborations"));
    fireEvent.click(screen.getByRole("tab", { name: label("relationshipInspectorManagement") }));
    expect(state.operations).not.toContain("AffiliateBusinessDevelopers");
    const owner = document.querySelector(".affiliate-relationship-owner-value strong");
    expect(owner?.textContent).toBe("Alice");
    expect(screen.queryByRole("button", { name: "Change Creator Manager" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Assign Creator Manager" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: text("ecommerce.affiliateWorkspace.releaseCreator") }),
    ).toBeNull();
  });

  it("offers allocation when only some of the Creator's shops are in the admin's shops (any-shop rule)", () => {
    asRegionAdmin();
    (state.detail.creatorRelationship as { shopStates: unknown[] }).shopStates = [
      { shopId: "shop-1" },
      { shopId: "shop-9" },
    ];
    renderDetail(resolveAffiliateStaffAccess(accessFacts(null, ["ALLOCATE"])));
    fireEvent.click(screen.getByRole("tab", { name: label("relationshipInspectorManagement") }));
    const management = document.querySelector(".affiliate-relationship-owner-card") as HTMLElement;
    expect(within(management).getByRole("button", { name: "Change Creator Manager" })).toBeTruthy();
  });

  it("shows no allocation control to a profile without ALLOCATE", () => {
    asLead();
    renderDetail(resolveAffiliateStaffAccess(accessFacts(["VIEW"], null)));
    fireEvent.click(screen.getByRole("tab", { name: label("relationshipInspectorManagement") }));
    expect(screen.queryByRole("button", { name: "Change Creator Manager" })).toBeNull();
  });

  it("opens every tab to a region admin holding VIEW", () => {
    asRegionAdminViewing();
    renderDetail(resolveAffiliateStaffAccess(accessFacts(null, ["VIEW", "ALLOCATE"])));
    const names = tabNames().join("|");
    expect(names).toContain(label("relationshipPanelCurrentWork"));
    expect(names).toContain(label("relationshipPanelCommunication"));
  });

  describe("with the Creator edit flag set by the Backend for an OPERATE staff login", () => {
    const openManagement = () =>
      fireEvent.click(screen.getByRole("tab", { name: label("relationshipInspectorManagement") }));

    it("enables tags, contacts and the seller note, and hides release and protection without ALLOCATE", () => {
      asLead();
      state.detail.viewerCanEditCreatorConfiguration = true;
      renderDetail(resolveAffiliateStaffAccess(accessFacts(["VIEW", "OPERATE"], null)));

      fireEvent.click(screen.getByRole("tab", { name: label("relationshipInspectorContacts") }));
      const email = document.querySelector('input[type="email"]') as HTMLInputElement;
      fireEvent.change(email, { target: { value: "creator@example.com" } });
      const saveEmail = email.closest(".affiliate-creator-contact-field")!.querySelector("button") as HTMLButtonElement;
      expect(saveEmail.disabled).toBe(false);

      openManagement();
      expect(document.querySelector(".affiliate-system-tag-editor")).not.toBeNull();
      expect(
        within(
          document.querySelector(".affiliate-relationship-seller-note-card") as HTMLElement,
        ).getByRole("button", { name: text("common.add") }),
      ).toBeTruthy();
      expect(
        screen.queryByRole("button", { name: text("ecommerce.affiliateWorkspace.releaseCreator") }),
      ).toBeNull();
      expect(document.querySelector(".affiliate-relationship-protection-control")).toBeNull();
      expect(
        screen.queryByRole("button", { name: text("ecommerce.affiliateTeam.addProtectedCreator") }),
      ).toBeNull();
    });

    it("shows release, but still no protection, once the login also holds ALLOCATE", () => {
      asLead();
      state.detail.viewerCanEditCreatorConfiguration = true;
      renderDetail(resolveAffiliateStaffAccess(accessFacts(["VIEW", "OPERATE", "ALLOCATE"], null)));
      openManagement();
      // One release button: the allocation control's. The detail adds no second one for staff.
      expect(
        screen.getAllByRole("button", {
          name: text("ecommerce.affiliateWorkspace.releaseCreator"),
        }),
      ).toHaveLength(1);
      expect(document.querySelector(".affiliate-relationship-protection-control")).toBeNull();
    });
  });
});
