import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import { GraphQLError } from "graphql";
import { AffiliateWorkspaceModel } from "@rivonclaw/core/models";
import i18n from "../../i18n/index.js";
import { ToastProvider } from "../Toast.js";
import { SET_AFFILIATE_BUSINESS_DEVELOPERS_SEARCH_CAMPAIGNS_ALLOWED_MUTATION } from "../../api/shops-queries.js";
import { AffiliateBusinessDeveloperSearchCampaignsPanel } from "./AffiliateBusinessDeveloperSearchCampaignsPanel.js";
import { AffiliateSearchCampaignsBulkActions } from "./AffiliateSearchCampaignsBulkActions.js";

/**
 * The admin's "may create search Campaigns" switch on a BD (ADR-118, amended): one BD in its work
 * settings, every live BD from the team list. Only a login with full Affiliate control sees either.
 */

const mocks = vi.hoisted(() => ({ entityStore: null as unknown }));

vi.mock("../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mocks.entityStore,
}));

const NOW = "2026-12-15T00:00:00.000Z";
const OWNER = { isOwner: true, permissionScopes: [] };
const SUPERVISOR = { isOwner: false, permissionScopes: ["AFFILIATE"] };
const BD_LOGIN = { isOwner: false, permissionScopes: ["AFFILIATE_BUSINESS_DEVELOPER"] };
const TEAM_LEAD = { isOwner: false, permissionScopes: ["AFFILIATE_TEAM_LEAD"] };

function developer(id: string, overrides: { archivedAt?: string | null; allowed?: boolean } = {}) {
  return {
    __typename: "AffiliateBusinessDeveloper",
    id,
    userId: "owner-1",
    displayName: `BD ${id}`,
    creatorDisplayName: null,
    normalizedDisplayName: id,
    regions: [],
    shopIds: [],
    acceptingCreators: true,
    searchCampaignsAllowed: overrides.allowed ?? false,
    agentAssistanceMode: "AI_ASSISTED",
    businessPrompt: null,
    profileStatus: "READY",
    provisioningSource: "MANUAL",
    profileConfirmedAt: null,
    preferredWhatsAppAccountBindingId: null,
    preferredEmailAccountBindingId: null,
    deviceId: null,
    executor: null,
    escalationChannelId: null,
    escalationRecipientId: null,
    configRevision: 1,
    archivedAt: overrides.archivedAt ?? null,
    createdAt: NOW,
    updatedAt: NOW,
    login: null,
  };
}

function seedStore(
  currentUser: Record<string, unknown>,
  developers: ReturnType<typeof developer>[],
) {
  const affiliateWorkspace = AffiliateWorkspaceModel.create({});
  affiliateWorkspace.replaceAffiliateBusinessDevelopers(developers as never);
  mocks.entityStore = { affiliateWorkspace, currentUser };
  return affiliateWorkspace;
}

function mutationMock(
  ids: string[],
  allowed: boolean,
  result: { data?: unknown; errors?: GraphQLError[] },
) {
  return {
    request: {
      query: SET_AFFILIATE_BUSINESS_DEVELOPERS_SEARCH_CAMPAIGNS_ALLOWED_MUTATION,
      variables: { ids, allowed },
    },
    result,
  };
}

function renderUi(ui: React.ReactNode, apolloMocks: ReadonlyArray<Record<string, unknown>> = []) {
  return render(
    <MockedProvider mocks={apolloMocks as never}>
      <ToastProvider>{ui}</ToastProvider>
    </MockedProvider>,
  );
}

const en = (key: string, options?: Record<string, unknown>) => i18n.t(key, options) as string;
const LABEL = () => en("ecommerce.affiliateTeam.searchCampaigns.label");

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

describe("the per-BD search Campaign switch", () => {
  it.each([
    ["an owner", OWNER],
    ["a supervisor", SUPERVISOR],
  ])("is shown to %s, and turning it on saves at once into the store", async (_name, user) => {
    const workspace = seedStore(user, [developer("bd-1")]);
    renderUi(<AffiliateBusinessDeveloperSearchCampaignsPanel developerId="bd-1" />, [
      mutationMock(["bd-1"], true, {
        data: {
          setAffiliateBusinessDevelopersSearchCampaignsAllowed: [
            developer("bd-1", { allowed: true }),
          ],
        },
      }),
    ]);
    const toggle = screen.getByRole("checkbox", { name: LABEL() }) as HTMLInputElement;
    expect(toggle.checked).toBe(false);
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(workspace.getBusinessDeveloper("bd-1")!.searchCampaignsAllowed).toBe(true),
    );
    expect(
      await screen.findByText(en("ecommerce.affiliateTeam.searchCampaigns.enabledToast")),
    ).toBeTruthy();
    expect((screen.getByRole("checkbox", { name: LABEL() }) as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it("says what turning it on does before what turning it off leaves alone", () => {
    seedStore(OWNER, [developer("bd-1")]);
    renderUi(<AffiliateBusinessDeveloperSearchCampaignsPanel developerId="bd-1" />);
    const hint = en("ecommerce.affiliateTeam.searchCampaigns.hint");
    expect(screen.getByText(hint)).toBeTruthy();
    expect(hint.startsWith("When on,")).toBe(true);
  });

  it.each([
    ["a BD login", BD_LOGIN],
    ["a team lead", TEAM_LEAD],
    ["a signed-out visitor", null],
  ])("is not shown to %s", (_name, user) => {
    seedStore(user as never, [developer("bd-1")]);
    const { container } = renderUi(
      <AffiliateBusinessDeveloperSearchCampaignsPanel developerId="bd-1" />,
    );
    expect(container.querySelector('[data-testid="developer-search-campaigns"]')).toBeNull();
    expect(screen.queryByText(LABEL())).toBeNull();
  });

  it("is locked for an archived BD", () => {
    seedStore(OWNER, [developer("bd-1", { archivedAt: NOW })]);
    renderUi(<AffiliateBusinessDeveloperSearchCampaignsPanel developerId="bd-1" />);
    expect((screen.getByRole("checkbox", { name: LABEL() }) as HTMLInputElement).disabled).toBe(
      true,
    );
  });
});

describe("the all-BDs search Campaign actions", () => {
  const TURN_ON = () => en("ecommerce.affiliateTeam.searchCampaigns.bulkOn");
  const TURN_OFF = () => en("ecommerce.affiliateTeam.searchCampaigns.bulkOff");

  it("turns it on for every live BD in one call and leaves archived BDs out", async () => {
    const workspace = seedStore(OWNER, [
      developer("bd-1"),
      developer("bd-2"),
      developer("bd-old", { archivedAt: NOW }),
    ]);
    renderUi(<AffiliateSearchCampaignsBulkActions />, [
      mutationMock(["bd-1", "bd-2"], true, {
        data: {
          setAffiliateBusinessDevelopersSearchCampaignsAllowed: [
            developer("bd-1", { allowed: true }),
            developer("bd-2", { allowed: true }),
          ],
        },
      }),
    ]);
    fireEvent.click(screen.getByRole("button", { name: TURN_ON() }));
    await waitFor(() => {
      expect(workspace.getBusinessDeveloper("bd-1")!.searchCampaignsAllowed).toBe(true);
      expect(workspace.getBusinessDeveloper("bd-2")!.searchCampaignsAllowed).toBe(true);
    });
    expect(workspace.getBusinessDeveloper("bd-old")!.searchCampaignsAllowed).toBe(false);
    expect(
      await screen.findByText(en("ecommerce.affiliateTeam.searchCampaigns.bulkOnToast", { count: 2 })),
    ).toBeTruthy();
  });

  it("turns it off for every live BD", async () => {
    const workspace = seedStore(OWNER, [
      developer("bd-1", { allowed: true }),
      developer("bd-2", { allowed: true }),
    ]);
    renderUi(<AffiliateSearchCampaignsBulkActions />, [
      mutationMock(["bd-1", "bd-2"], false, {
        data: {
          setAffiliateBusinessDevelopersSearchCampaignsAllowed: [
            developer("bd-1"),
            developer("bd-2"),
          ],
        },
      }),
    ]);
    fireEvent.click(screen.getByRole("button", { name: TURN_OFF() }));
    await waitFor(() => {
      expect(workspace.getBusinessDeveloper("bd-1")!.searchCampaignsAllowed).toBe(false);
      expect(workspace.getBusinessDeveloper("bd-2")!.searchCampaignsAllowed).toBe(false);
    });
  });

  it("shows the Backend's refusal in plain words and changes nothing", async () => {
    const workspace = seedStore(OWNER, [developer("bd-1")]);
    renderUi(<AffiliateSearchCampaignsBulkActions />, [
      mutationMock(["bd-1"], true, {
        errors: [
          new GraphQLError("archived", {
            extensions: { code: "AFFILIATE_BUSINESS_DEVELOPER_ARCHIVED" },
          }),
        ],
      }),
    ]);
    fireEvent.click(screen.getByRole("button", { name: TURN_ON() }));
    expect(
      await screen.findByText(en("ecommerce.affiliateTeam.searchCampaigns.errors.archived")),
    ).toBeTruthy();
    expect(workspace.getBusinessDeveloper("bd-1")!.searchCampaignsAllowed).toBe(false);
  });

  it("has nothing to turn on while every BD is archived", () => {
    seedStore(OWNER, [developer("bd-old", { archivedAt: NOW })]);
    renderUi(<AffiliateSearchCampaignsBulkActions />);
    expect((screen.getByRole("button", { name: TURN_ON() }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it.each([
    ["a BD login", BD_LOGIN],
    ["a team lead", TEAM_LEAD],
  ])("is not shown to %s", (_name, user) => {
    seedStore(user, [developer("bd-1")]);
    renderUi(<AffiliateSearchCampaignsBulkActions />);
    expect(screen.queryByRole("button", { name: TURN_ON() })).toBeNull();
    expect(screen.queryByRole("button", { name: TURN_OFF() })).toBeNull();
  });
});
