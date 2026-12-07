// @vitest-environment jsdom
import { MockedProvider } from "@apollo/client/testing/react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AffiliateWorkspaceModel } from "@rivonclaw/core/models";
import i18n from "../../../i18n/index.js";
import { ToastProvider } from "../../../components/Toast.js";
import {
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  AFFILIATE_CREATOR_PROTECTIONS_QUERY,
  REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION,
} from "../../../api/shops-queries.js";

const store = vi.hoisted(() => ({
  affiliateWorkspace: {
    businessDevelopers: [] as Array<{ id: string; displayName: string; archivedAt: null }>,
    replaceAffiliateBusinessDevelopers: vi.fn(),
    getBusinessDeveloper: (id: string) =>
      store.affiliateWorkspace.businessDevelopers.find((developer) => developer.id === id),
  },
}));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));

import { AffiliateProtectionDirectory } from "./AffiliateProtectionDirectory.js";

const protection = {
  __typename: "AffiliateCreatorProtection" as const,
  id: "protection-1",
  userId: "seller",
  platform: "TIKTOK_SHOP",
  creatorId: null,
  creatorOpenId: null,
  username: "alice_tk",
  businessDeveloperId: null,
  importBatchId: null,
  note: "Keep with the founder",
  source: "IMPORT",
  manualTags: [],
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: "2026-12-02T00:00:00Z",
};

function page(items: unknown[]) {
  return {
    data: {
      affiliateCreatorProtections: {
        __typename: "AffiliateCreatorProtectionPage",
        items,
        totalCount: items.length,
        resolvedCount: 0,
        unresolvedCount: items.length,
        businessDeveloperCounts: [],
        offset: 0,
        limit: 25,
      },
    },
  };
}
const protectionsRequest = {
  query: AFFILIATE_CREATOR_PROTECTIONS_QUERY,
  variables: {
    input: { offset: 0, limit: 25, search: null, businessDeveloperId: null, resolution: null },
  },
};

function renderDirectory(extra: Array<Record<string, unknown>> = [], revision = 0) {
  const mocks = [
    { request: protectionsRequest, result: page([protection]), maxUsageCount: 5 },
    {
      request: { query: AFFILIATE_BUSINESS_DEVELOPERS_QUERY, variables: { includeArchived: true } },
      result: { data: { affiliateBusinessDevelopers: [] } },
      maxUsageCount: 5,
    },
    ...extra,
  ];
  const view = render(
    <MockedProvider mocks={mocks as never}>
      <ToastProvider>
        <AffiliateProtectionDirectory revision={revision} />
      </ToastProvider>
    </MockedProvider>,
  );
  return view;
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

describe("protected Creator directory", () => {
  it("lists the protected Creators with their note", async () => {
    renderDirectory();
    expect(await screen.findByText("@alice_tk")).toBeTruthy();
    expect(screen.getByText("Keep with the founder")).toBeTruthy();
  });

  it("pages through the list with the shared pager", async () => {
    const firstPage = page([protection]);
    firstPage.data.affiliateCreatorProtections.totalCount = 60;
    const secondPage = page([{ ...protection, id: "protection-26", username: "bob_tk" }]);
    secondPage.data.affiliateCreatorProtections.totalCount = 60;
    secondPage.data.affiliateCreatorProtections.offset = 25;
    render(
      <MockedProvider
        mocks={
          [
            { request: protectionsRequest, result: firstPage, maxUsageCount: 5 },
            {
              request: {
                query: AFFILIATE_CREATOR_PROTECTIONS_QUERY,
                variables: {
                  input: {
                    offset: 25,
                    limit: 25,
                    search: null,
                    businessDeveloperId: null,
                    resolution: null,
                  },
                },
              },
              result: secondPage,
              maxUsageCount: 5,
            },
            {
              request: {
                query: AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
                variables: { includeArchived: true },
              },
              result: { data: { affiliateBusinessDevelopers: [] } },
              maxUsageCount: 5,
            },
          ] as never
        }
      >
        <ToastProvider>
          <AffiliateProtectionDirectory />
        </ToastProvider>
      </MockedProvider>,
    );
    await screen.findByText("@alice_tk");
    const pager = screen.getByRole("navigation", { name: i18n.t("patternParts.pagination.label") });
    expect(
      within(pager).getByText(
        i18n.t("patternParts.pagination.range", { from: 1, to: 1, total: 60 }),
      ),
    ).toBeTruthy();
    fireEvent.click(
      within(pager).getByRole("button", { name: i18n.t("patternParts.pagination.next") }),
    );
    expect(await screen.findByText("@bob_tk")).toBeTruthy();
  });

  it("asks before removing a protection, and removes it only on confirmation", async () => {
    const removed = vi.fn(() => ({
      data: {
        removeAffiliateCreatorProtection: {
          __typename: "AffiliateCreatorProtectionRemovalPayload",
          removedId: "protection-1",
          creatorId: null,
          creatorRelationshipId: null,
          redispatchScheduled: false,
        },
      },
    }));
    renderDirectory([
      {
        request: {
          query: REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION,
          variables: { id: "protection-1" },
        },
        result: removed,
      },
    ]);
    await screen.findByText("@alice_tk");
    const remove = i18n.t("ecommerce.affiliateTeam.removeProtection", {
      defaultValue: "Remove protection",
    });

    fireEvent.click(screen.getByRole("button", { name: remove }));
    expect(removed).not.toHaveBeenCalled();
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: i18n.t("common.cancel") }));
    expect(removed).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: remove }));
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: i18n.t("common.remove"),
      }),
    );
    await waitFor(() => expect(removed).toHaveBeenCalledOnce());
  });

  it("reads the list again when the page says a Creator change may have changed it", async () => {
    let reads = 0;
    const counting = {
      request: protectionsRequest,
      result: () => {
        reads += 1;
        return page([protection]);
      },
      maxUsageCount: 5,
    };
    const mocks = [
      counting,
      {
        request: {
          query: AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
          variables: { includeArchived: true },
        },
        result: { data: { affiliateBusinessDevelopers: [] } },
        maxUsageCount: 5,
      },
    ] as never;
    const tree = (revision: number) => (
      <MockedProvider mocks={mocks}>
        <ToastProvider>
          <AffiliateProtectionDirectory revision={revision} />
        </ToastProvider>
      </MockedProvider>
    );
    const view = render(tree(0));
    await screen.findByText("@alice_tk");
    expect(reads).toBe(1);
    view.rerender(tree(1));
    await waitFor(() => expect(reads).toBe(2));
  });

  it("renders with a live MST AffiliateWorkspaceModel across repeated BD list updates", async () => {
    const previousWorkspace = store.affiliateWorkspace;
    const realWorkspace = AffiliateWorkspaceModel.create({});
    store.affiliateWorkspace = realWorkspace as never;
    const bd1 = Object.freeze({
      __typename: "AffiliateBusinessDeveloper",
      id: "bd-1",
      userId: "seller",
      displayName: "Alice BD",
      creatorDisplayName: "Alice",
      normalizedDisplayName: "alice bd",
      regions: Object.freeze(["US"]),
      shopIds: Object.freeze(["shop-1"]),
      acceptingCreators: true,
      creatorIntakeLimitsEnabled: false,
      weeklyCreatorLimit: 100,
      monthlyCreatorLimit: 500,
      agentAssistanceMode: "AI_ASSISTED",
      businessPrompt: null,
      profileStatus: "READY",
      provisioningSource: "MANUAL",
      profileConfirmedAt: null,
      preferredWhatsAppAccountBindingId: null,
      preferredEmailAccountBindingId: null,
      deviceId: "dev-1",
      executor: null,
      escalationChannelId: null,
      escalationRecipientId: null,
      configRevision: 1,
      archivedAt: null,
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
      login: Object.freeze({
        __typename: "AffiliateBusinessDeveloperLogin",
        userId: "u-bd-1",
        email: "alice@example.com",
        disabled: false,
      }),
    });
    realWorkspace.replaceAffiliateBusinessDevelopers([bd1] as never);
    try {
      const protectedWithBd = {
        ...protection,
        businessDeveloperId: "bd-1",
        creatorId: "creator-1",
      };
      const mocks = [
        {
          request: protectionsRequest,
          result: {
            data: {
              affiliateCreatorProtections: {
                __typename: "AffiliateCreatorProtectionPage",
                items: [protectedWithBd],
                totalCount: 1,
                resolvedCount: 1,
                unresolvedCount: 0,
                businessDeveloperCounts: [{ businessDeveloperId: "bd-1", count: 1 }],
                offset: 0,
                limit: 25,
              },
            },
          },
          maxUsageCount: 5,
        },
        {
          request: {
            query: AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
            variables: { includeArchived: true },
          },
          result: { data: { affiliateBusinessDevelopers: [bd1] } },
          maxUsageCount: 5,
        },
      ] as never;
      const view = render(
        <MockedProvider mocks={mocks}>
          <ToastProvider>
            <AffiliateProtectionDirectory revision={0} />
          </ToastProvider>
        </MockedProvider>,
      );
      expect(await screen.findByText("@alice_tk")).toBeTruthy();
      expect(screen.getAllByText(/Alice BD/).length).toBeGreaterThan(0);
      view.rerender(
        <MockedProvider mocks={mocks}>
          <ToastProvider>
            <AffiliateProtectionDirectory revision={1} />
          </ToastProvider>
        </MockedProvider>,
      );
      await waitFor(() => expect(screen.getByText("@alice_tk")).toBeTruthy());
    } finally {
      store.affiliateWorkspace = previousWorkspace;
    }
  });
});
