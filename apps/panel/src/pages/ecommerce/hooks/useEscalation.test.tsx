// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { applyPatch } from "mobx-state-tree";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AGENT_CHANNEL_GROUPS_QUERY,
  AGENT_CHANNEL_PEERS_QUERY,
} from "../../../api/backend-channels-queries.js";
import { UPDATE_SHOP_MUTATION } from "../../../api/shops-queries.js";
import { ToastProvider } from "../../../components/Toast.js";
import { getHost, installHost, type HostAdapter } from "../../../host/index.js";
import i18n from "../../../i18n/index.js";
import { entityStore } from "../../../store/entity-store.js";
import { useEscalation } from "./useEscalation.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("../../../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: mocks.mutate }),
}));

const BOT = "abc@im.bot";
const desktopHost = getHost();

function shopDoc(customerService: Record<string, unknown>) {
  return {
    __typename: "Shop",
    id: "shop-1",
    platform: "TIKTOK_SHOP",
    platformShopId: "p1",
    shopName: "Brightloom",
    services: { customerService: { enabled: true, ...customerService } },
  };
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  installHost({ ...desktopHost, capabilities: new Set(["backendChannels"]) } as HostAdapter);
  mocks.query.mockReset().mockImplementation(async ({ query }: { query: unknown }) => {
    if (query === AGENT_CHANNEL_GROUPS_QUERY) {
      const account = {
        id: "acc-1",
        platform: "WECHAT",
        platformAccountId: BOT,
        displayName: "Front desk",
        status: "CONNECTED",
      };
      return { data: { agentChannelGroups: [{ platform: "WECHAT", accounts: [account] }] } };
    }
    if (query === AGENT_CHANNEL_PEERS_QUERY) {
      const peer = { id: "p1", peerId: "o_1@im.wechat", status: "APPROVED", displayName: "Lee" };
      return { data: { agentChannelPeers: [peer] } };
    }
    throw new Error("unexpected query");
  });
  mocks.mutate.mockReset().mockImplementation(async ({ mutation, variables }: any) => {
    if (mutation !== UPDATE_SHOP_MUTATION) throw new Error("unexpected mutation");
    return { data: { updateShop: shopDoc(variables.input.services.customerService) } };
  });
});

afterEach(() => {
  cleanup();
  installHost(desktopHost);
  applyPatch(entityStore, { op: "replace", path: "/shops", value: [] });
});

function renderEscalation() {
  return renderHook(() => useEscalation("shop-1", () => {}), {
    wrapper: ({ children }: { children: ReactNode }) => <ToastProvider>{children}</ToastProvider>,
  });
}

describe("the quickstart's escalation destination on the web", () => {
  it("saves the chosen channel with its first recipient", async () => {
    entityStore.ingestGraphQLResponse({
      shops: [shopDoc({ escalationChannelId: "", escalationRecipientId: "" })],
    });
    const { result } = renderEscalation();
    await waitFor(() => expect(result.current.escalationChannelSelectOptions).toHaveLength(2));
    const option = result.current.escalationChannelSelectOptions[1]!;
    expect(option).toEqual({ value: `openclaw-weixin:${BOT}`, label: "WeChat - Front desk" });

    await act(() => result.current.handleDraftEscalationChannelChange(option.value));

    await waitFor(() => expect(mocks.mutate).toHaveBeenCalledTimes(1));
    expect(mocks.mutate.mock.calls[0]![0].variables.input.services.customerService).toEqual({
      escalationChannelId: `openclaw-weixin:${BOT}`,
      escalationRecipientId: "o_1@im.wechat",
    });
    expect(result.current.draftEscalationRecipient).toBe("o_1@im.wechat");
  });

  it("writes nothing when it only shows a route the desktop app saved", async () => {
    entityStore.ingestGraphQLResponse({
      shops: [
        shopDoc({
          escalationChannelId: "openclaw-weixin:abc-im-bot",
          escalationRecipientId: "o_old@im.wechat",
        }),
      ],
    });
    const { result } = renderEscalation();

    await waitFor(() => expect(result.current.escalationRecipientOptions).toHaveLength(2));
    expect(result.current.draftEscalationChannel).toBe("openclaw-weixin:abc-im-bot");
    expect(result.current.escalationChannelSelectOptions.slice(1)).toEqual([
      { value: "openclaw-weixin:abc-im-bot", label: "WeChat - Front desk" },
    ]);
    expect(result.current.draftEscalationRecipient).toBe("o_old@im.wechat");
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});
