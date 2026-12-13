// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { DocumentNode } from "graphql";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { ToastProvider } from "../Toast.js";
import { getHost, installHost, type HostAdapter } from "../../host/index.js";
import i18n from "../../i18n/index.js";
import { WorkspaceTabProvider } from "../../lib/workspace-tab-context.js";
import { AffiliateDeveloperCreateHost } from "./AffiliateDeveloperCreateHost.js";
import { AffiliateDeveloperDetailHost } from "./AffiliateDeveloperDetailHost.js";

const mocks = vi.hoisted(() => ({
  write: vi.fn(),
  assign: vi.fn(),
  refetch: vi.fn(async () => ({ data: undefined })),
  answers: {} as Record<string, unknown>,
}));
vi.mock("../../api/apollo-client.js", () => ({
  getClient: () => ({
    query: vi.fn(async () => ({ data: { agentChannelGroups: [], agentChannelPeers: [] } })),
    mutate: vi.fn(),
  }),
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
      refetch: mocks.refetch,
    }),
    useMutation: (document: DocumentNode) => [
      operationOf(document) === "WriteAffiliateBusinessDeveloper"
        ? mocks.write
        : operationOf(document) === "AssignAffiliateBusinessDeveloperToBackend"
          ? mocks.assign
          : vi.fn(),
      { loading: false },
    ],
  };
});
vi.mock("./hooks/useDeviceBinding.js", () => ({ useMyDeviceId: () => null }));
vi.mock("./hooks/useServiceExecutors.js", () => ({
  useServiceExecutors: () => ({ customerService: true, affiliate: true }),
}));
vi.mock("./AffiliateBusinessDeveloperLoginPanel.js", () => ({
  AffiliateBusinessDeveloperLoginPanel: ({ developerId }: { developerId: string }) => (
    <div data-testid="login-panel">{developerId}</div>
  ),
}));
const upsert = vi.hoisted(() => vi.fn());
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
      upsertAffiliateBusinessDeveloper: upsert,
      setAffiliateOperationalSettings: () => {},
      replaceAffiliateWhatsAppAccounts: () => {},
      replaceAffiliateEmailAccounts: () => {},
    },
  };
  return { useEntityStore: () => store };
});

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

function inWorkspace(node: React.ReactNode) {
  return (
    <WorkspaceTabProvider
      value={{ tabId: "team", active: true, view: {}, setView: vi.fn(), setDirty: vi.fn() }}
    >
      <ToastProvider>{node}</ToastProvider>
    </WorkspaceTabProvider>
  );
}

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
  mocks.write.mockReset().mockImplementation(async ({ variables }: any) => ({
    data: { writeAffiliateBusinessDeveloper: { ...developer, ...variables.input, id: "bd-new" } },
  }));
  mocks.assign.mockReset().mockImplementation(async ({ variables }: any) => ({
    data: { assignAffiliateBusinessDeveloperToBackend: { ...developer, id: variables.id } },
  }));
  upsert.mockReset();
});
afterEach(() => {
  cleanup();
  installHost(desktopHost);
});

describe("AffiliateDeveloperDetailHost initial tab", () => {
  it("opens on the Channels tab unless asked for another", async () => {
    render(inWorkspace(<AffiliateDeveloperDetailHost developer={developer} onClose={() => {}} />));
    const channels = await screen.findByRole("tab", {
      name: new RegExp(i18n.t("ecommerce.affiliateTeam.channelsTab")),
    });
    expect(channels.getAttribute("aria-selected")).toBe("true");
    expect(screen.queryByTestId("login-panel")).toBeNull();
  });

  it("opens on the Login tab when the page that just made the BD asks for it", async () => {
    render(
      inWorkspace(
        <AffiliateDeveloperDetailHost
          developer={developer}
          initialTab="LOGIN"
          onClose={() => {}}
        />,
      ),
    );
    expect((await screen.findByTestId("login-panel")).textContent).toBe("bd-1");
    expect(
      screen
        .getByRole("tab", { name: i18n.t("ecommerce.affiliateTeam.login.tab") })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });
});

describe("AffiliateDeveloperCreateHost", () => {
  it("opens the new-BD form at once and reports the new BD's id after it is saved", async () => {
    const onCreated = vi.fn();
    render(inWorkspace(<AffiliateDeveloperCreateHost onCreated={onCreated} onClose={vi.fn()} />));
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(
      within(dialog).getByLabelText(i18n.t("ecommerce.affiliateTeam.internalName")),
      {
        target: { value: "Nora" },
      },
    );
    fireEvent.click(within(dialog).getByRole("button", { name: i18n.t("common.save") }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("bd-new"));
    expect(mocks.write).toHaveBeenCalledTimes(1);
    // A new BD, not an update: the write names no existing BD.
    expect(mocks.write.mock.calls[0]![0].variables.input).toMatchObject({ displayName: "Nora" });
    expect(mocks.write.mock.calls[0]![0].variables.input.id ?? null).toBeNull();
    expect(upsert).toHaveBeenCalled();
  });

  it("tells the page when the form is cancelled", async () => {
    const onClose = vi.fn();
    render(inWorkspace(<AffiliateDeveloperCreateHost onCreated={vi.fn()} onClose={onClose} />));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: i18n.t("common.cancel") }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
