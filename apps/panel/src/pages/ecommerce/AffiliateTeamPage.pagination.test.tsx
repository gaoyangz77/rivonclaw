// @vitest-environment jsdom
import type { MockLink } from "@apollo/client/testing";
import { MockedProvider } from "@apollo/client/testing/react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import { formatShopRegionLabel } from "../../lib/ecommerce-labels.js";
import { ToastProvider } from "../../components/Toast.js";
import { WorkspaceTabProvider } from "../../lib/workspace-tab-context.js";
import {
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  AFFILIATE_BUSINESS_DEVELOPER_PAGE_QUERY,
  AFFILIATE_CREATOR_PROTECTIONS_QUERY,
  AFFILIATE_OPERATIONAL_SETTINGS_QUERY,
  EMAIL_ACCOUNT_BINDINGS_QUERY,
  WHATSAPP_ACCOUNT_BINDINGS_QUERY,
} from "../../api/shops-queries.js";
import { AffiliateTeamPage } from "./AffiliateTeamPage.js";

const store = vi.hoisted(() => ({
  channelAccounts: [],
  shops: [],
  affiliateWorkspace: {
    businessDevelopers: [],
    whatsappAccounts: [],
    emailAccounts: [],
    operationalSettings: null,
    replaceAffiliateBusinessDevelopers: vi.fn(),
    setAffiliateOperationalSettings: vi.fn(),
    replaceAffiliateWhatsAppAccounts: vi.fn(),
    replaceAffiliateEmailAccounts: vi.fn(),
  },
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));
vi.mock("../../components/affiliate-team/hooks/useDeviceBinding.js", () => ({ useMyDeviceId: () => null }));
vi.mock("../../api/channels.js", () => ({
  fetchChannelStatus: vi.fn().mockResolvedValue(null),
  fetchAllowlist: vi.fn(),
}));
// The structure tab reads its own team tree; keep this test on the roster and the tab wiring.
vi.mock("./components/AffiliateTeamStructurePanel.js", () => ({
  AffiliateTeamStructurePanel: () => <div data-testid="team-structure" />,
}));

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(() => {
  cleanup();
  store.affiliateWorkspace.operationalSettings = null;
});

const developers = Array.from({ length: 35 }, (_, index) => ({
  __typename: "AffiliateBusinessDeveloper" as const,
  id: `bd-${index + 1}`,
  userId: "seller",
  displayName: `BD ${String(index + 1).padStart(2, "0")}`,
  creatorDisplayName: null,
  normalizedDisplayName: `bd ${index + 1}`,
  regions: [],
  shopIds: [],
  acceptingCreators: false,
  searchCampaignsAllowed: false,
  creatorIntakeLimitsEnabled: false,
  weeklyCreatorLimit: 100,
  monthlyCreatorLimit: 500,
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode.AiAssisted,
  businessPrompt: null,
  profileStatus: GQL.AffiliateBusinessDeveloperProfileStatus.Ready,
  provisioningSource: GQL.AffiliateBusinessDeveloperProvisioningSource.Manual,
  profileConfirmedAt: null,
  preferredWhatsAppAccountBindingId: null,
  preferredEmailAccountBindingId: null,
  deviceId: null,
  executor: GQL.ServiceExecutor.None,
  escalationChannelId: null,
  escalationRecipientId: null,
  configRevision: 1,
  archivedAt: null,
  createdAt: "2026-10-28T00:00:00Z",
  updatedAt: "2026-10-28T00:00:00Z",
  login: null,
}));

function roster(totalCount = 35) {
  return (offset: number) => ({
    affiliateBusinessDeveloperPage: {
      items: developers.slice(offset, Math.min(offset + 25, totalCount)).map((developer) => ({
        developer,
        creatorRelationshipCount: 0,
        whatsappAccountCount: 0,
        unhealthyWhatsappAccountCount: 0,
        emailAccountCount: 0,
        unhealthyEmailAccountCount: 0,
      })),
      totalCount,
      offset,
      limit: 25,
    },
  });
}

function renderRoster({
  failSecondPage = false,
  shrinkOnRefresh = false,
  view = {} as Record<string, string>,
  setView = vi.fn(),
  extraMocks = [] as MockLink.MockedResponse[],
} = {}) {
  const pageRequests: number[] = [];
  const totals = new Map<number, number>();
  let totalCount = 35;
  const mocks = [
    ...[0, 25].map((offset) => ({
      request: {
        query: AFFILIATE_BUSINESS_DEVELOPER_PAGE_QUERY,
        variables: { input: { offset, limit: 25, search: null, includeArchived: false } },
      },
      delay: 25,
      maxUsageCount: 5,
      ...(failSecondPage && offset === 25
        ? { error: new Error("Roster unavailable") }
        : {
            result: () => {
              pageRequests.push(offset);
              const calls = (totals.get(offset) ?? 0) + 1;
              totals.set(offset, calls);
              if (shrinkOnRefresh && offset === 25 && calls > 1) totalCount = 20;
              return { data: roster(totalCount)(offset) };
            },
          }),
    })),
    {
      request: { query: AFFILIATE_BUSINESS_DEVELOPERS_QUERY, variables: { includeArchived: true } },
      result: { data: { affiliateBusinessDevelopers: developers } },
      maxUsageCount: 5,
    },
    {
      request: { query: AFFILIATE_OPERATIONAL_SETTINGS_QUERY },
      result: {
        data: {
          affiliateOperationalSettings: {
            id: "settings",
            userId: "seller",
            unrepliedMessageLookbackDays: 7,
            autoClaimOnSampleApproval: false,
            autoReleaseOnSampleRejection: false,
            releaseBeforeSampleExpiryHours: null,
            onboardingCompletedAt: null,
          },
        },
      },
      maxUsageCount: 5,
    },
    {
      request: {
        query: AFFILIATE_CREATOR_PROTECTIONS_QUERY,
        variables: {
          input: {
            offset: 0,
            limit: 25,
            search: null,
            businessDeveloperId: null,
            resolution: null,
          },
        },
      },
      result: {
        data: {
          affiliateCreatorProtections: {
            items: [],
            totalCount: 0,
            resolvedCount: 0,
            unresolvedCount: 0,
            businessDeveloperCounts: [],
            offset: 0,
            limit: 25,
          },
        },
      },
    },
    {
      request: { query: WHATSAPP_ACCOUNT_BINDINGS_QUERY },
      result: { data: { whatsAppAccountBindings: [] } },
      maxUsageCount: 5,
    },
    {
      request: { query: EMAIL_ACCOUNT_BINDINGS_QUERY },
      result: { data: { emailAccountBindings: [] } },
      maxUsageCount: 5,
    },
    ...extraMocks,
  ];
  render(
    <MockedProvider mocks={mocks}>
      <WorkspaceTabProvider
        value={{ tabId: "team", active: true, view, setView, setDirty: vi.fn() }}
      >
        <ToastProvider>
          <AffiliateTeamPage />
        </ToastProvider>
      </WorkspaceTabProvider>
    </MockedProvider>,
  );
  return pageRequests;
}

const next = () => screen.getByRole("button", { name: i18n.t("patternParts.pagination.next") });
const previous = () =>
  screen.getByRole("button", { name: i18n.t("patternParts.pagination.previous") });

describe("BD roster pagination", () => {
  it("loads the uncached second page without resetting and returns to the cached first page", async () => {
    const requests = renderRoster();
    await screen.findByText("BD 01");
    await waitFor(() => expect(previous()).toHaveProperty("disabled", true));
    expect(next()).toHaveProperty("disabled", false);
    fireEvent.click(next());
    await screen.findByText("BD 26");
    expect(screen.queryByText("BD 01")).toBeNull();
    expect(
      screen.getByText(i18n.t("patternParts.pagination.range", { from: 26, to: 35, total: 35 })),
    ).toBeTruthy();
    expect(next()).toHaveProperty("disabled", true);
    expect(previous()).toHaveProperty("disabled", false);
    fireEvent.click(previous());
    expect(previous()).toHaveProperty("disabled", true);
    expect(next()).toHaveProperty("disabled", true);
    await waitFor(() => expect(next()).toHaveProperty("disabled", false));
    expect(screen.getByText("BD 01")).toBeTruthy();
    expect(screen.queryByText("BD 26")).toBeNull();
    expect(requests).toEqual([0, 25, 0]);
  });

  it("does not mistake a failed page request for a smaller result set", async () => {
    const requests = renderRoster({ failSecondPage: true });
    await screen.findByText("BD 01");
    fireEvent.click(next());
    await screen.findByRole("heading", {
      name: i18n.t("ecommerce.affiliateTeam.emptyDevelopersTitle"),
    });
    expect(screen.queryByText("BD 01")).toBeNull();
    expect(requests).toEqual([0]);
  });

  it("still clamps an out-of-range page after a successful refresh confirms the total shrank", async () => {
    const requests = renderRoster({ shrinkOnRefresh: true });
    await screen.findByText("BD 01");
    fireEvent.click(next());
    await screen.findByText("BD 26");
    fireEvent.click(screen.getByRole("button", { name: i18n.t("common.refresh") }));
    await waitFor(() => expect(previous()).toHaveProperty("disabled", true));
    await screen.findByText("BD 01");
    await waitFor(() => expect(requests).toEqual([0, 25, 25, 0]));
    expect(
      screen.getByText(i18n.t("patternParts.pagination.range", { from: 1, to: 20, total: 20 })),
    ).toBeTruthy();
  });
});

describe("BD roster filters", () => {
  /** One mocked filtered first page, answering with the named developers. */
  function filteredPage(filters: Record<string, unknown>, names: string[]): MockLink.MockedResponse {
    return {
      request: {
        query: AFFILIATE_BUSINESS_DEVELOPER_PAGE_QUERY,
        variables: {
          input: { offset: 0, limit: 25, search: null, includeArchived: false, ...filters },
        },
      },
      maxUsageCount: 5,
      result: {
        data: {
          affiliateBusinessDeveloperPage: {
            ...roster(names.length)(0).affiliateBusinessDeveloperPage,
            items: developers
              .filter((developer) => names.includes(developer.displayName))
              .map((developer) => ({
                developer,
                creatorRelationshipCount: 0,
                whatsappAccountCount: 0,
                unhealthyWhatsappAccountCount: 0,
                emailAccountCount: 0,
                unhealthyEmailAccountCount: 0,
              })),
          },
        },
      },
    };
  }
  function choose(label: string, option: string) {
    fireEvent.click(screen.getByRole("button", { name: label }));
    fireEvent.click(screen.getByRole("option", { name: option }));
  }

  it("narrows by region, intake and work mode from page 1, and reset returns to every BD", async () => {
    renderRoster({
      extraMocks: [
        filteredPage({ region: "MX" }, ["BD 02", "BD 07"]),
        filteredPage({ region: "MX", acceptingCreators: false }, ["BD 07"]),
        filteredPage(
          { region: "MX", acceptingCreators: false, agentAssistanceMode: "HUMAN_ONLY" },
          ["BD 07"],
        ),
      ],
    });
    await screen.findByText("BD 01");
    fireEvent.click(next());
    await screen.findByText("BD 26");

    choose(i18n.t("ecommerce.affiliateTeam.regions"), formatShopRegionLabel("MX", i18n.t));
    await screen.findByText("BD 02");
    expect(screen.queryByText("BD 26")).toBeNull();
    expect(screen.getByText("BD 07")).toBeTruthy();

    choose(
      i18n.t("ecommerce.affiliateTeam.acceptingCreators"),
      i18n.t("ecommerce.affiliateTeam.pausedStatus"),
    );
    await waitFor(() => expect(screen.queryByText("BD 02")).toBeNull());
    choose(i18n.t("ecommerce.affiliateTeam.workMode"), i18n.t("ecommerce.affiliateTeam.humanOnly"));
    await screen.findByText("BD 07");

    fireEvent.click(screen.getByRole("button", { name: i18n.t("patternParts.filters.reset") }));
    await screen.findByText("BD 01");
  });

  it("says no BD matches, rather than none exist yet, when a filter empties the list", async () => {
    renderRoster({ extraMocks: [filteredPage({ agentAssistanceMode: "AI_ASSISTED" }, [])] });
    await screen.findByText("BD 01");
    choose(i18n.t("ecommerce.affiliateTeam.workMode"), i18n.t("ecommerce.affiliateTeam.aiAssisted"));
    expect(
      await screen.findByRole("heading", { name: i18n.t("ecommerce.affiliateTeam.noSearchResults") }),
    ).toBeTruthy();
    expect(screen.getByText(i18n.t("ecommerce.affiliateTeam.noSearchResultsHint"))).toBeTruthy();
    expect(
      screen.queryByRole("heading", { name: i18n.t("ecommerce.affiliateTeam.emptyDevelopersTitle") }),
    ).toBeNull();
  });

  it("has its own no-match hint in every language, not the English fallback", () => {
    const english = i18n.t("ecommerce.affiliateTeam.noSearchResultsHint", { lng: "en" });
    for (const lng of ["zh", "de", "es", "fr", "id", "it", "th"]) {
      expect(i18n.t("ecommerce.affiliateTeam.noSearchResultsHint", { lng })).not.toBe(english);
    }
  });
});

describe("page tabs", () => {
  const panel = (id: string) => document.getElementById(`affiliate-team-panel-${id}`);
  const tabNames = () => screen.getAllByRole("tab").map((tab) => tab.textContent ?? "");

  it("offers BD and Team structure, and nothing of what moved to the Creator list and rules pages", async () => {
    renderRoster();
    await screen.findByText("BD 01");
    const names = tabNames();
    expect(names).toHaveLength(2);
    expect(names[0]).toContain(i18n.t("ecommerce.affiliateTeam.bdTab"));
    expect(names[1]).toContain(i18n.t("ecommerce.affiliateTeam.structureTab"));
    expect(panel("bd")?.hidden).toBe(false);
    expect(panel("structure")?.hidden).toBe(true);
    for (const moved of ["assignments", "safety", "business"]) {
      expect(panel(moved)).toBeNull();
    }
  });

  it("opens the structure tab from the saved structure view and mounts it only then", async () => {
    renderRoster({ view: { view: "structure" } });
    const tab = await screen.findByRole("tab", {
      name: new RegExp(i18n.t("ecommerce.affiliateTeam.structureTab")),
    });
    expect(tab.getAttribute("aria-selected")).toBe("true");
    expect(panel("structure")?.hidden).toBe(false);
    expect(panel("bd")?.hidden).toBe(true);
    expect(screen.getByTestId("team-structure")).toBeTruthy();
  });

  it("records the structure view when its tab is selected and drops it for BD", async () => {
    const setView = vi.fn();
    renderRoster({ setView });
    expect(screen.queryByTestId("team-structure")).toBeNull();
    fireEvent.click(
      await screen.findByRole("tab", {
        name: new RegExp(i18n.t("ecommerce.affiliateTeam.structureTab")),
      }),
    );
    expect(setView).toHaveBeenCalledWith({ view: "structure" });
  });

  it("keeps the proxy pool and Add BD on the BD tab only", async () => {
    renderRoster({ view: { view: "structure" } });
    await screen.findByRole("tab", {
      name: new RegExp(i18n.t("ecommerce.affiliateTeam.structureTab")),
    });
    expect(screen.queryByRole("button", { name: /Proxy pool/ })).toBeNull();
    expect(
      screen.queryByRole("button", { name: i18n.t("ecommerce.affiliateTeam.addDeveloper") }),
    ).toBeNull();
    cleanup();
    renderRoster();
    expect(await screen.findByRole("button", { name: /Proxy pool/ })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: i18n.t("ecommerce.affiliateTeam.addDeveloper") }),
    ).toBeTruthy();
  });
});
