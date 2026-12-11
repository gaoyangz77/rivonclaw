// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { applyPatch } from "mobx-state-tree";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AGENT_CHANNEL_GROUPS_QUERY,
  AGENT_CHANNEL_PEERS_QUERY,
} from "../api/backend-channels-queries.js";
import { getHost, installHost, type HostAdapter, type HostCapability } from "../host/index.js";
import i18n from "../i18n/index.js";
import { entityStore } from "../store/entity-store.js";
import { useNoticeRoutePicker } from "./useNoticeRoutePicker.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), allowlist: vi.fn() }));
vi.mock("../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: vi.fn() }),
}));
vi.mock("../api/channels.js", () => ({
  fetchChannelStatus: vi.fn().mockResolvedValue(null),
  fetchAllowlist: mocks.allowlist,
}));

const FEISHU_APP = "cli_a1b2c3d4e5f6a7b8";

function account(id: string, platform: "FEISHU" | "WECHAT", platformAccountId: string, extra = {}) {
  return { id, platform, platformAccountId, displayName: null, status: "CONNECTED", ...extra };
}

function peer(peerId: string, status: string, displayName: string | null = null) {
  return { id: `row-${peerId}`, peerId, status, displayName };
}

let accounts: ReturnType<typeof account>[];
let peers: Record<string, ReturnType<typeof peer>[]>;
const desktopHost = getHost();

function useHost(...capabilities: HostCapability[]) {
  installHost({ ...desktopHost, capabilities: new Set(capabilities) } as HostAdapter);
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  useHost("backendChannels");
  accounts = [
    account("acc-1", "FEISHU", FEISHU_APP, { displayName: "Ops bot" }),
    account("acc-2", "WECHAT", "wx1@im.bot"),
    account("acc-3", "WECHAT", "old@im.bot", { status: "IMPORTED" }),
  ];
  peers = {
    "acc-1": [
      peer("ou_ann", "APPROVED", "Ann"),
      peer("ou_bob", "APPROVED"),
      peer("ou_new", "PENDING"),
      peer("ou_out", "REJECTED"),
    ],
    "acc-2": [],
  };
  mocks.query.mockReset().mockImplementation(async ({ query, variables }: any) => {
    if (query === AGENT_CHANNEL_GROUPS_QUERY) {
      return { data: { agentChannelGroups: [{ platform: "FEISHU", accounts }] } };
    }
    if (query === AGENT_CHANNEL_PEERS_QUERY) {
      return { data: { agentChannelPeers: peers[variables.channelAccountId] } };
    }
    throw new Error("unexpected query");
  });
  mocks.allowlist.mockReset();
});

afterEach(() => {
  cleanup();
  installHost(desktopHost);
  applyPatch(entityStore, { op: "replace", path: "/channelAccounts", value: [] });
});

function pick(channel: string, recipient = "", options?: { active?: boolean }) {
  return renderHook((props) => useNoticeRoutePicker(props.channel, props.recipient, options), {
    initialProps: { channel, recipient },
  });
}

describe("useNoticeRoutePicker on the web", () => {
  it("offers the connected accounts and the approved recipients of the chosen one", async () => {
    const { result } = pick(`feishu:${FEISHU_APP}`);

    await waitFor(() => expect(result.current.loadedRecipients).not.toBeNull());
    expect(result.current.channelOptions).toEqual([
      { value: "", label: "None" },
      { value: `feishu:${FEISHU_APP}`, label: "Lark - Ops bot" },
      { value: "openclaw-weixin:wx1@im.bot", label: "WeChat - Account wx1@im.bot" },
    ]);
    expect(result.current.recipientOptions).toEqual([
      { value: "ou_ann", label: "Ann (ou_ann)" },
      { value: "ou_bob", label: "ou_bob" },
    ]);
    expect(result.current.loadedRecipients?.ids).toEqual(["ou_ann", "ou_bob"]);
    expect(result.current.error).toBeNull();
  });

  it("shows a route the desktop app stored as connected, with its value unchanged", async () => {
    const stored = `feishu:feishu-${FEISHU_APP}-0f1e2d3c`;
    const { result } = pick(stored, "ou_gone");

    await waitFor(() => expect(result.current.loadedRecipients).not.toBeNull());
    expect(result.current.channelOptions[1]).toEqual({ value: stored, label: "Lark - Ops bot" });
    expect(result.current.channelOptions).toHaveLength(3);
    expect(result.current.recipientOptions.at(-1)).toEqual({ value: "ou_gone", label: "ou_gone" });
  });

  it("calls a stored route disconnected only once the accounts are known", async () => {
    const { result } = pick("openclaw-weixin:old-im-bot", "o_1@im.wechat");
    expect(result.current.loading).toBe(true);
    expect(result.current.channelOptions.at(-1)?.label).toBe("Loading...");

    // The account is waiting to be switched over from the desktop app: it delivers nothing.
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.channelOptions.at(-1)).toEqual({
      value: "openclaw-weixin:old-im-bot",
      label: "openclaw-weixin:old-im-bot (disconnected)",
    });
    expect(mocks.query).toHaveBeenCalledTimes(1);
  });

  it("says an account has nobody to send to, and reads again on refresh", async () => {
    const { result } = pick("openclaw-weixin:wx1@im.bot");
    await waitFor(() => expect(result.current.noRecipients).toBe(true));

    peers["acc-2"] = [peer("o_1@im.wechat", "APPROVED")];
    act(() => result.current.refresh());

    await waitFor(() => expect(result.current.loadedRecipients?.ids).toEqual(["o_1@im.wechat"]));
    expect(result.current.noRecipients).toBe(false);
  });

  it("reports an account list that cannot be read, without calling the route disconnected", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.query.mockRejectedValue(new Error("offline"));
    const { result } = pick("feishu:default", "ou_ann");

    await waitFor(() => expect(result.current.error).toBe("Couldn't load your channels"));
    expect(result.current.channelOptions.at(-1)?.label).toBe("feishu:default");
  });

  it("reports recipients that cannot be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const answer = mocks.query.getMockImplementation()!;
    mocks.query.mockImplementation(async (request: any) => {
      if (request.query === AGENT_CHANNEL_PEERS_QUERY) throw new Error("offline");
      return answer(request);
    });
    const { result } = pick(`feishu:${FEISHU_APP}`);

    await waitFor(() =>
      expect(result.current.error).toBe(
        i18n.t("shopSettings.groups.csEscalationRoute.recipientsFailed"),
      ),
    );
  });

  it("asks nothing for a person who has no channels", async () => {
    useHost();
    const { result } = pick(`feishu:${FEISHU_APP}`, "ou_ann");
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(mocks.query).not.toHaveBeenCalled();
    expect(mocks.allowlist).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
    expect(result.current.channelOptions).toHaveLength(2);
    expect(result.current.recipientOptions).toEqual([{ value: "ou_ann", label: "ou_ann" }]);
  });

  it("asks nothing while the picker is not shown", async () => {
    pick(`feishu:${FEISHU_APP}`, "", { active: false });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(mocks.query).not.toHaveBeenCalled();
  });
});

describe("useNoticeRoutePicker on the desktop", () => {
  it("offers the local channel accounts and their allowlist", async () => {
    useHost("channels");
    applyPatch(entityStore, {
      op: "replace",
      path: "/channelAccounts",
      value: [{ channelId: "feishu", accountId: "main", name: "Main", config: {} }],
    });
    mocks.allowlist.mockResolvedValue({ allowlist: ["ou_1"], labels: { ou_1: "Lee" } });
    const { result } = pick("feishu:main");

    await waitFor(() => expect(result.current.loadedRecipients).not.toBeNull());
    expect(mocks.allowlist).toHaveBeenCalledWith("feishu", "main");
    expect(result.current.channelOptions).toEqual([
      { value: "", label: "None" },
      { value: "feishu:main", label: "Lark - Main" },
    ]);
    expect(result.current.recipientOptions).toEqual([{ value: "ou_1", label: "Lee (ou_1)" }]);
    expect(mocks.query).not.toHaveBeenCalled();
  });
});
