// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { DocumentNode } from "graphql";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  AGENT_CHANNEL_GROUPS_QUERY,
  AGENT_CHANNEL_PEERS_QUERY,
} from "../../api/backend-channels-queries.js";
import { ToastProvider } from "../../components/Toast.js";
import { getHost, installHost, type HostAdapter } from "../../host/index.js";
import i18n from "../../i18n/index.js";
import { WorkspaceTabProvider } from "../../lib/workspace-tab-context.js";
import { AffiliateDeveloperDetailHost } from "../../components/affiliate-team/AffiliateDeveloperDetailHost.js";

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  write: vi.fn(),
  answers: {} as Record<string, unknown>,
}));
vi.mock("../../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: vi.fn() }),
}));
vi.mock("@apollo/client/react", () => {
  const operationOf = (document: DocumentNode) => {
    const definition = document.definitions.find((d) => d.kind === "OperationDefinition");
    return definition?.kind === "OperationDefinition" ? definition.name!.value : "";
  };
  return {
    useQuery: (document: DocumentNode) => ({
      data: mocks.answers[operationOf(document)],
      loading: false,
      refetch: vi.fn(),
    }),
    useMutation: (document: DocumentNode) => [
      operationOf(document) === "WriteAffiliateBusinessDeveloper" ? mocks.write : vi.fn(),
      { loading: false },
    ],
  };
});
vi.mock("../../components/affiliate-team/hooks/useDeviceBinding.js", () => ({
  useMyDeviceId: () => null,
}));
vi.mock("../../components/affiliate-team/hooks/useServiceExecutors.js", () => ({
  useServiceExecutors: () => ({ customerService: true, affiliate: true }),
}));
vi.mock("../../store/EntityStoreProvider.js", () => {
  const store = {
    channelAccounts: [],
    shops: [],
    affiliateWorkspace: {
      businessDevelopers: [],
      whatsappAccounts: [],
      emailAccounts: [],
      operationalSettings: null,
      getBusinessDeveloper: () => undefined,
      replaceAffiliateBusinessDevelopers: () => {},
      upsertAffiliateBusinessDeveloper: () => {},
      setAffiliateOperationalSettings: () => {},
      replaceAffiliateWhatsAppAccounts: () => {},
      replaceAffiliateEmailAccounts: () => {},
    },
  };
  return { useEntityStore: () => store };
});

const APP_ID = "cli_a1b2c3d4e5f6a7b8";
const desktopHost = getHost();

const developer = {
  id: "bd-1",
  displayName: "Mia",
  creatorDisplayName: null,
  regions: [],
  shopIds: [],
  acceptingCreators: false,
  creatorIntakeLimitsEnabled: false,
  weeklyCreatorLimit: 100,
  monthlyCreatorLimit: 500,
  agentAssistanceMode: GQL.AffiliateAgentAssistanceMode.AiAssisted,
  businessPrompt: null,
  profileStatus: GQL.AffiliateBusinessDeveloperProfileStatus.Ready,
  deviceId: null,
  executor: GQL.ServiceExecutor.Backend,
  escalationChannelId: null,
  escalationRecipientId: null,
  archivedAt: null,
  login: null,
} as unknown as GQL.AffiliateBusinessDeveloper;

beforeEach(async () => {
  await i18n.changeLanguage("en");
  installHost({ ...desktopHost, capabilities: new Set(["backendChannels"]) } as HostAdapter);
  mocks.answers = {
    AffiliateBusinessDeveloperPage: {
      affiliateBusinessDeveloperPage: {
        items: [
          {
            developer,
            creatorRelationshipCount: 0,
            whatsappAccountCount: 0,
            unhealthyWhatsappAccountCount: 0,
            emailAccountCount: 0,
            unhealthyEmailAccountCount: 0,
          },
        ],
        totalCount: 1,
        offset: 0,
        limit: 100,
      },
    },
  };
  mocks.query.mockReset().mockImplementation(async ({ query }: { query: unknown }) => {
    if (query === AGENT_CHANNEL_GROUPS_QUERY) {
      const account = {
        id: "acc-1",
        platform: "FEISHU",
        platformAccountId: APP_ID,
        displayName: "Ops bot",
        status: "CONNECTED",
      };
      return { data: { agentChannelGroups: [{ platform: "FEISHU", accounts: [account] }] } };
    }
    if (query === AGENT_CHANNEL_PEERS_QUERY) {
      const peer = { id: "p1", peerId: "ou_ann", status: "APPROVED", displayName: "Ann" };
      return { data: { agentChannelPeers: [peer] } };
    }
    throw new Error("unexpected query");
  });
  mocks.write.mockReset().mockImplementation(async ({ variables }: any) => ({
    data: { writeAffiliateBusinessDeveloper: { ...developer, ...variables.input } },
  }));
});

afterEach(() => {
  cleanup();
  installHost(desktopHost);
});

describe("a business developer's escalation notifications on the web", () => {
  it("saves a channel and recipient the backend resolves", async () => {
    render(
      <WorkspaceTabProvider
        value={{ tabId: "team", active: true, view: {}, setView: vi.fn(), setDirty: vi.fn() }}
      >
        <ToastProvider>
          <AffiliateDeveloperDetailHost developer={developer} onClose={() => {}} />
        </ToastProvider>
      </WorkspaceTabProvider>,
    );
    const field = (key: string) =>
      screen.getByRole("button", {
        name: i18n.t(`ecommerce.affiliateWorkspace.escalations.${key}`),
      });

    await screen.findByText(i18n.t("ecommerce.affiliateWorkspace.escalations.routingTitle"));
    fireEvent.click(field("routingChannel"));
    fireEvent.click(await screen.findByRole("option", { name: "Lark - Ops bot" }));
    await waitFor(() => expect(mocks.query).toHaveBeenCalledTimes(2));
    fireEvent.click(field("routingRecipient"));
    fireEvent.click(await screen.findByRole("option", { name: "Ann (ou_ann)" }));
    fireEvent.click(screen.getByRole("button", { name: i18n.t("common.save") }));

    await waitFor(() => expect(mocks.write).toHaveBeenCalledTimes(1));
    expect(mocks.write.mock.calls[0]![0].variables.input).toMatchObject({
      escalationChannelId: `feishu:${APP_ID}`,
      escalationRecipientId: "ou_ann",
    });
  });
});
